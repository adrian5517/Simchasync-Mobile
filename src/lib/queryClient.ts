import { QueryClient, onlineManager } from "@tanstack/react-query";

// Wire React Query to native network status. Lazily required: NetInfo's
// native module isn't in every installed build yet — this degrades to
// "assume online" instead of crashing on builds that predate it.
onlineManager.setEventListener((setOnline) => {
  try {
    const NetInfo = require("@react-native-community/netinfo").default as typeof import("@react-native-community/netinfo").default;
    return NetInfo.addEventListener((state) => setOnline(!!state.isConnected));
  } catch {
    setOnline(true);
    return () => {};
  }
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 min
      gcTime: 30 * 60 * 1000, // 30 min
      retry: 2,
      retryDelay: (n) => Math.min(1000 * 2 ** n, 30_000),
      networkMode: "offlineFirst",
    },
    mutations: {
      networkMode: "offlineFirst",
    },
  },
});
