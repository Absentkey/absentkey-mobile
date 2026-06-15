import { COLORS } from "@/constants/theme-colors";
import { StyleSheet } from "react-native";
export const glassStyle = StyleSheet.create({
  glass: {
    backgroundColor: "rgba(255,255,255,0.9)",
    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
}).glass;
