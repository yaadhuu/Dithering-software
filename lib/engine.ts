// Dither Studio engine. Pure functions, no DOM: runs in the worker, on the main thread and in Node tests.

export type Family = "Error diffusion" | "Ordered" | "Halftone" | "Noise" | "Other"
export type Control = "strength" | "serpentine" | "spread" | "threshold" | "cell" | "angle" | "seed"

export interface Algo {
  id: string
  name: string
  family: Family
  blurb: string
  controls: Control[]
}

export interface Settings {
  algorithm: string
  palette: string[]
  scale: number // output pixel size, 1..16
  brightness: number // -100..100
  contrast: number // -100..100
  gamma: number // 0.2..3
  saturation: number // 0..200 (%)
  sharpen: number // 0..100
  invert: boolean
  serpentine: boolean
  strength: number // 0..100, error diffusion amount
  spread: number // 0..100, ordered dither amplitude
  threshold: number // 0..255
  cell: number // halftone cell size in px
  angle: number // halftone screen angle, degrees
  seed: number
}

export interface Pixels {
  data: Uint8ClampedArray
  width: number
  height: number
}

const ED: Control[] = ["strength", "serpentine", "threshold"]
const OD: Control[] = ["spread"]

export const ALGORITHMS: Algo[] = [
  { id: "floyd-steinberg", name: "Floyd–Steinberg", family: "Error diffusion", blurb: "The 1976 classic. Four neighbours, fine and even grain.", controls: ED },
  { id: "false-floyd", name: "False Floyd–Steinberg", family: "Error diffusion", blurb: "Three-tap shortcut. Faster, a little more directional.", controls: ED },
  { id: "atkinson", name: "Atkinson", family: "Error diffusion", blurb: "Original Macintosh look. Spreads only 6/8 of the error, so highlights stay crisp.", controls: ED },
  { id: "jarvis", name: "Jarvis–Judice–Ninke", family: "Error diffusion", blurb: "Twelve-tap kernel. Smooth gradients, fewer worms.", controls: ED },
  { id: "stucki", name: "Stucki", family: "Error diffusion", blurb: "JJN variant with sharper, cleaner edges.", controls: ED },
  { id: "burkes", name: "Burkes", family: "Error diffusion", blurb: "Two-row Stucki. Quick with a soft texture.", controls: ED },
  { id: "sierra", name: "Sierra", family: "Error diffusion", blurb: "Three-row Sierra. Close to JJN quality, cheaper.", controls: ED },
  { id: "sierra-2", name: "Two-row Sierra", family: "Error diffusion", blurb: "Sierra trimmed to two rows.", controls: ED },
  { id: "sierra-lite", name: "Sierra Lite", family: "Error diffusion", blurb: "Three taps. As light as error diffusion gets.", controls: ED },
  { id: "riemersma", name: "Riemersma", family: "Error diffusion", blurb: "Walks a Hilbert curve and diffuses along it. Organic, no scan lines.", controls: ["strength", "threshold"] },
  { id: "bayer-2", name: "Bayer 2×2", family: "Ordered", blurb: "Tiny ordered matrix. Chunky and graphic.", controls: OD },
  { id: "bayer-4", name: "Bayer 4×4", family: "Ordered", blurb: "The cross-hatched texture of early PC graphics.", controls: OD },
  { id: "bayer-8", name: "Bayer 8×8", family: "Ordered", blurb: "64 levels of ordered pattern. Smooth and stable in video.", controls: OD },
  { id: "bayer-16", name: "Bayer 16×16", family: "Ordered", blurb: "256 levels. Almost no banding.", controls: OD },
  { id: "blue-noise", name: "Blue noise", family: "Noise", blurb: "Void-and-cluster mask. Even, pattern-free grain that holds still in motion.", controls: OD },
  { id: "random", name: "White noise", family: "Noise", blurb: "Random threshold per pixel. Film-grain chaos.", controls: ["spread", "seed"] },
  { id: "clustered", name: "Clustered dot", family: "Halftone", blurb: "Ordered dots that grow from a centre, like newsprint.", controls: ["spread", "cell"] },
  { id: "halftone-dot", name: "Halftone dots", family: "Halftone", blurb: "Rotated round-dot screen. Set the cell size and angle.", controls: ["spread", "cell", "angle"] },
  { id: "halftone-line", name: "Halftone lines", family: "Halftone", blurb: "Engraving-style line screen.", controls: ["spread", "cell", "angle"] },
  { id: "crosshatch", name: "Crosshatch", family: "Halftone", blurb: "Two crossed line screens. Pen-and-ink shading.", controls: ["spread", "cell", "angle"] },
  { id: "threshold", name: "Threshold", family: "Other", blurb: "No dithering. Every pixel snaps to its nearest colour.", controls: ["threshold"] },
]

