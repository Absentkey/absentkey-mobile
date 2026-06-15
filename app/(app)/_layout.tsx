import { UpdateErrorFallback } from "@/components/UpdateErrorFallback";
import { COLORS } from "@/constants/theme-colors";
import { Stack } from "expo-router";
export function ErrorBoundary({
  error,
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  return <UpdateErrorFallback error={error} retry={retry} />;
}
export default function AppLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: COLORS.background,
        },
      }}
    >
      <Stack.Screen name="secrets" />
      <Stack.Screen name="paywall" />
      <Stack.Screen name="upgrade" />
      <Stack.Screen
        name="key-conflict"
        options={{
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="name"
        options={{
          gestureEnabled: false,
        }}
      />
    </Stack>
  );
}
