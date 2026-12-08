import CabinSketch_700Bold from "@expo-google-fonts/cabin-sketch/700Bold/CabinSketch_700Bold.ttf";
import Caveat_700Bold from "@expo-google-fonts/caveat/700Bold/Caveat_700Bold.ttf";
import GochiHand_400Regular from "@expo-google-fonts/gochi-hand/400Regular/GochiHand_400Regular.ttf";
import Grandstander_600SemiBold from "@expo-google-fonts/grandstander/600SemiBold/Grandstander_600SemiBold.ttf";
import Grandstander_800ExtraBold from "@expo-google-fonts/grandstander/800ExtraBold/Grandstander_800ExtraBold.ttf";
import Kalam_400Regular from "@expo-google-fonts/kalam/400Regular/Kalam_400Regular.ttf";
import Kalam_700Bold from "@expo-google-fonts/kalam/700Bold/Kalam_700Bold.ttf";
import PatrickHand_400Regular from "@expo-google-fonts/patrick-hand/400Regular/PatrickHand_400Regular.ttf";
import PlaywriteFRModerne_400Regular from "@expo-google-fonts/playwrite-fr-moderne/400Regular/PlaywriteFRModerne_400Regular.ttf";
import Schoolbell_400Regular from "@expo-google-fonts/schoolbell/400Regular/Schoolbell_400Regular.ttf";
import { useFonts } from "expo-font";

import type { DoodleThemeId } from "./theme";

/** Polices manuscrites de chaque thème, toutes sous licence OFL. La clé est le nom à donner à `fontFamily`. */
export const doodleFontsByTheme: Record<DoodleThemeId, Record<string, number>> = {
  ardoise: { GochiHand_400Regular, PatrickHand_400Regular },
  cahier: { PatrickHand_400Regular, PlaywriteFRModerne_400Regular },
  crayon: { CabinSketch_700Bold, Schoolbell_400Regular },
  croquis: { Caveat_700Bold, Kalam_400Regular, Kalam_700Bold },
  feutre: { Grandstander_600SemiBold, Grandstander_800ExtraBold }
};

export const doodleFonts: Record<string, number> = Object.assign({}, ...Object.values(doodleFontsByTheme));

/**
 * Charge les polices des thèmes demandés (tous par défaut).
 * Renvoie `true` quand elles sont prêtes : n'afficher les composants qu'à ce moment-là.
 */
export function useDoodleFonts(themes?: DoodleThemeId[]): boolean {
  const assets = themes ? Object.assign({}, ...themes.map((id) => doodleFontsByTheme[id])) : doodleFonts;
  const [loaded] = useFonts(assets);
  return loaded;
}