export const algoById = (id: string) => ALGORITHMS.find((a) => a.id === id) ?? ALGORITHMS[0]

export interface Palette {
  id: string
  name: string
  colors: string[]
}

export const PALETTES: Palette[] = [
  { id: "mono", name: "1-bit", colors: ["#000000", "#ffffff"] },
  { id: "ink", name: "Ink & paper", colors: ["#16140f", "#f1ede3"] },
  { id: "gray4", name: "Gray 4", colors: ["#000000", "#555555", "#aaaaaa", "#ffffff"] },
  { id: "gray8", name: "Gray 8", colors: ["#000000", "#242424", "#494949", "#6d6d6d", "#929292", "#b6b6b6", "#dbdbdb", "#ffffff"] },
  { id: "handheld", name: "Handheld green", colors: ["#0f380f", "#306230", "#8bac0f", "#9bbc0f"] },
  { id: "cga", name: "CGA 1", colors: ["#000000", "#55ffff", "#ff55ff", "#ffffff"] },
  { id: "rgb8", name: "3-bit RGB", colors: ["#000000", "#ff0000", "#00ff00", "#0000ff", "#ffff00", "#ff00ff", "#00ffff", "#ffffff"] },
  { id: "cmyk", name: "CMYK", colors: ["#ffffff", "#00aeef", "#ec008c", "#fff200", "#231f20"] },
  { id: "riso", name: "Riso pink & blue", colors: ["#f4f0e6", "#ff48b0", "#0078bf", "#1d1a2f"] },
  { id: "blueprint", name: "Blueprint", colors: ["#0b2a5b", "#f2f6ff"] },
  { id: "thermal", name: "Thermal receipt", colors: ["#2a2a2a", "#eeeae0"] },
  { id: "amber", name: "Amber CRT", colors: ["#120800", "#5c2b00", "#ff9a00", "#ffd38a"] },
  { id: "sepia", name: "Sepia", colors: ["#2b1d0e", "#5c4a3d", "#8d7b6c", "#bea99a", "#eed8c9"] },
  {
    id: "home16",
    name: "Home computer 16",
    colors: ["#000000", "#ffffff", "#880000", "#aaffee", "#cc44cc", "#00cc55", "#0000aa", "#eeee77", "#dd8855", "#664400", "#ff7777", "#333333", "#777777", "#aaff66", "#0088ff", "#bbbbbb"],
  },
]

export const DEFAULT_SETTINGS: Settings = {
  algorithm: "floyd-steinberg",
  palette: PALETTES[0].colors,
  scale: 2,
  brightness: 0,
  contrast: 0,
  gamma: 1,
  saturation: 100,
  sharpen: 0,
  invert: false,
  serpentine: true,
  strength: 100,
  spread: 100,
  threshold: 128,
  cell: 6,
  angle: 45,
  seed: 1,
}

export interface Preset {
  name: string
  settings: Partial<Settings>
}

export const PRESETS: Preset[] = [
  { name: "Classic 1-bit", settings: { algorithm: "floyd-steinberg", palette: PALETTES[0].colors, scale: 2, contrast: 10 } },
  { name: "Early Mac", settings: { algorithm: "atkinson", palette: PALETTES[0].colors, scale: 2, contrast: 20 } },
  { name: "Newsprint", settings: { algorithm: "halftone-dot", palette: PALETTES[1].colors, scale: 1, cell: 7, angle: 45, contrast: 15 } },
  { name: "Engraving", settings: { algorithm: "halftone-line", palette: PALETTES[1].colors, scale: 1, cell: 5, angle: 30, contrast: 25 } },
  { name: "Handheld", settings: { algorithm: "bayer-4", palette: PALETTES[4].colors, scale: 3, spread: 100 } },
  { name: "Riso print", settings: { algorithm: "blue-noise", palette: PALETTES[8].colors, scale: 2, saturation: 130 } },
  { name: "Amber terminal", settings: { algorithm: "bayer-8", palette: PALETTES[11].colors, scale: 3, contrast: 20 } },
  { name: "Blueprint", settings: { algorithm: "jarvis", palette: PALETTES[9].colors, scale: 2, invert: false, contrast: 15 } },
  { name: "Full colour", settings: { algorithm: "stucki", palette: PALETTES[13].colors, scale: 2, saturation: 120 } },
]

