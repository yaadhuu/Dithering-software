"use client"

import { useEffect, useRef, useState } from "react"
import { DEFAULT_SETTINGS, PALETTES, dither, type Settings } from "@/lib/engine"
import { drawScene } from "@/lib/sample"

const W = 320, H = 200
const ALGOS: { id: string; label: string; extra?: Partial<Settings> }[] = [
  { id: "floyd-steinberg", label: "Floyd–Steinberg" },
  { id: "atkinson", label: "Atkinson" },
  { id: "bayer-8", label: "Bayer 8×8" },
  { id: "blue-noise", label: "Blue noise" },
  { id: "halftone-dot", label: "Halftone", extra: { cell: 5 } },
  { id: "riemersma", label: "Riemersma" },
]
const PALS = ["ink", "riso", "amber", "handheld", "cmyk"].map((id) => PALETTES.find((p) => p.id === id)!)

/** Live, main-thread dither of an animated procedural scene. Small frame, so it stays well under 5 ms. */
export function HeroDemo() {
  const out = useRef<HTMLCanvasElement>(null)
  const [algo, setAlgo] = useState(0)
  const [pal, setPal] = useState(0)
  const [original, setOriginal] = useState(false)
  const state = useRef({ algo, pal, original })
  state.current = { algo, pal, original }

  useEffect(() => {
    const canvas = out.current!
    const ctx = canvas.getContext("2d")!
    const src = document.createElement("canvas")
    src.width = W
    src.height = H
    const sctx = src.getContext("2d", { willReadFrequently: true })!
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let raf = 0, last = 0, visible = true, t = 0.6

    const render = () => {
      drawScene(sctx, W, H, t)
      const img = sctx.getImageData(0, 0, W, H)
      const { algo, pal, original } = state.current
      if (!original) {
        const a = ALGOS[algo]
        img.data.set(dither(img, { ...DEFAULT_SETTINGS, algorithm: a.id, palette: PALS[pal].colors, contrast: 10, ...a.extra }))
      }
      ctx.putImageData(img, 0, 0)
    }
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible || reduce.matches || now - last < 1000 / 24) return
      t += (now - last) / 1000 || 0
      last = now
      render()
    }
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)
    render()
    raf = requestAnimationFrame(loop)
    // Re-render immediately on control change, even when paused by reduced motion.
    const rerender = () => render()
    canvas.addEventListener("demo:render", rerender)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      canvas.removeEventListener("demo:render", rerender)
    }
  }, [])

  useEffect(() => {
    out.current?.dispatchEvent(new Event("demo:render"))
  }, [algo, pal, original])

  return (
    <div className="bg-ink text-paper">
      <div className="relative">
        <canvas ref={out} width={W} height={H} className="pixelated block aspect-[16/10] w-full" aria-label={`Live demo: ${ALGOS[algo].label} dithering with the ${PALS[pal].name} palette`} role="img" />
        <button
          onPointerDown={() => setOriginal(true)}
          onPointerUp={() => setOriginal(false)}
          onPointerLeave={() => setOriginal(false)}
          onKeyDown={(e) => (e.key === " " || e.key === "Enter") && setOriginal(true)}
          onKeyUp={() => setOriginal(false)}
          className="absolute right-3 bottom-3 min-h-11 bg-paper px-3 font-mono text-[11px] tracking-wider text-ink uppercase"
        >
          {original ? "Original" : "Hold to compare"}
        </button>
      </div>
      <div className="grid gap-px bg-white/10 md:grid-cols-[1fr_auto]">
        <div role="radiogroup" aria-label="Algorithm" className="flex flex-wrap gap-px bg-ink">
          {ALGOS.map((a, i) => (
            <button
              key={a.id}
              role="radio"
              aria-checked={i === algo}
              onClick={() => setAlgo(i)}
              className={`min-h-11 px-3.5 text-[13px] transition-colors ${i === algo ? "bg-paper text-ink" : "text-paper/65 hover:text-paper"}`}
            >
              {a.label}
            </button>
          ))}
        </div>
        <div role="radiogroup" aria-label="Palette" className="flex items-center gap-1 bg-ink px-2">
          {PALS.map((p, i) => (
            <button
              key={p.id}
              role="radio"
              aria-checked={i === pal}
              aria-label={p.name}
              title={p.name}
              onClick={() => setPal(i)}
              className="flex size-11 items-center justify-center"
            >
              <span className={`flex h-5 w-7 outline-offset-2 ${i === pal ? "outline-2 outline-paper" : "outline-1 outline-white/20"} outline`}>
                {p.colors.map((c, j) => (
                  <span key={j} className="flex-1" style={{ background: c }} />
                ))}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
