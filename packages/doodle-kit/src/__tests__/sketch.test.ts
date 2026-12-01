import { describe, expect, it } from "vitest";

import { blend, contrastRatio, fillCoverage } from "../color";
import { checkPaths, roundedRectD, RULE_STEP, rulingPaths, seedFrom, SKETCH_BLEED, surfacePaths, underlinePaths } from "../sketch";
import { clampProgress } from "../styles";
import { doodleThemeIds, doodleThemes } from "../theme";

const themes = doodleThemeIds.map((id) => doodleThemes[id]);
const base = { height: 50, radius: 12, seed: 7, width: 160 };

function numbers(d: string): number[] {
  return (d.match(/-?\d+(\.\d+)?(e-?\d+)?/g) ?? []).map(Number);
}

describe("surfacePaths", () => {
  it.each(themes)("$id : même graine, même dessin", (theme) => {
    const spec = { ...base, fill: theme.colors.accent, shadow: true, stroke: theme.colors.ink };
    expect(surfacePaths(theme, spec)).toEqual(surfacePaths(theme, spec));
    expect(surfacePaths(theme, spec)).not.toEqual(surfacePaths(theme, { ...spec, seed: 8 }));
  });

  it.each(themes)("$id : le dessin reste dans la marge prévue autour de la forme", (theme) => {
    for (const pressed of [false, true]) {
      const paths = surfacePaths(theme, { ...base, fill: theme.colors.accent, pressed, shadow: true, stroke: theme.colors.ink });
      const values = paths.flatMap((path) => numbers(path.d));
      expect(Math.min(...values), "bord haut ou gauche").toBeGreaterThanOrEqual(0);
      expect(Math.max(...values), "bord bas ou droit").toBeLessThanOrEqual(base.width + SKETCH_BLEED * 2);
    }
  });

  it("ne trace rien pour une forme sans remplissage ni contour", () => {
    expect(surfacePaths(doodleThemes.cahier, { ...base, fill: null, stroke: null })).toEqual([]);
  });

  it("met le contour en pointillés sans toucher au remplissage", () => {
    const paths = surfacePaths(doodleThemes.cahier, { ...base, dashed: true, fill: "#57BE4C", stroke: "#73737B" });
    const outline = paths.filter((path) => path.stroke === "#73737B");
    const filling = paths.filter((path) => path.stroke !== "#73737B");
    expect(outline.length).toBeGreaterThan(0);
    expect(outline.every((path) => path.dash !== undefined)).toBe(true);
    expect(filling.every((path) => path.dash === undefined)).toBe(true);
  });

  it("cahier : appuyer ajoute un second passage de hachures", () => {
    const rest = surfacePaths(doodleThemes.cahier, { ...base, fill: "#57BE4C", stroke: null });
    const pressed = surfacePaths(doodleThemes.cahier, { ...base, fill: "#57BE4C", pressed: true, stroke: null });
    expect(pressed.length).toBeGreaterThan(rest.length);
  });

  it("feutre : l'ombre disparaît quand le bouton est enfoncé", () => {
    const theme = doodleThemes.feutre;
    const rest = surfacePaths(theme, { ...base, fill: theme.colors.accent, shadow: true, stroke: theme.colors.ink });
    const pressed = surfacePaths(theme, { ...base, fill: theme.colors.accent, pressed: true, shadow: true, stroke: theme.colors.ink });
    expect(rest.some((path) => path.fill === theme.colors.shadow)).toBe(true);
    expect(pressed.some((path) => path.fill === theme.colors.shadow)).toBe(false);
  });

  it("un petit aplat est tracé net, sans tremblé qui l'entaillerait", () => {
    const theme = doodleThemes.ardoise;
    const [thumb] = surfacePaths(theme, { fill: "#F4F3EC", fillStyle: "solid", height: 22, radius: 11, seed: 43, stroke: null, width: 22 });
    expect(thumb.d).toBe(roundedRectD(SKETCH_BLEED, SKETCH_BLEED, 22, 22, 11));
  });

  it("une forme vide ne laisse pas l'ombre griffonnée remonter à l'intérieur", () => {
    const theme = doodleThemes.croquis;
    const ys = (fill: string | null) =>
      surfacePaths(theme, { ...base, fill, shadow: true, stroke: null })
        .filter((path) => path.stroke === theme.colors.shadow)
        .flatMap((path) => numbers(path.d).filter((_, index) => index % 2 === 1));
    expect(Math.min(...ys(null))).toBeGreaterThanOrEqual(SKETCH_BLEED + base.height - 8);
    expect(Math.min(...ys(theme.colors.accent))).toBeLessThan(SKETCH_BLEED + base.height - 8);
  });

  it("hachures et craie restent en retrait du contour", () => {
    for (const theme of [doodleThemes.cahier, doodleThemes.ardoise]) {
      const strokes = surfacePaths(theme, { ...base, fill: theme.colors.accent, stroke: null }).filter((path) => path.fill === "none");
      const values = strokes.flatMap((path) => numbers(path.d));
      expect(values.length).toBeGreaterThan(0);
      expect(Math.min(...values), theme.id).toBeGreaterThanOrEqual(SKETCH_BLEED - 2);
      expect(Math.max(...values), theme.id).toBeLessThanOrEqual(SKETCH_BLEED + base.width + 2);
    }
  });

  it("supporte une forme minuscule sans produire de valeur invalide", () => {
    for (const theme of themes) {
      const paths = surfacePaths(theme, { fill: theme.colors.accent, height: 1, radius: 12, seed: 1, shadow: true, stroke: theme.colors.ink, width: 1 });
      expect(paths.every((path) => !path.d.includes("NaN"))).toBe(true);
    }
  });
});