// ---------- colour helpers ----------

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "")
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export const rgbToHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")

interface Quantizer {
  rgb: Float32Array // 3 per colour
  nearest(r: number, g: number, b: number): number
  spreadRange: number // per-channel step between neighbouring colours
}

const quantizers = new Map<string, Quantizer>()

function getQuantizer(palette: string[]): Quantizer {
  const key = palette.join(",")
  const cached = quantizers.get(key)
  if (cached) return cached
  const n = Math.max(1, palette.length)
  const rgb = new Float32Array(n * 3)
  palette.forEach((c, i) => rgb.set(hexToRgb(c), i * 3))
  // Perceptual weights (approximate luma weighting), cached on a 6-bit-per-channel grid.
  const cache = new Int16Array(1 << 18).fill(-1)
  const nearest = (r: number, g: number, b: number) => {
    r = r < 0 ? 0 : r > 255 ? 255 : r
    g = g < 0 ? 0 : g > 255 ? 255 : g
    b = b < 0 ? 0 : b > 255 ? 255 : b
    const k = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2)
    const hit = cache[k]
    if (hit >= 0) return hit
    let best = 0
    let bestD = Infinity
    for (let i = 0; i < n; i++) {
      const dr = r - rgb[i * 3], dg = g - rgb[i * 3 + 1], db = b - rgb[i * 3 + 2]
      const d = 0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db
      if (d < bestD) { bestD = d; best = i }
    }
    cache[k] = best
    return best
  }
  // Mean distance to the nearest other colour, per channel: how far an ordered offset must reach.
  let sum = 0
  for (let i = 0; i < n; i++) {
    let m = Infinity
    for (let j = 0; j < n; j++) {
      if (i === j) continue
      const dr = rgb[i * 3] - rgb[j * 3], dg = rgb[i * 3 + 1] - rgb[j * 3 + 1], db = rgb[i * 3 + 2] - rgb[j * 3 + 2]
      m = Math.min(m, Math.sqrt(dr * dr + dg * dg + db * db))
    }
    sum += m === Infinity ? 255 : m
  }
  const q: Quantizer = { rgb, nearest, spreadRange: Math.min(255, sum / n / Math.sqrt(3)) }
  if (quantizers.size > 32) quantizers.clear()
  quantizers.set(key, q)
  return q
}

// ---------- preprocessing ----------

export function preprocess(src: Pixels, s: Settings): Float32Array {
  const { data, width: w, height: h } = src
  const n = w * h
  const buf = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    buf[i * 3] = data[i * 4]
    buf[i * 3 + 1] = data[i * 4 + 1]
    buf[i * 3 + 2] = data[i * 4 + 2]
  }
  if (s.sharpen > 0) {
    const amt = s.sharpen / 50
    const orig = buf.slice()
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        for (let c = 0; c < 3; c++) {
          let acc = 0
          for (let dy = -1; dy <= 1; dy++) {
            const yy = Math.min(h - 1, Math.max(0, y + dy))
            for (let dx = -1; dx <= 1; dx++) {
              const xx = Math.min(w - 1, Math.max(0, x + dx))
              acc += orig[(yy * w + xx) * 3 + c]
            }
          }
          const v = orig[(y * w + x) * 3 + c]
          buf[(y * w + x) * 3 + c] = v + amt * (v - acc / 9)
        }
  }
  const cv = s.contrast * 2.55
  const cf = (259 * (cv + 255)) / (255 * (259 - cv))
  const bv = s.brightness * 2.55
  const sat = s.saturation / 100
  const invG = 1 / Math.max(0.05, s.gamma)
  const bias = algoById(s.algorithm).controls.includes("threshold") ? 128 - s.threshold : 0
  for (let i = 0; i < n * 3; i += 3) {
    let r = buf[i], g = buf[i + 1], b = buf[i + 2]
    if (sat !== 1) {
      const l = 0.299 * r + 0.587 * g + 0.114 * b
      r = l + (r - l) * sat; g = l + (g - l) * sat; b = l + (b - l) * sat
    }
    r = cf * (r + bv - 128) + 128; g = cf * (g + bv - 128) + 128; b = cf * (b + bv - 128) + 128
    if (invG !== 1) {
      r = 255 * Math.pow(Math.max(0, r) / 255, invG)
      g = 255 * Math.pow(Math.max(0, g) / 255, invG)
      b = 255 * Math.pow(Math.max(0, b) / 255, invG)
    }
    if (s.invert) { r = 255 - r; g = 255 - g; b = 255 - b }
    buf[i] = r + bias; buf[i + 1] = g + bias; buf[i + 2] = b + bias
  }
  return buf
}

