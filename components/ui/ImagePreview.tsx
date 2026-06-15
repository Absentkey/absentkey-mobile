import { COLORS } from "@/constants/theme-colors";
import { Image as ExpoImage } from "expo-image";
import { useState } from "react";
import { LayoutChangeEvent, StyleSheet, View } from "react-native";
import Gallery from "react-native-awesome-gallery";
import { FloatingShareButton } from "./FloatingShareButton";
interface ImagePreviewProps {
  fileUri: string;
  onError?: () => void;
  onExport?: () => void;
}
export function ImagePreview({
  fileUri,
  onError,
  onExport,
}: ImagePreviewProps) {
  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setDimensions({
        width,
        height,
      });
    }
  };
  return (
    <View style={styles.container} onLayout={handleLayout}>
      {dimensions && (
        <Gallery
          data={[
            {
              uri: fileUri,
            },
          ]}
          renderItem={({ item, setImageDimensions }) => (
            <ExpoImage
              source={{
                uri: item.uri,
              }}
              style={StyleSheet.absoluteFillObject}
              contentFit="contain"
              onLoad={(e) => {
                const { width, height } = e.source;
                setImageDimensions({
                  width,
                  height,
                });
              }}
              onError={onError}
            />
          )}
          keyExtractor={(_item, index) => String(index)}
          disableSwipeUp
          style={styles.gallery}
          containerDimensions={dimensions}
        />
      )}
      {onExport && <FloatingShareButton onPress={onExport} />}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    overflow: "hidden",
  },
  gallery: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
