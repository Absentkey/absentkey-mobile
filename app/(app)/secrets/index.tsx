import { DeletionWarningBanner, KeyCreationBanner, PendingSharesBanner, RecoveryBanner } from '@/components/banners';
import { LockedSecretModal } from '@/components/LockedSecretModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth, useSecrets } from '@/context';
import { useCreateSecret } from '@/hooks/useCreateSecret';
import { getPendingShares } from '@/lib/api/recipients';
import { getIncomingRequests } from '@/lib/api/requests';
import { getSecrets } from '@/lib/api/secrets';
import { SecretCard } from '@/components/secrets/SecretCard';
import { SecretsListSkeleton } from '@/components/secrets/SecretsListSkeleton';
import { formatDate } from '@/lib/date-utils';
import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    Text,
    TextInput,
    View
} from 'react-native';

// Banners shown at top of secrets list -- each handles its own visibility internally
function Banners() {
    return (
        <>
            <DeletionWarningBanner />
            <PendingSharesBanner />
            <KeyCreationBanner />
            <RecoveryBanner />
        </>
    );
}

export default function SecretsListScreen() {
    const { t } = useTranslation();
    const { user, privateKeyHash, refreshKeyStatus } = useAuth();
    const { secrets, setSecrets, setPendingSharesCount, pendingDeleteIds, needsRefresh, clearNeedsRefresh } = useSecrets();
    const { handleCreatePress } = useCreateSecret();
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [showLockedModal, setShowLockedModal] = useState(false);

    // Pagination state
    const [cursor, setCursor] = useState<string | undefined>(undefined);
    const [hasMore, setHasMore] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    // Track previous search query to avoid redundant calls
    const prevSearchRef = useRef<string>('');
    // Debounce timer ref
    const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const loadSecrets = useCallback(async (showRefresh = false, searchTerm?: string) => {
        try {
            if (showRefresh) setIsRefreshing(true);
            setError(null);

            const data = await getSecrets({ privateKeyHash, limit: 10, search: searchTerm });

            // Preserve optimistic items (temp IDs) that haven't been synced yet
            // Also filter out items pending deletion (optimistic delete)
            setSecrets(prev => {
                const optimisticItems = prev.filter(s => s.id.startsWith('temp-'));
                // Merge: optimistic items first, then API results
                // - excluding any that match optimistic items
                // - excluding any that are pending deletion
                const apiSecrets = data.secrets.filter(apiSecret =>
                    !optimisticItems.some(opt => opt.id === apiSecret.id) &&
                    !pendingDeleteIds.has(apiSecret.id)
                );
                return [...optimisticItems, ...apiSecrets];
            });
            setCursor(data.nextCursor);
            setHasMore(!!data.nextCursor);
        } catch (err) {
            setError(t('common.error'));
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [t, setSecrets, pendingDeleteIds, privateKeyHash]);

    const loadPendingCount = useCallback(async () => {
        try {
            const [sharesResult, incomingResult] = await Promise.all([
                getPendingShares(privateKeyHash),
                getIncomingRequests(privateKeyHash).catch(() => ({ requests: [] })),
            ]);
            const pendingIncoming = incomingResult.requests.filter(r => r.status === 'pending').length;
            const totalPending = sharesResult.pending.length + (sharesResult.pendingEscrow?.length || 0) + pendingIncoming;
            setPendingSharesCount(totalPending);
        } catch {
            // Ignore errors, just don't show banner
        }
    }, [privateKeyHash, setPendingSharesCount]);

    const loadMore = useCallback(async () => {
        if (!hasMore || isLoadingMore) return;

        try {
            setIsLoadingMore(true);
            const data = await getSecrets({ privateKeyHash, limit: 10, cursor, search: searchQuery || undefined });

            // Filter out duplicates and append new secrets (use functional updater to avoid stale closure)
            setSecrets(prev => {
                const newSecrets = data.secrets.filter(newSecret =>
                    !prev.some(existingSecret => existingSecret.id === newSecret.id)
                );
                return [...prev, ...newSecrets];
            });
            setCursor(data.nextCursor);
            setHasMore(!!data.nextCursor);
        } catch (err) {
            console.error('Failed to load more secrets', err);
        } finally {
            setIsLoadingMore(false);
        }
    }, [cursor, hasMore, isLoadingMore, searchQuery, setSecrets, privateKeyHash]);

    // Track previous privateKeyHash to detect changes
    const prevPrivateKeyHashRef = useRef<string | null>(null);

    // Load on focus — only refetch secrets when data might be stale
    useFocusEffect(
        useCallback(() => {
            // Always refresh key status and pending count (lightweight)
            refreshKeyStatus();
            loadPendingCount();

            // Only refetch secrets if:
            // 1. First load (no secrets yet)
            // 2. Data was mutated (needsRefresh flag)
            // 3. Search query changed while screen was unfocused
            // 4. privateKeyHash changed (recovery completed)
            const isFirstLoad = secrets.length === 0 && !error;
            const searchChanged = prevSearchRef.current !== searchQuery;
            const hashChanged = prevPrivateKeyHashRef.current !== null && prevPrivateKeyHashRef.current !== privateKeyHash;

            if (isFirstLoad || needsRefresh || searchChanged || hashChanged) {
                loadSecrets(false, searchQuery || undefined);
                clearNeedsRefresh();
            }

            // Update refs so subsequent focus events can detect changes
            prevSearchRef.current = searchQuery;
            prevPrivateKeyHashRef.current = privateKeyHash;
        }, [loadSecrets, searchQuery, refreshKeyStatus, loadPendingCount, privateKeyHash, secrets.length, error, needsRefresh, clearNeedsRefresh])
    );

    // Reload secrets when privateKeyHash changes (e.g., after recovery)
    // This handles the case when screen is already focused and privateKeyHash updates
    useEffect(() => {
        // Only reload if:
        // 1. This is not the initial render (prevRef has been set by useFocusEffect)
        // 2. The hash actually changed
        const hasInitialized = prevPrivateKeyHashRef.current !== null || privateKeyHash === null;
        const hashChanged = prevPrivateKeyHashRef.current !== privateKeyHash;

        if (hasInitialized && hashChanged) {
            // privateKeyHash changed, reload secrets to get updated isLocked status
            loadSecrets(false, searchQuery || undefined);
            prevPrivateKeyHashRef.current = privateKeyHash;
        }
    }, [privateKeyHash, loadSecrets, searchQuery]);

    // Debounced search
    const handleSearchChange = useCallback((text: string) => {
        setSearchQuery(text);

        // Clear existing timer
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        // Set new debounce timer
        debounceTimerRef.current = setTimeout(() => {
            if (text !== prevSearchRef.current) {
                setIsLoading(true);
                loadSecrets(false, text || undefined);
                prevSearchRef.current = text;
            }
        }, 300);
    }, [loadSecrets]);

    const onRefresh = useCallback(() => {
        loadSecrets(true, searchQuery || undefined);
        loadPendingCount();
    }, [loadSecrets, searchQuery, loadPendingCount]);

    const formatDateLocal = (dateString: string) => formatDate(dateString, t('common.yesterday'));

    const renderFooter = () => {
        if (!isLoadingMore) return null;
        return (
            <View className="py-4">
                <ActivityIndicator size="small" color="#1E3A5F" />
            </View>
        );
    };

    if (isLoading && secrets.length === 0) {
        return (
            <View className="flex-1 bg-background">
                <SecretsListSkeleton />
            </View>
        );
    }

    if (error && secrets.length === 0) {
        return (
            <View className="flex-1 bg-background items-center justify-center p-6">
                <Text className="text-red-500 text-center mb-4">{error}</Text>
                <Pressable
                    className="bg-primary px-6 py-3 rounded-xl"
                    onPress={() => loadSecrets()}
                >
                    <Text className="text-white font-semibold">{t('common.retry')}</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View testID="secrets-home-screen" className="flex-1 bg-background">
            <FlatList
                data={secrets}
                keyExtractor={(item) => item.id}
                contentInsetAdjustmentBehavior="automatic"
                refreshControl={
                    <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
                }
                contentContainerStyle={
                    secrets.length === 0 && !searchQuery
                        ? { flexGrow: 1, padding: 16 }
                        : { padding: 16 }
                }
                ListHeaderComponent={
                    <View className="mb-4">
                        <Banners />
                        {(secrets.length > 0 || searchQuery) && (
                            <View className="flex-row items-center bg-white rounded-xl border border-gray-200 px-3">
                                <Ionicons name="search" size={20} color="#9CA3AF" />
                                <TextInput
                                    className="flex-1 py-3 px-2 text-text"
                                    placeholder={t('secrets.searchPlaceholder')}
                                    placeholderTextColor="#9CA3AF"
                                    value={searchQuery}
                                    onChangeText={handleSearchChange}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                />
                                {searchQuery.length > 0 && (
                                    <Pressable onPress={() => handleSearchChange('')} hitSlop={10}>
                                        <Ionicons name="close-circle" size={20} color="#9CA3AF" />
                                    </Pressable>
                                )}
                            </View>
                        )}
                    </View>
                }
                ListEmptyComponent={
                    searchQuery ? (
                        <EmptyState
                            icon="search-outline"
                            title={t('secrets.noResults')}
                        />
                    ) : !isLoading ? (
                        <View className="flex-1 items-center justify-center p-6">
                            <EmptyState
                                icon="lock-closed-outline"
                                title={t('secrets.noSecrets')}
                                subtitle={t('secrets.noSecretsDesc')}
                                action={{
                                    label: t('secrets.createButton'),
                                    onPress: handleCreatePress,
                                    testID: 'create-secret-button',
                                }}
                            />
                        </View>
                    ) : null
                }
                renderItem={({ item }) => (
                    <SecretCard
                        item={item}
                        onPress={() => {
                            if (item.id.startsWith('temp-')) return;
                            if (item.isLocked) {
                                setShowLockedModal(true);
                                return;
                            }
                            router.push(`/(app)/secrets/${item.id}` as Href);
                        }}
                        formatDate={formatDateLocal}
                        t={t}
                    />
                )}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
            />

            <LockedSecretModal
                visible={showLockedModal}
                onClose={() => setShowLockedModal(false)}
            />
        </View>
    );
}
