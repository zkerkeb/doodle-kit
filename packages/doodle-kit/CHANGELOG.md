# Changelog

## 0.3.0 (2026-12-09)

### Added

- `crayon`, a fifth theme drawn with coloured pencils: graphite outlines gone over three times, scribbled colouring that stays inside the outline, scratchy red underlines, and the Cabin Sketch and Schoolbell fonts.
- In `crayon`, primary buttons, primary icon buttons, tags, counters and the selected tab have no outline: a pencil scribbles back and forth in a few overlapping goes, each with its own slant, pressure and rhythm, and the label is written on top. A square shape, such as an icon button or a counter, gets a round, tight spot instead of a band. Pressing scribbles over it once more.
- Theme tokens `stroke.retraced` and `fill.loose`, fill styles `scribble` and `scrawl`, underline `scratch` and tab selection `scribble`.
- `DoodleSurface`: `loose` prop, for shapes that may turn into a free scribble when the theme asks for it.

### Changed

- A theme object written by hand, without `createDoodleTheme`, now needs `stroke.retraced` and `fill.loose` (both `false` to keep the previous look). Themes made with `createDoodleTheme` inherit them from their base.
- Demo: the theme switcher shows the five names in full on a 375-point-wide phone.

## 0.2.0 (2026-12-01)

First public release.

### Added

- `DoodleIcon`: 41 hand-drawn icons that follow the theme's stroke, outlined or filled.
- `DoodleIconButton`, `DoodleSpinner`, `DoodleRadio` and `DoodleRadioGroup`, `DoodleBadge`, `DoodleBanner`, `DoodleListItem`, `DoodleDialog`.
- `DoodleButton`: icon before or after the label, `loading` state.
- `DoodleTextField`: label, help or error message, multiline input.
- `useReduceMotion`: the kit's animations stop when the system asks for reduced motion.
- Built package (ESM, CommonJS, types) with a separate `doodle-kit/fonts` entry.
- Render tests for the components (roles, states, presses) on top of the drawing and contrast tests.

### Changed

- **Breaking:** `useDoodleFonts`, `doodleFonts` and `doodleFontsByTheme` are imported from `doodle-kit/fonts`. The core no longer depends on `expo-font`.
- Right-to-left layouts are handled for tabs, switch and list rows.

### Fixed

- iOS: a stroke kept its dashes after a theme change.
- Hatching and chalk stay inside the outline; empty shapes use a flat fill; small flat fills are drawn crisp.
- Web: an icon or an input inside a filled surface was painted under its drawing.

## 0.1.0 (2026-11-30)

Working version: four themes (`cahier`, `feutre`, `croquis`, `ardoise`), thirteen components, demo page.
