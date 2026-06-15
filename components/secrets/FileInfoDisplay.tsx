import { FileTypeBadge } from "@/components/ui/FileTypeBadge";
import { Text, View } from "react-native";
interface FileInfoDisplayProps {
  extension: string | null;
  label: string;
  showExtension?: boolean;
}
export function FileInfoDisplay({
  extension,
  label,
  showExtension = true,
}: FileInfoDisplayProps) {
  return (
    <View className="items-center">
      <FileTypeBadge extension={extension} variant="icon" size="lg" />
      <Text className="text-text font-semibold mt-3">{label}</Text>
      {showExtension && extension ? (
        <Text className="text-text-secondary text-sm mt-1">
          {extension.toUpperCase()}
        </Text>
      ) : null}
    </View>
  );
}
