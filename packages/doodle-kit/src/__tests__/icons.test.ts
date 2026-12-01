import { describe, expect, it } from "vitest";

import { badgeText } from "../badge";
import { doodleIconNames, ICON_BOX, iconPaths, iconStrokeWidth } from "../icons";
import { doodleThemeIds, doodleThemes } from "../theme";

const themes = doodleThemeIds.map((id) => doodleThemes[id]);

function numbers(d: string): number[] {
  return (d.match(/-?\d+(\.\d+)?(e-?\d+)?/g) ?? []).map(Number);
}

describe("icônes", () => {
  it("le jeu couvre au moins les usages relevés dans les apps", () => {
    for (const name of ["check", "close", "plus", "play", "lock", "settings", "chevron-right", "arrow-left", "star", "trophy", "calendar", "share", "refresh", "flame"] as const) {
      expect(doodleIconNames).toContain(name);
    }
  });

  it.each(themes)("$id : chaque icône se trace sans valeur invalide et reste dans son carré", (theme) => {
    for (const name of doodleIconNames) {
      const paths = iconPaths(theme, { color: "#000000", name, seed: 1, size: 22 });
      expect(paths.length, name).toBeGreaterThan(0);
      const values = paths.flatMap((path) => numbers(path.d));
      expect(values.every(Number.isFinite), name).toBe(true);
      expect(Math.min(...values), name).toBeGreaterThanOrEqual(-2);
      expect(Math.max(...values), name).toBeLessThanOrEqual(ICON_BOX + 2);
    }
  });

  it("une icône pleine remplit ses formes fermées, une icône au trait ne remplit rien", () => {
    const theme = doodleThemes.feutre;
    const outline = iconPaths(theme, { color: "#112233", name: "heart", seed: 1, size: 24 });
    const filled = iconPaths(theme, { color: "#112233", filled: true, name: "heart", seed: 1, size: 24 });
    expect(outline.every((path) => path.fill === "none")).toBe(true);
    expect(filled.some((path) => path.fill === "#112233")).toBe(true);
  });

  it("« plein » n'a aucun effet sur une icône faite de simples traits", () => {
    const filled = iconPaths(doodleThemes.cahier, { color: "#112233", filled: true, name: "close", seed: 1, size: 24 });
    expect(filled.every((path) => path.fill === "none")).toBe(true);
  });

  it("le trait garde une épaisseur lisible quelle que soit la taille", () => {
    for (const theme of themes) {
      expect(iconStrokeWidth(theme, 12)).toBeGreaterThanOrEqual(1.4);
      expect(iconStrokeWidth(theme, 64)).toBeLessThanOrEqual(theme.stroke.bold);
      expect(iconStrokeWidth(theme, 16)).toBeLessThanOrEqual(iconStrokeWidth(theme, 40));
    }
  });
});

describe("badgeText", () => {
  it("n'affiche rien quand il n'y a rien à compter", () => {
    expect(badgeText(0, 99)).toBeNull();
    expect(badgeText(-3, 99)).toBeNull();
    expect(badgeText(Number.NaN, 99)).toBeNull();
  });

  it("affiche le nombre, plafonné", () => {
    expect(badgeText(1, 99)).toBe("1");
    expect(badgeText(99, 99)).toBe("99");
    expect(badgeText(100, 99)).toBe("99+");
    expect(badgeText(12.9, 99)).toBe("12");
    expect(badgeText(10, 9)).toBe("9+");
  });
});
