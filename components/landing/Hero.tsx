"use client"

import { useEffect, useRef, useState } from "react"
import { DEFAULT_SETTINGS, blueNoise, dither, type Settings } from "@/lib/engine"
import { SCENES } from "@/lib/sample"

const GRAINS = [
  { label: "Fine", w: 640, h: 360 },
  { label: "Medium", w: 480, h: 270 },
  { label: "Coarse", w: 320, h: 180 },
]

const ALGOS: { id: string; label: string; extra?: Partial<Settings> }[] = [
  { id: "floyd-steinberg", label: "Floyd–Steinberg" },
  { id: "atkinson", label: "Atkinson" },
  { id: "bayer-8", label: "Bayer" },
  { id: "blue-noise", label: "Blue noise" },
  { id: "halftone-dot", label: "Halftone", extra: { cell: 5 } },
]

// The darkest colour is the page background, so the image sits inside the page.
const PALS = [
  { name: "Ivory", colors: ["#0b0b0a", "#ede7da"] },
  { name: "Gilt", colors: ["#0b0b0a", "#5e4f33", "#c2a165", "#f2e7cc"] },
  { name: "Ember", colors: ["#0b0b0a", "#5c2410", "#e0622a", "#f7c79a"] },
  { name: "Slate", colors: ["#0b0b0a", "#2c3440", "#7d8a99", "#e6e9ec"] },
]

const OWN = SCENES.length // index of "your image"
const DISSOLVE_MS = 650

type Light = { x: number; y: number }

function drawOwn(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number, light: Light) {
  const k = Math.max(w / img.naturalWidth, h / img.naturalHeight)
  const dw = img.naturalWidth * k, dh = img.naturalHeight * k
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh)
  // The pointer adds a soft key light so uploads respond like the scenes.
  const g = ctx.createRadialGradient(light.x * w, light.y * h, 0, light.x * w, light.y * h, w * 0.5)
  g.addColorStop(0, "rgba(255,245,230,0.35)")
  g.addColorStop(1, "rgba(0,0,0,0.25)")
  ctx.globalCompositeOperation = "soft-light"
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = "source-over"
}

/**
 * Interactive hero. The pointer moves each scene's light; changing scene, algorithm or palette
 * dissolves through a blue-noise mask. Runs on the main thread at up to 640×360.
 */
