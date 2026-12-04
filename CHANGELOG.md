# Changelog

All notable changes to NASP Simulator. Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions follow [Semantic Versioning](https://semver.org/).

## [1.0.3] - 2026-12-04

### Added

- Statistics: **Download statistics (.csv)** exports every saved item (date, session, material, lecture, item, outcome,
  points, time) with headers in the page language. Croatian and German files use `;`, English `,`. The files open
  correctly in Excel.

### Changed

- Header: the language links and colour dots are replaced by two buttons at the far right, **HR** (language menu) and
  **Tema / Theme / Design**. The theme menu holds the dark-theme switch and the five colour themes.

## [1.0.2] - 2026-12-04

### Added

- English and German versions of the whole site, covering the interface and all course content (lectures, problems,
  theory, proofs, Advent house, result mascot). Croatian stays at the site root, English is at `en/`, German at `de/`.
- HR · EN · DE language switch in the header. It keeps the current section, and saved progress is shared between the
  languages.
- Five colour palettes (Forest, the original green; Ocean; Plum; Amber; Graphite), each with a light and a dark theme.
  The choice is remembered in the browser.
- Site icon, and the browser tab title "NASP Simulator".
- Translation check (`scripts/check-translation.mjs`, also part of `npm test`): for every question the English and
  German content must keep the original answers, option order, points and solution steps, with no Croatian text left.

### Changed

- Footer: the copyright and version are one centred line.
- Phone header: title and theme toggle on the first row, language and palette controls below.
- README now describes the project; release notes moved to this changelog.

## [1.0.1] - 2026-12-04

First public release: a static site on GitHub Pages, built from the verified v21 reference.

### Added

- Static build with no server: all data stays in the visitor's browser, under the v21 storage keys.
- GitHub Actions workflow that lints, type-checks, tests, builds and deploys to GitHub Pages.
- Strict TypeScript port of the v21 controller. Unit tests for the v21 rules and content integrity. Browser tests that
  compare every main view pixel by pixel with v21 (1440 and 360 px, light and dark).

### Changed

- Advent house renamed to "NASP Adventska kućica"; its hint is labelled "Hint", and the image description is neutral.
- Footer text centred, with the line "v1.0.1 - running since 04.12.2026."

### Removed

- All mentions of the professor's name. The caricatures stay, and the caption line under the result mascot is gone.

[1.0.3]: https://github.com/misterdrac/NASP-Simulator/compare/v1.0.2...v1.0.3
[1.0.2]: https://github.com/misterdrac/NASP-Simulator/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/misterdrac/NASP-Simulator/releases/tag/v1.0.1
