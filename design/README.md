# Pure design

The site files in this repository are built. This folder holds the readable source of the 2026 redesign.

- `theme.css`: colours, type, layout (light, dark, six palettes, wide screens)
- `screens.js`: the redesigned Today and Health screens, injected into the app bundle
- `build.mjs`: applies both to an upstream release and rewrites `index.html`, `sw.js` and `static/`
- `fonts/`: Inter, used where the Apple system font is missing (SIL Open Font License, `OFL.txt`)

Rebuild: `npm i --no-save esbuild && node design/build.mjs [upstream git ref]`.
Every patch must match exactly once; the build stops if an upstream release changed the code it targets.
