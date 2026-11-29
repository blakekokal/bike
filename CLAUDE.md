# BikeEmblem site

Static one-page site (`index.html`, `styles.css`, `script.js`, `reviews.js`), published by GitHub Pages
from this branch to www.bikeemblem.com. No build step.

## Every update bumps the version

The site shows a version tag next to the logo (`<span class="ver">v1.x</span>` in `index.html`).
**Before committing any change to the site, run `./bump-version.sh`.** It raises the minor version by one
(v1.4 -> v1.5) and updates the `?v=` cache-busting on the CSS/JS links. End every reply that pushes a site
update with the new version number on its own last line (e.g. **Live version: v1.9**) so the owner can check it. Do not bump for changes that don't touch the published site (e.g. only this file).

## Other notes

- Trail Reports (customer reviews) live in `reviews.js`; photos in `images/customers/`.
- Color picker photos are `images/color-<name>.jpg`: emblems cut out onto a light studio backdrop.
- Keep the `CNAME` file: it holds the custom domain.
- Logo: `images/logo.png` (header) is the owner's logo with the black parts filled off-white for the black header.
  Full-size sources: `images/logo-light-full.png` (for dark backgrounds) and `images/logo-black-full.png` (for white).
  The mountain line peaks at the height of the rider's helmet and stops before the front wheel (owner's pick;
  not behind the rider). Rider wheels are perfect circles; there is a slit between the arms like the real emblem.
  Lettering (owner's pick): retyped in Saira Condensed Black, fully upright (no tilt), stepping up in a straight
  line to a peak at the first E of EMBLEM and back down, with a word space between BIKE and EMBLEM.
  The bike rests just above the letters (front wheel over the M, rear over the second E).
- 3D viewer: `viewer3d.js` (three.js vendored in `vendor/three/`, no CDN) loads `media/emblem-original.stl`
  ("bike no logo.stl" from the owner, 123.9 x 106.2 x 4 mm, mirrored in the viewer so the rider faces left).
  It only loads when someone taps "3D" in the Shop. Size buttons: Original 5" x 4.5" ($15), XL 12" x 12" ($25),
  Custom slider 2.5"-12" in 1/4" steps (buy button becomes an email request). Test it over http (ES modules), not file://.
- Units: inches are the default everywhere (owner's request), with mm in small parentheses in text.
  The Shop has an in/mm switch for the size readouts and the 3D grid (1 in squares, or 1 cm in mm mode).
- Palette: black background, off-white buttons, vibrant green (`--mint`/`--green`) and amber (`--amber`) accents. No red accent (owner asked to drop it).
  Avoid pastel/mint green.
