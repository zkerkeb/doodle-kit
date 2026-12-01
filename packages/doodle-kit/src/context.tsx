import { createContext, type ReactNode, useContext } from "react";

import { type DoodleTheme, type DoodleThemeId, doodleThemes } from "./theme";

const DoodleContext = createContext<DoodleTheme>(doodleThemes.cahier);

type DoodleProviderProps = {
  children: ReactNode;
  /** Nom d'un thème fourni, ou un thème fabriqué avec `createDoodleTheme`. */
  theme: DoodleThemeId | DoodleTheme;
};

export function DoodleProvider({ children, theme }: DoodleProviderProps) {
  const value = typeof theme === "string" ? doodleThemes[theme] : theme;
  return <DoodleContext.Provider value={value}>{children}</DoodleContext.Provider>;
}

export function useDoodleTheme(): DoodleTheme {
  return useContext(DoodleContext);
}

type DoodleInk = { ink: string; muted: string };

const InkContext = createContext<DoodleInk | null>(null);

/** Posé par une carte colorée : le texte qu'elle contient prend l'encre lisible sur cette couleur. */
export function DoodleInkProvider({ children, ink }: { children: ReactNode; ink: string | null }) {
  const value = ink ? { ink, muted: ink } : null;
  return <InkContext.Provider value={value}>{children}</InkContext.Provider>;
}

/** Encre du texte à cet endroit : celle du thème, ou celle imposée par la surface colorée qui l'entoure. */
export function useDoodleInk(): DoodleInk {
  const theme = useContext(DoodleContext);
  const local = useContext(InkContext);
  return local ?? { ink: theme.colors.ink, muted: theme.colors.inkMuted };
}
