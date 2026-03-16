import { Stack } from 'expo-router';
import { UpdateErrorFallback } from '@/components/UpdateErrorFallback';

export function ErrorBoundary({ error, retry }: { error: Error; retry: () => void }) {
  return <UpdateErrorFallback error={error} retry={retry} />;
}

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
            <Stack.Screen name="paywall" options={{ headerShown: false }} />
        </Stack>
    );
}
