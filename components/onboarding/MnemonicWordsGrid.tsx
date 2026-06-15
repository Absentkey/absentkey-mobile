import { Text, View } from "react-native";
export type MnemonicWordsGridProps = {
  words: string[];
};
export function MnemonicWordsGrid({ words }: MnemonicWordsGridProps) {
  return (
    <View
      className="bg-white rounded-xl"
      style={{
        padding: 16,
      }}
    >
      <View className="flex-row flex-wrap">
        {words.map((word, index) => (
          <View key={index} className="w-1/3 p-2">
            <View className="bg-primary/5 rounded-lg p-3">
              <Text className="text-primary text-xs font-semibold">
                {index + 1}
              </Text>
              <Text
                testID={`word-${index}`}
                className="text-text font-semibold"
              >
                {word}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
