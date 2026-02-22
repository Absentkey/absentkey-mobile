import { DeletionWarningBanner, KeyCreationBanner, PendingSharesBanner, RecoveryBanner } from '@/components/banners';
import { LockedSecretModal } from '@/components/LockedSecretModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth, useSecrets } from '@/context';
import { useSubscription } from '@/context/subscription-context';
import { getPendingShares } from '@/lib/api/recipients';
import { getIncomingRequests } from '@/lib/api/requests';
import { getSecrets } from '@/lib/api/secrets';
import { SkeletonBox } from '@/components/ui/SkeletonBox';
import { FileTypeBadge } from '@/components/ui/FileTypeBadge';
import { formatDate } from '@/lib/date-utils';
import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Animated,
    FlatList,
    Pressable,
    RefreshControl,
    Text,
    TextInput,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { SecretMetadata } from '@/lib/api/core';

// Skeleton card for loading state
function SkeletonCard() {
    return (
        <View className="bg-white rounded-lg mb-2 shadow-lg overflow-hidden">
            {/* Left accent line placeholder */}
            <View className="absolute left-0 top-0 bottom-0 w-1 bg-gray-200" />
            {/* Card content - matches SecretCard: p-4 pl-5 */}
            <View className="p-4 pl-5">
                {/* Title skeleton - matches text-lg height */}
                <SkeletonBox className="h-6 rounded w-3/4" />
                {/* Meta row skeleton - matches mt-3 */}
                <View className="flex-row items-center justify-between mt-3">
                    <SkeletonBox className="h-4 rounded w-20" />
                    <SkeletonBox className="h-4 rounded w-16" />
                </View>
            </View>
        </View>
    );
}

// Skeleton search bar
function SkeletonSearch() {
    return (
        <View className="mb-4">
            <SkeletonBox className="h-12 rounded-xl" />
        </View>
    );
}

// Skeleton list component
function SkeletonList() {
    return (
        <View className="p-4">
            <SkeletonSearch />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
        </View>
    );
}

// Animated card component with press feedback
interface SecretCardProps {
    item: SecretMetadata;
    onPress: () => void;
    formatDate: (date: string) => string;
    t: (key: string, options?: Record<string, string | number>) => string;
}

function SecretCard({ item, onPress, formatDate, t }: SecretCardProps) {
    const scaleAnim = useRef(new Animated.Value(1)).current;
    
    const isLocked = item.isLocked;
    const isSyncing = item.id.startsWith('temp-');
    const isShared = !item.isOwner;

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.98,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 3,
            tension: 40,
            useNativeDriver: true,
        }).start();
    };

    // Accent line color based on status
    const accentColor = isLocked ? 'bg-gray-300' : isShared ? 'bg-green-500' : 'bg-primary';

    return (
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Pressable
                testID={`secret-card-${item.id}`}
                className={`bg-white rounded-lg mb-2 shadow-lg overflow-hidden ${isSyncing ? 'opacity-60' : ''}`}
                disabled={isSyncing}
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
            >
                {/* Left accent line */}
                <View className={`absolute left-0 top-0 bottom-0 w-1 ${accentColor}`} />
                
                {/* Card content with left padding for accent */}
                <View className="p-4 pl-5">
                {/* Title row with badges */}
                <View className="flex-row items-center">
                    <View className="flex-row items-center flex-1 mr-2">
                        {!isLocked && item.type === 'file' && item.fileExtension && (
                            <FileTypeBadge extension={item.fileExtension} variant="badge" />
                        )}
                        <Text className={`text-lg font-bold flex-1 ${isLocked ? 'text-gray-400' : 'text-text'}`} numberOfLines={1}>
                            {isLocked
                                ? t('secrets.lockedSecret')
                                : (item.subject || (item.type === 'file' && item.fileExtension
                                    ? t('secrets.fileTypeGeneric', { ext: item.fileExtension.toUpperCase() })
                                    : t('secrets.untitled')))}
                        </Text>
                    </View>
                    {/* Badges */}
                    <View className="flex-row items-center ml-2">
                        {isSyncing && (
                            <View testID="syncing-badge" className="bg-blue-100 rounded-full px-2 py-1 flex-row items-center">
                                <ActivityIndicator size={10} color="#3B82F6" />
                                <Text className="text-blue-600 text-xs ml-1 font-medium">
                                    {t('common.saving')}
                                </Text>
                            </View>
                        )}
                        {isLocked && !isSyncing && (
                            <View testID="locked-badge" className="bg-amber-100 rounded-full px-2 py-1 flex-row items-center">
                                <Ionicons name="lock-closed" size={12} color="#F59E0B" />
                                <Text className="text-amber-600 text-xs ml-1 font-medium">
                                    {t('secrets.locked')}
                                </Text>
                            </View>
                        )}
                        {isShared && !isLocked && !isSyncing && (
                            <View testID="shared-badge" className="bg-green-100 rounded-full px-2 py-1 flex-row items-center">
                                <Ionicons name="people" size={12} color="#059669" />
                                <Text className="text-green-700 text-xs ml-1 font-medium">
                                    {t('secrets.shared')}
                                </Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* Ownership row - always visible */}
                <View className="flex-row items-center justify-between mt-3">
                    <View className="flex-row items-center">
                        {isLocked ? (
                            <Text className="text-sm text-gray-400">
                                {t('secrets.lockedDescription')}
                            </Text>
                        ) : (
                            <>
                                <Ionicons
                                    name="person"
                                    size={14}
                                    color="#6B7280"
                                />
                                <Text className="text-sm ml-1 text-text-secondary">
                                    {item.isOwner ? t('secrets.ownerYou') : item.ownerEmail}
                                </Text>
                            </>
                        )}
                    </View>
                    <View className="flex-row items-center">
                        <Ionicons name="time-outline" size={14} color={isLocked ? '#D1D5DB' : '#9CA3AF'} />
                        <Text className={`text-sm ml-1 ${isLocked ? 'text-gray-300' : 'text-text-secondary'}`}>
                            {formatDate(item.createdAt)}
                        </Text>
                    </View>
                </View>
                </View>
            </Pressable>
        </Animated.View>
    );
}

