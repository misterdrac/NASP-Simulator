# Changelog

All notable changes to NASP Simulator. Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions follow [Semantic Versioning](https://semver.org/).

## [1.0.4] - 2026-12-07

### Changed

- The study interface is now built with Preact (components and hooks) instead of string HTML and manual DOM updates. Same
  look, same saved data and the same v21 course content; user text is escaped by the framework. Notes: `docs/REWRITE-NOTES.md`.

### Added

- Welcome page with a Start button and tiles for Lectures, Problems, Theory and Proofs. It is shown once per browser
  session; deep links such as `#advent` skip it. The home button at the left of the navbar returns to it and clears
  the selected tab. The page never scrolls the window. Behind the text, a slideshow of drawings, one per lecture
  (P01-P12), cross-fades slowly.
- Ten seasonal themes: Spring, Summer, Autumn, Winter, Christmas, Halloween, Easter, Valentine's Day, New Year and
  Carnival. Each has a light and a dark variant derived from two seed colours, plus its own decorations: a coloured
  strip on the header and footer, button styles (frozen in Winter, muddy in Autumn, slimy in Halloween), falling or
  rising weather (leaves and rain, snow, petals, hearts, sparks), and a small animated character standing on the
  footer at a random spot clear of the text. The weather is vivid on the welcome page and faint behind the content
  everywhere else. Reduced-motion settings turn the animation off.
- Theme icons in the theme menu (Lucide, ISC licence) and country flags in the language button and menu
  (flag-icons, MIT licence). Licence files are kept next to the assets.
- Unit tests for the palettes, seasonal CSS, assets and version consistency, and browser tests for the welcome page,
  navbar, language switching, themes, footer and the removed source links. A device suite runs on an iPhone 15,
  Galaxy S24, iPad Pro, desktop Safari (WebKit) and desktop Firefox: no sideways scrolling, menus inside the screen,
  tappable controls.

### Changed

- Graphite is now the default colour theme. A theme chosen earlier is kept.
- Layout: a translucent sticky navbar in one slim row on wide screens, with the home button and title at the far left
  and the language and theme buttons at the far right. Rounded cards, bolder headings and a shared content width.
- The footer is one slim line with the same layout on every page. The text under "Materijali i bodovanje" is centred
  and the "running since" part is removed.
- The language button shows a flag instead of the language code.
- Faster first load: the lecture guide and the Advent house load when their page is opened. The first script shrank
  from about 406 kB to about 93 kB (the practice content, about 191 kB, still loads for the first page).
- Visual tests now compare the redesigned pages (welcome, practice, lectures, bank, proofs, statistics, Advent; 1440 and
  390 px; light and dark) with stored screenshots instead of the old v21 look. The unused image-diff packages are removed.

### Removed

- The hyperlink to the NASP problem collection (footer, lecture headings P01-P06 and problem references). The
  slide links for P07-P12 stay.

### Fixed

- The local static server now sends `image/svg+xml` for SVG files.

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
