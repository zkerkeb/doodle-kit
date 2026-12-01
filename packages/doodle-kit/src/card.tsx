import { type ReactNode, useCallback } from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";

import { DoodleInkProvider, useDoodleTheme } from "./context";
import { surfacePaths } from "./sketch";
import { SketchLayer } from "./sketch-layer";
import { resolveTone } from "./styles";
import { DoodleSurface } from "./surface";
import type { DoodleToneName } from "./theme";

export type DoodleCardProps = {
  children: ReactNode;
  seed?: number;
  style?: StyleProp<ViewStyle>;
  /** Fixe la carte avec un morceau de ruban adhésif. */
  taped?: boolean;
  tone?: DoodleToneName;
  /** `note` : un pense-bête aux coins vifs, légèrement de travers. */
  variant?: "plain" | "note";
};

export function DoodleCard({ children, seed = 23, style, taped = false, tone, variant = "plain" }: DoodleCardProps) {
  const theme = useDoodleTheme();
  const note = variant === "note";
  const toned = tone ?? (note ? "yellow" : undefined);
  const colors = resolveTone(theme, toned);

  const buildTape = useCallback(
    (width: number, height: number) =>
      surfacePaths(theme, {
        fill: theme.scheme === "dark" ? "#FFFFFF" : "#DCE3EA",
        fillStyle: "solid",
        height,
        radius: 1,
        seed: seed + 2,
        stroke: theme.colors.inkMuted,
        strokeWidth: 0.8,
        width
      }),
    [seed, theme]
  );

  return (
    <DoodleSurface
      fill={colors.fill}
      radius={note ? 2 : "lg"}
      seed={seed}
      shadow
      style={[{ gap: 12, padding: 16, transform: note ? [{ rotate: "-0.8deg" }] : undefined }, style]}>
      {taped ? (
        <View style={{ alignSelf: "center", height: 22, opacity: theme.scheme === "dark" ? 0.35 : 0.75, position: "absolute", top: -11, transform: [{ rotate: "-5deg" }], width: 70 }}>
          <SketchLayer build={buildTape} />
        </View>
      ) : null}
      <DoodleInkProvider ink={toned ? colors.ink : null}>{children}</DoodleInkProvider>
    </DoodleSurface>
  );
}