// ---------- error diffusion ----------

type Kernel = { div: number; taps: number[] } // flat [dx, dy, w, ...]

const KERNELS: Record<string, Kernel> = {
  "floyd-steinberg": { div: 16, taps: [1, 0, 7, -1, 1, 3, 0, 1, 5, 1, 1, 1] },
  "false-floyd": { div: 8, taps: [1, 0, 3, 0, 1, 3, 1, 1, 2] },
  atkinson: { div: 8, taps: [1, 0, 1, 2, 0, 1, -1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 2, 1] },
  jarvis: { div: 48, taps: [1, 0, 7, 2, 0, 5, -2, 1, 3, -1, 1, 5, 0, 1, 7, 1, 1, 5, 2, 1, 3, -2, 2, 1, -1, 2, 3, 0, 2, 5, 1, 2, 3, 2, 2, 1] },
  stucki: { div: 42, taps: [1, 0, 8, 2, 0, 4, -2, 1, 2, -1, 1, 4, 0, 1, 8, 1, 1, 4, 2, 1, 2, -2, 2, 1, -1, 2, 2, 0, 2, 4, 1, 2, 2, 2, 2, 1] },
  burkes: { div: 32, taps: [1, 0, 8, 2, 0, 4, -2, 1, 2, -1, 1, 4, 0, 1, 8, 1, 1, 4, 2, 1, 2] },
  sierra: { div: 32, taps: [1, 0, 5, 2, 0, 3, -2, 1, 2, -1, 1, 4, 0, 1, 5, 1, 1, 4, 2, 1, 2, -1, 2, 2, 0, 2, 3, 1, 2, 2] },
  "sierra-2": { div: 16, taps: [1, 0, 4, 2, 0, 3, -2, 1, 1, -1, 1, 2, 0, 1, 3, 1, 1, 2, 2, 1, 1] },
  "sierra-lite": { div: 4, taps: [1, 0, 2, -1, 1, 1, 0, 1, 1] },
}

function diffuse(buf: Float32Array, w: number, h: number, q: Quantizer, k: Kernel, s: Settings, out: Uint8ClampedArray) {
  const amt = s.strength / 100
  const { taps, div } = k
  for (let y = 0; y < h; y++) {
    const rev = s.serpentine && y & 1
    const dir = rev ? -1 : 1
    for (let i = 0; i < w; i++) {
      const x = rev ? w - 1 - i : i
      const p = (y * w + x) * 3
      const r = Math.min(255, Math.max(0, buf[p]))
      const g = Math.min(255, Math.max(0, buf[p + 1]))
      const b = Math.min(255, Math.max(0, buf[p + 2]))
      const c = q.nearest(r, g, b) * 3
      const pr = q.rgb[c], pg = q.rgb[c + 1], pb = q.rgb[c + 2]
      const o = (y * w + x) * 4
      out[o] = pr; out[o + 1] = pg; out[o + 2] = pb; out[o + 3] = 255
      const er = ((r - pr) * amt) / div, eg = ((g - pg) * amt) / div, eb = ((b - pb) * amt) / div
      for (let t = 0; t < taps.length; t += 3) {
        const nx = x + taps[t] * dir, ny = y + taps[t + 1]
        if (nx < 0 || nx >= w || ny >= h) continue
        const np = (ny * w + nx) * 3, wt = taps[t + 2]
        buf[np] += er * wt; buf[np + 1] += eg * wt; buf[np + 2] += eb * wt
      }
    }
  }
}

