#!/usr/bin/env bash
# Bump the site version shown next to the logo (v1.0 -> v1.1 -> v1.2 ...)
# and refresh the ?v= cache-busting on the CSS/JS links so browsers load the new files.
# Run from the repo root before committing any change to the site.
set -euo pipefail
cd "$(dirname "$0")"
python3 - <<'PY'
import re
p = 'index.html'
s = open(p).read()
m = re.search(r'<span class="ver"[^>]*>v(\d+)\.(\d+)</span>', s)
if not m:
    raise SystemExit('version tag not found in index.html')
major, minor = int(m.group(1)), int(m.group(2)) + 1
new = f'v{major}.{minor}'
s = s[:m.start()] + m.group(0).replace(f'v{m.group(1)}.{m.group(2)}', new) + s[m.end():]
s = re.sub(r'\?v=[\w.]+"', f'?v={major}.{minor}"', s)
open(p, 'w').write(s)
print(new)
PY
