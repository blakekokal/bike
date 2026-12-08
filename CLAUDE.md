# BikeEmblem site

Static one-page site (`index.html`, `styles.css`, `script.js`, `reviews.js`), published by GitHub Pages
from this branch to www.bikeemblem.com. No build step.

## Every update bumps the version

The site shows a version tag next to the logo (`<span class="ver">v1.x</span>` in `index.html`).
**Before committing any change to the site, run `./bump-version.sh`.** It raises the minor version by one
(v1.4 -> v1.5) and updates the `?v=` cache-busting on the CSS/JS links and on the logo/icon images
(any `src`/`href` ending in `?v=..."` gets the new number, so add `?v=1` to any image whose file is replaced in place). End every reply that pushes a site
update with the new version number on its own last line (e.g. **Live version: v1.9**) so the owner can check it. Do not bump for changes that don't touch the published site (e.g. only this file).

## Always publish (owner's standing permission)

The live site is GitHub Pages from the default branch `claude/cool-davinci-bnbw0h`. After committing a site
update on your session branch, push it there too without asking (fast-forward:
`git push origin HEAD:claude/cool-davinci-bnbw0h`; if it isn't a fast-forward, merge that branch in first).
Every update should go live on its own; don't stop at a side branch and wait for approval.

## Other notes

- Trail Reports (customer reviews) live in `reviews.js`; photos in `images/customers/`.
- Color picker photos are `images/color-<name>.webp` (and `ponytail-<name>.webp`): transparent cutouts
  (emblem + soft shadow, no backdrop) so the Shop's Background picker color shows behind them. They were cut from
  JPGs that sat on a light studio backdrop (git history); a new photo on that backdrop needs the same cutout.
  Since 2026-12-07 most come from the owner's renders in Drive "bonnie bike/newbikepics" (each oriented to match
  the real emblem; green and white are still the older photo cutouts). Lime is a color too.
- Shop has a car color picker, labeled "Select your car's color" (the background behind the emblem; folded under a "Change" button next to the hex; drag square + hue bar + hex field + presets, saved in localStorage) that colors the
  photo stage and the 3D viewer background (`emblem:bg` event).
- Shop has a Rider switch: Original (10 colors) or Pony Tail (Grey, Yellow: `images/ponytail-*.webp`).
  3D and AR buttons hide for the Pony Tail (the STL is the Original's shape).
- Keep the `CNAME` file: it holds the custom domain.
- Logo: `images/logo.png` (header) is the owner's logo with the black parts filled off-white for the black header.
  Full-size sources: `images/logo-light-full.png` (for dark backgrounds) and `images/logo-black-full.png` (for white).
  Current logo (owner's "setting 1" from the logo mountain tuner): BIKE EMBLEM in one straight row
  (Saira Condensed Black, upright), a 2-peak gray mountain line above the words, the bike riding that line
  (tilted -2 deg). Rider wheels are perfect circles; there is a slit between the arms like the real emblem.
  A vertical ".COM" (reading bottom to top, same color as BIKE) sits right after EMBLEM.
- 3D viewer: `viewer3d.js` (three.js vendored in `vendor/three/`, no CDN) loads `media/emblem-original.stl`
  ("bike no logo.stl" from the owner, 123.9 x 106.2 x 4 mm, mirrored in the viewer so the rider faces left).
  It only loads when someone taps "3D" in the Shop. Size buttons: Original 5" x 4.5" ($15), XL 12" x 12" ($25),
  Custom slider 2.5"-12" in 1/4" steps (buy button becomes an email request). Test it over http (ES modules), not file://.
- Units: inches are the default everywhere (owner's request), with mm in small parentheses in text.
  The Shop has an in/mm switch for the size readouts and the 3D grid (1 in squares, or 1 cm in mm mode).
- Palette: black background, off-white buttons, vibrant green (`--mint`/`--green`) and amber (`--amber`) accents. No red accent (owner asked to drop it).
  Avoid pastel/mint green.
