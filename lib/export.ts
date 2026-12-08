import { GIFEncoder } from "gifenc"
import { hexToRgb, toSVG } from "./engine"

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/** Nearest-neighbour upscale of a dithered frame into a new canvas. */
export function upscale(img: ImageData, factor: number): HTMLCanvasElement {
  const src = document.createElement("canvas")
  src.width = img.width
  src.height = img.height
  src.getContext("2d")!.putImageData(img, 0, 0)
  if (factor === 1) return src
  const c = document.createElement("canvas")
  c.width = Math.round(img.width * factor)
  c.height = Math.round(img.height * factor)
  const ctx = c.getContext("2d")!
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(src, 0, 0, c.width, c.height)
  return c
}

export const toPNG = (img: ImageData, factor: number) =>
  new Promise<Blob>((res, rej) => upscale(img, factor).toBlob((b) => (b ? res(b) : rej(new Error("PNG encode failed"))), "image/png"))

export const toSVGBlob = (img: ImageData, factor: number) => new Blob([toSVG(img, factor)], { type: "image/svg+xml" })

/** Maps dithered RGBA pixels to palette indices, upscaled by an integer factor. Transparent pixels use index `palette.length`. */
function indexFrame(img: ImageData, lut: Map<number, number>, k: number, fallback: number) {
  const w = img.width * k, h = img.height * k
  const out = new Uint8Array(w * h)
  const d = img.data
  for (let y = 0; y < img.height; y++)
    for (let x = 0; x < img.width; x++) {
      const o = (y * img.width + x) * 4
      const idx = d[o + 3] < 128 ? fallback : (lut.get((d[o] << 16) | (d[o + 1] << 8) | d[o + 2]) ?? 0)
      for (let dy = 0; dy < k; dy++) out.fill(idx, (y * k + dy) * w + x * k, (y * k + dy) * w + x * k + k)
    }
  return { out, w, h }
}

/** GIF writer that uses the dither palette directly, so encoding is lossless. */
export function createGif(palette: string[], factor: number) {
  const rgb = palette.slice(0, 255).map(hexToRgb)
  const lut = new Map(rgb.map(([r, g, b], i) => [(r << 16) | (g << 8) | b, i]))
  const gifPalette = [...rgb, [0, 0, 0]]
  const k = Math.max(1, Math.round(factor))
  const gif = GIFEncoder()
  return {
    add(img: ImageData, delayMs: number) {
      const { out, w, h } = indexFrame(img, lut, k, rgb.length)
      gif.writeFrame(out, w, h, { palette: gifPalette, delay: delayMs })
    },
    finish() {
      gif.finish()
      return new Blob([gif.bytes() as BlobPart], { type: "image/gif" })
    },
  }
}

export function pickRecorderType() {
  const types = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"]
  return types.find((t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)) ?? ""
}

export function baseName(name: string) {
  return (name.replace(/\.[^.]+$/, "") || "dither") + "-dithered"
}
