import type { StyleProp, ViewStyle } from "react-native";

import { useDoodleTheme } from "./context";
import { seedFrom } from "./sketch";
import { resolveTone } from "./styles";
import { DoodleSurface } from "./surface";
import { DoodleText } from "./text";
import type { DoodleToneName } from "./theme";

export type DoodleLetterTileProps = {
  letter: string;
  /** Position dans le mot : évite que deux lettres identiques aient le même tremblé. */
  index?: number;
  size?: number;
  style?: StyleProp<ViewStyle>;
  tone?: DoodleToneName;
};

export function DoodleLetterTile({ index = 0, letter, size = 46, style, tone }: DoodleLetterTileProps) {
  const theme = useDoodleTheme();
  const colors = resolveTone(theme, tone);

  return (
    <DoodleSurface
      fill={colors.fill}
      radius="sm"
      seed={seedFrom(letter, 37 + index)}
      shadow
      strokeWidth={tone ? theme.stroke.bold : theme.stroke.width}
      style={[{ alignItems: "center", height: size, justifyContent: "center", width: size }, style]}>
      <DoodleText bold color={colors.ink} style={{ fontSize: Math.round(size * 0.52 * theme.fonts.bodyScale), lineHeight: Math.round(size * 0.74) }}>
        {letter.toUpperCase()}
      </DoodleText>
    </DoodleSurface>
  );
}
