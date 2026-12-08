# Dither Studio

Dither images and video in the browser. 21 algorithms, curated and custom palettes, before/after compare, and export to PNG, SVG, GIF and WebM. Nothing is uploaded: all processing runs on your device, on a Web Worker.

Live: https://ditherstudio-app.vercel.app

## Features

- **Images and video.** Drop, paste or open a file. Video is dithered frame by frame on a Web Worker while it plays; step frames with `,` and `.`.
- **21 algorithms.** Error diffusion (Floyd–Steinberg, False Floyd–Steinberg, Atkinson, Jarvis–Judice–Ninke, Stucki, Burkes, Sierra, Two-row Sierra, Sierra Lite, Riemersma/Hilbert), ordered (Bayer 2×2, 4×4, 8×8, 16×16), noise (void-and-cluster blue noise, white noise), halftone (clustered dot, rotated dot screen, line screen, crosshatch) and plain threshold.
- **Palettes.** 14 presets, a per-colour editor, and median-cut extraction (2–16 colours) from the current image or video frame. Any palette works with any algorithm.
- **Adjustments.** Pixel size, brightness, contrast, gamma, saturation, sharpen, invert, serpentine scan, diffusion strength, pattern strength, threshold, halftone cell size and angle.
- **Viewer.** Draggable before/after split, wheel zoom to 3200%, pan, fit and 1:1.
- **Export.** PNG (dot, original or 2× size), vector SVG (run-length paths), lossless GIF using the exact dither palette, copy to clipboard. Video: WebM via MediaRecorder (with the source audio track where the browser allows), animated GIF at 12 fps (first 20 s).
- **Workflow.** Undo/redo history, built-in looks and saved presets (localStorage), keyboard shortcuts (`?` lists them).

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # engine self-check (Node 22+)
npm run build
```

## Layout

- `lib/engine.ts`: the dithering engine. Pure TypeScript, no DOM; shared by the worker, the landing page and tests.
- `lib/dither.worker.ts`, `lib/ditherer.ts`: worker and its promise wrapper.
- `lib/export.ts`: PNG, SVG, GIF and recorder helpers.
- `components/studio/`: the `/studio` app. `components/landing/`: the `/` page demo and gallery.
