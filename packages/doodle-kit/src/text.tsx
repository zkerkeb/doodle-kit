import { useCallback } from "react";
import { type StyleProp, Text, type TextProps, type TextStyle, View, type ViewStyle } from "react-native";

import { useDoodleInk, useDoodleTheme } from "./context";
import { seedFrom, underlineHeight, underlinePaths } from "./sketch";
import { SketchLayer } from "./sketch-layer";

const BODY_SIZES = { body: 17, label: 16, small: 13 } as const;
const TITLE_SIZES = { lg: 28, md: 21, sm: 17, xl: 38 } as const;

export type DoodleTextProps = Omit<TextProps, "style"> & {
  bold?: boolean;
  color?: string;
  muted?: boolean;
  style?: StyleProp<TextStyle>;
  variant?: keyof typeof BODY_SIZES;
};

/** Texte courant, dans l'écriture bâton du thème. */
export function DoodleText({ bold = false, color, muted = false, style, variant = "body", ...rest }: DoodleTextProps) {
  const theme = useDoodleTheme();
  const local = useDoodleInk();
  const fontSize = Math.round(BODY_SIZES[variant] * theme.fonts.bodyScale);

  return (
    <Text
      {...rest}
      style={[
        {
          color: color ?? (muted ? local.muted : local.ink),
          fontFamily: bold ? theme.fonts.bold : theme.fonts.body,
          fontSize,
          lineHeight: Math.round(fontSize * 1.3)
        },
        style
      ]}
    />
  );
}

export type DoodleTitleProps = {
  children: string;
  color?: string;
  size?: keyof typeof TITLE_SIZES;
  style?: StyleProp<ViewStyle>;
  /** Souligne le titre à la manière du thème : stylo rouge, feutre, coup de pinceau, craie. */
  underline?: boolean;
};

/** Titre manuscrit. */
export function DoodleTitle({ children, color, size = "lg", style, underline = false }: DoodleTitleProps) {
  const theme = useDoodleTheme();
  const local = useDoodleInk();
  const fontSize = Math.round(TITLE_SIZES[size] * theme.fonts.titleScale);
  const brush = theme.underline === "brush";
  const lineHeight = underlineHeight(theme);
  const seed = seedFrom(children, 5);

  const build = useCallback((width: number) => underlinePaths(theme, { color: theme.colors.mark, seed, width }), [seed, theme]);

  return (
    <View style={[{ alignSelf: "flex-start", maxWidth: "100%" }, style]}>
      {underline ? (
        // Le coup de pinceau passe derrière le texte ; les autres soulignés restent dessous.
        <View style={{ bottom: brush ? fontSize * 0.12 : 0, height: lineHeight, left: brush ? -6 : 0, position: "absolute", right: brush ? -6 : 0 }}>
          <SketchLayer build={build} />
        </View>
      ) : null}
      <Text
        role="heading"
        style={{
          color: color ?? local.ink,
          fontFamily: theme.fonts.title,
          fontSize,
          lineHeight: Math.round(fontSize * theme.fonts.titleLeading),
          paddingBottom: underline && !brush ? lineHeight : 0
        }}>
        {children}
      </Text>
    </View>
  );
}