export default function SecretsListScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const { user, needsRecovery, needsKeyCreation, privateKeyHash, refreshKeyStatus } = useAuth();
    const { secrets, setSecrets, setPendingSharesCount, pendingDeleteIds, needsRefresh, clearNeedsRefresh } = useSecrets();
    const { status } = useSubscription();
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
            setError(err instanceof Error ? err.message : t('common.error'));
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

    // Navigate to create - checks subscription, then key status
    const handleCreatePress = useCallback(() => {
        if (!user?.id) return;

        const hasAccess = status === 'trial' || status === 'active' || status === 'grace_period';
        console.log('[SecretsIndex] handleCreatePress - status:', status, 'hasAccess:', hasAccess);
        if (!hasAccess) {
            router.push('/(app)/paywall' as Href);
            return;
        }

        if (needsKeyCreation) {
            router.push('/(app)/secrets/create-key');
            return;
        }

        if (needsRecovery) {
            router.push('/(app)/secrets/recover');
            return;
        }

        router.push('/(app)/secrets/create' as Href);
    }, [user?.id, status, needsKeyCreation, needsRecovery]);

    const renderFooter = () => {
        if (!isLoadingMore) return null;
        return (
            <View className="py-4">
                <ActivityIndicator size="small" color="#1E3A5F" />
            </View>
        );
    };

    // Banners component - used in both empty and list states
    // Each banner handles its own visibility internally
    const Banners = () => (
        <>
            <DeletionWarningBanner />
            <PendingSharesBanner />
            <KeyCreationBanner />
            <RecoveryBanner />
        </>
    );

    if (isLoading && secrets.length === 0) {
        return (
            <View className="flex-1 bg-background">
                <SkeletonList />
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
            {secrets.length === 0 && !isLoading && !searchQuery ? (
                <FlatList
                    data={[]}
                    renderItem={() => null}
                    refreshControl={
                        <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
                    }
                    contentContainerStyle={{ flexGrow: 1 }}
                    ListHeaderComponent={
                        <View className="p-4">
                            <Banners />
                        </View>
                    }
                    ListEmptyComponent={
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
                    }
                />
            ) : (
                <FlatList
                    data={secrets}
                    keyExtractor={(item) => item.id}
                    refreshControl={
                        <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
                    }
                    contentContainerStyle={{ padding: 16 }}
                    ListHeaderComponent={
                        <View className="mb-4">
                            <Banners />

                            {/* Search */}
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
                        </View>
                    }
                    ListEmptyComponent={
                        searchQuery ? (
                            <EmptyState
                                icon="search-outline"
                                title={t('secrets.noResults')}
                            />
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
            )}

            {/* FAB for creating new secret */}
            {(secrets.length > 0 || searchQuery) && (
                <Pressable
                    testID="fab-create-secret"
                    style={{ bottom: 24 + insets.bottom, right: 24 }}
                    className="absolute bg-primary w-14 h-14 rounded-full items-center justify-center shadow-lg"
                    onPress={handleCreatePress}
                >
                    <Ionicons name="add" size={28} color="white" />
                </Pressable>
            )}

            <LockedSecretModal
                visible={showLockedModal}
                onClose={() => setShowLockedModal(false)}
            />
        </View>
    );
}
