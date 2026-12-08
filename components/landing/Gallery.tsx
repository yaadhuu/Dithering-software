"use client"

import Link from "next/link"
import { useEffect, useRef } from "react"
import { ALGORITHMS, DEFAULT_SETTINGS, PALETTES, dither } from "@/lib/engine"
import { drawScene } from "@/lib/sample"

const W = 240, H = 160

/** Renders every algorithm on the same scene, one tile per idle slot, once the grid scrolls into view. */
export function Gallery() {
  const grid = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = grid.current!
    let cancelled = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        const src = document.createElement("canvas")
        src.width = W
        src.height = H
        const sctx = src.getContext("2d", { willReadFrequently: true })!
        drawScene(sctx, W, H, 0.6)
        const base = sctx.getImageData(0, 0, W, H)
        const canvases = [...el.querySelectorAll("canvas")]
        const idle = (cb: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(cb, { timeout: 60 }) : setTimeout(cb, 16))
        const next = (i: number) => {
          if (cancelled || i >= canvases.length) return
          const a = ALGORITHMS[i]
          const img = new ImageData(new Uint8ClampedArray(base.data), W, H)
          img.data.set(dither(img, { ...DEFAULT_SETTINGS, algorithm: a.id, palette: PALETTES[1].colors, contrast: 10, cell: 5 }))
          canvases[i].getContext("2d")!.putImageData(img, 0, 0)
          idle(() => next(i + 1))
        }
        next(0)
      },
      { rootMargin: "200px" },
    )
    io.observe(el)
    return () => {
      cancelled = true
      io.disconnect()
    }
  }, [])

  return (
    <div ref={grid} className="grid grid-cols-2 gap-px border border-ink/15 bg-ink/15 sm:grid-cols-3 lg:grid-cols-4">
      {ALGORITHMS.map((a) => (
        <figure key={a.id} className="bg-paper p-3">
          <canvas width={W} height={H} className="pixelated block aspect-[3/2] w-full bg-paper-2" aria-label={`${a.name} sample`} role="img" />
          <figcaption className="mt-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[14px] font-medium tracking-tight">{a.name}</span>
              <span className="hidden font-mono text-[10px] tracking-wider text-mute uppercase sm:inline">{a.family}</span>
            </div>
            <p className="mt-1 text-[12.5px] leading-snug text-mute">{a.blurb}</p>
          </figcaption>
        </figure>
      ))}
      <Link
        href="/studio"
        className="group flex min-h-40 flex-col justify-between bg-ink p-5 text-paper sm:col-span-3 lg:col-span-3"
      >
        <span className="font-mono text-[11px] tracking-wider text-paper/60 uppercase">Try them on your own image</span>
        <span className="flex items-end justify-between gap-4 text-[clamp(22px,3vw,34px)] leading-none font-semibold tracking-tight">
          Open the studio
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
        </span>
      </Link>
    </div>
  )
}
