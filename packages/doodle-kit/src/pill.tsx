import type { StyleProp, ViewStyle } from "react-native";

import { useDoodleTheme } from "./context";
import { seedFrom } from "./sketch";
import { resolveTone } from "./styles";
import { DoodleSurface } from "./surface";
import { DoodleText } from "./text";
import type { DoodleToneName } from "./theme";

export type DoodlePillProps = {
  label: string;
  style?: StyleProp<ViewStyle>;
  tone?: DoodleToneName;
};

export function DoodlePill({ label, style, tone }: DoodlePillProps) {
  const theme = useDoodleTheme();
  const colors = resolveTone(theme, tone);

  return (
    <DoodleSurface
      fill={colors.fill}
      loose
      radius="pill"
      seed={seedFrom(label, 29)}
      style={[{ alignItems: "center", alignSelf: "flex-start", justifyContent: "center", minHeight: 32, paddingHorizontal: 13 }, style]}>
      <DoodleText bold color={colors.ink} numberOfLines={1} variant="label">
        {label}
      </DoodleText>
    </DoodleSurface>
  );
}
