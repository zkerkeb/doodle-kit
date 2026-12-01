# Changelog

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
