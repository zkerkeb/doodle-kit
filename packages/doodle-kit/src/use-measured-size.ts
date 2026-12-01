import { type RefObject, useCallback, useLayoutEffect, useRef, useState } from "react";
import type { LayoutChangeEvent, View } from "react-native";

export type MeasuredSize = { height: number; width: number };

type Measurable = { offsetHeight?: unknown; offsetWidth?: unknown };

/**
 * Taille d'une vue, connue dès le premier affichage quand la plateforme le permet
 * (web et nouvelle architecture React Native), puis tenue à jour par `onLayout`.
 * Sans cela, les traits n'apparaîtraient qu'une image après le texte.
 */
export function useMeasuredSize(): { onLayout: (event: LayoutChangeEvent) => void; ref: RefObject<View | null>; size: MeasuredSize | null } {
  const ref = useRef<View>(null);
  const [size, setSize] = useState<MeasuredSize | null>(null);

  const update = useCallback((width: number, height: number) => {
    const next = { height: Math.round(height), width: Math.round(width) };
    setSize((previous) => (previous && previous.width === next.width && previous.height === next.height ? previous : next));
  }, []);

  useLayoutEffect(() => {
    const node = ref.current as Measurable | null;
    if (node && typeof node.offsetWidth === "number" && typeof node.offsetHeight === "number") {
      update(node.offsetWidth, node.offsetHeight);
    }
  }, [update]);

  const onLayout = useCallback((event: LayoutChangeEvent) => update(event.nativeEvent.layout.width, event.nativeEvent.layout.height), [update]);

  return { onLayout, ref, size };
}
