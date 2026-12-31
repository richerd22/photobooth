# The Photo Booth - source

`build.py` turns `content/` (markdown parts, source tables and JSON data) into the static site at the repo root.

    PHOTOBOOTH_REPORT=src/content PHOTOBOOTH_OUT=. STRICT=1 python3 src/build.py
    PHOTOBOOTH_OUT=. python3 src/og.py <source count>

Footnotes are `[^key]` in the parts; keys map to URLs in `content/frag/*-sources.tsv`.
Datasets (`*-booths.json`, `*-numbers.json`) become /booths/ and /numbers/, each also published as JSON.\nThe hub's booth lives in `app.js` and `style.css` (`.pb`). It draws a sitter unless the visitor turns the camera on; frames never leave the page.\n`og.py` needs Pillow.\n