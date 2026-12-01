import { useMemo } from "react";
import type { StyleProp, ViewStyle } from "react-native";

import { useDoodleInk, useDoodleTheme } from "./context";
import { type DoodleIconName, ICON_BOX, iconPaths } from "./icons";
import { seedFrom } from "./sketch";
import { SketchSvg } from "./sketch-layer";

export type DoodleIconProps = {
  /** À donner quand l'icône porte seule une information ; sinon elle est ignorée des lecteurs d'écran. */
  accessibilityLabel?: string;
  color?: string;
  filled?: boolean;
  name: DoodleIconName;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/** Icône tracée à la main, au trait du thème. */
export function DoodleIcon({ accessibilityLabel, color, filled = false, name, size = 22, style }: DoodleIconProps) {
  const theme = useDoodleTheme();
  const local = useDoodleInk();
  const tint = color ?? local.ink;
  const paths = useMemo(() => iconPaths(theme, { color: tint, filled, name, seed: seedFrom(name, 79), size }), [filled, name, size, theme, tint]);

  return <SketchSvg height={size} label={accessibilityLabel} paths={paths} style={style} viewBox={`0 0 ${ICON_BOX} ${ICON_BOX}`} width={size} />;
}
