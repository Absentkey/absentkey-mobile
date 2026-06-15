import { Text, type TextProps } from "react-native";
export function BrandMark({ style, ...props }: Omit<TextProps, "children">) {
  return (
    <Text
      {...props}
      className="text-[12px] font-sans-bold text-text-secondary uppercase"
      style={[
        {
          letterSpacing: 4,
        },
        style,
      ]}
    >
      AbsentKey
    </Text>
  );
}
