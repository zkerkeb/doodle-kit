import { generator, type SketchPath, toSketchPaths } from "./sketch";
import type { DoodleTheme } from "./theme";

/** Les icônes sont dessinées dans un carré de 24 unités. */
export const ICON_BOX = 24;

type IconStroke = string | { d: string; fill: true };

function circle(cx: number, cy: number, r: number): string {
  return `M ${cx} ${cy - r} A ${r} ${r} 0 1 0 ${cx} ${cy + r} A ${r} ${r} 0 1 0 ${cx} ${cy - r}`;
}

/**
 * Chaque icône est une liste de traits simples : c'est le moteur de tracé qui leur donne
 * le tremblé du thème. Un trait marqué `fill` est une forme fermée, pleine quand l'icône l'est.
 */
const ICONS = {
  "alert": [{ d: "M 12 4 L 21 19.5 H 3 Z", fill: true }, "M 12 10 V 14.5", "M 12 17.2 V 17.5"],
  "arrow-left": ["M 20 12 H 5", "M 11 6 L 5 12 L 11 18"],
  "arrow-right": ["M 4 12 H 19", "M 13 6 L 19 12 L 13 18"],
  "backspace": ["M 9 6 H 20 V 18 H 9 L 3.5 12 Z", "M 12 9.5 L 16.5 14.5", "M 16.5 9.5 L 12 14.5"],
  "bell": [{ d: "M 6 17 C 7 15.5 7 13 7 10.5 C 7 7 9 5 12 5 C 15 5 17 7 17 10.5 C 17 13 17 15.5 18 17 Z", fill: true }, "M 10 19.6 C 10.6 20.6 13.4 20.6 14 19.6"],
  "bolt": [{ d: "M 13 3 L 5 13.5 H 11.5 L 10.5 21 L 19 10 H 12.5 Z", fill: true }],
  "calendar": ["M 4 6 H 20 V 20 H 4 Z", "M 4 10.5 H 20", "M 8 3 V 7.5", "M 16 3 V 7.5"],
  "check": ["M 4 12.5 L 9.5 18 L 20 6.5"],
  "check-circle": [circle(12, 12, 8.6), "M 8 12.3 L 11 15.3 L 16.3 9"],
  "chevron-down": ["M 5 9 L 12 16 L 19 9"],
  "chevron-left": ["M 15 5 L 8 12 L 15 19"],
  "chevron-right": ["M 9 5 L 16 12 L 9 19"],
  "chevron-up": ["M 5 15 L 12 8 L 19 15"],
  "clock": [circle(12, 12, 8.6), "M 12 7 V 12 L 15.5 14"],
  "close": ["M 6 6 L 18 18", "M 18 6 L 6 18"],
  "eye": ["M 2.5 12 C 5 7.5 8.5 5.5 12 5.5 C 15.5 5.5 19 7.5 21.5 12 C 19 16.5 15.5 18.5 12 18.5 C 8.5 18.5 5 16.5 2.5 12 Z", { d: circle(12, 12, 2.8), fill: true }],
  "flag": ["M 6 21 V 4", { d: "M 6 5 H 18 L 15.5 9 L 18 13 H 6 Z", fill: true }],
  "flame": [{ d: "M 12 3 C 13 7 17.5 9 17.5 14 C 17.5 17.5 15 20.5 12 20.5 C 9 20.5 6.5 17.5 6.5 14 C 6.5 11.5 8 10 9 8.5 C 9.5 10 10.5 10.8 11.2 11 C 10.8 8 11 5 12 3 Z", fill: true }],
  "grid": [
    { d: "M 4 4 H 10 V 10 H 4 Z", fill: true },
    { d: "M 14 4 H 20 V 10 H 14 Z", fill: true },
    { d: "M 4 14 H 10 V 20 H 4 Z", fill: true },
    { d: "M 14 14 H 20 V 20 H 14 Z", fill: true }
  ],
  "heart": [{ d: "M 12 20 C 5 15 3 11.5 3 8.5 C 3 5.5 5.5 4 7.5 4 C 9.5 4 11 5 12 7 C 13 5 14.5 4 16.5 4 C 18.5 4 21 5.5 21 8.5 C 21 11.5 19 15 12 20 Z", fill: true }],
  "home": ["M 3.5 11.5 L 12 4 L 20.5 11.5", "M 6 10 V 20 H 18 V 10"],
  "hourglass": ["M 7 4 H 17", "M 7 20 H 17", "M 8 4 C 8 9 16 15 16 20", "M 16 4 C 16 9 8 15 8 20"],
  "infinity": ["M 12 12 C 10 8.5 4 8.5 4 12 C 4 15.5 10 15.5 12 12 C 14 8.5 20 8.5 20 12 C 20 15.5 14 15.5 12 12 Z"],
  "info": [circle(12, 12, 8.6), "M 12 11 V 16.5", "M 12 7.6 V 7.9"],
  "lock": [{ d: "M 6 11 H 18 V 20 H 6 Z", fill: true }, "M 8.5 11 V 8 C 8.5 5.5 10 4 12 4 C 14 4 15.5 5.5 15.5 8 V 11"],
  "minus": ["M 5 12 H 19"],
  "pause": ["M 8.5 5 V 19", "M 15.5 5 V 19"],
  "pencil": ["M 4 20 L 5 15.5 L 16 4.5 L 19.5 8 L 8.5 19 Z", "M 14 6.5 L 17.5 10"],
  "play": [{ d: "M 8 5 L 19 12 L 8 19 Z", fill: true }],
  "plus": ["M 12 5 V 19", "M 5 12 H 19"],
  "refresh": ["M 19 12 A 7 7 0 1 1 16.4 6.5", "M 16.8 3 L 17 7 L 13 7.4"],
  "search": [circle(10.5, 10.5, 6), "M 15 15 L 20 20"],
  "settings": [circle(12, 12, 6.6), circle(12, 12, 2.6), "M 12 2.6 V 5.4", "M 12 18.6 V 21.4", "M 2.6 12 H 5.4", "M 18.6 12 H 21.4", "M 5.4 5.4 L 7.3 7.3", "M 16.7 16.7 L 18.6 18.6", "M 5.4 18.6 L 7.3 16.7", "M 16.7 7.3 L 18.6 5.4"],
  "share": ["M 12 15 V 4", "M 8 7.5 L 12 3.5 L 16 7.5", "M 7 11 H 5 V 20 H 19 V 11 H 17"],
  "sparkles": [
    { d: "M 10 4 C 10.6 8 12 9.4 16 10 C 12 10.6 10.6 12 10 16 C 9.4 12 8 10.6 4 10 C 8 9.4 9.4 8 10 4 Z", fill: true },
    { d: "M 18 14 C 18.3 16 19 16.7 21 17 C 19 17.3 18.3 18 18 20 C 17.7 18 17 17.3 15 17 C 17 16.7 17.7 16 18 14 Z", fill: true }
  ],
  "star": [{ d: "M 12 3 L 14.6 9 L 21 9.6 L 16.2 13.9 L 17.7 20.3 L 12 16.9 L 6.3 20.3 L 7.8 13.9 L 3 9.6 L 9.4 9 Z", fill: true }],
  "tag": ["M 4 4 H 11.5 L 20 12.5 L 12.5 20 L 4 11.5 Z", circle(7.8, 7.8, 1)],
  "trash": ["M 5 7 H 19", "M 9 7 V 4.5 H 15 V 7", "M 7 7 L 8 20 H 16 L 17 7"],
  "trophy": [{ d: "M 7 4 H 17 V 9 C 17 12 15 14 12 14 C 9 14 7 12 7 9 Z", fill: true }, "M 7 5.5 H 4 C 4 8.5 5 10 7.5 10.3", "M 17 5.5 H 20 C 20 8.5 19 10 16.5 10.3", "M 12 14 V 18", "M 8 20 H 16"],
  "unlock": [{ d: "M 6 11 H 18 V 20 H 6 Z", fill: true }, "M 8.5 11 V 8 C 8.5 5.5 10 4 12 4 C 13.6 4 14.8 4.9 15.3 6.4"],
  "user": [{ d: circle(12, 8, 4), fill: true }, "M 4.5 20.5 C 5 16.5 8 14.5 12 14.5 C 16 14.5 19 16.5 19.5 20.5"]
} satisfies Record<string, IconStroke[]>;

