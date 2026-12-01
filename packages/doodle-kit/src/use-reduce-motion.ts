import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

/** Vrai quand la personne a demandé au système de réduire les animations. */
export function useReduceMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let active = true;
    // Selon la plateforme (navigateur ancien, rendu côté serveur), la réponse ou l'abonnement peuvent manquer.
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled?.())
      .then((value) => {
        if (active && typeof value === "boolean") {
          setReduced(value);
        }
      })
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener?.("reduceMotionChanged", setReduced) as { remove?: () => void } | undefined;
    return () => {
      active = false;
      subscription?.remove?.();
    };
  }, []);

  return reduced;
}
