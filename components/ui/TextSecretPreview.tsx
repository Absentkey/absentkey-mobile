/**
 * Preview component for plain text secrets (passwords, notes, etc.).
 * Renders selectable text in a scrollable container.
 */

import { Pressable, ScrollView, Text, View } from 'react-native';

interface TextSecretPreviewProps {
    content: string;
}

export function TextSecretPreview({ content }: TextSecretPreviewProps) {
    return (
        <View className="w-full">
            <ScrollView className="max-h-[300px]" nestedScrollEnabled>
                {/* Pressable wrapper enables text selection on Android */}
                <Pressable>
                    <Text className="text-text" selectable>
                        {content}
                    </Text>
                </Pressable>
            </ScrollView>
        </View>
    );
}
