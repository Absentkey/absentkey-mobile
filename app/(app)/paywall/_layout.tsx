import { COLORS } from "@/constants/theme-colors";
import { Stack } from "expo-router";
export default function PaywallLayout() {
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
      <Stack.Screen name="success" />
      <Stack.Screen name="error" />
    </Stack>
  );
}
