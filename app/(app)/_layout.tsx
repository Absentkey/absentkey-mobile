import { Stack } from 'expo-router';

export default function AppLayout() {
    return (
        <Stack
            screenOptions={{
                headerStyle: { backgroundColor: '#FFFFFF' },
                headerTintColor: '#1E3A5F',
                headerShadowVisible: false,
            }}
        >
            <Stack.Screen name="secrets" options={{ headerShown: false }} />
            <Stack.Screen name="open" options={{ headerShown: false }} />
            <Stack.Screen name="paywall" options={{ headerShown: false }} />
        </Stack>
    );
}
