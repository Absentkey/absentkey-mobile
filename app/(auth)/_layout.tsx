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
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: COLORS.background,
        },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="create-vault" />
      <Stack.Screen name="vault-ready" />
      <Stack.Screen name="welcome-back" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="reset-password" />
    </Stack>
  );
}
