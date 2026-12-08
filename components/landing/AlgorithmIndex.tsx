"use client"

import { useEffect, useRef, useState } from "react"
import { ALGORITHMS, DEFAULT_SETTINGS, dither, type Family } from "@/lib/engine"
import { drawScene } from "@/lib/sample"

const W = 300, H = 200
const FAMILIES: Family[] = ["Error diffusion", "Ordered", "Noise", "Halftone", "Other"]
const IVORY = ["#0b0b0a", "#ede7da"]

/** Typographic index of every algorithm. Hover or focus a name to render it in the preview. */
export function AlgorithmIndex() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const base = useRef<ImageData | null>(null)
  const [active, setActive] = useState(ALGORITHMS[0].id)

  useEffect(() => {
    const c = canvas.current!
    if (!base.current) {
      const s = document.createElement("canvas")
      s.width = W
      s.height = H
      const sctx = s.getContext("2d", { willReadFrequently: true })!
      drawScene(sctx, W, H, 0.6, { x: 0.3, y: 0.3 })
      base.current = sctx.getImageData(0, 0, W, H)
    }
    const img = new ImageData(new Uint8ClampedArray(base.current.data), W, H)
    img.data.set(dither(img, { ...DEFAULT_SETTINGS, algorithm: active, palette: IVORY, contrast: 12, cell: 5 }))
    c.getContext("2d")!.putImageData(img, 0, 0)
  }, [active])

  const a = ALGORITHMS.find((x) => x.id === active)!

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <canvas ref={canvas} width={W} height={H} role="img" aria-label={`${a.name} preview`} className="pixelated block aspect-[3/2] w-full" />
        <div className="mt-5 min-h-24" aria-live="polite">
          <p className="font-mono text-[11px] tracking-[0.16em] text-lux-mute uppercase">{a.family}</p>
          <p className="mt-2 font-serif text-[28px] leading-tight">{a.name}</p>
          <p className="mt-1.5 max-w-sm text-[14px] leading-relaxed text-lux-mute">{a.blurb}</p>
        </div>
      </div>
      <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
        {FAMILIES.map((f) => (
          <div key={f}>
            <h3 className="border-b border-lux-line pb-3 font-mono text-[11px] tracking-[0.16em] text-lux-mute uppercase">{f}</h3>
            <ul>
              {ALGORITHMS.filter((x) => x.family === f).map((x) => (
                <li key={x.id}>
                  <button
                    onMouseEnter={() => setActive(x.id)}
                    onFocus={() => setActive(x.id)}
                    onClick={() => setActive(x.id)}
                    aria-pressed={x.id === active}
                    className={`flex min-h-11 w-full items-center justify-between border-b border-lux-line text-left text-[16px] tracking-tight transition-colors duration-300 ${
                      x.id === active ? "text-lux-fg" : "text-lux-mute hover:text-lux-fg"
                    }`}
                  >
                    {x.name}
                    <span aria-hidden="true" className={`transition-opacity duration-300 ${x.id === active ? "opacity-100" : "opacity-0"}`}>
                      ·
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
