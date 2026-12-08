import { useCallback } from "react";
import { Pressable, type StyleProp, View, type ViewStyle } from "react-native";

import { useDoodleTheme } from "./context";
import { linePaths, loopPaths, seedFrom, SKETCH_BLEED, underlinePaths } from "./sketch";
import { SketchLayer } from "./sketch-layer";
import { DoodleSurface } from "./surface";
import { DoodleText } from "./text";
import type { DoodleTheme } from "./theme";

export type DoodleTabItem<Key extends string> = { key: Key; label: string };

export type DoodleTabsProps<Key extends string> = {
  accessibilityLabel: string;
  items: readonly DoodleTabItem<Key>[];
  onChange: (key: Key) => void;
  style?: StyleProp<ViewStyle>;
  value: Key;
};

/**
 * Onglets. Selon le thème, l'onglet choisi est entouré au stylo, posé sur une tache de feutre,
 * souligné d'un coup de pinceau, cerclé à la craie ou colorié au crayon.
 */
export function DoodleTabs<Key extends string>({ accessibilityLabel, items, onChange, style, value }: DoodleTabsProps<Key>) {
  const theme = useDoodleTheme();
  const { container, selection } = theme.tabs;
  const framed = container !== "bare";

  const row = (
    <View aria-label={accessibilityLabel} role="tablist" style={{ flexDirection: "row" }}>
      {items.map((item, index) => (
        <Tab
          divider={container === "segmented" && index > 0}
          item={item}
          key={item.key}
          onPress={() => onChange(item.key)}
          selected={item.key === value}
          selection={selection}
        />
      ))}
    </View>
  );

  if (!framed) {
    return <View style={style}>{row}</View>;
  }

  return (
    <DoodleSurface fill={theme.colors.surface} fillStyle="solid" radius={container === "pill" ? "lg" : "pill"} seed={61} shadow style={[{ padding: container === "pill" ? 5 : 0 }, style]}>
      {row}
    </DoodleSurface>
  );
}

type TabProps<Key extends string> = {
  divider: boolean;
  item: DoodleTabItem<Key>;
  onPress: () => void;
  selected: boolean;
  selection: DoodleTheme["tabs"]["selection"];
};

function Tab<Key extends string>({ divider, item, onPress, selected, selection }: TabProps<Key>) {
  const theme = useDoodleTheme();
  const seed = seedFrom(item.label, 67);

  const buildDivider = useCallback(
    (_width: number, height: number) => linePaths(theme, SKETCH_BLEED, SKETCH_BLEED + 2, SKETCH_BLEED, SKETCH_BLEED + height - 2, seed, theme.colors.ink),
    [seed, theme]
  );
  const buildLoop = useCallback((width: number, height: number) => loopPaths(theme, width, height, seed, theme.colors.mark), [seed, theme]);
  const buildBrush = useCallback(
    (width: number) => underlinePaths(theme, { color: theme.colors.accentPressed, seed, width }).map((path) => ({ ...path, d: path.d, opacity: path.opacity * 1.6 })),
    [seed, theme]
  );

  const label = (
    <DoodleText bold={selected} color={selected && selection === "ring" ? theme.colors.mark : theme.colors.ink} numberOfLines={1} variant="label">
      {item.label}
    </DoodleText>
  );

  return (
    <Pressable
      aria-label={item.label}
      aria-selected={selected}
      onPress={onPress}
      role="tab"
      style={{ alignItems: "center", flex: 1, justifyContent: "center", minHeight: 46, paddingHorizontal: 4 }}>
      {divider ? (
        <View style={{ bottom: 0, position: "absolute", start: 0, top: 0, width: 1 }}>
          <SketchLayer build={buildDivider} />
        </View>
      ) : null}

      {selected && selection === "loop" ? (
        <>
          <DoodleSurface fill={theme.colors.tones.green.fill} radius="pill" seed={seed} stroke={null} style={{ bottom: 5, left: 6, position: "absolute", right: 6, top: 5 }} />
          <View style={{ bottom: 2, left: 2, position: "absolute", right: 2, top: 2 }}>
            <SketchLayer build={buildLoop} />
          </View>
        </>
      ) : null}

      {selected && selection === "blob" ? (
        <DoodleSurface fill={theme.colors.tones.green.fill} radius="md" seed={seed} stroke={null} style={{ bottom: 0, left: 0, position: "absolute", right: 0, top: 0 }} />
      ) : null}

      {selected && selection === "scribble" ? (
        <DoodleSurface fill={theme.colors.tones.yellow.fill} loose radius="sm" seed={seed} stroke={null} style={{ bottom: 8, left: 8, position: "absolute", right: 8, top: 8 }} />
      ) : null}

      {selected && selection === "ring" ? (
        <DoodleSurface radius="pill" seed={seed} stroke={theme.colors.mark} strokeWidth={theme.stroke.bold} style={{ bottom: 5, left: 4, position: "absolute", right: 4, top: 5 }} />
      ) : null}

      {selected && selection === "brush" ? (
        <View style={{ bottom: 2, height: 14, left: 8, position: "absolute", right: 8 }}>
          <SketchLayer build={buildBrush} />
        </View>
      ) : null}

      {label}
    </Pressable>
  );
}
