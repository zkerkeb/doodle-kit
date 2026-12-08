import {
  DoodleBadge,
  DoodleBanner,
  DoodleButton,
  DoodleCard,
  DoodleCheckbox,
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
  DoodleSwitch,
  DoodleTabs,
  DoodleText,
  DoodleTextField,
  type DoodleThemeId,
  doodleThemeIds,
  doodleThemes,
  DoodleTitle
} from "doodle-kit";
import type { ReactNode } from "react";
import { View } from "react-native";

const TAGLINES: Record<DoodleThemeId, string> = {
  ardoise: "Chalk on a board.",
  cahier: "School notebook, blue ink.",
  crayon: "Coloured pencils.",
  croquis: "Pencil and watercolour.",
  feutre: "Bold marker, flat fills."
};

const TABS = [
  { key: "play", label: "Play" },
  { key: "grids", label: "Grids" },
  { key: "stats", label: "Stats" }
] as const;

/**
 * Vitrine : le même petit écran, rendu côte à côte dans chaque thème.
 * Sert à fabriquer les visuels de la notice ; ouverte par `?vitrine=1` sur le web
 * ou par un lien `…/--/vitrine` dans Expo Go.
 */
export function Showcase({ topInset }: { topInset: number }) {
  return (
    <View style={{ flex: 1, flexDirection: "row" }}>
      {doodleThemeIds.map((id) => (
        <DoodleProvider key={id} theme={id}>
          <Panel id={id} topInset={topInset} />
        </DoodleProvider>
      ))}
    </View>
  );
}

function Panel({ id, topInset }: { id: DoodleThemeId; topInset: number }) {
  return (
    <DoodlePaper style={{ flex: 1, gap: 18, paddingHorizontal: 18, paddingTop: topInset }}>
      <DoodleTitle size="lg" underline>
        {doodleThemes[id].label}
      </DoodleTitle>
      <DoodleText variant="label">{TAGLINES[id]}</DoodleText>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        <DoodleButton icon="play" label="Play" size="sm" />
        <DoodleButton label="Later" size="sm" tone="secondary" />
      </View>

      <DoodleCard tone="blue">
        <DoodleTitle size="sm">Word of the day</DoodleTitle>
        <View style={{ alignItems: "center", flexDirection: "row", gap: 10 }}>
          <DoodlePill label="hard" tone="green" />
          <DoodleText bold variant="label">
            3/6
          </DoodleText>
        </View>
        <DoodleProgress accessibilityLabel="Progress" value={0.5} />
      </DoodleCard>

      <DoodleTextField accessibilityLabel="Name" defaultValue="Zakaria" previewFocused />

      <DoodleTabs accessibilityLabel="Sections" items={TABS} onChange={() => undefined} value="play" />

      <View style={{ alignItems: "center", flexDirection: "row", gap: 16 }}>
        <DoodleCheckbox checked label="Sounds" />
        <DoodleSwitch accessibilityLabel="Reminders" value />
      </View>

      <View style={{ flexDirection: "row", gap: 6 }}>
        {"MELON".split("").map((letter, index) => (
          <DoodleLetterTile index={index} key={letter} letter={letter} size={33} tone={index === 0 ? "yellow" : undefined} />
        ))}
      </View>

      <View style={{ alignItems: "center", flexDirection: "row", gap: 9 }}>
        <DoodleIcon filled name="heart" size={24} />
        <DoodleIcon name="star" size={24} />
        <DoodleIcon name="trophy" size={24} />
        <DoodleIcon name="bell" size={24} />
        <DoodleIcon name="settings" size={24} />
        <DoodleIcon name="sparkles" size={24} />
      </View>
    </DoodlePaper>
  );
}

const LEVELS = [
  { label: "Easy", value: "easy" },
  { label: "Medium", value: "medium" },
  { disabled: true, label: "Expert", value: "expert" }
] as const;

/** Seconde vitrine : quatre familles de composants, chacune dans un thème différent (le cinquième thème se voit dans la première). Lien `…/--/vitrine-composants`. */
export function ComponentsShowcase({ topInset }: { topInset: number }) {
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1.32, flexDirection: "row" }}>
        <Quadrant id="cahier" title="Forms" topInset={topInset}>
          <DoodleTextField defaultValue="Zakaria" label="First name" message="Shown on the leaderboard." />
          <DoodleTextField defaultValue="MELLON" invalid label="Your guess" message="Not in the dictionary." />
          <DoodleRadioGroup accessibilityLabel="Level" onChange={() => undefined} options={LEVELS} style={{ flexDirection: "row", gap: 18 }} value="medium" />
        </Quadrant>
        <Quadrant id="feutre" title="Feedback" topInset={topInset}>
          <DoodleBanner kind="success" message="You found the word in 3 tries." title="Well done!" />
          <DoodleBanner action={<DoodleButton label="Update" size="sm" tone="secondary" />} kind="info" title="A new version is ready" />
          <DoodleBanner kind="danger" message="Check your connection and try again." title="Could not load the grid" />
        </Quadrant>
      </View>
      <View style={{ flex: 1, flexDirection: "row" }}>
        <Quadrant id="croquis" title="Lists" topInset={36}>
          <View>
            <DoodleListItem divider icon="bell" onPress={() => undefined} subtitle="Every day" title="Reminder" value="8:00 pm" />
            <DoodleListItem divider icon="user" onPress={() => undefined} title="Profile" />
            <DoodleListItem icon="trophy" title="Current streak" value="12 days" />
          </View>
          <View style={{ alignItems: "center", flexDirection: "row", gap: 12 }}>
            <DoodleText>Challenges</DoodleText>
            <DoodleBadge count={3} />
            <DoodleBadge count={128} tone="yellow" />
            <DoodleProgress accessibilityLabel="Progress" style={{ flex: 1 }} value={0.6} />
          </View>
        </Quadrant>
        <Quadrant id="ardoise" title="Icons" topInset={36}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 15 }}>
            {doodleIconNames.map((icon) => (
              <DoodleIcon key={icon} name={icon} size={25} />
            ))}
          </View>
          <View style={{ alignItems: "center", flexDirection: "row", gap: 14 }}>
            <DoodleIconButton accessibilityLabel="Settings" icon="settings" />
            <DoodleIconButton accessibilityLabel="Add" icon="plus" variant="primary" />
            <DoodleIconButton accessibilityLabel="Close" icon="close" variant="plain" />
            <DoodleButton icon="check" label="Saving" loading size="sm" />
            <DoodleSpinner />
          </View>
        </Quadrant>
      </View>
    </View>
  );
}

function Quadrant({ children, id, title, topInset }: { children: ReactNode; id: DoodleThemeId; title: string; topInset: number }) {
  return (
    <DoodleProvider theme={id}>
      <DoodlePaper style={{ flex: 1, gap: 16, paddingHorizontal: 34, paddingTop: topInset }}>
        <DoodleTitle size="md" underline>
          {title}
        </DoodleTitle>
        {children}
      </DoodlePaper>
    </DoodleProvider>
  );
}
