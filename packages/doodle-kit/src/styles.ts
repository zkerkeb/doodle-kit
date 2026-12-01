import type { DoodleTheme, DoodleToneName } from "./theme";

export type DoodleButtonTone = "primary" | "secondary";

export type ButtonVisual = {
  fill: string | null;
  stroke: string;
  strokeWidth: number;
  dashed: boolean;
  text: string;
  shadow: boolean;
  pressed: boolean;
  /** Déplacement en points quand le bouton s'enfonce. */
  shift: number;
};

export function resolveButton(theme: DoodleTheme, state: { tone: DoodleButtonTone; disabled: boolean; pressed: boolean }): ButtonVisual {
  if (state.disabled) {
    return {
      dashed: theme.stroke.dashedWhenDisabled,
      fill: theme.colors.disabledFill,
      pressed: false,
      shadow: false,
      shift: 0,
      stroke: theme.colors.disabled,
      strokeWidth: theme.stroke.width,
      text: theme.colors.disabled
    };
  }

  const shift = state.pressed ? (theme.shadow.kind === "hard" ? theme.shadow.offset : 1) : 0;
  const strokeWidth = state.pressed ? theme.stroke.bold : theme.stroke.width;

  if (state.tone === "secondary") {
    return {
      dashed: false,
      fill: state.pressed ? theme.colors.tones.neutral.fill : theme.colors.surface,
      pressed: state.pressed,
      shadow: true,
      shift,
      stroke: theme.colors.secondary,
      strokeWidth,
      text: state.pressed ? theme.colors.tones.neutral.ink : theme.colors.secondary
    };
  }

  return {
    dashed: false,
    fill: state.pressed ? theme.colors.accentPressed : theme.colors.accent,
    pressed: state.pressed,
    shadow: true,
    shift,
    stroke: theme.colors.ink,
    strokeWidth,
    text: theme.colors.onAccent
  };
}

export type FieldVisual = {
  fill: string | null;
  stroke: string;
  strokeWidth: number;
  dashed: boolean;
  text: string;
  placeholder: string;
};

export function resolveField(theme: DoodleTheme, state: { focused: boolean; disabled: boolean; invalid: boolean }): FieldVisual {
  if (state.disabled) {
    return {
      dashed: theme.stroke.dashedWhenDisabled,
      fill: theme.colors.surface,
      placeholder: theme.colors.disabled,
      stroke: theme.colors.disabled,
      strokeWidth: theme.stroke.width,
      text: theme.colors.disabled
    };
  }

  return {
    dashed: false,
    fill: theme.colors.surface,
    placeholder: theme.colors.inkMuted,
    stroke: state.invalid ? theme.colors.mark : state.focused ? theme.colors.focus : theme.colors.ink,
    strokeWidth: state.focused || state.invalid ? theme.stroke.bold : theme.stroke.width,
    text: theme.colors.ink
  };
}

export function resolveTone(theme: DoodleTheme, tone: DoodleToneName | undefined): { fill: string | null; ink: string } {
  return tone ? theme.colors.tones[tone] : { fill: theme.colors.surface, ink: theme.colors.ink };
}

export function clampProgress(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
}
