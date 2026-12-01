import { useEffect, useState } from "react";
import { Animated, I18nManager, Platform, Pressable, type StyleProp, type ViewStyle } from "react-native";

import { useDoodleTheme } from "./context";
import { DoodleSurface } from "./surface";
import { useReduceMotion } from "./use-reduce-motion";

const TRACK_WIDTH = 58;
const TRACK_HEIGHT = 32;
const THUMB = 22;
const TRAVEL = TRACK_WIDTH - THUMB - 10;

export type DoodleSwitchProps = {
  accessibilityLabel: string;
  disabled?: boolean;
  onValueChange?: (value: boolean) => void;
  style?: StyleProp<ViewStyle>;
  value: boolean;
};

export function DoodleSwitch({ accessibilityLabel, disabled = false, onValueChange, style, value }: DoodleSwitchProps) {
  const theme = useDoodleTheme();
  const [position] = useState(() => new Animated.Value(value ? 1 : 0));

  const reduced = useReduceMotion();

  useEffect(() => {
    Animated.timing(position, { duration: reduced ? 0 : 130, toValue: value ? 1 : 0, useNativeDriver: Platform.OS !== "web" }).start();
  }, [position, reduced, value]);

  const ink = disabled ? theme.colors.disabled : theme.colors.ink;

  return (
    <Pressable
      aria-checked={value}
      aria-disabled={disabled}
      aria-label={accessibilityLabel}
      disabled={disabled}
      hitSlop={6}
      onPress={() => onValueChange?.(!value)}
      role="switch"
      style={[{ alignSelf: "flex-start" }, style]}>
      <DoodleSurface
        dashed={disabled && theme.stroke.dashedWhenDisabled}
        fill={disabled ? theme.colors.disabledFill : value ? theme.colors.accent : theme.colors.surface}
        radius="pill"
        seed={41}
        stroke={ink}
        style={{ height: TRACK_HEIGHT, justifyContent: "center", paddingHorizontal: 5, width: TRACK_WIDTH }}>
        <Animated.View style={{ transform: [{ translateX: position.interpolate({ inputRange: [0, 1], outputRange: [0, I18nManager.isRTL ? -TRAVEL : TRAVEL] }) }] }}>
          <DoodleSurface
            fill={theme.scheme === "dark" ? theme.colors.ink : "#FFFFFF"}
            fillStyle="solid"
            radius="pill"
            seed={43}
            stroke={theme.scheme === "dark" ? null : ink}
            style={{ height: THUMB, width: THUMB }}
          />
        </Animated.View>
      </DoodleSurface>
    </Pressable>
  );
}
