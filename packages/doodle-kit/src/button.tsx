import { Pressable, type StyleProp, View, type ViewStyle } from "react-native";

import { useDoodleTheme } from "./context";
import { DoodleIcon } from "./icon";
import type { DoodleIconName } from "./icons";
import { seedFrom } from "./sketch";
import { DoodleSpinner } from "./spinner";
import { type DoodleButtonTone, resolveButton } from "./styles";
import { DoodleSurface } from "./surface";
import { DoodleText } from "./text";

export type DoodleButtonProps = {
  accessibilityLabel?: string;
  disabled?: boolean;
  /** Icône dessinée, placée avant le libellé (après, avec `iconPosition="end"`). */
  icon?: DoodleIconName;
  iconPosition?: "start" | "end";
  label: string;
  /** Remplace l'icône par un indicateur d'attente et bloque l'appui. */
  loading?: boolean;
  onPress?: () => void;
  /** Fige l'apparence « appuyé », pour une page de démonstration. */
  previewPressed?: boolean;
  size?: "md" | "sm";
  /** Occupe toute la largeur disponible. */
  stretch?: boolean;
  style?: StyleProp<ViewStyle>;
  tone?: DoodleButtonTone;
};

export function DoodleButton({
  accessibilityLabel,
  disabled = false,
  icon,
  iconPosition = "start",
  label,
  loading = false,
  onPress,
  previewPressed = false,
  size = "md",
  stretch = false,
  style,
  tone = "primary"
}: DoodleButtonProps) {
  const theme = useDoodleTheme();
  const seed = seedFrom(label, 11);

  return (
    <Pressable
      aria-busy={loading}
      aria-disabled={disabled || loading}
      aria-label={accessibilityLabel ?? label}
      disabled={disabled || loading}
      hitSlop={size === "sm" ? 4 : 0}
      onPress={onPress}
      role="button"
      style={[{ alignSelf: stretch ? "stretch" : "flex-start" }, style]}>
      {({ pressed }) => {
        const visual = resolveButton(theme, { disabled, pressed: pressed || previewPressed, tone });

        return (
          <DoodleSurface
            dashed={visual.dashed}
            fill={visual.fill}
            loose={tone === "primary"}
            pressed={visual.pressed}
            radius="md"
            seed={seed}
            shadow={visual.shadow}
            stroke={visual.stroke}
            strokeWidth={visual.strokeWidth}
            style={{
              alignItems: "center",
              flexDirection: iconPosition === "end" ? "row-reverse" : "row",
              gap: 8,
              justifyContent: "center",
              minHeight: size === "md" ? 50 : 40,
              paddingHorizontal: size === "md" ? 22 : 16,
              transform: [{ translateX: visual.shift }, { translateY: visual.shift }]
            }}>
            {loading ? (
              <DoodleSpinner color={visual.text} size={size === "md" ? 20 : 17} />
            ) : icon ? (
              <DoodleIcon color={visual.text} filled name={icon} size={size === "md" ? 20 : 17} />
            ) : null}
            <View style={{ flexShrink: 1 }}>
              <DoodleText bold color={visual.text} numberOfLines={1} variant={size === "md" ? "body" : "label"}>
                {label}
              </DoodleText>
            </View>
          </DoodleSurface>
        );
      }}
    </Pressable>
  );
}
