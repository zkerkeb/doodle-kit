import { Pressable, type StyleProp, View, type ViewStyle } from "react-native";

import { useDoodleInk, useDoodleTheme } from "./context";
import { seedFrom } from "./sketch";
import { DoodleSurface } from "./surface";
import { DoodleText } from "./text";

const RING = 26;

export type DoodleRadioProps = {
  disabled?: boolean;
  label: string;
  onSelect?: () => void;
  selected: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Un choix parmi plusieurs. À regrouper dans `DoodleRadioGroup`. */
export function DoodleRadio({ disabled = false, label, onSelect, selected, style }: DoodleRadioProps) {
  const theme = useDoodleTheme();
  const local = useDoodleInk();
  const ink = disabled ? theme.colors.disabled : local.ink;
  const seed = seedFrom(label, 97);

  return (
    <Pressable
      aria-checked={selected}
      aria-disabled={disabled}
      aria-label={label}
      disabled={disabled}
      onPress={onSelect}
      role="radio"
      style={[{ alignItems: "center", alignSelf: "flex-start", flexDirection: "row", gap: 12, minHeight: 44 }, style]}>
      <DoodleSurface
        dashed={disabled && theme.stroke.dashedWhenDisabled}
        fill={theme.colors.surface}
        radius="pill"
        seed={seed}
        stroke={ink}
        style={{ alignItems: "center", height: RING, justifyContent: "center", width: RING }}>
        {selected ? <DoodleSurface fill={disabled ? theme.colors.disabled : theme.colors.check} fillStyle="solid" radius="pill" seed={seed + 1} stroke={null} style={{ height: 12, width: 12 }} /> : null}
      </DoodleSurface>
      <DoodleText color={ink}>{label}</DoodleText>
    </Pressable>
  );
}

export type DoodleRadioOption<Value extends string> = { disabled?: boolean; label: string; value: Value };

export type DoodleRadioGroupProps<Value extends string> = {
  accessibilityLabel: string;
  onChange: (value: Value) => void;
  options: readonly DoodleRadioOption<Value>[];
  style?: StyleProp<ViewStyle>;
  value: Value | null;
};

export function DoodleRadioGroup<Value extends string>({ accessibilityLabel, onChange, options, style, value }: DoodleRadioGroupProps<Value>) {
  return (
    <View aria-label={accessibilityLabel} role="radiogroup" style={style}>
      {options.map((option) => (
        <DoodleRadio disabled={option.disabled} key={option.value} label={option.label} onSelect={() => onChange(option.value)} selected={option.value === value} />
      ))}
    </View>
  );
}
