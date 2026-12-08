import {
  DoodleBadge,
  DoodleBanner,
  DoodleButton,
  DoodleCard,
  DoodleCheckbox,
  DoodleDialog,
  DoodleDivider,
  DoodleIcon,
  DoodleIconButton,
  doodleIconNames,
  DoodleLetterTile,
  DoodleListItem,
  DoodlePaper,
  DoodlePill,
  DoodleProgress,
  DoodleProvider,
  DoodleRadioGroup,
  DoodleSpinner,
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
import { StatusBar } from "expo-status-bar";
import { type ReactNode, useEffect, useState } from "react";
import { Linking, Platform, ScrollView, useWindowDimensions, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

import { ComponentsShowcase, Showcase } from "./Showcase";

const THEME_TABS = doodleThemeIds.map((id) => ({ key: id, label: doodleThemes[id].label }));
const GAME_TABS = [
  { key: "jouer", label: "Jouer" },
  { key: "grilles", label: "Grilles" },
  { key: "defis", label: "Défis" }
] as const;

type GameTab = (typeof GAME_TABS)[number]["key"];

const LEVELS = [
  { label: "Facile", value: "facile" },
  { label: "Moyen", value: "moyen" },
  { label: "Difficile", value: "difficile" },
  { disabled: true, label: "Expert", value: "expert" }
] as const;

type Level = (typeof LEVELS)[number]["value"];

export default function App() {
  const fontsReady = useDoodleFonts();
  const [themeId, setThemeId] = useState<DoodleThemeId>(initialTheme);
  const showcase = useShowcaseMode();

  if (showcase && fontsReady) {
    return (
      <>
        <StatusBar hidden />
        {showcase === "composants" ? <ComponentsShowcase topInset={96} /> : <Showcase topInset={96} />}
      </>
    );
  }

  return (
    <SafeAreaProvider>
      <DoodleProvider theme={themeId}>
        <StatusBar style={doodleThemes[themeId].scheme === "dark" ? "light" : "dark"} />
        {fontsReady ? <Gallery onThemeChange={setThemeId} themeId={themeId} /> : <Blank />}
      </DoodleProvider>
    </SafeAreaProvider>
  );
}

/** Mode vitrine de la démo : `?vitrine=1` ou `?vitrine-composants=1` sur le web, lien `…/--/vitrine` en natif. */
function useShowcaseMode(): "themes" | "composants" | null {
  const [showcase, setShowcase] = useState<"themes" | "composants" | null>(null);

  useEffect(() => {
    Linking.getInitialURL()
      .then((url) => setShowcase(!url || !/vitrine/.test(url) ? null : /vitrine-composants/.test(url) ? "composants" : "themes"))
      .catch(() => undefined);
  }, []);

  return showcase;
}

/** Sur le web, `?theme=ardoise` ouvre directement un thème. */
function initialTheme(): DoodleThemeId {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    const asked = new URLSearchParams(window.location.search).get("theme");
    if (asked && (doodleThemeIds as string[]).includes(asked)) {
      return asked as DoodleThemeId;
    }
  }
  return "cahier";
}

function Blank() {
  const theme = useDoodleTheme();
  return <View style={{ backgroundColor: theme.colors.paper, flex: 1 }} />;
}

function Gallery({ onThemeChange, themeId }: { onThemeChange: (id: DoodleThemeId) => void; themeId: DoodleThemeId }) {
  const theme = useDoodleTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [tab, setTab] = useState<GameTab>("jouer");
  const [name, setName] = useState("");
  const [reminder, setReminder] = useState(true);
  const [sounds, setSounds] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [taps, setTaps] = useState(0);
  const [level, setLevel] = useState<Level>("moyen");
  const [note, setNote] = useState("");
  const [dialog, setDialog] = useState(false);
  const [saving, setSaving] = useState(false);

  const padding = width < 480 ? 30 : 44;
  const gap = 36;
  // La largeur réelle de la grille (une barre de défilement peut en prendre une part), mesurée dès qu'elle est connue.
  const [measured, setMeasured] = useState<number | null>(null);
  const contentWidth = measured ?? Math.min(width, 1180) - padding * 2;
  const columns = contentWidth >= 940 ? 3 : contentWidth >= 600 ? 2 : 1;
  const columnWidth = Math.floor((contentWidth - gap * (columns - 1)) / columns);

  return (
    // La marge du haut reste hors du défilement : le contenu ne passe pas sous l'heure et la batterie.
    <View style={{ backgroundColor: theme.colors.paper, flex: 1 }}>
      <DoodlePaper style={{ height: insets.top }} />
    <ScrollView automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" style={{ flex: 1 }}>
      <DoodlePaper style={{ minHeight: "100%", paddingBottom: insets.bottom + 56, paddingTop: 24 }}>
        <View style={{ alignSelf: "center", gap, maxWidth: 1180, paddingHorizontal: padding, width: "100%" }}>
          {/* Cinq thèmes : sur un téléphone étroit, la rangée mord sur la marge pour que chaque nom tienne en entier. */}
          <View style={{ marginHorizontal: width < 480 ? -20 : 0 }}>
            <DoodleTabs accessibilityLabel="Thème" items={THEME_TABS} onChange={onThemeChange} style={{ alignSelf: "center", maxWidth: 460, width: "100%" }} value={themeId} />
          </View>

          <View onLayout={(event) => setMeasured(Math.floor(event.nativeEvent.layout.width))} style={{ columnGap: gap, flexDirection: "row", flexWrap: "wrap", rowGap: gap + 8 }}>
            <Section title="Titres" width={columnWidth}>
              <DoodleTitle size="xl" underline>
                Mot du jour
              </DoodleTitle>
              <DoodleTitle size="lg">Trois jeux</DoodleTitle>
              <DoodleText>Mots mêlés, mot mystère et lettres à remettre dans l’ordre.</DoodleText>
              <DoodleText muted variant="small">
                Dernière partie hier
              </DoodleText>
            </Section>

            <Section title="Boutons" width={columnWidth}>
              <View style={{ columnGap: 14, flexDirection: "row", flexWrap: "wrap", rowGap: 14 }}>
                <State label={taps > 0 ? `normal · ${taps}` : "normal"}>
                  <DoodleButton label="Jouer" onPress={() => setTaps((count) => count + 1)} />
                </State>
                <State label="appuyé">
                  <DoodleButton label="Jouer" previewPressed />
                </State>
                <State label="désactivé">
                  <DoodleButton disabled label="Jouer" />
                </State>
              </View>
              <View style={{ columnGap: 14, flexDirection: "row", flexWrap: "wrap", rowGap: 14 }}>
                <State label="secondaire">
                  <DoodleButton label="Annuler" tone="secondary" />
                </State>
                <State label="appuyé">
                  <DoodleButton label="Annuler" previewPressed tone="secondary" />
                </State>
                <State label="petit">
                  <DoodleButton label="Voir" size="sm" />
                </State>
              </View>
              <DoodleButton icon="play" label="Commencer la grille" stretch />
              <View style={{ alignItems: "center", columnGap: 14, flexDirection: "row", flexWrap: "wrap", rowGap: 14 }}>
                <DoodleButton
                  icon="check"
                  label="Enregistrer"
                  loading={saving}
                  onPress={() => {
                    setSaving(true);
                    setTimeout(() => setSaving(false), 1800);
                  }}
                  size="sm"
                />
                <DoodleButton icon="share" iconPosition="end" label="Partager" size="sm" tone="secondary" />
              </View>
              <View style={{ alignItems: "center", columnGap: 14, flexDirection: "row", flexWrap: "wrap", rowGap: 14 }}>
                <DoodleIconButton accessibilityLabel="Réglages" icon="settings" />
                <DoodleIconButton accessibilityLabel="Ajouter" icon="plus" variant="primary" />
                <DoodleIconButton accessibilityLabel="Fermer" icon="close" variant="plain" />
                <DoodleIconButton accessibilityLabel="Supprimer" disabled icon="trash" />
                <DoodleSpinner />
              </View>
            </Section>

            <Section title="Cartes" width={columnWidth}>
              <DoodleCard tone="blue">
                <DoodleTitle size="md">Défi géographie</DoodleTitle>
                <View style={{ alignItems: "center", flexDirection: "row", gap: 12 }}>
                  <DoodlePill label="difficile" tone="green" />
                  <DoodleText bold>3/12</DoodleText>
                </View>
                <DoodleProgress accessibilityLabel="Mots trouvés" value={3 / 12} />
                <DoodleButton label="Reprendre" size="sm" />
              </DoodleCard>
              <DoodleCard style={{ alignSelf: "flex-start", marginTop: 12 }} taped variant="note">
                <DoodleText bold>Reviens demain</DoodleText>
                <DoodleText variant="label">Une nouvelle grille t’attend.</DoodleText>
              </DoodleCard>
            </Section>

            <Section title="Champs" width={columnWidth}>
              <DoodleTextField label="Prénom" message="Il apparaît dans le classement." onChangeText={setName} placeholder="Ton prénom" value={name} />
              <DoodleTextField accessibilityLabel="Prénom, en saisie" defaultValue="Zakaria" previewFocused />
              <DoodleTextField defaultValue="MELLON" invalid label="Ton essai" message="Ce mot n’est pas dans le dictionnaire." />
              <DoodleTextField accessibilityLabel="Champ désactivé" disabled placeholder="Indisponible" />
              <DoodleTextField label="Un mot pour l’équipe" multiline onChangeText={setNote} placeholder="Écris ici…" value={note} />
            </Section>

            <Section title="Onglets" width={columnWidth}>
              <DoodleTabs accessibilityLabel="Rubriques" items={GAME_TABS} onChange={setTab} value={tab} />
              <DoodleDivider />
              <DoodleText muted variant="label">
                {tab === "jouer" ? "Les jeux du jour" : tab === "grilles" ? "75 grilles, 15 thèmes" : "Mot du jour, lettres du jour"}
              </DoodleText>
            </Section>

            <Section title="Pastilles" width={columnWidth}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
                <DoodlePill label="À faire" tone="yellow" />
                <DoodlePill label="En cours" tone="blue" />
                <DoodlePill label="Terminé" tone="green" />
                <DoodlePill label="Meli+" tone="pink" />
                <DoodlePill label="12×12" tone="violet" />
                <DoodlePill label="Archive" tone="neutral" />
                <DoodlePill label="Sans couleur" />
              </View>
            </Section>

            <Section title="Cases" width={columnWidth}>
              <DoodleCheckbox checked={reminder} label="Rappel du jour" onChange={setReminder} />
              <DoodleCheckbox checked={sounds} label="Sons" onChange={setSounds} />
              <DoodleCheckbox checked disabled label="Vibrations" />
              <View style={{ alignItems: "center", flexDirection: "row", gap: 18, marginTop: 6 }}>
                <DoodleSwitch accessibilityLabel="Notifications" onValueChange={setNotifications} value={notifications} />
                <DoodleSwitch accessibilityLabel="Exemple éteint" value={false} />
                <DoodleSwitch accessibilityLabel="Exemple désactivé" disabled value />
              </View>
            </Section>

            <Section title="Choix" width={columnWidth}>
              <DoodleRadioGroup accessibilityLabel="Difficulté" onChange={setLevel} options={LEVELS} value={level} />
            </Section>

            <Section title="Messages" width={columnWidth}>
              <DoodleBanner kind="success" message="Tu as trouvé le mot en 3 essais." title="Bravo !" />
              <DoodleBanner
                action={<DoodleButton label="Mettre à jour" size="sm" tone="secondary" />}
                kind="info"
                message="Elle sera appliquée au prochain lancement."
                title="Nouvelle version prête"
              />
              <DoodleBanner kind="warning" title="Plus qu’une grille gratuite aujourd’hui" />
              <DoodleBanner kind="danger" message="Vérifie ta connexion et réessaie." title="Impossible de charger la grille" />
            </Section>

            <Section title="Listes" width={columnWidth}>
              <View>
                <DoodleListItem divider icon="bell" onPress={() => undefined} subtitle="Chaque jour" title="Rappel" value="20 h 00" />
                <DoodleListItem divider icon="user" onPress={() => setDialog(true)} title="Profil" />
                <DoodleListItem icon="trophy" title="Série en cours" value="12 jours" />
              </View>
              <View style={{ alignItems: "center", flexDirection: "row", gap: 12 }}>
                <DoodleText>Défis</DoodleText>
                <DoodleBadge accessibilityLabel="3 défis à faire" count={3} />
                <DoodleBadge count={128} tone="yellow" />
                <DoodleBadge count={7} tone="green" />
              </View>
              <DoodleButton label="Ouvrir un dialogue" onPress={() => setDialog(true)} size="sm" tone="secondary" />
            </Section>

            <Section title="Icônes" width={columnWidth}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14 }}>
                {doodleIconNames.map((icon) => (
                  <DoodleIcon accessibilityLabel={icon} key={icon} name={icon} size={24} />
                ))}
              </View>
              <View style={{ alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
                <DoodleIcon color={theme.colors.mark} filled name="heart" size={30} />
                <DoodleIcon color={theme.colors.accentPressed} filled name="star" size={30} />
                <DoodleIcon filled name="flame" size={30} />
                <DoodleIcon name="sparkles" size={38} />
                <DoodleIcon name="trophy" size={46} />
              </View>
            </Section>

            <Section title="Lettres" width={columnWidth}>
              <View style={{ flexDirection: "row", gap: 9 }}>
                {"MELON".split("").map((letter, index) => (
                  <DoodleLetterTile index={index} key={letter} letter={letter} size={columnWidth < 300 ? 42 : 48} tone={index === 0 ? "yellow" : undefined} />
                ))}
              </View>
              <View style={{ flexDirection: "row", gap: 9 }}>
                {(["green", "yellow", "neutral", "pink", "blue"] as const).map((tone, index) => (
                  <DoodleLetterTile index={index + 5} key={tone} letter={"TABLE"[index]} size={columnWidth < 300 ? 42 : 48} tone={tone} />
                ))}
              </View>
            </Section>

            <Section title="Progression" width={columnWidth}>
              <DoodleProgress accessibilityLabel="Grille en cours" value={0.6} />
              <DoodleProgress accessibilityLabel="Série" tone="pink" value={0.25} />
              <DoodleProgress accessibilityLabel="Terminé" tone="yellow" value={1} />
            </Section>

            <Section title="Couleurs" width={columnWidth}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
                <Swatch color={theme.colors.ink} solid />
                <Swatch color={theme.colors.mark} solid />
                <Swatch color={theme.colors.accent} />
                <Swatch color={theme.colors.tones.yellow.fill} />
                <Swatch color={theme.colors.tones.pink.fill} />
                <Swatch color={theme.colors.tones.blue.fill} />
                <Swatch color={theme.colors.tones.violet.fill} />
                <Swatch color={theme.colors.tones.neutral.fill} />
              </View>
            </Section>
          </View>
        </View>
      </DoodlePaper>
    </ScrollView>
      <DoodleDialog
        actions={
          <>
            <DoodleButton label="Annuler" onPress={() => setDialog(false)} size="sm" tone="secondary" />
            <DoodleButton icon="check" label="Recommencer" onPress={() => setDialog(false)} size="sm" />
          </>
        }
        message="Ta progression sur cette grille sera effacée."
        onClose={() => setDialog(false)}
        title="Recommencer la grille ?"
        visible={dialog}
      />
    </View>
  );
}

function Section({ children, title, width }: { children: ReactNode; title: string; width: number }) {
  return (
    <View style={{ gap: 16, width }}>
      <DoodleTitle size="md" underline>
        {title}
      </DoodleTitle>
      {children}
    </View>
  );
}

function State({ children, label }: { children: ReactNode; label: string }) {
  return (
    <View style={{ alignItems: "center", gap: 8 }}>
      {children}
      <DoodleText muted variant="small">
        {label}
      </DoodleText>
    </View>
  );
}

function Swatch({ color, solid = false }: { color: string; solid?: boolean }) {
  return <DoodleSurface fill={color} fillStyle={solid ? "solid" : undefined} radius="sm" seed={color.charCodeAt(2) + color.charCodeAt(5)} style={{ height: 44, width: 44 }} />;
}