describe("tracés annexes", () => {
  it("le rayon ne dépasse jamais la moitié du petit côté", () => {
    expect(roundedRectD(0, 0, 40, 20, 999)).toBe(roundedRectD(0, 0, 40, 20, 10));
    expect(roundedRectD(0, 0, 40, 20, 0)).not.toContain("Q");
  });

  it.each(themes)("$id : le souligné tient dans la largeur du titre", (theme) => {
    const values = underlinePaths(theme, { color: theme.colors.mark, seed: 3, width: 120 }).flatMap((path) => numbers(path.d));
    expect(values.length).toBeGreaterThan(0);
    expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...values)).toBeLessThanOrEqual(120 + SKETCH_BLEED * 2);
  });

  it("la coche dépasse de sa case", () => {
    const values = checkPaths(doodleThemes.cahier, 26, 3, "#D92B3A").flatMap((path) => numbers(path.d));
    expect(Math.max(...values)).toBeGreaterThan(SKETCH_BLEED + 26);
  });
});

describe("rulingPaths", () => {
  it("Seyès : trois interlignes fins entre deux lignes fortes, et une marge", () => {
    const ruling = rulingPaths("seyes", 320, 200, 18);
    const lightRows = ruling.light.split("M").filter(Boolean).length;
    const strongRows = ruling.strong.split("M").filter((part) => part.includes("H")).length;
    expect(strongRows).toBe(Math.floor((200 - 1) / (RULE_STEP * 4)));
    expect(lightRows).toBe(Math.ceil((200 - RULE_STEP * 4) / RULE_STEP) - strongRows);
    expect(ruling.margin).toBe("M 18 0 V 200");
    expect(ruling.strong).toContain("V 200");
  });

  it("feuille lignée : ni interligne, ni verticale, ni marge", () => {
    const ruling = rulingPaths("lined", 320, 200, 18);
    expect(ruling.light).toBe("");
    expect(ruling.margin).toBe("");
    expect(ruling.strong).not.toContain("V");
  });

  it("page vide : aucun tracé", () => {
    expect(rulingPaths("seyes", 0, 0, 18)).toEqual({ light: "", margin: "M 18 0 V 0", strong: "" });
  });
});

describe("utilitaires", () => {
  it("seedFrom est stable, positif, et distingue les libellés", () => {
    expect(seedFrom("Jouer")).toBe(seedFrom("Jouer"));
    expect(seedFrom("Jouer")).not.toBe(seedFrom("Annuler"));
    expect(seedFrom("Jouer", 1)).not.toBe(seedFrom("Jouer", 2));
    expect(seedFrom("")).toBeGreaterThan(0);
  });

  it("clampProgress borne et neutralise les valeurs invalides", () => {
    expect(clampProgress(-1)).toBe(0);
    expect(clampProgress(2)).toBe(1);
    expect(clampProgress(Number.NaN)).toBe(0);
    expect(clampProgress(0.4)).toBe(0.4);
  });

  it("blend et contrastRatio", () => {
    expect(blend("#000000", "#FFFFFF", 0.5)).toBe("#808080");
    expect(blend("#123456", "#FFFFFF", 1)).toBe("#123456");
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(() => blend("rgba(0,0,0,1)", "#FFFFFF", 1)).toThrow();
  });

  it("un remplissage appuyé couvre toujours plus que le même au repos", () => {
    for (const theme of themes) {
      expect(fillCoverage(theme, undefined, true)).toBeGreaterThanOrEqual(fillCoverage(theme, undefined, false));
      expect(fillCoverage(theme)).toBeGreaterThan(0);
      expect(fillCoverage(theme)).toBeLessThanOrEqual(1);
    }
  });
});
