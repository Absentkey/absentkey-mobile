import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

interface FullScreenErrorProps {
    error: string;
    onBack: () => void;
    backLabel: string;
}

/**
 * Full-screen error state with warning icon, message, and a "Go Back" button.
 */
export function FullScreenError({ error, onBack, backLabel }: FullScreenErrorProps) {
    return (
        <View className="flex-1 bg-background items-center justify-center p-6">
            <Ionicons name="warning-outline" size={48} color="#EF4444" />
            <Text className="text-red-500 text-center mt-4 mb-4">{error}</Text>
            <Pressable
                className="bg-primary px-6 py-3 rounded-xl"
                onPress={onBack}
            >
                <Text className="text-white font-semibold">{backLabel}</Text>
            </Pressable>
        </View>
    );
}
