export type DoodleThemeId = "cahier" | "feutre" | "croquis" | "ardoise" | "crayon";

export type DoodleToneName = "green" | "yellow" | "pink" | "blue" | "violet" | "neutral";

/**
 * Manière de remplir une forme : hachures au stylo, aplat, lavis d'aquarelle, craie frottée,
 * coloriage au crayon de couleur (`scribble`, dans un contour) ou gribouillis libre (`scrawl`, sans contour).
 */
export type DoodleFillStyle = "hachure" | "solid" | "wash" | "chalk" | "scribble" | "scrawl";

export type DoodleTone = {
  /** Couleur posée dans la forme. */
  fill: string;
  /** Couleur du texte écrit par-dessus. */
  ink: string;
};

export type DoodleTheme = {
  id: string;
  label: string;
  scheme: "light" | "dark";
  colors: {
    paper: string;
    /** Fond des formes « vides » (champ, bouton secondaire, case). `null` laisse voir le papier. */
    surface: string | null;
    ink: string;
    inkMuted: string;
    /** Le stylo qui corrige : soulignés, coches, boucle autour de l'onglet choisi. */
    mark: string;
    focus: string;
    /** Couleur de la coche, et fond de la case une fois cochée (`null` : case laissée vide). */
    check: string;
    checkFill: string | null;
    accent: string;
    accentPressed: string;
    onAccent: string;
    /** Trait et texte du bouton secondaire. */
    secondary: string;
    disabled: string;
    disabledFill: string | null;
    shadow: string;
    rule: string;
    ruleStrong: string;
    margin: string;
    tones: Record<DoodleToneName, DoodleTone>;
  };
  stroke: {
    width: number;
    bold: number;
    roughness: number;
    bowing: number;
    /** Deux passages de stylo au lieu d'un. */
    doubled: boolean;
    /** Le crayon repasse sur son trait : passages séparés et plus légers, qui foncent là où ils se croisent. */
    retraced: boolean;
    /** Les éléments désactivés sont tracés en pointillés. */
    dashedWhenDisabled: boolean;
  };
  fill: {
    style: DoodleFillStyle;
    gap: number;
    weight: number;
    angle: number;
    opacity: number;
    /** Décalage de l'aplat par rapport au contour, comme un feutre qui dépasse. */
    offsetX: number;
    offsetY: number;
    /** Boutons, pastilles et compteurs colorés perdent leur contour : un gribouillis libre, le texte posé dessus. */
    loose: boolean;
  };
  shadow: {
    kind: "none" | "hard" | "hatch";
    offset: number;
  };
  radius: { sm: number; md: number; lg: number };
  fonts: {
    title: string;
    body: string;
    bold: string;
    /** Les polices manuscrites n'ont pas le même œil : facteurs appliqués aux tailles de base. */
    titleScale: number;
    bodyScale: number;
    /** Hauteur de ligne des titres, en multiple de la taille. */
    titleLeading: number;
  };
  paper: "seyes" | "lined" | "grain" | "board";
  /** Grain posé sur les remplissages (0 = aucun). */
  grain: number;
  underline: "wave" | "squiggle" | "brush" | "double" | "scratch";
  tabs: {
    container: "segmented" | "pill" | "bare";
    selection: "loop" | "blob" | "brush" | "ring" | "scribble";
  };
};

const cahier: DoodleTheme = {
  id: "cahier",
  label: "Cahier",
  scheme: "light",
  colors: {
    paper: "#FDFDFF",
    surface: "#FDFDFF",
    ink: "#1D2CA3",
    inkMuted: "#6F7386",
    mark: "#D92B3A",
    focus: "#2447E0",
    check: "#D92B3A",
    checkFill: null,
    accent: "#57BE4C",
    accentPressed: "#2F9A35",
    onAccent: "#16237F",
    secondary: "#1D2CA3",
    disabled: "#73737B",
    disabledFill: "#C9C9CF",
    shadow: "#1D2CA3",
    rule: "#D9DCF6",
    ruleStrong: "#B4BAEC",
    margin: "#E3525E",
    tones: {
      green: { fill: "#6CCB5F", ink: "#16237F" },
      yellow: { fill: "#F2D53C", ink: "#16237F" },
      pink: { fill: "#F291C4", ink: "#16237F" },
      blue: { fill: "#6FB3F2", ink: "#16237F" },
      violet: { fill: "#B7A0F0", ink: "#16237F" },
      neutral: { fill: "#B9B9C0", ink: "#16237F" }
    }
  },
  stroke: { width: 1.7, bold: 2.6, roughness: 0.8, bowing: 1, doubled: true, retraced: false, dashedWhenDisabled: true },
  fill: { style: "hachure", gap: 4.2, weight: 1.7, angle: -41, opacity: 0.8, offsetX: 0, offsetY: 0, loose: false },
  shadow: { kind: "none", offset: 0 },
  radius: { sm: 7, md: 12, lg: 18 },
  fonts: {
    title: "PlaywriteFRModerne_400Regular",
    body: "PatrickHand_400Regular",
    bold: "PatrickHand_400Regular",
    titleScale: 0.78,
    bodyScale: 1.12,
    titleLeading: 1.75
  },
  paper: "seyes",
  grain: 0,
  underline: "wave",
  tabs: { container: "segmented", selection: "loop" }
};

