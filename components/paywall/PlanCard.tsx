import * as Haptics from 'expo-haptics';
import { Pressable, Text, View } from 'react-native';

interface PlanCardProps {
    testID?: string;
    title: string;
    price?: string;
    period: string;
    badge?: string;
    selected: boolean;
    onSelect: () => void;
}

export function PlanCard({
    testID,
    title,
    price,
    period,
    badge,
    selected,
    onSelect,
}: PlanCardProps) {
    const handleSelect = () => {
        Haptics.selectionAsync();
        onSelect();
    };

    return (
        <Pressable
            testID={testID}
            onPress={handleSelect}
            accessibilityRole="radio"
            accessibilityLabel={`${title} ${price || ''} ${period}${badge ? `, ${badge}` : ''}`}
            accessibilityState={{ selected }}
            className={`flex-1 rounded-xl p-4 border-2 ${
                selected ? 'border-primary bg-primary/5' : 'border-gray-200 bg-white'
            }`}
        >
            {badge && (
                <View className="absolute -top-2 right-2 bg-primary px-2 py-0.5 rounded-full">
                    <Text className="text-white text-xs font-medium">{badge}</Text>
                </View>
            )}
            <Text className="text-text font-semibold mb-1">{title}</Text>
            {price ? (
                <Text
                    testID={testID ? `${testID}-price` : undefined}
                    className="text-text text-xl font-bold"
                >
                    {price}
                </Text>
            ) : (
                <View
                    testID={testID ? `${testID}-loading` : undefined}
                    className="h-7 w-16 bg-gray-200 rounded animate-pulse"
                />
            )}
            <Text className="text-text-secondary text-sm">{period}</Text>
        </Pressable>
    );
}
