import { COLORS } from "@/constants/theme-colors";
import { Stack } from "expo-router";
export default function SecretsLayout() {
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
      <Stack.Screen
        name="create"
        options={{
          presentation: "modal",
        }}
      />
      <Stack.Screen name="[id]" />
      <Stack.Screen
        name="recover"
        options={{
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="create-key"
        options={{
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="edit"
        options={{
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="add-recipient"
        options={{
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="complete-sharing"
        options={{
          presentation: "modal",
        }}
      />
      <Stack.Screen name="settings" />
      <Stack.Screen name="delete-account" />
    </Stack>
  );
}
