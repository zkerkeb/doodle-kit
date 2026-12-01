import { useEffect, useMemo, useState } from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";

import { useDoodleInk, useDoodleTheme } from "./context";
import { ICON_BOX, iconStrokeWidth } from "./icons";
import { generator, toSketchPaths } from "./sketch";
import { SketchSvg } from "./sketch-layer";
import { useReduceMotion } from "./use-reduce-motion";

const FRAMES = 8;
const FRAME_MS = 110;

export type DoodleSpinnerProps = {
  accessibilityLabel?: string;
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Indicateur d'attente : un arc redessiné image par image, comme un dessin animé au crayon.
 * Reste immobile quand le système demande de réduire les animations.
 */
export function DoodleSpinner({ accessibilityLabel = "Chargement", color, size = 24, style }: DoodleSpinnerProps) {
  const theme = useDoodleTheme();
  const local = useDoodleInk();
  const reduced = useReduceMotion();
  const [frame, setFrame] = useState(0);
  const tint = color ?? local.ink;

  useEffect(() => {
    if (reduced) {
      return undefined;
    }
    const timer = setInterval(() => setFrame((current) => (current + 1) % FRAMES), FRAME_MS);
    return () => clearInterval(timer);
  }, [reduced]);

  const paths = useMemo(
    () =>
      toSketchPaths(
        generator.path("M 12 3.5 A 8.5 8.5 0 1 1 3.5 12", {
          disableMultiStroke: true,
          roughness: Math.min(0.9, theme.stroke.roughness * 0.6),
          // La graine change à chaque image : le trait « bout » au lieu de tourner d'un bloc.
          seed: 83 + (frame % 3),
          stroke: tint,
          strokeWidth: (iconStrokeWidth(theme, size) * ICON_BOX) / size
        }),
        1
      ),
    [frame, size, theme, tint]
  );

  return (
    <View aria-busy aria-label={accessibilityLabel} role="progressbar" style={[{ height: size, transform: [{ rotate: `${(frame * 360) / FRAMES}deg` }], width: size }, style]}>
      <SketchSvg height={size} paths={paths} viewBox={`0 0 ${ICON_BOX} ${ICON_BOX}`} width={size} />
    </View>
  );
}
