// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DoodleBadge } from "../badge";
import { DoodleBanner } from "../banner";
import { DoodleButton } from "../button";
import { DoodleCard } from "../card";
import { DoodleCheckbox } from "../checkbox";
import { DoodleProvider } from "../context";
import { DoodleDialog } from "../dialog";
import { DoodleIcon } from "../icon";
import { DoodleIconButton } from "../icon-button";
import { DoodleLetterTile } from "../letter-tile";
import { DoodleListItem } from "../list-item";
import { DoodlePaper } from "../paper";
import { DoodlePill } from "../pill";
import { DoodleProgress } from "../progress";
import { DoodleRadioGroup } from "../radio";
import { DoodleSpinner } from "../spinner";
import { DoodleSwitch } from "../switch";
import { DoodleTabs } from "../tabs";
import { DoodleText, DoodleTitle } from "../text";
import { DoodleTextField } from "../text-field";
import { createDoodleTheme, type DoodleThemeId, doodleThemeIds, doodleThemes } from "../theme";

afterEach(cleanup);

function inTheme(ui: ReactNode, theme: DoodleThemeId = "cahier") {
  return render(<DoodleProvider theme={theme}>{ui}</DoodleProvider>);
}

describe("tous les composants, dans chaque thème", () => {
  it.each(doodleThemeIds)("%s : la page complète se rend sans erreur", (theme) => {
    const { container } = inTheme(
      <DoodlePaper>
        <DoodleTitle underline>Mot du jour</DoodleTitle>
        <DoodleText muted>Trois jeux</DoodleText>
        <DoodleButton icon="play" label="Jouer" />
        <DoodleButton label="Annuler" tone="secondary" />
        <DoodleIconButton accessibilityLabel="Réglages" icon="settings" />
        <DoodleCard taped tone="blue" variant="note">
          <DoodlePill label="difficile" tone="green" />
          <DoodleProgress accessibilityLabel="Avancement" value={0.25} />
        </DoodleCard>
        <DoodleTextField label="Prénom" message="Visible de tous" />
        <DoodleTabs accessibilityLabel="Rubriques" items={[{ key: "a", label: "Jouer" }, { key: "b", label: "Grilles" }]} onChange={() => undefined} value="a" />
        <DoodleCheckbox checked label="Sons" />
        <DoodleSwitch accessibilityLabel="Notifications" value />
        <DoodleRadioGroup accessibilityLabel="Niveau" onChange={() => undefined} options={[{ label: "Facile", value: "facile" }]} value="facile" />
        <DoodleLetterTile letter="m" tone="yellow" />
        <DoodleBanner kind="success" title="Bravo" />
        <DoodleListItem icon="bell" onPress={() => undefined} title="Rappel" value="20 h" />
        <DoodleBadge count={3} />
        <DoodleSpinner />
      </DoodlePaper>,
      theme
    );
    expect(container.textContent).toContain("Mot du jour");
    expect(screen.getByRole("button", { name: "Jouer" })).toBeTruthy();
    expect(screen.getByText("M")).toBeTruthy();
  });
});

