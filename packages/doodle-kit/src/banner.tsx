import type { ReactNode } from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";

import { DoodleInkProvider, useDoodleTheme } from "./context";
import { DoodleIcon } from "./icon";
import type { DoodleIconName } from "./icons";
import { seedFrom } from "./sketch";
import { DoodleSurface } from "./surface";
import { DoodleText } from "./text";
import type { DoodleToneName } from "./theme";

export type DoodleBannerKind = "info" | "success" | "warning" | "danger";

const KINDS: Record<DoodleBannerKind, { icon: DoodleIconName; tone: DoodleToneName }> = {
  danger: { icon: "alert", tone: "pink" },
  info: { icon: "info", tone: "blue" },
  success: { icon: "check-circle", tone: "green" },
  warning: { icon: "alert", tone: "yellow" }
};

export type DoodleBannerProps = {
  /** Bouton ou lien placé sous le message. */
  action?: ReactNode;
  icon?: DoodleIconName;
  kind?: DoodleBannerKind;
  message?: string;
  style?: StyleProp<ViewStyle>;
  title: string;
};

/** Message posé dans la page : information, réussite, avertissement ou erreur. */
export function DoodleBanner({ action, icon, kind = "info", message, style, title }: DoodleBannerProps) {
  const theme = useDoodleTheme();
  const { icon: defaultIcon, tone } = KINDS[kind];
  const colors = theme.colors.tones[tone];

  return (
    <DoodleSurface
      fill={colors.fill}
      radius="md"
      role={kind === "danger" || kind === "warning" ? "alert" : "status"}
      seed={seedFrom(title, 107)}
      style={[{ flexDirection: "row", gap: 12, padding: 14 }, style]}>
      <DoodleInkProvider ink={colors.ink}>
        <DoodleIcon name={icon ?? defaultIcon} size={22} style={{ marginTop: 2 }} />
        <View style={{ flex: 1, gap: 4 }}>
          <DoodleText bold>{title}</DoodleText>
          {message ? <DoodleText variant="label">{message}</DoodleText> : null}
          {action ? <View style={{ marginTop: 6 }}>{action}</View> : null}
        </View>
      </DoodleInkProvider>
    </DoodleSurface>
  );
}
