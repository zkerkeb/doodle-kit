import type { StyleProp, ViewStyle } from "react-native";

import { useDoodleTheme } from "./context";
import { DoodleSurface } from "./surface";
import { DoodleText } from "./text";
import type { DoodleToneName } from "./theme";

export type DoodleBadgeProps = {
  /** Nom lu par les lecteurs d'écran, par exemple « 3 grilles à faire ». */
  accessibilityLabel?: string;
  count: number;
  /** Au-delà, affiche « 99+ ». */
  max?: number;
  style?: StyleProp<ViewStyle>;
  tone?: DoodleToneName;
};

/** Texte affiché par un compteur : rien à zéro, le nombre, ou le plafond suivi de « + ». */
export function badgeText(count: number, max: number): string | null {
  if (!Number.isFinite(count) || count <= 0) {
    return null;
  }
  const whole = Math.floor(count);
  return whole > max ? `${max}+` : String(whole);
}

/** Petit compteur. Ne s'affiche pas quand il n'y a rien à compter. */
export function DoodleBadge({ accessibilityLabel, count, max = 99, style, tone = "pink" }: DoodleBadgeProps) {
  const theme = useDoodleTheme();
  const text = badgeText(count, max);
  const colors = theme.colors.tones[tone];

  if (text === null) {
    return null;
  }

  return (
    <DoodleSurface
      fill={colors.fill}
      loose
      radius="pill"
      seed={101}
      style={[{ alignItems: "center", alignSelf: "flex-start", height: 24, justifyContent: "center", minWidth: 24, paddingHorizontal: 7 }, style]}>
      <DoodleText aria-label={accessibilityLabel} bold color={colors.ink} variant="small">
        {text}
      </DoodleText>
    </DoodleSurface>
  );
}
