import { useCallback } from "react";
import { Pressable, type StyleProp, View, type ViewStyle } from "react-native";

import { useDoodleInk, useDoodleTheme } from "./context";
import { checkPaths, seedFrom } from "./sketch";
import { SketchLayer } from "./sketch-layer";
import { DoodleSurface } from "./surface";
import { DoodleText } from "./text";

const BOX = 26;

export type DoodleCheckboxProps = {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onChange?: (checked: boolean) => void;
  style?: StyleProp<ViewStyle>;
};

export function DoodleCheckbox({ checked, disabled = false, label, onChange, style }: DoodleCheckboxProps) {
  const theme = useDoodleTheme();
  const seed = seedFrom(label, 31);
  const local = useDoodleInk();
  const ink = disabled ? theme.colors.disabled : local.ink;
  const checkColor = disabled ? theme.colors.disabled : theme.colors.check;

  const buildCheck = useCallback((width: number) => checkPaths(theme, width, seed, checkColor), [checkColor, seed, theme]);

  return (
    <Pressable
      aria-checked={checked}
      aria-disabled={disabled}
      aria-label={label}
      disabled={disabled}
      onPress={() => onChange?.(!checked)}
      role="checkbox"
      style={[{ alignItems: "center", alignSelf: "flex-start", flexDirection: "row", gap: 12, minHeight: 44 }, style]}>
      <DoodleSurface
        dashed={disabled && theme.stroke.dashedWhenDisabled}
        fill={checked && !disabled ? theme.colors.checkFill : theme.colors.surface}
        radius="sm"
        seed={seed}
        stroke={ink}
        style={{ height: BOX, width: BOX }}>
        {checked ? (
          <View style={{ height: BOX, width: BOX }}>
            <SketchLayer build={buildCheck} />
          </View>
        ) : null}
      </DoodleSurface>
      <DoodleText color={ink}>{label}</DoodleText>
    </Pressable>
  );
}