export type DoodleIconName = keyof typeof ICONS;

export const doodleIconNames = Object.keys(ICONS) as DoodleIconName[];

export type IconSpec = {
  color: string;
  /** Remplit les formes fermées de l'icône au lieu de n'en tracer que le contour. */
  filled?: boolean;
  name: DoodleIconName;
  seed: number;
  /** Taille affichée, en points : sert à garder un trait d'épaisseur constante. */
  size: number;
};

/** Épaisseur du trait d'une icône, en points : celle du thème, bornée pour rester lisible en petit. */
export function iconStrokeWidth(theme: DoodleTheme, size: number): number {
  return Math.max(1.4, Math.min(theme.stroke.bold, size * 0.11));
}

/** Tracés d'une icône, dans son carré de 24 unités. */
export function iconPaths(theme: DoodleTheme, spec: IconSpec): SketchPath[] {
  const strokeWidth = (iconStrokeWidth(theme, spec.size) * ICON_BOX) / spec.size;
  // Le tremblé est exprimé en unités du carré : on le réduit pour qu'une petite icône reste reconnaissable.
  const roughness = Math.min(0.9, theme.stroke.roughness * 0.45);

  return (ICONS[spec.name] as IconStroke[]).flatMap((stroke, index) => {
    const d = typeof stroke === "string" ? stroke : stroke.d;
    const solid = spec.filled === true && typeof stroke !== "string";
    return toSketchPaths(
      generator.path(d, {
        bowing: 0.6,
        disableMultiStroke: true,
        fill: solid ? spec.color : undefined,
        fillStyle: "solid",
        preserveVertices: true,
        roughness,
        seed: spec.seed + index * 13,
        stroke: spec.color,
        strokeWidth
      }),
      1
    );
  });
}
