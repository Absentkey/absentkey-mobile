import { ActivityIndicator, Text, View } from 'react-native';

interface FullScreenLoaderProps {
    label?: string;
}

/**
 * Full-screen centered loading indicator on the standard background.
 */
export function FullScreenLoader({ label }: FullScreenLoaderProps) {
    return (
        <View className="flex-1 bg-background items-center justify-center">
            <ActivityIndicator size="large" color="#1E3A5F" />
            {label && (
                <Text className="text-text-secondary mt-4">{label}</Text>
            )}
        </View>
    );
}