function hilbertD2xy(n: number, d: number): [number, number] {
  let x = 0, y = 0, t = d
  for (let s = 1; s < n; s *= 2) {
    const rx = 1 & (t / 2)
    const ry = 1 & (t ^ rx)
    if (ry === 0) {
      if (rx === 1) { x = s - 1 - x; y = s - 1 - y }
      const tmp = x; x = y; y = tmp
    }
    x += s * rx; y += s * ry
    t = Math.floor(t / 4)
  }
  return [x, y]
}

function riemersma(buf: Float32Array, w: number, h: number, q: Quantizer, s: Settings, out: Uint8ClampedArray) {
  const Q = 16
  const weights = new Float32Array(Q) // weights[0] = oldest
  let wsum = 0
  for (let i = 0; i < Q; i++) { weights[i] = Math.pow(16, i / (Q - 1)) ; wsum += weights[i] }
  for (let i = 0; i < Q; i++) weights[i] = (weights[i] / wsum) * (s.strength / 100) * 1.6
  const hist = new Float32Array(Q * 3)
  let head = 0
  let n = 1
  while (n < Math.max(w, h)) n *= 2
  for (let d = 0, total = n * n; d < total; d++) {
    const [x, y] = hilbertD2xy(n, d)
    if (x >= w || y >= h) continue
    const p = (y * w + x) * 3
    let r = buf[p], g = buf[p + 1], b = buf[p + 2]
    for (let i = 0; i < Q; i++) {
      const hi = ((head + i) % Q) * 3 // head = oldest
      r += hist[hi] * weights[i]; g += hist[hi + 1] * weights[i]; b += hist[hi + 2] * weights[i]
    }
    r = Math.min(255, Math.max(0, r)); g = Math.min(255, Math.max(0, g)); b = Math.min(255, Math.max(0, b))
    const c = q.nearest(r, g, b) * 3
    const o = (y * w + x) * 4
    out[o] = q.rgb[c]; out[o + 1] = q.rgb[c + 1]; out[o + 2] = q.rgb[c + 2]; out[o + 3] = 255
    const hi = head * 3 // overwrite oldest with newest
    hist[hi] = r - q.rgb[c]; hist[hi + 1] = g - q.rgb[c + 1]; hist[hi + 2] = b - q.rgb[c + 2]
    head = (head + 1) % Q
  }
}

// ---------- ordered / threshold maps ----------

function bayer(n: number): Float32Array {
  let m = [[0]]
  while (m.length < n) {
    const s = m.length
    const next: number[][] = Array.from({ length: s * 2 }, () => new Array(s * 2))
    for (let y = 0; y < s; y++)
      for (let x = 0; x < s; x++) {
        const v = m[y][x] * 4
        next[y][x] = v; next[y][x + s] = v + 2; next[y + s][x] = v + 3; next[y + s][x + s] = v + 1
      }
    m = next
  }
  const out = new Float32Array(n * n)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) out[y * n + x] = (m[y][x] + 0.5) / (n * n)
  return out
}

let blueNoiseMask: Float32Array | null = null
const BN = 64

