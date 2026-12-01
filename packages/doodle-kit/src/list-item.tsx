import { I18nManager, Pressable, type StyleProp, View, type ViewStyle } from "react-native";

import { useDoodleInk } from "./context";
import { DoodleDivider } from "./divider";
import { DoodleIcon } from "./icon";
import type { DoodleIconName } from "./icons";
import { seedFrom } from "./sketch";
import { DoodleText } from "./text";

export type DoodleListItemProps = {
  /** Trace un trait de séparation sous la ligne. */
  divider?: boolean;
  icon?: DoodleIconName;
  /** Avec `onPress`, la ligne devient un bouton et montre un chevron. */
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  subtitle?: string;
  title: string;
  /** Valeur courante, à droite (« Français », « 20 h 00 »). */
  value?: string;
};

/** Ligne de liste ou de réglages. */
export function DoodleListItem({ divider = false, icon, onPress, style, subtitle, title, value }: DoodleListItemProps) {
  const local = useDoodleInk();

  const row = (pressed: boolean) => (
    <View style={{ alignItems: "center", flexDirection: "row", gap: 14, minHeight: 54, opacity: pressed ? 0.55 : 1, paddingVertical: 8 }}>
      {icon ? <DoodleIcon name={icon} size={22} /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <DoodleText>{title}</DoodleText>
        {subtitle ? (
          <DoodleText muted variant="small">
            {subtitle}
          </DoodleText>
        ) : null}
      </View>
      {value ? (
        <DoodleText muted numberOfLines={1} variant="label">
          {value}
        </DoodleText>
      ) : null}
      {onPress ? <DoodleIcon color={local.muted} name={I18nManager.isRTL ? "chevron-left" : "chevron-right"} size={18} /> : null}
    </View>
  );

  return (
    <View style={style}>
      {onPress ? (
        <Pressable aria-label={value ? `${title}, ${value}` : title} onPress={onPress} role="button">
          {({ pressed }) => row(pressed)}
        </Pressable>
      ) : (
        row(false)
      )}
      {divider ? <DoodleDivider seed={seedFrom(title, 103)} /> : null}
    </View>
  );
}
