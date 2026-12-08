import { Pressable, type StyleProp, type ViewStyle } from "react-native";

import { useDoodleTheme } from "./context";
import { DoodleIcon } from "./icon";
import type { DoodleIconName } from "./icons";
import { seedFrom } from "./sketch";
import { resolveButton } from "./styles";
import { DoodleSurface } from "./surface";

export type DoodleIconButtonProps = {
  /** Obligatoire : un bouton sans texte n'a que ce nom pour les lecteurs d'écran. */
  accessibilityLabel: string;
  disabled?: boolean;
  icon: DoodleIconName;
  onPress?: () => void;
  size?: "md" | "sm";
  style?: StyleProp<ViewStyle>;
  /** `plain` : l'icône seule, sans cadre. */
  variant?: "primary" | "secondary" | "plain";
};

export function DoodleIconButton({ accessibilityLabel, disabled = false, icon, onPress, size = "md", style, variant = "secondary" }: DoodleIconButtonProps) {
  const theme = useDoodleTheme();
  const side = size === "md" ? 46 : 38;
  const seed = seedFrom(icon, 89);

  return (
    <Pressable
      aria-disabled={disabled}
      aria-label={accessibilityLabel}
      disabled={disabled}
      hitSlop={size === "sm" ? 4 : 0}
      onPress={onPress}
      role="button"
      style={[{ alignSelf: "flex-start" }, style]}>
      {({ pressed }) => {
        const visual = resolveButton(theme, { disabled, pressed, tone: variant === "primary" ? "primary" : "secondary" });
        const framed = variant !== "plain";

        return (
          <DoodleSurface
            dashed={framed && visual.dashed}
            fill={framed ? visual.fill : null}
            loose={variant === "primary"}
            pressed={visual.pressed}
            radius="md"
            seed={seed}
            shadow={framed && visual.shadow}
            stroke={framed ? visual.stroke : null}
            strokeWidth={visual.strokeWidth}
            style={{
              alignItems: "center",
              height: side,
              justifyContent: "center",
              opacity: !framed && pressed ? 0.55 : 1,
              transform: framed ? [{ translateX: visual.shift }, { translateY: visual.shift }] : undefined,
              width: side
            }}>
            <DoodleIcon color={visual.text} filled={variant === "primary"} name={icon} size={size === "md" ? 22 : 18} />
          </DoodleSurface>
        );
      }}
    </Pressable>
  );
}