/** Void-and-cluster blue-noise mask (Ulichney 1993), computed once and cached. */
export function blueNoise(): Float32Array {
  if (blueNoiseMask) return blueNoiseMask
  const N = BN * BN
  const sigma = 1.5
  const R = 6
  const kern: number[] = []
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) kern.push(dx, dy, Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma)))
  const energy = new Float32Array(N)
  const on = new Uint8Array(N)
  const splat = (i: number, sign: number) => {
    const x = i % BN, y = (i / BN) | 0
    for (let k = 0; k < kern.length; k += 3) {
      const xx = (x + kern[k] + BN) % BN, yy = (y + kern[k + 1] + BN) % BN
      energy[yy * BN + xx] += sign * kern[k + 2]
    }
  }
  const tightest = () => { let b = -1, v = -Infinity; for (let i = 0; i < N; i++) if (on[i] && energy[i] > v) { v = energy[i]; b = i } return b }
  const voidest = () => { let b = -1, v = Infinity; for (let i = 0; i < N; i++) if (!on[i] && energy[i] < v) { v = energy[i]; b = i } return b }
  // Deterministic initial pattern: ~10% points from a hash.
  let seed = 12345
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)
  const initial = Math.floor(N / 10)
  for (let c = 0; c < initial; ) { const i = Math.floor(rnd() * N); if (!on[i]) { on[i] = 1; splat(i, 1); c++ } }
  // Phase 0: relax until the tightest cluster and largest void coincide.
  for (let it = 0; it < N; it++) {
    const t = tightest(); on[t] = 0; splat(t, -1)
    const v = voidest()
    if (v === t) { on[t] = 1; splat(t, 1); break }
    on[v] = 1; splat(v, 1)
  }
  const rank = new Int32Array(N)
  const proto = on.slice(), protoE = energy.slice()
  // Phase 1: remove points from the prototype, ranking downwards.
  let ones = 0
  for (let i = 0; i < N; i++) ones += on[i]
  for (let r = ones - 1; r >= 0; r--) { const t = tightest(); on[t] = 0; splat(t, -1); rank[t] = r }
  // Phase 2/3: from the prototype, fill voids ranking upwards.
  on.set(proto); energy.set(protoE)
  for (let r = ones; r < N; r++) { const v = voidest(); on[v] = 1; splat(v, 1); rank[v] = r }
  const mask = new Float32Array(N)
  for (let i = 0; i < N; i++) mask[i] = (rank[i] + 0.5) / N
  blueNoiseMask = mask
  return mask
}

const bayerCache = new Map<number, Float32Array>()
const bayerMap = (n: number) => bayerCache.get(n) ?? (bayerCache.set(n, bayer(n)), bayerCache.get(n)!)

function hash(x: number, y: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/** Returns a threshold function t(x, y) in [0, 1) for ordered-style algorithms. */
function thresholdMap(s: Settings): ((x: number, y: number) => number) | null {
  const id = s.algorithm
  if (id.startsWith("bayer-")) {
    const n = parseInt(id.slice(6), 10)
    const m = bayerMap(n)
    return (x, y) => m[(y % n) * n + (x % n)]
  }
  if (id === "blue-noise") {
    const m = blueNoise()
    return (x, y) => m[(y % BN) * BN + (x % BN)]
  }
  if (id === "random") return (x, y) => hash(x, y, s.seed)
  const cell = Math.max(2, s.cell)
  if (id === "clustered") {
    // Rank-equalised round-dot cell, so every tone level is used once per cell.
    const n = Math.round(cell)
    const vals: [number, number][] = []
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const u = (x + 0.5) / n, v = (y + 0.5) / n
        vals.push([-(Math.cos(2 * Math.PI * u) + Math.cos(2 * Math.PI * v)), y * n + x])
      }
    vals.sort((a, b) => b[0] - a[0])
    const m = new Float32Array(n * n)
    vals.forEach(([, i], r) => (m[i] = (r + 0.5) / (n * n)))
    return (x, y) => m[(y % n) * n + (x % n)]
  }
  const a = (s.angle * Math.PI) / 180
  const ca = Math.cos(a) / cell, sa = Math.sin(a) / cell
  const TAU = 2 * Math.PI
  if (id === "halftone-dot")
    return (x, y) => {
      const u = x * ca + y * sa, v = -x * sa + y * ca
      return 1 - (Math.cos(TAU * u) + Math.cos(TAU * v) + 2) / 4
    }
  if (id === "halftone-line")
    return (x, y) => 1 - (Math.cos(TAU * (-x * sa + y * ca)) + 1) / 2
  if (id === "crosshatch")
    return (x, y) => {
      const l1 = 1 - (Math.cos(TAU * (-x * sa + y * ca)) + 1) / 2
      const l2 = 1 - (Math.cos(TAU * (x * ca + y * sa)) + 1) / 2
      return Math.min(l1, l2) * 1.4
    }
  return null
}

