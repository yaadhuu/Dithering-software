// Self-check for the dither engine: node --experimental-strip-types lib/engine.test.ts
import assert from "node:assert/strict"
import { ALGORITHMS, DEFAULT_SETTINGS, PALETTES, dither, extractPalette, toSVG, blueNoise } from "./engine.ts"

const w = 64, h = 32
const data = new Uint8ClampedArray(w * h * 4)
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const o = (y * w + x) * 4, v = Math.round((x / (w - 1)) * 255)
  data[o] = data[o + 1] = data[o + 2] = v; data[o + 3] = 255
}
const src = { data, width: w, height: h }

for (const a of ALGORITHMS) {
  const t = performance.now()
  const out = dither(src, { ...DEFAULT_SETTINGS, algorithm: a.id })
  let white = 0
  for (let i = 0; i < out.length; i += 4) {
    assert.ok(out[i] === 0 || out[i] === 255, `${a.id}: non-palette value ${out[i]}`)
    white += out[i] === 255 ? 1 : 0
  }
  // A 0..255 ramp should come out roughly half white.
  const frac = white / (w * h)
  assert.ok(frac > 0.3 && frac < 0.7, `${a.id}: white fraction ${frac.toFixed(2)}`)
  console.log(a.id.padEnd(16), frac.toFixed(2), (performance.now() - t).toFixed(1) + "ms")
}

const mask = blueNoise()
assert.equal(new Set(mask).size, 4096, "blue noise ranks unique")

const pal = extractPalette(src, 4)
assert.equal(pal.length, 4)
assert.ok(toSVG(dither(src, DEFAULT_SETTINGS)).startsWith("<svg"))
assert.equal(dither(src, { ...DEFAULT_SETTINGS, palette: PALETTES[3].colors }).length, w * h * 4)
console.log("ok")
