<p align="center">
  <img src="public/banner.svg" width="100%" alt="A lit sphere and ring, dithered by Dither Studio" />
</p>

<h1 align="center">Dither Studio</h1>

<p align="center">
  Dither images and video in your browser. 21 algorithms, real palettes, lossless export.<br />
  Nothing is uploaded.
</p>

<p align="center">
  <a href="https://ditherstudio-app.vercel.app"><strong>Live site</strong></a> ·
  <a href="https://ditherstudio-app.vercel.app/studio">Open the studio</a>
</p>

---

## What it does

Dither Studio turns photos and video into 1-bit and limited-palette art. Pick an algorithm and a palette, tune the image, and export it. Everything runs in the browser tab: the dithering engine works on a Web Worker, so the interface stays responsive, even during video playback.

| Feature | Details |
| --- | --- |
| **Input** | Drag and drop, paste from the clipboard, or open a file. PNG, JPG, WebP, GIF, MP4, WebM, MOV. |
| **Video** | Plays dithered frame by frame. Step frames with `,` and `.`. |
| **Palettes** | 14 presets, a per-colour editor, and median-cut extraction of 2 to 16 colours from your image. |
| **Adjust** | Pixel size, brightness, contrast, gamma, saturation, sharpen, invert, plus per-algorithm controls (diffusion, serpentine scan, threshold, pattern strength, halftone cell and angle, noise seed). |
| **Compare** | Draggable before/after split, wheel zoom up to 3200%, pan, fit and 1:1. |
| **Export** | PNG at dot, original or 2× size · vector SVG · lossless GIF in the exact palette · copy to clipboard. |
| **Video export** | WebM through `MediaRecorder` (with the source audio where the browser allows) · animated GIF at 12 fps. |
| **Workflow** | Undo and redo, built-in looks, saved presets, keyboard shortcuts. |

## Algorithms

| Family | Methods |
| --- | --- |
| Error diffusion | Floyd–Steinberg, False Floyd–Steinberg, Atkinson, Jarvis–Judice–Ninke, Stucki, Burkes, Sierra, Two-row Sierra, Sierra Lite, Riemersma (Hilbert curve) |
| Ordered | Bayer 2×2, 4×4, 8×8, 16×16 |
| Noise | Blue noise (void-and-cluster mask), white noise |
| Halftone | Clustered dot, rotated dot screen, line screen, crosshatch |
| Other | Threshold |

Every algorithm works with every palette. Error diffusion works in RGB with perceptually weighted nearest-colour matching. Ordered and halftone methods scale their pattern to the spacing between palette colours, so multi-colour palettes stay clean.

## Keyboard shortcuts

| Action | Keys |
| --- | --- |
| Open file | `Ctrl` `O` |
| Export PNG | `Ctrl` `S` |
| Undo / redo | `Ctrl` `Z` / `Ctrl` `Shift` `Z` |
| Previous / next algorithm | `[` / `]` |
| Compare before/after | `C` |
| Fit / actual size | `F` / `1` |
| Zoom in / out | `+` / `-` |
| Play / pause video | `Space` |
| Step one frame | `,` / `.` |
| Show all shortcuts | `?` |

## Run it locally

Requires Node.js 22 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # engine self-check: every algorithm, palette extraction, SVG
npm run build    # production build
```

## Project layout

```
app/
  page.tsx              landing page
  studio/page.tsx       the studio app
  icon.svg              favicon (pixel "DS" mark)
components/
  landing/              interactive hero and algorithm index
  studio/               studio UI: viewer, controls
lib/
  engine.ts             dithering engine: pure TypeScript, no DOM
  engine.test.ts        engine self-check
  dither.worker.ts      Web Worker that runs the engine
  ditherer.ts           promise wrapper around the worker
  export.ts             PNG, SVG, GIF and video recorder helpers
  sample.ts             procedural demo scenes
```

## Stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, [gifenc](https://github.com/mattdesl/gifenc) for GIF encoding. No other runtime dependencies.

## Privacy

There is no backend. Files are read with browser APIs, processed in a Web Worker, and exported with local downloads. Saved presets live in your browser's `localStorage`.

## Author

Built by [Yeadhu Krishna](https://yeadhu.vercel.app).
