import { useMemo } from "react";
import { Platform, type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";

import { SKETCH_BLEED, type SketchPath } from "./sketch";
import { useMeasuredSize } from "./use-measured-size";

type SketchLayerProps = {
  /** Reçoit la taille mesurée du parent et rend les tracés. À stabiliser avec `useCallback`. */
  build: (width: number, height: number) => SketchPath[];
};

/**
 * Calque de dessin qui épouse son parent. Il se mesure, puis trace dans un SVG
 * un peu plus grand que lui pour que les traits puissent déborder.
 */
export function SketchLayer({ build }: SketchLayerProps) {
  const { onLayout, ref, size } = useMeasuredSize();
  const paths = useMemo(() => (size ? build(size.width, size.height) : []), [build, size]);

  return (
    <View onLayout={onLayout} ref={ref} style={[StyleSheet.absoluteFill, styles.layer]}>
      {size && size.width > 0 && size.height > 0 ? (
        <SketchSvg height={size.height + SKETCH_BLEED * 2} paths={paths} style={styles.canvas} width={size.width + SKETCH_BLEED * 2} />
      ) : null}
    </View>
  );
}

type SketchSvgProps = {
  height: number;
  /** Nom lu par les lecteurs d'écran ; sans lui le dessin est décoratif et ignoré. */
  label?: string;
  paths: SketchPath[];
  style?: StyleProp<ViewStyle>;
  /** Repère des tracés quand il diffère de la taille affichée (icônes dessinées sur 24 unités). */
  viewBox?: string;
  width: number;
};

/** Pose des tracés déjà calculés dans un SVG de taille connue. */
export function SketchSvg({ height, label, paths, style, viewBox, width }: SketchSvgProps) {
  return (
    <Svg
      {...accessibilityProps(label)}
      height={height}
      // Sur le web, un SVG sans position passerait sous le calque de dessin de la surface qui le contient.
      style={[styles.inline, style]}
      viewBox={viewBox}
      width={width}>
      {paths.map((path, index) => (
        <Path
          d={path.d}
          fill={path.fill}
          // La clé change avec le pointillé : en natif, un tracé réutilisé garderait celui du rendu précédent.
          key={path.dash ? `${index}-pointille` : index}
          opacity={path.opacity}
          stroke={path.stroke}
          strokeDasharray={path.dash}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={path.strokeWidth}
        />
      ))}
    </Svg>
  );
}

/** Chaque plateforme a ses propres attributs pour dire « image nommée » ou « décor à ignorer ». */
function accessibilityProps(label: string | undefined) {
  if (Platform.OS === "web") {
    return label ? { "aria-label": label, role: "img" as const } : { "aria-hidden": true };
  }
  return label
    ? { accessibilityLabel: label, accessibilityRole: "image" as const, accessible: true }
    : { accessibilityElementsHidden: true, accessible: false, importantForAccessibility: "no-hide-descendants" as const };
}

const styles = StyleSheet.create({
  canvas: { left: -SKETCH_BLEED, position: "absolute", top: -SKETCH_BLEED },
  inline: { position: "relative" },
  layer: { pointerEvents: "none" }
});