const feutre: DoodleTheme = {
  id: "feutre",
  label: "Feutre",
  scheme: "light",
  colors: {
    paper: "#FFFDF6",
    surface: "#FFFFFF",
    ink: "#26231F",
    inkMuted: "#6E6A64",
    mark: "#EC3B78",
    focus: "#0A8469",
    check: "#0A8469",
    checkFill: "#BFEFC6",
    accent: "#0A8469",
    accentPressed: "#076B55",
    onAccent: "#FFFFFF",
    secondary: "#26231F",
    disabled: "#77746F",
    disabledFill: "#ECEAE4",
    shadow: "#26231F",
    rule: "#F1EDE0",
    ruleStrong: "#F1EDE0",
    margin: "#F1EDE0",
    tones: {
      green: { fill: "#BFEFC6", ink: "#26231F" },
      yellow: { fill: "#FFE27A", ink: "#26231F" },
      pink: { fill: "#FFB7CB", ink: "#26231F" },
      blue: { fill: "#BFE3FF", ink: "#26231F" },
      violet: { fill: "#DCCBFF", ink: "#26231F" },
      neutral: { fill: "#EFEDE6", ink: "#26231F" }
    }
  },
  stroke: { width: 3, bold: 3.8, roughness: 0.55, bowing: 1.2, doubled: false, retraced: false, dashedWhenDisabled: false },
  fill: { style: "solid", gap: 0, weight: 0, angle: 0, opacity: 1, offsetX: 2, offsetY: 2, loose: false },
  shadow: { kind: "hard", offset: 4 },
  radius: { sm: 9, md: 14, lg: 20 },
  fonts: {
    title: "Grandstander_800ExtraBold",
    body: "Grandstander_600SemiBold",
    bold: "Grandstander_800ExtraBold",
    titleScale: 1,
    bodyScale: 0.98,
    titleLeading: 1.2
  },
  paper: "lined",
  grain: 0,
  underline: "squiggle",
  tabs: { container: "pill", selection: "blob" }
};

const croquis: DoodleTheme = {
  id: "croquis",
  label: "Croquis",
  scheme: "light",
  colors: {
    paper: "#F7F0E3",
    surface: null,
    ink: "#45423E",
    inkMuted: "#6F6A63",
    mark: "#D0544A",
    focus: "#3F9A3E",
    check: "#45423E",
    checkFill: "#8FD07A",
    accent: "#79C55F",
    accentPressed: "#3E9B3D",
    onAccent: "#23211E",
    secondary: "#45423E",
    disabled: "#77726B",
    disabledFill: "#CFC9BD",
    shadow: "#45423E",
    rule: "#E9DFCC",
    ruleStrong: "#E9DFCC",
    margin: "#E9DFCC",
    tones: {
      green: { fill: "#8FD07A", ink: "#23211E" },
      yellow: { fill: "#F4CF5E", ink: "#23211E" },
      pink: { fill: "#F2978F", ink: "#23211E" },
      blue: { fill: "#8FC4EA", ink: "#23211E" },
      violet: { fill: "#B193E6", ink: "#23211E" },
      neutral: { fill: "#D8D0C1", ink: "#23211E" }
    }
  },
  stroke: { width: 1.3, bold: 2, roughness: 1.5, bowing: 1.4, doubled: true, retraced: false, dashedWhenDisabled: false },
  fill: { style: "wash", gap: 0, weight: 0, angle: 0, opacity: 0.36, offsetX: 0, offsetY: 0, loose: false },
  shadow: { kind: "hatch", offset: 4 },
  radius: { sm: 7, md: 12, lg: 16 },
  fonts: {
    title: "Caveat_700Bold",
    body: "Kalam_400Regular",
    bold: "Kalam_700Bold",
    titleScale: 1.22,
    bodyScale: 1,
    titleLeading: 1.15
  },
  paper: "grain",
  grain: 0.5,
  underline: "brush",
  tabs: { container: "bare", selection: "brush" }
};