describe("DoodleButton", () => {
  it("appelle onPress à l'appui", () => {
    const onPress = vi.fn();
    inTheme(<DoodleButton label="Jouer" onPress={onPress} />);
    fireEvent.click(screen.getByRole("button", { name: "Jouer" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("ne répond pas quand il est désactivé, et l'annonce", () => {
    const onPress = vi.fn();
    inTheme(<DoodleButton disabled label="Jouer" onPress={onPress} />);
    const button = screen.getByRole("button", { name: "Jouer" });
    fireEvent.click(button);
    expect(onPress).not.toHaveBeenCalled();
    expect(button.getAttribute("aria-disabled")).toBe("true");
  });

  it("en chargement : bloque l'appui, se dit occupé et montre l'indicateur", () => {
    const onPress = vi.fn();
    inTheme(<DoodleButton icon="check" label="Enregistrer" loading onPress={onPress} />);
    const button = screen.getByRole("button", { name: "Enregistrer" });
    fireEvent.click(button);
    expect(onPress).not.toHaveBeenCalled();
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole("progressbar", { name: "Chargement" })).toBeTruthy();
  });

  it("prend le nom accessible fourni plutôt que son libellé", () => {
    inTheme(<DoodleButton accessibilityLabel="Jouer la grille du jour" label="Jouer" />);
    expect(screen.getByRole("button", { name: "Jouer la grille du jour" })).toBeTruthy();
  });
});

describe("DoodleIconButton et DoodleIcon", () => {
  it("le bouton-icône porte le nom donné et répond à l'appui", () => {
    const onPress = vi.fn();
    inTheme(<DoodleIconButton accessibilityLabel="Fermer" icon="close" onPress={onPress} variant="plain" />);
    fireEvent.click(screen.getByRole("button", { name: "Fermer" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("une icône décorative est cachée des lecteurs d'écran, une icône nommée est une image", () => {
    const { container } = inTheme(
      <>
        <DoodleIcon name="star" />
        <DoodleIcon accessibilityLabel="Favori" name="heart" />
      </>
    );
    expect(container.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(1);
    expect(screen.getByRole("img", { name: "Favori" })).toBeTruthy();
    expect(container.querySelectorAll("svg path").length).toBeGreaterThan(1);
  });
});

describe("cases, interrupteur, choix, onglets", () => {
  it("la case demande l'état inverse et annonce le sien", () => {
    const onChange = vi.fn();
    inTheme(<DoodleCheckbox checked={false} label="Sons" onChange={onChange} />);
    const box = screen.getByRole("checkbox", { name: "Sons" });
    expect(box.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(box);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("l'interrupteur demande l'état inverse", () => {
    const onValueChange = vi.fn();
    inTheme(<DoodleSwitch accessibilityLabel="Notifications" onValueChange={onValueChange} value />);
    const toggle = screen.getByRole("switch", { name: "Notifications" });
    expect(toggle.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(toggle);
    expect(onValueChange).toHaveBeenCalledWith(false);
  });

  it("le groupe de choix transmet la valeur choisie et ignore l'option désactivée", () => {
    const onChange = vi.fn();
    inTheme(
      <DoodleRadioGroup
        accessibilityLabel="Difficulté"
        onChange={onChange}
        options={[
          { label: "Facile", value: "facile" },
          { label: "Moyen", value: "moyen" },
          { disabled: true, label: "Expert", value: "expert" }
        ]}
        value="facile"
      />
    );
    expect(screen.getByRole("radiogroup", { name: "Difficulté" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Facile" }).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByRole("radio", { name: "Moyen" }));
    fireEvent.click(screen.getByRole("radio", { name: "Expert" }));
    expect(onChange.mock.calls).toEqual([["moyen"]]);
  });

  it("les onglets annoncent celui qui est choisi et transmettent la clé touchée", () => {
    const onChange = vi.fn();
    inTheme(
      <DoodleTabs
        accessibilityLabel="Rubriques"
        items={[
          { key: "jouer", label: "Jouer" },
          { key: "grilles", label: "Grilles" }
        ]}
        onChange={onChange}
        value="jouer"
      />
    );
    expect(screen.getByRole("tab", { name: "Jouer" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tab", { name: "Grilles" }).getAttribute("aria-selected")).toBe("false");
    fireEvent.click(screen.getByRole("tab", { name: "Grilles" }));
    expect(onChange).toHaveBeenCalledWith("grilles");
  });
});

describe("DoodleTextField", () => {
  it("l'intitulé nomme le champ et la saisie remonte", () => {
    const onChangeText = vi.fn();
    inTheme(<DoodleTextField label="Prénom" onChangeText={onChangeText} placeholder="Ton prénom" />);
    const input = screen.getByRole("textbox", { name: "Prénom" });
    fireEvent.change(input, { target: { value: "Élodie" } });
    expect(onChangeText).toHaveBeenCalledWith("Élodie");
  });

  it("le message d'erreur est annoncé comme une alerte, l'aide non", () => {
    inTheme(
      <>
        <DoodleTextField invalid label="Essai" message="Mot inconnu" />
        <DoodleTextField label="Prénom" message="Visible de tous" />
      </>
    );
    expect(screen.getByRole("alert").textContent).toBe("Mot inconnu");
    expect(screen.getByRole("textbox", { name: "Essai" }).getAttribute("aria-invalid")).toBe("true");
    expect(screen.getAllByRole("alert")).toHaveLength(1);
  });

  it("désactivé : la saisie est verrouillée", () => {
    inTheme(<DoodleTextField accessibilityLabel="Code" disabled />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.readOnly || input.disabled).toBe(true);
  });
});

describe("compteur, message, ligne de liste, progression", () => {
  it("le compteur disparaît à zéro et plafonne son affichage", () => {
    const { container, rerender } = inTheme(<DoodleBadge count={0} />);
    expect(container.textContent).toBe("");
    rerender(
      <DoodleProvider theme="cahier">
        <DoodleBadge count={250} />
      </DoodleProvider>
    );
    expect(container.textContent).toBe("99+");
  });

  it("une erreur est une alerte, une information un simple statut", () => {
    inTheme(
      <>
        <DoodleBanner kind="danger" title="Connexion perdue" />
        <DoodleBanner kind="info" title="Mise à jour prête" />
      </>
    );
    expect(screen.getByRole("alert").textContent).toContain("Connexion perdue");
    expect(screen.getByRole("status").textContent).toContain("Mise à jour prête");
  });

  it("la ligne n'est un bouton que si elle mène quelque part", () => {
    const onPress = vi.fn();
    inTheme(
      <>
        <DoodleListItem onPress={onPress} title="Rappel" value="20 h 00" />
        <DoodleListItem title="Série" value="12 jours" />
      </>
    );
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Rappel, 20 h 00" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("la progression annonce un pourcentage borné", () => {
    inTheme(
      <>
        <DoodleProgress accessibilityLabel="Grille" value={0.6} />
        <DoodleProgress accessibilityLabel="Trop" value={7} />
      </>
    );
    expect(screen.getByRole("progressbar", { name: "Grille" }).getAttribute("aria-valuenow")).toBe("60");
    expect(screen.getByRole("progressbar", { name: "Trop" }).getAttribute("aria-valuenow")).toBe("100");
  });
});

describe("DoodleDialog", () => {
  it("fermé, il ne rend rien", () => {
    inTheme(<DoodleDialog message="Tout sera effacé." onClose={() => undefined} title="Recommencer ?" visible={false} />);
    expect(screen.queryByText("Recommencer ?")).toBeNull();
  });

  it("ouvert, il montre titre, message et actions, et se ferme au toucher du voile", () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    inTheme(
      <DoodleDialog actions={<DoodleButton label="Confirmer" onPress={onConfirm} />} message="Tout sera effacé." onClose={onClose} title="Recommencer ?" visible />
    );
    expect(screen.getByText("Recommencer ?")).toBeTruthy();
    expect(screen.getByText("Tout sera effacé.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Confirmer" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Fermer" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("thème sur mesure", () => {
  it("un thème fabriqué s'applique aux composants", () => {
    const nuit = createDoodleTheme(doodleThemes.ardoise, { colors: { ink: "#ABCDEF" }, id: "nuit" });
    render(
      <DoodleProvider theme={nuit}>
        <DoodleText>Bonsoir</DoodleText>
      </DoodleProvider>
    );
    expect(getComputedStyle(screen.getByText("Bonsoir")).color).toBe("rgb(171, 205, 239)");
  });

  it("dans une carte colorée, le texte prend l'encre lisible sur cette couleur", () => {
    inTheme(
      <DoodleCard tone="yellow">
        <DoodleText>Reviens demain</DoodleText>
      </DoodleCard>,
      "ardoise"
    );
    // Sur l'ardoise l'encre est claire ; sur la carte jaune elle doit devenir sombre.
    expect(getComputedStyle(screen.getByText("Reviens demain")).color).toBe("rgb(21, 32, 28)");
  });
});
