import { describe, expect, it } from "vitest";

import { contrastRatio, perceivedFill } from "../color";
import { resolveButton, resolveField } from "../styles";
import { createDoodleTheme, type DoodleTheme, doodleThemeIds, doodleThemes, type DoodleToneName } from "../theme";

const themes = doodleThemeIds.map((id) => doodleThemes[id]);
const tones: DoodleToneName[] = ["green", "yellow", "pink", "blue", "violet", "neutral"];

/** Fond réellement perçu derrière un texte : le remplissage posé sur le papier, ou le papier seul. */
function backdrop(theme: DoodleTheme, fill: string | null, pressed = false, solid = false): string {
  return fill ? perceivedFill(theme, fill, solid ? "solid" : undefined, pressed) : theme.colors.paper;
}

function flatten(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) {
    return [prefix];
  }
  return Object.entries(value).flatMap(([key, child]) => flatten(child, prefix ? `${prefix}.${key}` : key));
}

describe("thèmes fournis", () => {
  it("portent tous exactement les mêmes jetons", () => {
    const reference = flatten(doodleThemes.cahier).sort();
    for (const theme of themes) {
      expect(flatten(theme).sort(), theme.id).toEqual(reference);
    }
  });

  it("ont un identifiant égal à leur clé", () => {
    for (const id of doodleThemeIds) {
      expect(doodleThemes[id].id).toBe(id);
    }
  });

  it.each(themes)("$id : le texte courant se lit sur le papier", (theme) => {
    expect(contrastRatio(theme.colors.ink, theme.colors.paper)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(theme.colors.inkMuted, theme.colors.paper)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(themes)("$id : le libellé des boutons se lit, au repos comme appuyé", (theme) => {
    for (const tone of ["primary", "secondary"] as const) {
      for (const pressed of [false, true]) {
        const visual = resolveButton(theme, { disabled: false, pressed, tone });
        const ratio = contrastRatio(visual.text, backdrop(theme, visual.fill, pressed));
        expect(ratio, `${tone} ${pressed ? "appuyé" : "repos"}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it.each(themes)("$id : le texte se lit sur chaque couleur de pastille", (theme) => {
    for (const tone of tones) {
      const { fill, ink } = theme.colors.tones[tone];
      expect(contrastRatio(ink, backdrop(theme, fill)), tone).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(themes)("$id : la saisie et son indication se lisent dans le champ", (theme) => {
    const visual = resolveField(theme, { disabled: false, focused: false, invalid: false });
    const background = backdrop(theme, visual.fill, false, true);
    expect(contrastRatio(visual.text, background)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(visual.placeholder, background)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(themes)("$id : contours, coche et état actif se distinguent du papier", (theme) => {
    for (const color of [theme.colors.focus, theme.colors.mark, theme.colors.check, theme.colors.secondary, theme.colors.disabled]) {
      expect(contrastRatio(color, theme.colors.paper), color).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("états du bouton", () => {
  it("s'enfonce de la hauteur de l'ombre quand celle-ci est franche", () => {
    const visual = resolveButton(doodleThemes.feutre, { disabled: false, pressed: true, tone: "primary" });
    expect(visual.shift).toBe(doodleThemes.feutre.shadow.offset);
  });

  it("ne bouge pas et perd son ombre une fois désactivé", () => {
    for (const theme of themes) {
      const visual = resolveButton(theme, { disabled: true, pressed: true, tone: "primary" });
      expect(visual).toMatchObject({ pressed: false, shadow: false, shift: 0, stroke: theme.colors.disabled });
      expect(visual.dashed).toBe(theme.stroke.dashedWhenDisabled);
    }
  });
});

describe("états du champ", () => {
  it("l'erreur l'emporte sur la saisie en cours", () => {
    const theme = doodleThemes.cahier;
    expect(resolveField(theme, { disabled: false, focused: true, invalid: true }).stroke).toBe(theme.colors.mark);
    expect(resolveField(theme, { disabled: false, focused: true, invalid: false }).stroke).toBe(theme.colors.focus);
  });
});

describe("createDoodleTheme", () => {
  it("ne remplace que ce qui est donné et laisse le thème de départ intact", () => {
    const custom = createDoodleTheme(doodleThemes.feutre, { colors: { accent: "#7A3FF2", tones: { green: { fill: "#00FF00" } } }, id: "violet", label: "Violet" });

    expect(custom.id).toBe("violet");
    expect(custom.colors.accent).toBe("#7A3FF2");
    expect(custom.colors.tones.green).toEqual({ fill: "#00FF00", ink: doodleThemes.feutre.colors.tones.green.ink });
    expect(custom.colors.ink).toBe(doodleThemes.feutre.colors.ink);
    expect(custom.stroke).toEqual(doodleThemes.feutre.stroke);
    expect(doodleThemes.feutre.colors.accent).toBe("#0A8469");
  });

  it("accepte de vider une valeur avec null", () => {
    expect(createDoodleTheme(doodleThemes.feutre, { colors: { surface: null } }).colors.surface).toBeNull();
  });
});
