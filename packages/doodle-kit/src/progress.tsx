import { type StyleProp, View, type ViewStyle } from "react-native";

import { useDoodleTheme } from "./context";
import { clampProgress } from "./styles";
import { DoodleSurface } from "./surface";
import type { DoodleToneName } from "./theme";

export type DoodleProgressProps = {
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
  tone?: DoodleToneName;
  /** De 0 à 1. */
  value: number;
};

export function DoodleProgress({ accessibilityLabel, style, tone, value }: DoodleProgressProps) {
  const theme = useDoodleTheme();
  const ratio = clampProgress(value);
  const fill = tone ? theme.colors.tones[tone].fill : theme.colors.accent;

  return (
    <View
      aria-label={accessibilityLabel}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={Math.round(ratio * 100)}
      role="progressbar"
      style={style}>
      <DoodleSurface fill={theme.colors.surface} fillStyle="solid" radius="pill" seed={53} style={{ height: 24, justifyContent: "center", paddingHorizontal: 4 }}>
        {ratio > 0 ? <DoodleSurface fill={fill} radius="pill" seed={59} stroke={null} style={{ height: 16, width: `${Math.max(6, ratio * 100)}%` }} /> : null}
      </DoodleSurface>
    </View>
  );
}
