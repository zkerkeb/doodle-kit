<h1 align="center">doodle-kit</h1>

<p align="center">
  Hand-drawn UI components for React Native and the web.<br />
  One codebase, five looks. Switch the theme, keep your screens.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/doodle-kit"><img src="https://img.shields.io/npm/v/doodle-kit?color=0A8469" alt="npm version" /></a>
  <img src="https://img.shields.io/badge/platforms-iOS%20%7C%20Android%20%7C%20web-1D2CA3" alt="iOS, Android and web" />
  <img src="https://img.shields.io/badge/types-included-26231F" alt="TypeScript types included" />
  <a href="https://github.com/zkerkeb/doodle-kit/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-EC3B78" alt="MIT license" /></a>
</p>

<p align="center">
  <img src="docs/media/hero.jpg" alt="The same screen rendered in the five built-in themes: cahier, feutre, croquis, ardoise and crayon" width="100%" />
</p>

Every outline, hatch and underline is drawn at runtime with [RoughJS](https://roughjs.com) and `react-native-svg`. No image assets per component, no native code of its own: the screenshot above is a real iPad render of the same JSX in five themes.

## Themes

| Theme | Look |
| --- | --- |
| `cahier` | French school notebook: Seyès ruling, blue ballpoint, red-pen underlines, coloured-pencil hatching |
| `feutre` | Felt-tip marker: bold black outline, flat pastel fills slightly off-register, hard shadow |
| `croquis` | Sketchbook: graphite pencil, watercolour washes, grainy paper |
| `ardoise` | Blackboard: chalk strokes and rubbed chalk fills. The dark theme |
| `crayon` | Coloured pencils: graphite outlines gone over three times, scribbled colouring, and buttons, tags and counters that are a bare scribble with the label on top |

## Install

```bash
npx expo install react-native-svg expo-font
npm install doodle-kit
```

Requires `react` 18.2+, `react-native` 0.73+ and `react-native-svg` 13+. `expo-font` is only needed to load the bundled handwriting fonts.

## Quick start

```tsx
import { DoodleButton, DoodlePaper, DoodleProvider, DoodleTitle } from "doodle-kit";
import { useDoodleFonts } from "doodle-kit/fonts";

export default function App() {
  const ready = useDoodleFonts(["cahier"]); // no argument: fonts for all five themes
  if (!ready) return null;

  return (
    <DoodleProvider theme="cahier">
      <DoodlePaper style={{ flex: 1, padding: 30 }}>
        <DoodleTitle size="xl" underline>Word of the day</DoodleTitle>
        <DoodleButton icon="play" label="Play" onPress={() => {}} />
      </DoodlePaper>
    </DoodleProvider>
  );
}
```

Change `theme="cahier"` to `"feutre"`, `"croquis"`, `"ardoise"` or `"crayon"` and the whole screen is redrawn. Providers nest, so one part of an app can use a different theme.

## Components

<p align="center">
  <img src="docs/media/components.jpg" alt="Forms in the cahier theme, feedback banners in feutre, list rows in croquis and the icon set in ardoise" width="100%" />
</p>

| Component | Use it for | Main props |
| --- | --- | --- |
| `DoodleProvider` | Picking the theme for a subtree | `theme`: a name or a custom theme |
| `DoodlePaper` | The page background | |
| `DoodleTitle` | Headings | `size` `xl` `lg` `md` `sm`, `underline` |
| `DoodleText` | Body text | `variant` `body` `label` `small`, `bold`, `muted` |
| `DoodleButton` | Actions | `tone` `primary` `secondary`, `size`, `icon`, `loading`, `disabled`, `stretch` |
| `DoodleIconButton` | Icon-only actions | `icon`, `accessibilityLabel` (required), `variant` `primary` `secondary` `plain` |
| `DoodleIcon` | 41 hand-drawn icons (`doodleIconNames`) | `name`, `size`, `filled`, `color` |
| `DoodleCard` | Content blocks | `tone`, `variant="note"`, `taped` |
| `DoodleTextField` | Text input | `label`, `message`, `invalid`, `disabled`, `multiline` |
| `DoodleCheckbox` | On or off | `checked`, `onChange`, `label` |
| `DoodleSwitch` | Toggles | `value`, `onValueChange`, `accessibilityLabel` |
| `DoodleRadioGroup` | One choice among several | `options`, `value`, `onChange` |
| `DoodleTabs` | Sections | `items`, `value`, `onChange` |
| `DoodlePill` | Tags | `label`, `tone` |
| `DoodleBadge` | Counters | `count`, `max`, `tone` |
| `DoodleBanner` | Inline messages | `kind` `info` `success` `warning` `danger`, `title`, `message`, `action` |
| `DoodleDialog` | Confirmation dialogs | `visible`, `onClose`, `title`, `message`, `actions` |
| `DoodleListItem` | List and settings rows | `title`, `subtitle`, `value`, `icon`, `onPress`, `divider` |
| `DoodleProgress` | Progress | `value` from 0 to 1, `tone` |
| `DoodleSpinner` | Loading | `size`, `color` |
| `DoodleLetterTile` | Letter tiles for word games | `letter`, `tone`, `size` |
| `DoodleDivider` | Separators | |

Tones are `green`, `yellow`, `pink`, `blue`, `violet` and `neutral`. Every visible string comes from props: nothing is hard-coded in a language.

## Make your own theme

Start from a built-in theme and override only what differs:

```tsx
import { createDoodleTheme, doodleThemes } from "doodle-kit";

const night = createDoodleTheme(doodleThemes.ardoise, {
  id: "night",
  label: "Night",
  colors: { paper: "#101828", accent: "#7AA2FF" }
});

<DoodleProvider theme={night}>…</DoodleProvider>
```

A theme is plain data: colours, stroke width and roughness, fill style (`hachure`, `solid`, `wash`, `chalk` or `scribble`), shadow, radii, fonts and paper. See [`src/theme.ts`](https://github.com/zkerkeb/doodle-kit/blob/main/packages/doodle-kit/src/theme.ts) for every token. Fonts that are not bundled, for Arabic or CJK text for example, are loaded by your app and declared in `fonts`.

To draw a component of your own, wrap its content in `DoodleSurface`: it measures itself and draws the themed shadow, fill and outline around its children. Add `loose` when the shape may lose its outline: in a theme whose `fill.loose` is on, `crayon` for now, a coloured surface then becomes a free pencil scribble, as primary buttons, tags, counters and the selected tab do.

## Accessibility

- Roles and states are announced on iOS, Android and the web: button, checkbox, switch, tab, radio, alert, progress bar.
- Text contrast is checked by the test suite for every tone of every theme.
- Animations stop when the system asks for reduced motion.
- Icons are hidden from screen readers unless you give them a label.
- Right-to-left layouts are supported.

## Compatibility

Checked with Expo SDK 57 (React Native 0.86) on the iOS simulator, iPhone and iPad, and in the browser through `react-native-web`. The package installs and builds in a fresh Expo SDK 58 app (React Native 0.88). Not yet tried on Android or on physical devices.

Without Expo, link the font files yourself and keep the family names listed in `doodleFontsByTheme`.

## Limits

- Watercolour and chalk are imitated with layered strokes and a grain texture, not real paint.
- No toast, select menu, slider or date picker yet.
- Types do not resolve for plain Node projects using `moduleResolution: node16` in ESM. React Native and Expo apps are not affected.

## Development

This repository is a pnpm workspace: the library lives in `packages/doodle-kit`, the demo app in `apps/demo`.

```bash
corepack pnpm@9.15.0 install
corepack pnpm@9.15.0 demo        # demo page with Expo, in the browser
corepack pnpm@9.15.0 test        # drawing, contrast and render tests
corepack pnpm@9.15.0 typecheck
corepack pnpm@9.15.0 lint
corepack pnpm@9.15.0 build       # builds the package into packages/doodle-kit/lib
```

In the demo, `?theme=ardoise` opens a theme directly.

## License

MIT © Zakaria Kerkeb

## Credits

Drawn with [RoughJS](https://roughjs.com) (MIT). Fonts come from the `@expo-google-fonts` packages under the SIL Open Font License (Playwrite FR Moderne, Patrick Hand, Grandstander, Caveat, Kalam, Gochi Hand and Cabin Sketch) or the Apache License 2.0 (Schoolbell).