export function Hero() {
  const out = useRef<HTMLCanvasElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const own = useRef<HTMLImageElement | null>(null)
  const thumbs = useRef<(HTMLCanvasElement | null)[]>([])
  const [scene, setScene] = useState(0)
  const [algo, setAlgo] = useState(0)
  const [pal, setPal] = useState(1)
  const [grain, setGrain] = useState(1)
  const [hasOwn, setHasOwn] = useState(false)
  const [dropping, setDropping] = useState(false)
  const sel = useRef({ scene, algo, pal, grain })
  sel.current = { scene, algo, pal, grain }
  const engine = useRef<{ changed: (dissolve: boolean) => void } | null>(null)

  useEffect(() => {
    const canvas = out.current!
    const ctx = canvas.getContext("2d")!
    const src = document.createElement("canvas")
    const sctx = src.getContext("2d", { willReadFrequently: true })!
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    const mask = blueNoise()
    const light = { x: 0.35, y: 0.32 }
    const target = { x: 0.35, y: 0.32 }
    let raf = 0, visible = true, t = 0, last = 0, dirty = true
    let prev: Uint8ClampedArray | null = null
    let transStart = 0

    const render = (now: number) => {
      const { scene, algo, pal, grain } = sel.current
      const { w, h } = GRAINS[grain]
      if (src.width !== w) { src.width = w; src.height = h }
      if (canvas.width !== w) { canvas.width = w; canvas.height = h; prev = null }
      if (scene === OWN && own.current) drawOwn(sctx, own.current, w, h, light)
      else SCENES[Math.min(scene, SCENES.length - 1)].draw(sctx, w, h, t, light)
      const img = sctx.getImageData(0, 0, w, h)
      const a = ALGOS[algo]
      const d = dither(img, { ...DEFAULT_SETTINGS, algorithm: a.id, palette: PALS[pal].colors, contrast: 12, ...a.extra })
      const p = prev ? Math.min(1, (now - transStart) / DISSOLVE_MS) : 1
      if (prev && p < 1) {
        const eased = 1 - (1 - p) ** 3
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            if (mask[(y & 63) * 64 + (x & 63)] < eased) continue
            const o = (y * w + x) * 4
            d[o] = prev[o]; d[o + 1] = prev[o + 1]; d[o + 2] = prev[o + 2]
          }
      } else prev = null
      img.data.set(d)
      ctx.putImageData(img, 0, 0)
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible || now - last < 1000 / 30) return
      const dt = last ? (now - last) / 1000 : 0
      last = now
      const dx = target.x - light.x, dy = target.y - light.y
      const moving = Math.abs(dx) + Math.abs(dy) > 0.001
      light.x += dx * 0.1
      light.y += dy * 0.1
      if (!reduce.matches) t += dt
      if (moving || dirty || prev || !reduce.matches) {
        dirty = false
        render(now)
      }
    }

    engine.current = {
      changed(dissolve) {
        if (dissolve && !reduce.matches) {
          prev = ctx.getImageData(0, 0, canvas.width, canvas.height).data
          transStart = performance.now()
        }
        dirty = true
      },
    }

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      target.x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
      target.y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    }
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerdown", onMove)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)
    render(performance.now())
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerdown", onMove)
    }
  }, [])

  // Dissolve on scene, algorithm or palette changes; grain changes size, so it cuts.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    engine.current?.changed(true)
  }, [scene, algo, pal])
  useEffect(() => engine.current?.changed(false), [grain])

  // Scene thumbnails, rendered in the current palette.
  useEffect(() => {
    const tw = 96, th = 54
    const s = document.createElement("canvas")
    s.width = tw
    s.height = th
    const sctx = s.getContext("2d", { willReadFrequently: true })!
    thumbs.current.forEach((c, i) => {
      if (!c) return
      if (i === OWN) {
        if (!own.current) return
        drawOwn(sctx, own.current, tw, th, { x: 0.4, y: 0.4 })
      } else SCENES[i].draw(sctx, tw, th, 0.6)
      const img = sctx.getImageData(0, 0, tw, th)
      img.data.set(dither(img, { ...DEFAULT_SETTINGS, algorithm: "floyd-steinberg", palette: PALS[pal].colors, contrast: 12 }))
      c.getContext("2d")!.putImageData(img, 0, 0)
    })
  }, [pal, hasOwn])

  const loadOwn = (f?: File) => {
    if (!f || !f.type.startsWith("image/")) return
    const img = new Image()
    const url = URL.createObjectURL(f)
    img.onload = () => {
      own.current = img
      setHasOwn(true)
      if (scene === OWN) engine.current?.changed(true)
      else setScene(OWN)
    }
    img.src = url
  }

  const label = "font-mono text-[10.5px] tracking-[0.16em] text-lux-mute uppercase"

  return (
    <figure>
      <div
        className="relative"
        onDragOver={(e) => { e.preventDefault(); setDropping(true) }}
        onDragLeave={() => setDropping(false)}
        onDrop={(e) => { e.preventDefault(); setDropping(false); loadOwn(e.dataTransfer.files[0]) }}
      >
        <canvas
          ref={out}
          role="img"
          aria-label={`Live ${ALGOS[algo].label} dithering of the ${scene === OWN ? "uploaded" : SCENES[scene].name} scene in the ${PALS[pal].name} palette. Move the pointer to relight it.`}
          className="pixelated block aspect-[16/9] w-full cursor-crosshair touch-pan-y"
        />
        {dropping && (
          <div className="pointer-events-none absolute inset-4 flex items-center justify-center border border-dashed border-lux-fg/60 bg-lux/60 font-serif text-[32px] italic">
            Drop to dither
          </div>
        )}
      </div>

      <figcaption className="mt-8 grid gap-8 border-t border-lux-line pt-8 lg:grid-cols-[auto_1fr_auto] lg:items-start lg:gap-14">
        <div>
          <p className={label}>Scene</p>
          <div role="radiogroup" aria-label="Scene" className="mt-3 flex flex-wrap gap-2">
            {[...SCENES.map((s) => s.name), "Your image"].map((name, i) => {
              const isOwn = i === OWN
              const active = i === scene && (!isOwn || hasOwn)
              return (
                <button
                  key={name}
                  role="radio"
                  aria-checked={active}
                  onClick={() => (isOwn && !hasOwn ? file.current?.click() : setScene(i))}
                  className="group w-[76px] text-left"
                >
                  <span className={`relative block aspect-[16/9] overflow-hidden outline outline-offset-2 transition-[outline-color] duration-300 ${active ? "outline-lux-fg" : "outline-lux-line group-hover:outline-lux-fg/40"}`}>
                    <canvas ref={(c) => { thumbs.current[i] = c }} width={96} height={54} className={`pixelated block h-full w-full ${isOwn && !hasOwn ? "hidden" : ""}`} />
                    {isOwn && !hasOwn && <span className="flex h-full items-center justify-center border border-dashed border-lux-fg/25 text-[18px] text-lux-mute">+</span>}
                  </span>
                  <span className={`mt-2 block text-[12px] transition-colors duration-300 ${active ? "text-lux-fg" : "text-lux-mute group-hover:text-lux-fg"}`}>{name}</span>
                </button>
              )
            })}
            <input ref={file} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => { loadOwn(e.target.files?.[0]); e.target.value = "" }} />
          </div>
        </div>

        <div>
          <p className={label}>Method</p>
          <div role="radiogroup" aria-label="Algorithm" className="mt-2 flex flex-wrap">
            {ALGOS.map((a, i) => (
              <button
                key={a.id}
                role="radio"
                aria-checked={i === algo}
                onClick={() => setAlgo(i)}
                className={`min-h-11 pr-5 text-[15px] tracking-tight transition-colors duration-300 ${i === algo ? "text-lux-fg" : "text-lux-mute hover:text-lux-fg"}`}
              >
                <span className={i === algo ? "underline decoration-lux-fg/40 underline-offset-[9px]" : ""}>{a.label}</span>
              </button>
            ))}
          </div>
          <p className={`${label} mt-5`}>Grain</p>
          <div role="radiogroup" aria-label="Grain" className="mt-2 flex">
            {GRAINS.map((g, i) => (
              <button
                key={g.label}
                role="radio"
                aria-checked={i === grain}
                onClick={() => setGrain(i)}
                className={`min-h-11 pr-5 text-[15px] tracking-tight transition-colors duration-300 ${i === grain ? "text-lux-fg" : "text-lux-mute hover:text-lux-fg"}`}
              >
                <span className={i === grain ? "underline decoration-lux-fg/40 underline-offset-[9px]" : ""}>{g.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className={label}>Palette</p>
          <div role="radiogroup" aria-label="Palette" className="mt-2 grid grid-cols-2 gap-x-4">
            {PALS.map((p, i) => (
              <button
                key={p.name}
                role="radio"
                aria-checked={i === pal}
                onClick={() => setPal(i)}
                className={`group flex min-h-11 items-center gap-3 text-[14px] transition-colors duration-300 ${i === pal ? "text-lux-fg" : "text-lux-mute hover:text-lux-fg"}`}
              >
                <span className={`flex h-3.5 w-7 outline outline-offset-[3px] transition-[outline-color] duration-300 ${i === pal ? "outline-lux-fg/80" : "outline-transparent group-hover:outline-lux-fg/25"}`}>
                  {p.colors.slice(1).map((c) => (
                    <span key={c} className="flex-1" style={{ background: c }} />
                  ))}
                </span>
                {p.name}
              </button>
            ))}
          </div>
        </div>
      </figcaption>
    </figure>
  )
}
