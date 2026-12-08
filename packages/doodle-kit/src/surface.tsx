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
  /**
   * Accepte le gribouillis libre : si le thème le demande (`fill.loose`) et que la forme est colorée,
   * elle perd son contour et son coloriage déborde. Sans effet dans les autres thèmes.
   */
  loose?: boolean;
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

/**
 * Choisit la manière de colorier une surface. Une forme « vide » (couleur de surface) reste un aplat :
 * la hachurer en blanc brouillerait les lignes du papier. Une forme colorée qui accepte le gribouillis libre
 * le reçoit si le thème le demande, et perd alors contour, ombre et grain.
 */
export function surfaceManner(
  theme: DoodleTheme,
  { fill, fillStyle, loose }: { fill: string | null; fillStyle?: DoodleFillStyle; loose: boolean }
): { free: boolean; manner: DoodleFillStyle | undefined } {
  const blank = fill !== null && fill === theme.colors.surface;
  const free = loose && theme.fill.loose && fill !== null && !blank && fillStyle === undefined;
  return { free, manner: fillStyle ?? (blank ? "solid" : free ? "scrawl" : undefined) };
}

/** La brique de base : une forme crayonnée (ombre, remplissage, contour) qui entoure son contenu. */
export function DoodleSurface({
  children,
  dashed = false,
  fill = null,
  fillStyle,
  loose = false,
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
  const { free, manner } = surfaceManner(theme, { fill, fillStyle, loose });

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
        shadow: shadow && !free,
        stroke: free ? null : strokeColor,
        strokeWidth,
        width
      }),
    [dashed, fill, free, manner, pressed, radius, seed, shadow, strokeColor, strokeWidth, theme]
  );

  // Pas de grain sur un gribouillis libre : il dessinerait le rectangle que le crayon ne trace pas.
  const grained = theme.grain > 0 && fill !== null && !free && (manner ?? theme.fill.style) !== "solid";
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