const ardoise: DoodleTheme = {
  id: "ardoise",
  label: "Ardoise",
  scheme: "dark",
  colors: {
    paper: "#22302B",
    surface: null,
    ink: "#F4F3EC",
    inkMuted: "#B4C0B9",
    mark: "#F5DD5B",
    focus: "#8ECDF5",
    check: "#F5DD5B",
    checkFill: null,
    accent: "#7FE3A0",
    accentPressed: "#B5F5C9",
    onAccent: "#15201C",
    secondary: "#F5A3BB",
    disabled: "#93A19A",
    disabledFill: null,
    shadow: "#F4F3EC",
    rule: "#2B3B35",
    ruleStrong: "#2B3B35",
    margin: "#2B3B35",
    tones: {
      green: { fill: "#7FE3A0", ink: "#15201C" },
      yellow: { fill: "#F5DD5B", ink: "#15201C" },
      pink: { fill: "#F29BB4", ink: "#15201C" },
      blue: { fill: "#8ECDF5", ink: "#15201C" },
      violet: { fill: "#C6B2F2", ink: "#15201C" },
      neutral: { fill: "#DADAD2", ink: "#15201C" }
    }
  },
  stroke: { width: 2.3, bold: 3.2, roughness: 1.25, bowing: 1, doubled: true, retraced: false, dashedWhenDisabled: true },
  fill: { style: "chalk", gap: 3.4, weight: 2.4, angle: -38, opacity: 0.86, offsetX: 0, offsetY: 0, loose: false },
  shadow: { kind: "none", offset: 0 },
  radius: { sm: 7, md: 12, lg: 16 },
  fonts: {
    title: "GochiHand_400Regular",
    body: "PatrickHand_400Regular",
    bold: "GochiHand_400Regular",
    titleScale: 1.08,
    bodyScale: 1.12,
    titleLeading: 1.2
  },
  paper: "board",
  grain: 0.42,
  underline: "double",
  tabs: { container: "bare", selection: "ring" }
};

const crayon: DoodleTheme = {
  id: "crayon",
  label: "Crayon",
  scheme: "light",
  colors: {
    paper: "#FCFBF8",
    surface: "#FCFBF8",
    ink: "#45454B",
    inkMuted: "#6A6A71",
    mark: "#D63A2F",
    focus: "#2B63C4",
    check: "#2B63C4",
    checkFill: "#F5CF3D",
    accent: "#43A85A",
    accentPressed: "#33984D",
    onAccent: "#1F1F24",
    secondary: "#45454B",
    disabled: "#77777D",
    disabledFill: "#BDBDC2",
    shadow: "#45454B",
    rule: "#ECEAE4",
    ruleStrong: "#ECEAE4",
    margin: "#ECEAE4",
    tones: {
      green: { fill: "#5DBB63", ink: "#1F1F24" },
      yellow: { fill: "#F5CF3D", ink: "#1F1F24" },
      pink: { fill: "#F08AA8", ink: "#1F1F24" },
      blue: { fill: "#5FA8E8", ink: "#1F1F24" },
      violet: { fill: "#A98BE0", ink: "#1F1F24" },
      neutral: { fill: "#B5B5BA", ink: "#1F1F24" }
    }
  },
  stroke: { width: 1.8, bold: 2.6, roughness: 1.05, bowing: 1.3, doubled: true, retraced: true, dashedWhenDisabled: false },
  fill: { style: "scribble", gap: 3.8, weight: 1.5, angle: -52, opacity: 0.82, offsetX: 0, offsetY: 0, loose: true },
  shadow: { kind: "none", offset: 0 },
  radius: { sm: 6, md: 10, lg: 14 },
  fonts: {
    title: "CabinSketch_700Bold",
    body: "Schoolbell_400Regular",
    bold: "Schoolbell_400Regular",
    titleScale: 1.04,
    bodyScale: 1.1,
    titleLeading: 1.2
  },
  paper: "grain",
  grain: 0.5,
  underline: "scratch",
  tabs: { container: "bare", selection: "scribble" }
};

export const doodleThemes: Record<DoodleThemeId, DoodleTheme> = { cahier, feutre, croquis, ardoise, crayon };

export const doodleThemeIds = Object.keys(doodleThemes) as DoodleThemeId[];

type DeepPartial<T> = T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;

export type DoodleThemeOverrides = DeepPartial<DoodleTheme>;

/** Part d'un thème existant et ne remplace que ce qui est donné : c'est ainsi qu'on ajoute une nouvelle DA. */
export function createDoodleTheme(base: DoodleTheme, overrides: DoodleThemeOverrides): DoodleTheme {
  return merge(base, overrides) as DoodleTheme;
}

function merge(base: unknown, overrides: unknown): unknown {
  if (overrides === undefined) {
    return base;
  }
  if (!isPlainObject(base) || !isPlainObject(overrides)) {
    return overrides;
  }
  const result: Record<string, unknown> = { ...base };
  for (const key of Object.keys(overrides)) {
    result[key] = merge(base[key], overrides[key]);
  }
  return result;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
