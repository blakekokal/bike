# BikeEmblem site

Static one-page site (`index.html`, `styles.css`, `script.js`, `reviews.js`), published by GitHub Pages
from this branch to www.bikeemblem.com. No build step.

## Every update bumps the version

The site shows a version tag next to the logo (`<span class="ver">v1.x</span>` in `index.html`).
**Before committing any change to the site, run `./bump-version.sh`.** It raises the minor version by one
(v1.4 -> v1.5) and updates the `?v=` cache-busting on the CSS/JS links. Mention the new version number
when reporting the update. Do not bump for changes that don't touch the published site (e.g. only this file).

## Other notes

- Trail Reports (customer reviews) live in `reviews.js`; photos in `images/customers/`.
- Color picker photos are `images/color-<name>.jpg`: emblems cut out onto a light studio backdrop.
- Keep the `CNAME` file: it holds the custom domain.
- Logo: `images/logo.png` (header) is the owner's logo with the black parts filled off-white for the black header.
  Full-size sources: `images/logo-light-full.png` (for dark backgrounds) and `images/logo-black-full.png` (for white).
  The mountain line peaks at the height of the rider's helmet and stops before the front wheel (owner's pick;
  not behind the rider). Rider wheels are perfect circles; there is a slit between the arms like the real emblem.
- Palette: black background, off-white buttons, vibrant green (`--mint`/`--green`) and amber (`--amber`) accents. No red accent (owner asked to drop it).
  Avoid pastel/mint green.
