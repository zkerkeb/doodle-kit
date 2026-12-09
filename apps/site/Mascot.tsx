import { DoodleIcon, DoodleSurface, useDoodleTheme } from "doodle-kit";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

/**
 * La mascotte : un rond colorié à la manière du thème, qui cligne des yeux, suit le pointeur du regard
 * et sursaute quand on change de stylo. La toucher tire un autre thème.
 */
export function Mascot({ label, onPress, pulse, size = 104 }: { label: string; onPress: () => void; pulse: string; size?: number }) {
  const theme = useDoodleTheme();
  const tone = theme.colors.tones.yellow;
  const [blink] = useState(() => new Animated.Value(1));
  const [hop] = useState(() => new Animated.Value(0));
  const body = useRef<View>(null);
  const [gaze, setGaze] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const wink = Animated.loop(
      Animated.sequence([
        Animated.delay(2600),
        Animated.timing(blink, { duration: 90, easing: Easing.out(Easing.quad), toValue: 0.1, useNativeDriver: false }),
        Animated.timing(blink, { duration: 120, easing: Easing.in(Easing.quad), toValue: 1, useNativeDriver: false })
      ])
    );
    wink.start();
    return () => wink.stop();
  }, [blink]);

  useEffect(() => {
    hop.setValue(1);
    Animated.spring(hop, { friction: 4, tension: 120, toValue: 0, useNativeDriver: false }).start();
  }, [hop, pulse]);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") {
      return undefined;
    }
    const follow = (event: PointerEvent) => {
      const box = (body.current as unknown as HTMLElement | null)?.getBoundingClientRect?.();
      if (!box) {
        return;
      }
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      const far = Math.max(1, Math.hypot(dx, dy));
      const reach = Math.min(1, far / 160) * size * 0.035;
      setGaze({ x: (dx / far) * reach, y: (dy / far) * reach });
    };
    window.addEventListener("pointermove", follow);
    return () => window.removeEventListener("pointermove", follow);
  }, [size]);

  const eye = { backgroundColor: tone.ink, borderRadius: size * 0.05, height: size * 0.17, width: size * 0.1 };
  const cheek = { height: size * 0.1, position: "absolute" as const, top: size * 0.56, width: size * 0.16 };

  return (
    <Pressable aria-label={label} onPress={onPress} role="button">
      <Animated.View
        style={{
          height: size,
          transform: [
            { translateY: hop.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.16] }) },
            { rotate: hop.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "-9deg"] }) }
          ],
          width: size
        }}>
        <View ref={body} style={StyleSheet.absoluteFill}>
          <DoodleSurface fill={tone.fill} radius="pill" seed={5} shadow style={StyleSheet.absoluteFill} />
        </View>
        <DoodleSurface fill={theme.colors.tones.pink.fill} radius="pill" seed={11} stroke={null} style={[cheek, { left: size * 0.13 }]} />
        <DoodleSurface fill={theme.colors.tones.pink.fill} radius="pill" seed={12} stroke={null} style={[cheek, { right: size * 0.13 }]} />
        <View style={{ flexDirection: "row", gap: size * 0.2, left: 0, justifyContent: "center", position: "absolute", right: 0, top: size * 0.36, transform: [{ translateX: gaze.x }, { translateY: gaze.y }] }}>
          <Animated.View style={[eye, { transform: [{ scaleY: blink }] }]} />
          <Animated.View style={[eye, { transform: [{ scaleY: blink }] }]} />
        </View>
        <Svg height={size * 0.2} style={{ left: size * 0.35, position: "absolute", top: size * 0.58 }} viewBox="0 0 30 20" width={size * 0.3}>
          <Path d="M3 5 Q15 21 27 5" fill="none" stroke={tone.ink} strokeLinecap="round" strokeWidth={3.2} />
        </Svg>
        <View style={{ position: "absolute", right: -size * 0.14, top: -size * 0.12 }}>
          <DoodleIcon name="sparkles" size={size * 0.34} />
        </View>
      </Animated.View>
    </Pressable>
  );
}
