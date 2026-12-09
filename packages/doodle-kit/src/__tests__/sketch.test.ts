import { describe, expect, it } from "vitest";

import { blend, contrastRatio, fillCoverage } from "../color";
import { checkPaths, roundedRectD, RULE_STEP, rulingPaths, seedFrom, SKETCH_BLEED, surfacePaths, underlinePaths } from "../sketch";
import { clampProgress } from "../styles";
import { surfaceManner } from "../surface";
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

  it("hachures, craie et gribouillage restent en retrait du contour", () => {
    for (const theme of [doodleThemes.cahier, doodleThemes.ardoise, doodleThemes.crayon]) {
      const strokes = surfacePaths(theme, { ...base, fill: theme.colors.accent, stroke: null }).filter((path) => path.fill === "none");
      const values = strokes.flatMap((path) => numbers(path.d));
      expect(values.length).toBeGreaterThan(0);
      expect(Math.min(...values), theme.id).toBeGreaterThanOrEqual(SKETCH_BLEED - 2);
      expect(Math.max(...values), theme.id).toBeLessThanOrEqual(SKETCH_BLEED + base.width + 2);
    }
  });

  it("crayon : le gribouillage ne perce pas le contour, quelles que soient la taille et la graine", () => {
    const theme = doodleThemes.crayon;
    for (const [width, height] of [[80, 44], [340, 50], [340, 150], [26, 26], [42, 42], [110, 30]]) {
      for (let seed = 1; seed <= 25; seed += 1) {
        for (const pressed of [false, true]) {
          const strokes = surfacePaths(theme, { fill: theme.colors.accent, height, pressed, radius: 10, seed, stroke: null, width }).filter((path) => path.fill === "none");
          const values = strokes.flatMap((path) => numbers(path.d));
          const xs = values.filter((_, index) => index % 2 === 0);
          const ys = values.filter((_, index) => index % 2 === 1);
          const overflow = Math.max(SKETCH_BLEED - Math.min(...xs), SKETCH_BLEED - Math.min(...ys), Math.max(...xs) - SKETCH_BLEED - width, Math.max(...ys) - SKETCH_BLEED - height);
          // Un point et demi au plus : moins que l'épaisseur du contour qui passe par-dessus.
          expect(overflow, `${width}×${height}, graine ${seed}`).toBeLessThanOrEqual(1.5);
        }
      }
    }
  });

  it("crayon : appuyer croise un passage de plus et sature le voile", () => {
    const theme = doodleThemes.crayon;
    const rest = surfacePaths(theme, { ...base, fill: theme.colors.accent, stroke: null });
    const pressed = surfacePaths(theme, { ...base, fill: theme.colors.accent, pressed: true, stroke: null });
    expect(pressed.length).toBeGreaterThan(rest.length);
    expect(pressed[0].opacity).toBeGreaterThan(rest[0].opacity);
  });

  it("crayon : une grande surface est coloriée d'une main plus légère qu'un bouton", () => {
    const theme = doodleThemes.crayon;
    const strokes = (height: number) => surfacePaths(theme, { ...base, fill: theme.colors.accent, height, stroke: null }).filter((path) => path.fill === "none");
    expect(Math.max(...strokes(140).map((path) => path.opacity))).toBeLessThan(Math.max(...strokes(50).map((path) => path.opacity)));
  });

  it("crayon : le contour est repassé trois fois, de plus en plus léger, mais une seule fois en pointillés", () => {
    const theme = doodleThemes.crayon;
    const outline = surfacePaths(theme, { ...base, fill: null, stroke: theme.colors.ink });
    expect(outline).toHaveLength(3);
    expect(outline.map((path) => path.opacity)).toEqual([...outline.map((path) => path.opacity)].sort((a, b) => b - a));
    expect(outline[0].strokeWidth).toBeGreaterThan(outline[2].strokeWidth);
    // Le premier passage suffit à distinguer la forme du papier.
    expect(contrastRatio(blend(theme.colors.ink, theme.colors.paper, outline[0].opacity), theme.colors.paper)).toBeGreaterThanOrEqual(3);

    const dashed = surfacePaths(theme, { ...base, dashed: true, fill: null, stroke: theme.colors.ink });
    expect(dashed).toHaveLength(1);
    expect(dashed[0].dash).toBeDefined();
  });

  it("crayon, gribouillis libre : que des traits, reproductibles, et aucun contour", () => {
    const theme = doodleThemes.crayon;
    const spec = { ...base, fill: theme.colors.accent, fillStyle: "scrawl" as const, stroke: null };
    const paths = surfacePaths(theme, spec);
    expect(paths.length).toBeGreaterThan(0);
    expect(paths.every((path) => path.fill === "none" && path.stroke === theme.colors.accent)).toBe(true);
    expect(paths).toEqual(surfacePaths(theme, spec));
    expect(paths).not.toEqual(surfacePaths(theme, { ...spec, seed: 8 }));
  });

  it("crayon, gribouillis libre : il déborde, mais ni hors de la marge ni sur le bouton voisin", () => {
    const theme = doodleThemes.crayon;
    for (const [width, height] of [[80, 44], [340, 50], [24, 24], [31, 24], [44, 44], [110, 30], [60, 26]]) {
      for (let seed = 1; seed <= 25; seed += 1) {
        for (const pressed of [false, true]) {
          const paths = surfacePaths(theme, { fill: theme.colors.accent, fillStyle: "scrawl", height, pressed, radius: 10, seed, stroke: null, width });
          const values = paths.flatMap((path) => numbers(path.d));
          const xs = values.filter((_, index) => index % 2 === 0);
          const ys = values.filter((_, index) => index % 2 === 1);
          const reach = Math.max(...paths.map((path) => path.strokeWidth)) / 2;
          const label = `${width}×${height}, graine ${seed}`;
          // Le dessin, épaisseur du trait comprise, tient dans la marge du calque : rien n'est coupé.
          expect(Math.min(...xs, ...ys) - reach, label).toBeGreaterThanOrEqual(0);
          expect(Math.max(...xs) + reach, label).toBeLessThanOrEqual(width + SKETCH_BLEED * 2);
          expect(Math.max(...ys) + reach, label).toBeLessThanOrEqual(height + SKETCH_BLEED * 2);
          // Sur les côtés, la queue du crayon reste sous la moitié de l'écart habituel entre deux boutons.
          expect(SKETCH_BLEED - Math.min(...xs), label).toBeLessThanOrEqual(5);
          expect(Math.max(...xs) - SKETCH_BLEED - width, label).toBeLessThanOrEqual(5);
        }
      }
    }
  });

  it("crayon, gribouillis libre : les allers-retours n'ont pas tous la même hauteur", () => {
    const theme = doodleThemes.crayon;
    const [main] = surfacePaths(theme, { ...base, fill: theme.colors.accent, fillStyle: "scrawl", stroke: null });
    const ys = numbers(main.d).filter((_, index) => index % 2 === 1);
    const tops = ys.filter((y) => y < SKETCH_BLEED + base.height * 0.25);
    const bottoms = ys.filter((y) => y > SKETCH_BLEED + base.height * 0.75);
    expect(Math.max(...tops) - Math.min(...tops)).toBeGreaterThan(3);
    expect(Math.max(...bottoms) - Math.min(...bottoms)).toBeGreaterThan(3);
    // Certains traits dépassent la forme, d'autres s'arrêtent avant.
    expect(Math.min(...tops)).toBeLessThan(SKETCH_BLEED);
    expect(Math.max(...tops)).toBeGreaterThan(SKETCH_BLEED);
  });

  it("crayon, gribouillis libre : appuyer repasse une fois de plus, et un petit compteur est gribouillé plus serré", () => {
    const theme = doodleThemes.crayon;
    const scrawl = (width: number, height: number, pressed = false) =>
      surfacePaths(theme, { fill: theme.colors.accent, fillStyle: "scrawl", height, pressed, radius: 10, seed: 7, stroke: null, width });
    expect(scrawl(160, 50, true).length).toBeGreaterThan(scrawl(160, 50).length);

    const strokesPerPoint = (width: number, height: number) => numbers(scrawl(width, height)[0].d).length / width;
    expect(strokesPerPoint(24, 24)).toBeGreaterThan(strokesPerPoint(160, 24) * 1.3);
  });

  it("crayon, gribouillis libre : une forme carrée se gribouille en pastille, ronde et sans queue sur les côtés", () => {
    const theme = doodleThemes.crayon;
    const side = 46;
    for (let seed = 1; seed <= 25; seed += 1) {
      const [main] = surfacePaths(theme, { fill: theme.colors.accent, fillStyle: "scrawl", height: side, radius: 10, seed, stroke: null, width: side });
      const values = numbers(main.d);
      const points = values.filter((_, index) => index % 2 === 0).map((x, index) => ({ x: x - SKETCH_BLEED, y: values[index * 2 + 1] - SKETCH_BLEED }));
      const tall = (from: number, to: number) => {
        const ys = points.filter((point) => point.x >= side * from && point.x <= side * to).map((point) => point.y);
        return Math.max(...ys) - Math.min(...ys);
      };
      const label = `graine ${seed}`;
      // Le crayon ne file pas hors de la forme : pas de moustache de part et d'autre de l'icône.
      expect(Math.min(...points.map((point) => point.x)), label).toBeGreaterThanOrEqual(-2);
      expect(Math.max(...points.map((point) => point.x)), label).toBeLessThanOrEqual(side + 2);
      // Les traits sont longs au milieu et courts sur les côtés.
      expect(tall(0.35, 0.65), label).toBeGreaterThan(side * 0.8);
      expect(tall(0, 0.16), label).toBeLessThan(tall(0.35, 0.65) * 0.8);
      expect(tall(0.84, 1), label).toBeLessThan(tall(0.35, 0.65) * 0.8);
    }
  });

  it("crayon, gribouillis libre : la main s'y reprend, et aucune reprise n'a le même appui", () => {
    const theme = doodleThemes.crayon;
    const scrawl = (width: number) => surfacePaths(theme, { fill: theme.colors.accent, fillStyle: "scrawl", height: 50, radius: 10, seed: 7, stroke: null, width });
    // Une reprise pour un compteur, deux pour un bouton, trois pour un bouton pleine largeur, plus le passage léger.
    expect(scrawl(44)).toHaveLength(2);
    expect(scrawl(160)).toHaveLength(3);
    expect(scrawl(340)).toHaveLength(4);
    const wide = scrawl(340).slice(0, 3);
    expect(new Set(wide.map((path) => path.opacity)).size).toBe(3);
    expect(new Set(wide.map((path) => path.strokeWidth)).size).toBe(3);
    // Les reprises se chevauchent : la suivante commence avant la fin de la précédente.
    const span = (path: { d: string }) => numbers(path.d).filter((_, index) => index % 2 === 0);
    expect(Math.min(...span(wide[1]))).toBeLessThan(Math.max(...span(wide[0])));
    expect(Math.min(...span(wide[2]))).toBeLessThan(Math.max(...span(wide[1])));
  });

  it("le gribouillis libre ne remplace le contour que dans un thème qui le demande, pour une forme colorée qui l'accepte", () => {
    const { crayon, cahier } = doodleThemes;
    const green = crayon.colors.tones.green.fill;
    expect(surfaceManner(crayon, { fill: green, loose: true })).toEqual({ free: true, manner: "scrawl" });
    // Un bouton secondaire, une carte, un champ : ils gardent leur contour.
    expect(surfaceManner(crayon, { fill: green, loose: false })).toEqual({ free: false, manner: undefined });
    expect(surfaceManner(crayon, { fill: crayon.colors.surface, loose: true })).toEqual({ free: false, manner: "solid" });
    expect(surfaceManner(crayon, { fill: null, loose: true })).toEqual({ free: false, manner: undefined });
    expect(surfaceManner(crayon, { fill: green, fillStyle: "solid", loose: true })).toEqual({ free: false, manner: "solid" });
    // Les quatre autres thèmes ne changent pas.
    for (const theme of themes.filter((candidate) => candidate.id !== "crayon")) {
      expect(theme.fill.loose, theme.id).toBe(false);
    }
    expect(surfaceManner(cahier, { fill: cahier.colors.accent, loose: true })).toEqual({ free: false, manner: undefined });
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
