import { type ReactNode, useCallback } from "react";
import { Image, type StyleProp, StyleSheet, View, type ViewProps, type ViewStyle } from "react-native";

import grainDark from "./assets/grain-dark.png";
import grainLight from "./assets/grain-light.png";
import { useDoodleTheme } from "./context";
import { surfacePaths } from "./sketch";
import { SketchLayer } from "./sketch-layer";
import type { DoodleFillStyle, DoodleTheme } from "./theme";

export type DoodleRadius = "sm" | "md" | "lg" | "pill" | number;

/** Ce qu'une surface transmet à sa vue : nom et rôle pour les lecteurs d'écran, repère de test. */
type SurfaceViewProps = Pick<ViewProps, "aria-label" | "aria-modal" | "role" | "testID">;

export type DoodleSurfaceProps = SurfaceViewProps & {
  children?: ReactNode;
  dashed?: boolean;
  /** Couleur de remplissage ; absent ou `null` : forme vide. */
  fill?: string | null;
  fillStyle?: DoodleFillStyle;
  pressed?: boolean;
  radius?: DoodleRadius;
  seed?: number;
  shadow?: boolean;
  /** Couleur du contour ; `null` pour ne pas en tracer. Par défaut l'encre du thème. */
  stroke?: string | null;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
};

export function resolveRadius(theme: DoodleTheme, radius: DoodleRadius, height: number): number {
  if (radius === "pill") {
    return height / 2;
  }
  return typeof radius === "number" ? radius : theme.radius[radius];
}

/** La brique de base : une forme crayonnée (ombre, remplissage, contour) qui entoure son contenu. */
export function DoodleSurface({
  children,
  dashed = false,
  fill = null,
  fillStyle,
  pressed = false,
  radius = "md",
  seed = 1,
  shadow = false,
  stroke,
  strokeWidth,
  style,
  ...viewProps
}: DoodleSurfaceProps) {
  const theme = useDoodleTheme();
  const strokeColor = stroke === undefined ? theme.colors.ink : stroke;
  // Une forme « vide » (couleur de surface) reste un aplat : la hachurer en blanc brouillerait les lignes du papier.
  const manner = fillStyle ?? (fill !== null && fill === theme.colors.surface ? "solid" : undefined);

  const build = useCallback(
    (width: number, height: number) =>
      surfacePaths(theme, {
        dashed,
        fill,
        fillStyle: manner,
        height,
        pressed,
        radius: resolveRadius(theme, radius, height),
        seed,
        shadow,
        stroke: strokeColor,
        strokeWidth,
        width
      }),
    [dashed, fill, manner, pressed, radius, seed, shadow, strokeColor, strokeWidth, theme]
  );

  const grained = theme.grain > 0 && fill !== null && (manner ?? theme.fill.style) !== "solid";
  const cornerRadius = radius === "pill" ? 999 : typeof radius === "number" ? radius : theme.radius[radius];

  return (
    <View {...viewProps} style={style}>
      <SketchLayer build={build} />
      {grained ? (
        <View style={[StyleSheet.absoluteFill, styles.grain, { borderRadius: cornerRadius, opacity: theme.grain }]}>
          <Image resizeMode="repeat" source={theme.scheme === "dark" ? grainDark : grainLight} style={styles.tile} />
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  grain: { overflow: "hidden", pointerEvents: "none" },
  tile: { height: "100%", width: "100%" }
});
