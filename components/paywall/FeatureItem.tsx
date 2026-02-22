import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

interface FeatureItemProps {
    icon: keyof typeof Ionicons.glyphMap;
    text: string;
}

export function FeatureItem({ icon, text }: FeatureItemProps) {
    return (
        <View className="flex-row items-center gap-3 mb-3">
            <View className="w-8 h-8 rounded-full bg-primary/10 items-center justify-center">
                <Ionicons name={icon} size={16} color="#1E3A5F" />
            </View>
            <Text className="text-text text-base flex-1">{text}</Text>
        </View>
    );
}
