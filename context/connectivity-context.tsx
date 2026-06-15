import { setOfflineState } from "@/lib/connectivity";
import { env } from "@/lib/env";
import NetInfo from "@react-native-community/netinfo";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
NetInfo.configure({
  reachabilityUrl: env.API_URL.replace(/\/api\/v1\/?$/, "") + "/health",
  reachabilityMethod: "GET",
  reachabilityTest: (response) => Promise.resolve(response.status === 200),
});
interface ConnectivityContextValue {
  isOffline: boolean;
}
const ConnectivityContext = createContext<ConnectivityContextValue>({
  isOffline: false,
});
export function ConnectivityProvider({ children }: { children: ReactNode }) {
  const [isOffline, setIsOffline] = useState(false);
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const offline = state.isInternetReachable === false;
      setIsOffline((prev) => (prev === offline ? prev : offline));
      setOfflineState(offline);
    });
    return () => {
      unsubscribe();
    };
  }, []);
  return (
    <ConnectivityContext.Provider
      value={{
        isOffline,
      }}
    >
      {children}
    </ConnectivityContext.Provider>
  );
}
export function useConnectivity(): ConnectivityContextValue {
  return useContext(ConnectivityContext);
}
