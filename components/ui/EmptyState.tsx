import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

interface EmptyStateAction {
    label: string;
    onPress: () => void;
    icon?: keyof typeof Ionicons.glyphMap;
    testID?: string;
}

interface EmptyStateProps {
    icon: keyof typeof Ionicons.glyphMap;
    iconColor?: string;
    title: string;
    subtitle?: string;
    action?: EmptyStateAction;
}

/**
 * Centered empty state for list screens.
 * Shows an icon, title, optional subtitle, and optional action button.
 */
export function EmptyState({ icon, iconColor = '#9CA3AF', title, subtitle, action }: EmptyStateProps) {
    return (
        <View className="items-center justify-center py-12 px-6">
            <Ionicons name={icon} size={48} color={iconColor} />
            <Text className="text-lg font-semibold text-text-secondary mt-4 text-center">
                {title}
            </Text>
            {subtitle && (
                <Text className="text-text-secondary text-center mt-2">
                    {subtitle}
                </Text>
            )}
            {action && (
                <Pressable
                    testID={action.testID}
                    className="mt-6 bg-primary px-6 py-3 rounded-xl flex-row items-center"
                    onPress={action.onPress}
                >
                    {action.icon && (
                        <Ionicons name={action.icon} size={18} color="white" />
                    )}
                    <Text className={`text-white font-semibold ${action.icon ? 'ml-2' : ''}`}>
                        {action.label}
                    </Text>
                </Pressable>
            )}
        </View>
    );
}