function ordered(buf: Float32Array, w: number, h: number, q: Quantizer, t: (x: number, y: number) => number, s: Settings, out: Uint8ClampedArray) {
  const range = q.spreadRange * (s.spread / 100)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 3
      const off = (t(x, y) - 0.5) * range
      const c = q.nearest(buf[p] + off, buf[p + 1] + off, buf[p + 2] + off) * 3
      const o = (y * w + x) * 4
      out[o] = q.rgb[c]; out[o + 1] = q.rgb[c + 1]; out[o + 2] = q.rgb[c + 2]; out[o + 3] = 255
    }
}

/** Dither `src` with settings `s`. Returns a new RGBA buffer of the same size. */
export function dither(src: Pixels, s: Settings): Uint8ClampedArray {
  const { width: w, height: h } = src
  const out = new Uint8ClampedArray(w * h * 4)
  const q = getQuantizer(s.palette.length ? s.palette : PALETTES[0].colors)
  const buf = preprocess(src, s)
  const kernel = KERNELS[s.algorithm]
  if (kernel) diffuse(buf, w, h, q, kernel, s, out)
  else if (s.algorithm === "riemersma") riemersma(buf, w, h, q, s, out)
  else {
    const t = thresholdMap(s)
    if (t) ordered(buf, w, h, q, t, s, out)
    else ordered(buf, w, h, q, () => 0.5, s, out) // threshold: plain nearest colour
  }
  // Preserve source transparency.
  for (let i = 3; i < out.length; i += 4) out[i] = src.data[i]
  return out
}

// ---------- palette extraction (median cut) ----------

export function extractPalette(src: Pixels, count: number): string[] {
  const { data } = src
  const step = Math.max(1, Math.floor(data.length / 4 / 20000))
  const pts: number[][] = []
  for (let i = 0; i < data.length; i += 4 * step) if (data[i + 3] > 127) pts.push([data[i], data[i + 1], data[i + 2]])
  if (!pts.length) return ["#000000", "#ffffff"]
  let boxes = [pts]
  while (boxes.length < count) {
    // Split the box with the widest channel range.
    let bi = -1, bc = 0, br = -1
    boxes.forEach((box, i) => {
      if (box.length < 2) return
      for (let c = 0; c < 3; c++) {
        let lo = 255, hi = 0
        for (const p of box) { if (p[c] < lo) lo = p[c]; if (p[c] > hi) hi = p[c] }
        if (hi - lo > br) { br = hi - lo; bi = i; bc = c }
      }
    })
    if (bi < 0 || br <= 0) break
    const box = boxes[bi].sort((a, b) => a[bc] - b[bc])
    const mid = box.length >> 1
    boxes.splice(bi, 1, box.slice(0, mid), box.slice(mid))
  }
  return boxes
    .map((box) => {
      const m = [0, 0, 0]
      for (const p of box) { m[0] += p[0]; m[1] += p[1]; m[2] += p[2] }
      return m.map((v) => v / box.length)
    })
    .sort((a, b) => 0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2] - (0.299 * b[0] + 0.587 * b[1] + 0.114 * b[2]))
    .map(([r, g, b]) => rgbToHex(r, g, b))
}

// ---------- SVG export ----------

/** Run-length encodes each row into one <path> per colour. `px` is the output size of one pixel. */
export function toSVG(px: Pixels, scale = 1): string {
  const { data, width: w, height: h } = px
  const paths = new Map<string, string[]>()
  for (let y = 0; y < h; y++) {
    let x = 0
    while (x < w) {
      const o = (y * w + x) * 4
      if (data[o + 3] < 128) { x++; continue }
      const r = data[o], g = data[o + 1], b = data[o + 2]
      let run = 1
      while (x + run < w) {
        const o2 = (y * w + x + run) * 4
        if (data[o2] !== r || data[o2 + 1] !== g || data[o2 + 2] !== b || data[o2 + 3] < 128) break
        run++
      }
      const hex = rgbToHex(r, g, b)
      let list = paths.get(hex)
      if (!list) paths.set(hex, (list = []))
      list.push(`M${x} ${y}h${run}v1h-${run}z`)
      x += run
    }
  }
  const body = [...paths].map(([c, d]) => `<path fill="${c}" d="${d.join("")}"/>`).join("")
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${body}</svg>`
}
