import { type SecretMetadata } from '@/lib/api/core';
import { createContext, useCallback, useContext, useState, type ReactNode, type SetStateAction } from 'react';

interface SecretsContextType {
    // Secrets list state
    secrets: SecretMetadata[];
    setSecrets: (action: SetStateAction<SecretMetadata[]>) => void;

    // Optimistic operations
    optimisticDelete: (id: string) => SecretMetadata | undefined;
    rollbackDelete: (secret: SecretMetadata) => void;
    optimisticAdd: (secret: SecretMetadata) => void;
    optimisticUpdate: (id: string, updates: Partial<SecretMetadata>) => SecretMetadata | undefined;
    rollbackUpdate: (original: SecretMetadata) => void;

    // Track optimistically deleted IDs (to filter them from API responses)
    pendingDeleteIds: Set<string>;
    clearPendingDelete: (id: string) => void;

    // Pending shares count for banner
    pendingSharesCount: number;
    setPendingSharesCount: (count: number) => void;

    // Stale data flag — set by mutations, cleared after refetch
    needsRefresh: boolean;
    markNeedsRefresh: () => void;
    clearNeedsRefresh: () => void;

    clearSecrets: () => void;
}

const SecretsContext = createContext<SecretsContextType | undefined>(undefined);

export function useSecrets() {
    const context = useContext(SecretsContext);
    if (!context) {
        throw new Error('useSecrets must be used within a SecretsProvider');
    }
    return context;
}

export function SecretsProvider({ children }: { children: ReactNode }) {
    const [secrets, setSecrets] = useState<SecretMetadata[]>([]);
    const [pendingSharesCount, setPendingSharesCount] = useState(0);
    const [pendingDeleteIds, setPendingDeleteIds] = useState<Set<string>>(new Set());
    const [needsRefresh, setNeedsRefresh] = useState(false);

    const markNeedsRefresh = useCallback(() => setNeedsRefresh(true), []);
    const clearNeedsRefresh = useCallback(() => setNeedsRefresh(false), []);

    // Optimistically remove a secret, return the removed item for rollback
    // Also tracks the ID so API responses filter it out until deletion completes
    const optimisticDelete = useCallback((id: string): SecretMetadata | undefined => {
        let removed: SecretMetadata | undefined;
        setSecrets(prev => {
            removed = prev.find(s => s.id === id);
            return prev.filter(s => s.id !== id);
        });
        // Track pending delete to filter from API responses
        setPendingDeleteIds(prev => new Set(prev).add(id));
        setNeedsRefresh(true);
        return removed;
    }, []);

    // Clear a pending delete ID (call after successful API delete)
    const clearPendingDelete = useCallback((id: string) => {
        setPendingDeleteIds(prev => {
            const next = new Set(prev);
            next.delete(id);
            return next;
        });
    }, []);

    // Rollback a deleted secret (also removes from pending delete tracking)
    const rollbackDelete = useCallback((secret: SecretMetadata) => {
        // Remove from pending deletes
        setPendingDeleteIds(prev => {
            const next = new Set(prev);
            next.delete(secret.id);
            return next;
        });
        // Restore to list
        setSecrets(prev => {
            // Insert back in order by createdAt
            const newList = [...prev, secret];
            newList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            return newList;
        });
    }, []);

    // Optimistically add a new secret at the top
    const optimisticAdd = useCallback((secret: SecretMetadata) => {
        setSecrets(prev => [secret, ...prev]);
        setNeedsRefresh(true);
    }, []);

    // Optimistically update a secret, return original for rollback
    const optimisticUpdate = useCallback((id: string, updates: Partial<SecretMetadata>): SecretMetadata | undefined => {
        let original: SecretMetadata | undefined;
        setSecrets(prev => {
            return prev.map(s => {
                if (s.id === id) {
                    original = s;
                    return { ...s, ...updates };
                }
                return s;
            });
        });
        setNeedsRefresh(true);
        return original;
    }, []);

    // Rollback an updated secret to its original state
    const rollbackUpdate = useCallback((original: SecretMetadata) => {
        setSecrets(prev => prev.map(s => s.id === original.id ? original : s));
    }, []);

    const clearSecrets = useCallback(() => {
        setSecrets([]);
        setPendingSharesCount(0);
        setPendingDeleteIds(new Set());
        setNeedsRefresh(false);
    }, []);

    return (
        <SecretsContext.Provider
            value={{
                secrets,
                setSecrets,
                optimisticDelete,
                rollbackDelete,
                optimisticAdd,
                optimisticUpdate,
                rollbackUpdate,
                pendingDeleteIds,
                clearPendingDelete,
                pendingSharesCount,
                setPendingSharesCount,
                needsRefresh,
                markNeedsRefresh,
                clearNeedsRefresh,
                clearSecrets,
            }}
        >
            {children}
        </SecretsContext.Provider>
    );
}
