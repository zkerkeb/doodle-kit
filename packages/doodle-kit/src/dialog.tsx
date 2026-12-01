import type { ReactNode } from "react";
import { Modal, Platform, Pressable, StyleSheet, View } from "react-native";

import { DoodleInkProvider, useDoodleTheme } from "./context";
import { DoodleSurface } from "./surface";
import { DoodleText, DoodleTitle } from "./text";

export type DoodleDialogProps = {
  /** Boutons du bas, du moins engageant au plus engageant. */
  actions?: ReactNode;
  children?: ReactNode;
  /** Nom du geste « toucher en dehors pour fermer », pour les lecteurs d'écran. */
  closeLabel?: string;
  message?: string;
  /** Appelé au toucher en dehors, au bouton Retour d'Android et à la touche Échap. */
  onClose: () => void;
  title: string;
  visible: boolean;
};

/** Fenêtre de dialogue posée sur un voile, au-dessus de la page. */
export function DoodleDialog({ actions, children, closeLabel = "Fermer", message, onClose, title, visible }: DoodleDialogProps) {
  const theme = useDoodleTheme();

  return (
    <Modal animationType="fade" onRequestClose={onClose} statusBarTranslucent transparent visible={visible}>
      <View style={styles.screen}>
        <Pressable
          aria-label={closeLabel}
          onPress={onClose}
          role="button"
          style={[StyleSheet.absoluteFill, { backgroundColor: theme.scheme === "dark" ? "rgba(0, 0, 0, 0.62)" : "rgba(38, 35, 31, 0.42)" }]}
        />
        <DoodleSurface
          aria-label={title}
          aria-modal
          fill={theme.colors.paper}
          fillStyle="solid"
          radius="lg"
          // Sur le web, la fenêtre modale porte déjà ce rôle : on ne le déclare pas deux fois.
          role={Platform.OS === "web" ? undefined : "dialog"}
          seed={109}
          shadow
          style={styles.sheet}>
          {/* La feuille du dialogue est du papier nu : le texte y reprend l'encre du thème, même ouvert depuis une carte colorée. */}
          <DoodleInkProvider ink={null}>
            <DoodleTitle size="md">{title}</DoodleTitle>
            {message ? <DoodleText>{message}</DoodleText> : null}
            {children}
            {actions ? <View style={styles.actions}>{actions}</View> : null}
          </DoodleInkProvider>
        </DoodleSurface>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  actions: { columnGap: 14, flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", marginTop: 6, rowGap: 12 },
  screen: { alignItems: "center", flex: 1, justifyContent: "center", padding: 24 },
  sheet: { gap: 14, maxWidth: 440, padding: 22, width: "100%" }
});
