import { useState } from "react";
import { Platform, type StyleProp, TextInput, type TextInputProps, type TextStyle, View, type ViewStyle } from "react-native";

import { useDoodleTheme } from "./context";
import { seedFrom } from "./sketch";
import { resolveField } from "./styles";
import { DoodleSurface } from "./surface";
import { DoodleText } from "./text";

// Le contour crayonné indique déjà la saisie : on retire l'anneau du navigateur, que les types React Native ne connaissent pas.
const webReset = Platform.OS === "web" ? ({ outlineStyle: "none" } as unknown as TextStyle) : null;

export type DoodleTextFieldProps = Omit<TextInputProps, "style" | "editable"> & {
  containerStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
  /** Entoure le champ au stylo qui corrige. */
  invalid?: boolean;
  /** Intitulé affiché au-dessus du champ ; sert aussi de nom pour les lecteurs d'écran. */
  label?: string;
  /** Aide ou message d'erreur sous le champ (écrit au stylo qui corrige quand `invalid`). */
  message?: string;
  /** Fige l'apparence « en saisie », pour une page de démonstration. */
  previewFocused?: boolean;
};

export function DoodleTextField({ containerStyle, disabled = false, invalid = false, label, message, onBlur, onFocus, previewFocused = false, ...rest }: DoodleTextFieldProps) {
  const theme = useDoodleTheme();
  const [focused, setFocused] = useState(false);
  const visual = resolveField(theme, { disabled, focused: focused || previewFocused, invalid });
  const fontSize = Math.round(17 * theme.fonts.bodyScale);
  const minHeight = rest.multiline ? 112 : 50;

  const field = (
    <DoodleSurface
      dashed={visual.dashed}
      fill={visual.fill}
      fillStyle="solid"
      radius="md"
      seed={seedFrom(label ?? rest.placeholder ?? "champ", 17)}
      stroke={visual.stroke}
      strokeWidth={visual.strokeWidth}
      style={[{ justifyContent: "center", minHeight }, label || message ? null : containerStyle]}>
      <TextInput
        aria-invalid={invalid}
        aria-label={label}
        {...rest}
        cursorColor={theme.colors.focus}
        editable={!disabled}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        placeholderTextColor={visual.placeholder}
        selectionColor={theme.colors.focus}
        style={[
          {
            color: visual.text,
            fontFamily: theme.fonts.body,
            fontSize,
            minHeight,
            paddingHorizontal: 16,
            paddingVertical: 8,
            // Sur le web, un champ sans position passerait sous le calque de dessin.
            position: "relative",
            textAlignVertical: rest.multiline ? "top" : "center"
          },
          webReset
        ]}
      />
    </DoodleSurface>
  );

  if (!label && !message) {
    return field;
  }

  return (
    <View style={[{ gap: 6 }, containerStyle]}>
      {label ? (
        <DoodleText bold color={disabled ? theme.colors.disabled : undefined} variant="label">
          {label}
        </DoodleText>
      ) : null}
      {field}
      {message ? (
        <DoodleText color={invalid ? theme.colors.mark : undefined} muted={!invalid} role={invalid ? "alert" : undefined} variant="small">
          {message}
        </DoodleText>
      ) : null}
    </View>
  );
}
