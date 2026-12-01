import { useCallback } from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";

import { useDoodleTheme } from "./context";
import { linePaths, SKETCH_BLEED } from "./sketch";
import { SketchLayer } from "./sketch-layer";

export type DoodleDividerProps = {
  seed?: number;
  style?: StyleProp<ViewStyle>;
};

/** Trait de séparation tracé à la main. */
export function DoodleDivider({ seed = 71, style }: DoodleDividerProps) {
  const theme = useDoodleTheme();
  const build = useCallback(
    (width: number) => linePaths(theme, SKETCH_BLEED, SKETCH_BLEED + 1, SKETCH_BLEED + width, SKETCH_BLEED + 1, seed, theme.colors.inkMuted, theme.stroke.width * 0.8),
    [seed, theme]
  );

  return (
    <View style={[{ alignSelf: "stretch", height: 2 }, style]}>
      <SketchLayer build={build} />
    </View>
  );
}
