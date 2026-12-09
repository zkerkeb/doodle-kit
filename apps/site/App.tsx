import {
  DoodleBadge,
  DoodleButton,
  DoodleCard,
  DoodleCheckbox,
  DoodleIconButton,
  DoodleLetterTile,
  DoodlePaper,
  DoodlePill,
  DoodleProgress,
  DoodleProvider,
  DoodleSurface,
  DoodleSwitch,
  DoodleTabs,
  DoodleText,
  DoodleTextField,
  type DoodleThemeId,
  doodleThemeIds,
  doodleThemes,
  DoodleTitle,
  useDoodleTheme
} from "doodle-kit";
import { useDoodleFonts } from "doodle-kit/fonts";
import { useCallback, useEffect, useRef, useState } from "react";
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { Mascot } from "./Mascot";

const REPO = "https://github.com/zkerkeb/doodle-kit";
const NPM = "https://www.npmjs.com/package/doodle-kit";
const SITE = "https://zkerkeb.github.io/doodle-kit/";
const INSTALL = "npm install doodle-kit";
const MONO = Platform.select({ default: "monospace", web: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" });

const THEME_TABS = doodleThemeIds.map((id) => ({ key: id, label: doodleThemes[id].label }));

const COPY = {
  en: {
    copied: "Copied",
    copy: "Copy",
    five: "Five looks, one prop",
    mascot: "Change the pen",
    name: "Your name",
    other: "FR",
    pitch: "Hand-drawn components for React Native, Expo and web.",
    play: "Play",
    share: "Share on X",
    sounds: "Sounds",
    tabs: ["Play", "Grids", "Stats"],
    tap: "Tap me",
    tweet: "Hand-drawn UI for React Native, in five looks. One prop redraws the whole screen.",
    write: "Write your name"
  },
  fr: {
    copied: "Copié",
    copy: "Copier",
    five: "Cinq styles, une seule prop",
    mascot: "Changer de stylo",
    name: "Ton prénom",
    other: "EN",
    pitch: "Des composants dessinés à la main pour React Native, Expo et le web.",
    play: "Jouer",
    share: "Partager sur X",
    sounds: "Sons",
    tabs: ["Jouer", "Grilles", "Stats"],
    tap: "Appuie",
    tweet: "Des écrans dessinés à la main pour React Native, en cinq styles. Une seule prop redessine tout.",
    write: "Écris ton prénom"
  }
} as const;

type Lang = keyof typeof COPY;

export default function App() {
  const fontsReady = useDoodleFonts();
  const [themeId, setThemeId] = useState<DoodleThemeId>(initialTheme);

  return (
    <DoodleProvider theme={themeId}>
      {fontsReady ? <Page onThemeChange={setThemeId} themeId={themeId} /> : <Blank />}
    </DoodleProvider>
  );
}

/** `?theme=crayon` ouvre directement un thème : c'est l'adresse que le bouton de partage envoie. */
function initialTheme(): DoodleThemeId {
  if (typeof window !== "undefined") {
    const asked = new URLSearchParams(window.location.search).get("theme");
    if (asked && (doodleThemeIds as string[]).includes(asked)) {
      return asked as DoodleThemeId;
    }
  }
  return "cahier";
}

function initialLang(): Lang {
  return typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("fr") ? "fr" : "en";
}

function Blank() {
  const theme = useDoodleTheme();
  return <View style={{ backgroundColor: theme.colors.paper, flex: 1 }} />;
}

function Page({ onThemeChange, themeId }: { onThemeChange: (id: DoodleThemeId) => void; themeId: DoodleThemeId }) {
  const theme = useDoodleTheme();
  const { width } = useWindowDimensions();
  const scroll = useRef<ScrollView>(null);
  const [lang, setLang] = useState<Lang>(initialLang);
  const [name, setName] = useState("");
  const [copied, setCopied] = useState(false);
  const [taps, setTaps] = useState(3);
  const [sounds, setSounds] = useState(true);
  const [reminders, setReminders] = useState(true);
  const [tab, setTab] = useState("0");
  const text = COPY[lang];

  const phone = width < 560;
  const wide = width >= 940;
  const padding = phone ? 30 : 44;
  const shown = name.trim() || "doodle";
  const letters = Array.from(shown.replace(/[^\p{L}\p{N}]/gu, "").toUpperCase()).slice(0, phone ? 6 : 7);
  const tabs = text.tabs.map((label, index) => ({ key: String(index), label }));

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.style.backgroundColor = theme.colors.paper;
    }
  }, [lang, theme.colors.paper]);

  const pick = (id: DoodleThemeId) => {
    onThemeChange(id);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `${window.location.pathname}?theme=${id}`);
    }
  };
  const next = () => pick(doodleThemeIds[(doodleThemeIds.indexOf(themeId) + 1) % doodleThemeIds.length]);
  const copy = () => {
    void navigator.clipboard?.writeText(INSTALL);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  const share = () => {
    const target = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text.tweet)}&url=${encodeURIComponent(`${SITE}?theme=${themeId}`)}`;
    void Linking.openURL(target);
  };

  const heroScale = phone ? 1.3 : 1.9;

  return (
    <View style={{ backgroundColor: theme.colors.paper, flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" ref={scroll} style={{ flex: 1 }}>
        <DoodlePaper style={{ minHeight: "100%", paddingBottom: 56, paddingTop: 18 }}>
          <View style={{ alignSelf: "center", gap: phone ? 40 : 56, maxWidth: 1080, paddingHorizontal: padding, width: "100%" }}>
            <View style={{ alignItems: "center", flexDirection: "row", gap: 6, justifyContent: "flex-end" }}>
              <Pressable aria-label={lang === "en" ? "Français" : "English"} hitSlop={8} onPress={() => setLang(lang === "en" ? "fr" : "en")} role="button" style={{ paddingHorizontal: 10, paddingVertical: 6 }}>
                <DoodleText bold variant="label">
                  {text.other}
                </DoodleText>
              </Pressable>
              <DoodleIconButton accessibilityLabel="GitHub" icon="star" onPress={() => void Linking.openURL(REPO)} size="sm" />
            </View>

            <View style={{ alignItems: "center", gap: 22 }}>
              <Mascot label={text.mascot} onPress={next} pulse={themeId} size={phone ? 92 : 112} />
              <View style={{ marginVertical: phone ? 6 : 22, transform: [{ scale: heroScale }] }}>
                <DoodleTitle size="xl" underline>
                  doodle-kit
                </DoodleTitle>
              </View>
              <DoodleText style={{ maxWidth: phone ? 300 : 620, textAlign: "center" }}>{text.pitch}</DoodleText>

              {/* Cinq noms : sur un téléphone étroit, la rangée mord sur la marge pour que chacun tienne en entier. */}
              <View style={{ alignSelf: "stretch", marginHorizontal: phone ? -20 : 0 }}>
                <DoodleTabs accessibilityLabel={text.mascot} items={THEME_TABS} onChange={pick} style={{ alignSelf: "center", maxWidth: 470, width: "100%" }} value={themeId} />
              </View>

              <DoodleSurface fill={theme.colors.surface} radius="md" seed={41} style={{ alignItems: "center", flexDirection: "row", gap: 14, maxWidth: "100%", paddingLeft: 18, paddingRight: 10, paddingVertical: 9 }}>
                <Text selectable style={{ color: theme.colors.ink, flexShrink: 1, fontFamily: MONO, fontSize: phone ? 14 : 16 }}>
                  {INSTALL}
                </Text>
                <DoodleButton icon={copied ? "check" : undefined} label={copied ? text.copied : text.copy} onPress={copy} size="sm" tone="secondary" />
              </DoodleSurface>

              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14, justifyContent: "center" }}>
                <DoodleButton icon="star" label="GitHub" onPress={() => void Linking.openURL(REPO)} />
                <DoodleButton icon="arrow-right" iconPosition="end" label="npm" onPress={() => void Linking.openURL(NPM)} tone="secondary" />
              </View>
            </View>

            <View style={{ alignItems: "stretch", flexDirection: wide ? "row" : "column", gap: 28 }}>
              <DoodleCard style={{ flex: wide ? 1.15 : undefined, gap: 16 }}>
                <DoodleTextField accessibilityLabel={text.write} autoCapitalize="words" maxLength={18} onChangeText={setName} placeholder={text.write} value={name} />
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                  {letters.map((letter, index) => (
                    <DoodleLetterTile index={index} key={`${index}${letter}`} letter={letter} size={phone ? 40 : 46} tone={index === 0 ? "yellow" : undefined} />
                  ))}
                </View>
                <View style={{ alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
                  <DoodleButton icon="share" iconPosition="end" label={text.share} onPress={share} size="sm" />
                  <DoodlePill label={doodleThemes[themeId].label} tone="green" />
                </View>
              </DoodleCard>

              <View style={{ flex: wide ? 1 : undefined, gap: 20, justifyContent: "center" }}>
                <View style={{ alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: 14 }}>
                  <DoodleButton icon="play" label={text.tap} onPress={() => setTaps((count) => count + 1)} />
                  <DoodleBadge count={taps} tone="pink" />
                  <DoodleIconButton accessibilityLabel={text.mascot} icon="pencil" onPress={next} variant="primary" />
                </View>
                <DoodleProgress accessibilityLabel={text.tap} value={(taps % 11) / 10} />
                <DoodleTabs accessibilityLabel={text.play} items={tabs} onChange={setTab} value={tab} />
                <View style={{ alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: 20 }}>
                  <DoodleCheckbox checked={sounds} label={text.sounds} onChange={setSounds} />
                  <DoodleSwitch accessibilityLabel={text.sounds} onValueChange={setReminders} value={reminders} />
                </View>
              </View>
            </View>

            <View style={{ gap: 22 }}>
              <DoodleTitle size="lg" underline>
                {text.five}
              </DoodleTitle>
              <ScrollView contentContainerStyle={{ gap: 14, paddingBottom: 6, paddingHorizontal: wide ? 0 : padding }} horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: wide ? 0 : -padding }}>
                {doodleThemeIds.map((id) => (
                  <Look id={id} key={id} label={text.play} letters={letters.slice(0, 5)} name={shown} onPress={() => { pick(id); scroll.current?.scrollTo({ animated: true, y: 0 }); }} width={wide ? Math.floor((Math.min(width, 1080) - padding * 2 - 14 * 4) / 5) : 208} />
                ))}
              </ScrollView>
            </View>

            <DoodleCard style={{ alignSelf: "center", maxWidth: "100%" }} taped variant="note">
              <Text selectable style={{ color: theme.colors.tones.yellow.ink, fontFamily: MONO, fontSize: phone ? 12.5 : 15, lineHeight: phone ? 20 : 24 }}>
                {`import { DoodleProvider, DoodleButton } from "doodle-kit";\n\n<DoodleProvider theme="${themeId}">\n  <DoodleButton label="${text.play}" />\n</DoodleProvider>`}
              </Text>
            </DoodleCard>

            <View style={{ alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: 18, justifyContent: "center" }}>
              <DoodleText muted variant="small">
                MIT · Zakaria Kerkeb
              </DoodleText>
              <Pressable onPress={() => void Linking.openURL(REPO)} role="link">
                <DoodleText bold variant="small">
                  GitHub
                </DoodleText>
              </Pressable>
              <Pressable onPress={() => void Linking.openURL(NPM)} role="link">
                <DoodleText bold variant="small">
                  npm
                </DoodleText>
              </Pressable>
            </View>
          </View>
        </DoodlePaper>
      </ScrollView>
    </View>
  );
}

/** Le même petit écran dans un thème donné ; le toucher redessine toute la page dans ce thème. */
function Look({ id, label, letters, name, onPress, width }: { id: DoodleThemeId; label: string; letters: string[]; name: string; onPress: () => void; width: number }) {
  // L'aperçu est une image : ses boutons ne prennent ni le clic ni le clavier.
  const inert = useCallback((node: View | null) => {
    (node as unknown as HTMLElement | null)?.setAttribute?.("inert", "");
  }, []);

  return (
    <View style={{ borderRadius: 16, overflow: "hidden", width }}>
      <DoodleProvider theme={id}>
        <View ref={inert} style={{ pointerEvents: "none" }}>
        <DoodlePaper style={{ gap: 14, minHeight: 268, paddingBottom: 20, paddingHorizontal: 16, paddingTop: 20 }}>
          <DoodleTitle size="md" underline>
            {doodleThemes[id].label}
          </DoodleTitle>
          <DoodleButton icon="play" label={label} size="sm" />
          <View style={{ alignItems: "center", flexDirection: "row", gap: 10 }}>
            <DoodlePill label={name.slice(0, 10)} tone="green" />
            <DoodleSwitch accessibilityLabel={label} value />
          </View>
          <View style={{ flexDirection: "row", gap: 5 }}>
            {letters.map((letter, index) => (
              <DoodleLetterTile index={index} key={`${index}${letter}`} letter={letter} size={Math.min(31, Math.floor((width - 32 - 20) / 5))} tone={index === 0 ? "yellow" : undefined} />
            ))}
          </View>
        </DoodlePaper>
        </View>
      </DoodleProvider>
      {/* Le bouton est posé par-dessus, pas autour : un bouton ne peut pas en contenir d'autres. */}
      <Pressable aria-label={doodleThemes[id].label} onPress={onPress} role="button" style={StyleSheet.absoluteFill} />
    </View>
  );
}
