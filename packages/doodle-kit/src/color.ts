import type { DoodleFillStyle, DoodleTheme } from "./theme";

type Rgb = [number, number, number];

export function parseHex(color: string): Rgb {
  const hex = color.replace("#", "");
  const full = hex.length === 3 ? hex.split("").map((part) => part + part).join("") : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    throw new Error(`Couleur non hexadécimale : ${color}`);
  }
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}

function toHex([red, green, blue]: Rgb): string {
  return `#${[red, green, blue].map((part) => Math.round(part).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/** Pose `top` sur `bottom` avec une couverture de 0 à 1. */
export function blend(top: string, bottom: string, coverage: number): string {
  const a = parseHex(top);
  const b = parseHex(bottom);
  const k = Math.max(0, Math.min(1, coverage));
  return toHex([a[0] * k + b[0] * (1 - k), a[1] * k + b[1] * (1 - k), a[2] * k + b[2] * (1 - k)]);
}

function luminance(color: string): number {
  const [red, green, blue] = parseHex(color).map((part) => {
    const value = part / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** Rapport de contraste WCAG entre deux couleurs opaques. */
export function contrastRatio(first: string, second: string): number {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Part du voile frotté sous le gribouillage au crayon, au repos et appuyé (multiplie l'opacité du remplissage). */
export const SCRIBBLE_VEIL = { pressed: 0.7, rest: 0.5 } as const;

/** Gribouillis libre : le crayon est tenu plus à plat (trait plus large) et les allers-retours sont plus espacés, plus serrés une fois appuyé. */
export const SCRAWL = { pressedStep: 1.05, step: 1.45, weight: 1.45 } as const;

/** Part de la forme réellement couverte de couleur, selon la manière de remplir. */
export function fillCoverage(theme: DoodleTheme, style: DoodleFillStyle = theme.fill.style, pressed = false): number {
  switch (style) {
    case "solid":
      return 1;
    case "hachure": {
      const gap = pressed ? theme.fill.gap * 0.62 : theme.fill.gap;
      return Math.min(1, (theme.fill.weight / gap) * theme.fill.opacity * (pressed ? 1.35 : 1));
    }
    case "wash":
      return 1 - (1 - theme.fill.opacity) ** (pressed ? 4 : 3);
    case "chalk":
      return pressed ? 1 : theme.fill.opacity;
    case "scribble": {
      // Le voile, puis le va-et-vient : deux traits par pas, qui se rejoignent en pointe.
      const gap = pressed ? theme.fill.gap * 0.62 : theme.fill.gap;
      const veil = theme.fill.opacity * (pressed ? SCRIBBLE_VEIL.pressed : SCRIBBLE_VEIL.rest);
      const strokes = Math.min(1, (theme.fill.weight * 1.7) / gap) * theme.fill.opacity;
      return 1 - (1 - veil) * (1 - strokes);
    }
    case "scrawl": {
      // Deux traits par aller-retour.
      const step = theme.fill.gap * (pressed ? SCRAWL.pressedStep : SCRAWL.step);
      return Math.min(1, (theme.fill.weight * SCRAWL.weight * 2) / step) * theme.fill.opacity;
    }
  }
}

/** Couleur moyenne perçue d'un remplissage posé sur le papier : sert à vérifier la lisibilité du texte. */
export function perceivedFill(theme: DoodleTheme, color: string, style?: DoodleFillStyle, pressed = false): string {
  return blend(color, theme.colors.paper, fillCoverage(theme, style, pressed));
}
