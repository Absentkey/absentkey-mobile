/**
 * Inline image preview with error fallback support.
 */

import { Image as ExpoImage } from 'expo-image';
import { View } from 'react-native';

interface ImagePreviewProps {
    fileUri: string;
    onError?: () => void;
}

export function ImagePreview({ fileUri, onError }: ImagePreviewProps) {
    return (
        <View className="bg-gray-100 rounded-xl overflow-hidden">
            <ExpoImage
                source={{ uri: fileUri }}
                style={{ width: '100%', minHeight: 200, maxHeight: 400 }}
                contentFit="contain"
                contentPosition="center"
                onError={onError}
            />
        </View>
    );
}
