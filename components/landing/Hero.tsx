"use client"

import { useEffect, useRef, useState } from "react"
import { DEFAULT_SETTINGS, dither, type Settings } from "@/lib/engine"
import { drawScene } from "@/lib/sample"

const W = 480, H = 270
const LENS = 0.17 * H

const ALGOS: { id: string; label: string; extra?: Partial<Settings> }[] = [
  { id: "floyd-steinberg", label: "Floyd–Steinberg" },
  { id: "atkinson", label: "Atkinson" },
  { id: "bayer-8", label: "Bayer" },
  { id: "blue-noise", label: "Blue noise" },
  { id: "halftone-dot", label: "Halftone", extra: { cell: 5 } },
]

// Palettes tuned to the page: the darkest colour is the page background, so the image sits in it.
const PALS = [
  { name: "Ivory", colors: ["#0b0b0a", "#ede7da"] },
  { name: "Gilt", colors: ["#0b0b0a", "#5e4f33", "#c2a165", "#f2e7cc"] },
  { name: "Ember", colors: ["#0b0b0a", "#5c2410", "#e0622a", "#f7c79a"] },
  { name: "Slate", colors: ["#0b0b0a", "#2c3440", "#7d8a99", "#e6e9ec"] },
]

/**
 * Interactive hero: the pointer moves the light on the sphere, and a lens around it reveals the
 * undithered source. Small frame on the main thread, a few ms per render.
 */
export function Hero() {
  const out = useRef<HTMLCanvasElement>(null)
  const [algo, setAlgo] = useState(0)
  const [pal, setPal] = useState(0)
  const sel = useRef({ algo, pal })
  sel.current = { algo, pal }
  const dirty = useRef(true)

  useEffect(() => {
    const canvas = out.current!
    const ctx = canvas.getContext("2d")!
    const src = document.createElement("canvas")
    src.width = W
    src.height = H
    const sctx = src.getContext("2d", { willReadFrequently: true })!
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    const light = { x: 0.3, y: 0.3 }
    const target = { x: 0.3, y: 0.3 }
    let lens: { x: number; y: number } | null = null
    let raf = 0, visible = true, t = 0, last = 0

    const render = () => {
      drawScene(sctx, W, H, t, light)
      const img = sctx.getImageData(0, 0, W, H)
      const a = ALGOS[sel.current.algo]
      const d = dither(img, { ...DEFAULT_SETTINGS, algorithm: a.id, palette: PALS[sel.current.pal].colors, contrast: 12, ...a.extra })
      if (lens) {
        const x0 = Math.max(0, Math.floor(lens.x - LENS)), x1 = Math.min(W - 1, Math.ceil(lens.x + LENS))
        const y0 = Math.max(0, Math.floor(lens.y - LENS)), y1 = Math.min(H - 1, Math.ceil(lens.y + LENS))
        for (let y = y0; y <= y1; y++)
          for (let x = x0; x <= x1; x++) {
            if ((x - lens.x) ** 2 + (y - lens.y) ** 2 > LENS * LENS) continue
            const o = (y * W + x) * 4
            d[o] = img.data[o]; d[o + 1] = img.data[o + 1]; d[o + 2] = img.data[o + 2]
          }
      }
      img.data.set(d)
      ctx.putImageData(img, 0, 0)
      if (lens) {
        ctx.strokeStyle = "rgba(237,231,218,0.7)"
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(lens.x, lens.y, LENS, 0, Math.PI * 2)
        ctx.stroke()
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible || now - last < 1000 / 30) return
      const dt = last ? (now - last) / 1000 : 0
      last = now
      // Ease the light toward the pointer; drift slowly on its own when motion is allowed.
      const dx = target.x - light.x, dy = target.y - light.y
      const moving = Math.abs(dx) + Math.abs(dy) > 0.001
      light.x += dx * 0.12
      light.y += dy * 0.12
      if (!reduce.matches) t += dt
      if (moving || dirty.current || !reduce.matches) {
        dirty.current = false
        render()
      }
    }

    const pos = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }
    }
    const onMove = (e: PointerEvent) => {
      const p = pos(e)
      lens = p
      target.x = p.x / W
      target.y = p.y / H
      dirty.current = true
    }
    const onLeave = () => {
      lens = null
      target.x = 0.3
      target.y = 0.3
      dirty.current = true
    }
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerdown", onMove)
    canvas.addEventListener("pointerleave", onLeave)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)
    render()
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerdown", onMove)
      canvas.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  useEffect(() => {
    dirty.current = true
  }, [algo, pal])

  return (
    <figure>
      <canvas
        ref={out}
        width={W}
        height={H}
        role="img"
        aria-label={`Live ${ALGOS[algo].label} dithering in the ${PALS[pal].name} palette. Move the pointer to light the scene and see the original through the lens.`}
        className="pixelated block aspect-[16/9] w-full cursor-crosshair touch-pan-y"
      />
      <figcaption className="mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-4">
        <div role="radiogroup" aria-label="Algorithm" className="flex flex-wrap gap-x-1">
          {ALGOS.map((a, i) => (
            <button
              key={a.id}
              role="radio"
              aria-checked={i === algo}
              onClick={() => setAlgo(i)}
              className={`min-h-11 px-2.5 text-[14px] tracking-tight transition-colors duration-300 first:pl-0 ${
                i === algo ? "text-lux-fg underline decoration-lux-fg/40 underline-offset-[10px]" : "text-lux-mute hover:text-lux-fg"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
        <div role="radiogroup" aria-label="Palette" className="flex items-center gap-1">
          {PALS.map((p, i) => (
            <button
              key={p.name}
              role="radio"
              aria-checked={i === pal}
              aria-label={p.name}
              title={p.name}
              onClick={() => setPal(i)}
              className="group flex size-11 items-center justify-center"
            >
              <span
                className={`flex h-4 w-6 transition-[outline-color] duration-300 outline outline-offset-[3px] ${i === pal ? "outline-lux-fg/80" : "outline-transparent group-hover:outline-lux-fg/25"}`}
              >
                {p.colors.slice(1).map((c) => (
                  <span key={c} className="flex-1" style={{ background: c }} />
                ))}
              </span>
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  )
}
