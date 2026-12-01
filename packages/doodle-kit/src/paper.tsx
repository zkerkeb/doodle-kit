import { type ReactNode, useMemo } from "react";
import { Image, type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";

import grainDark from "./assets/grain-dark.png";
import grainLight from "./assets/grain-light.png";
import { useDoodleTheme } from "./context";
import { rulingPaths } from "./sketch";
import { useMeasuredSize } from "./use-measured-size";

/** Position de la marge rouge du cahier, depuis le bord gauche. */
export const PAPER_MARGIN_X = 18;

export type DoodlePaperProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Le support : réglure Seyès et marge rouge, feuille lignée, papier à grain ou tableau noir.
 * À placer autour du contenu qui défile, pour que les lignes suivent la page.
 */
export function DoodlePaper({ children, style }: DoodlePaperProps) {
  const theme = useDoodleTheme();
  const { onLayout, ref, size } = useMeasuredSize();
  const ruled = theme.paper === "seyes" || theme.paper === "lined";

  const ruling = useMemo(
    () => (ruled && size ? rulingPaths(theme.paper === "seyes" ? "seyes" : "lined", size.width, size.height, PAPER_MARGIN_X) : null),
    [ruled, size, theme.paper]
  );

  return (
    <View onLayout={onLayout} ref={ref} style={[{ backgroundColor: theme.colors.paper }, style]}>
      {ruling && size ? (
        <Svg height={size.height} style={[StyleSheet.absoluteFill, styles.passive]} width={size.width}>
          {ruling.light ? <Path d={ruling.light} stroke={theme.colors.rule} strokeWidth={1} /> : null}
          {ruling.strong ? <Path d={ruling.strong} stroke={theme.colors.ruleStrong} strokeWidth={1} /> : null}
          {ruling.margin ? <Path d={ruling.margin} stroke={theme.colors.margin} strokeWidth={1.4} /> : null}
        </Svg>
      ) : null}
      {theme.paper === "grain" || theme.paper === "board" ? (
        <View style={[StyleSheet.absoluteFill, styles.passive, { opacity: theme.paper === "board" ? 0.09 : 0.07 }]}>
          <Image resizeMode="repeat" source={theme.paper === "board" ? grainLight : grainDark} style={styles.tile} />
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  passive: { pointerEvents: "none" },
  tile: { height: "100%", width: "100%" }
});
