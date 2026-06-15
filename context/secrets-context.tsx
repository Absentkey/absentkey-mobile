import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
interface SecretsContextType {
  pendingSharesCount: number;
  setPendingSharesCount: (count: number) => void;
  needsRefresh: boolean;
  markNeedsRefresh: () => void;
  clearNeedsRefresh: () => void;
  clearSecrets: () => void;
}
const SecretsContext = createContext<SecretsContextType | undefined>(undefined);
export function useSecrets() {
  const context = useContext(SecretsContext);
  if (!context) {
    throw new Error("useSecrets must be used within a SecretsProvider");
  }
  return context;
}
export function SecretsProvider({ children }: { children: ReactNode }) {
  const [pendingSharesCount, setPendingSharesCount] = useState(0);
  const [needsRefresh, setNeedsRefresh] = useState(false);
  const markNeedsRefresh = useCallback(() => setNeedsRefresh(true), []);
  const clearNeedsRefresh = useCallback(() => setNeedsRefresh(false), []);
  const clearSecrets = useCallback(() => {
    setPendingSharesCount(0);
    setNeedsRefresh(false);
  }, []);
  return (
    <SecretsContext.Provider
      value={{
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
