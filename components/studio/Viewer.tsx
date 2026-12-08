"use client"

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react"

export interface ViewerApi {
  fit(): void
  actual(): void
  zoomBy(f: number): void
  zoom(): number
}

/**
 * Pan/zoom stage with a before/after split. `original` renders under a clip on the left side;
 * the dithered canvas fills the stage. Stage size is the source's display size.
 */
export function Viewer({
  width,
  height,
  canvasRef,
  original,
  compare,
  apiRef,
  onZoom,
}: {
  width: number
  height: number
  canvasRef: Ref<HTMLCanvasElement>
  original: ReactNode
  compare: boolean
  apiRef: Ref<ViewerApi>
  onZoom?: (z: number) => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const [view, setView] = useState({ z: 1, x: 0, y: 0 })
  const [split, setSplit] = useState(0.5)
  const viewRef = useRef(view)
  viewRef.current = view

  const apply = useCallback(
    (v: { z: number; x: number; y: number }) => {
      setView(v)
      onZoom?.(v.z)
    },
    [onZoom],
  )

  const fit = useCallback(() => {
    const el = box.current
    if (!el || !width || !height) return
    const pad = el.clientWidth < 640 ? 16 : 48
    const z = Math.min((el.clientWidth - pad * 2) / width, (el.clientHeight - pad * 2) / height, 8)
    apply({ z, x: (el.clientWidth - width * z) / 2, y: (el.clientHeight - height * z) / 2 })
  }, [width, height, apply])

  const zoomAt = useCallback(
    (f: number, cx?: number, cy?: number) => {
      const el = box.current
      if (!el) return
      const v = viewRef.current
      const z = Math.min(32, Math.max(0.05, v.z * f))
      const px = cx ?? el.clientWidth / 2, py = cy ?? el.clientHeight / 2
      apply({ z, x: px - ((px - v.x) * z) / v.z, y: py - ((py - v.y) * z) / v.z })
    },
    [apply],
  )

  useImperativeHandle(apiRef, () => ({
    fit,
    actual: () => zoomAt(1 / viewRef.current.z),
    zoomBy: (f) => zoomAt(f),
    zoom: () => viewRef.current.z,
  }))

  useEffect(() => {
    fit()
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => fit())
    ro.observe(el)
    return () => ro.disconnect()
  }, [fit])

  // Wheel zoom must be non-passive to stop page scroll.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX - r.left, e.clientY - r.top)
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [zoomAt])

  const drag = useRef<{ kind: "pan" | "split"; sx: number; sy: number; vx: number; vy: number } | null>(null)
  const [grabbing, setGrabbing] = useState(false)

  const onDown = (e: React.PointerEvent, kind: "pan" | "split") => {
    if (e.button !== 0) return
    e.stopPropagation()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    drag.current = { kind, sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y }
    setGrabbing(kind === "pan")
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    if (d.kind === "pan") apply({ ...viewRef.current, x: d.vx + e.clientX - d.sx, y: d.vy + e.clientY - d.sy })
    else {
      const r = box.current!.getBoundingClientRect()
      const v = viewRef.current
      setSplit(Math.min(1, Math.max(0, (e.clientX - r.left - v.x) / (width * v.z))))
    }
  }
  const onUp = () => {
    drag.current = null
    setGrabbing(false)
  }

  const handleX = view.x + split * width * view.z

  return (
    <div
      ref={box}
      className={`checker relative h-full w-full touch-none overflow-hidden select-none ${grabbing ? "cursor-grabbing" : "cursor-grab"}`}
      onPointerDown={(e) => onDown(e, "pan")}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onDoubleClick={fit}
    >
      <div
        className="absolute top-0 left-0 origin-top-left shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
        style={{ width, height, transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` }}
      >
        <canvas ref={canvasRef} className="pixelated block h-full w-full" />
        <div
          className="absolute inset-0 [&>*]:h-full [&>*]:w-full"
          style={{ clipPath: compare ? `inset(0 ${(1 - split) * 100}% 0 0)` : "inset(0 100% 0 0)" }}
          aria-hidden={!compare}
        >
          {original}
        </div>
      </div>

      {compare && (
        <div
          role="slider"
          tabIndex={0}
          aria-label="Before and after split"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(split * 100)}
          className="absolute top-0 bottom-0 z-10 flex w-11 -translate-x-1/2 cursor-ew-resize justify-center"
          style={{ left: handleX }}
          onPointerDown={(e) => onDown(e, "split")}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setSplit((s) => Math.max(0, s - 0.02))
            if (e.key === "ArrowRight") setSplit((s) => Math.min(1, s + 0.02))
          }}
        >
          <div className="h-full w-px bg-white/90 mix-blend-difference" />
          <div className="absolute top-1/2 flex -translate-y-1/2 gap-1.5 bg-white px-2 py-1.5 font-mono text-[10px] tracking-wider text-black uppercase">
            <span>Before</span>
            <span className="text-black/35">/</span>
            <span>After</span>
          </div>
        </div>
      )}
    </div>
  )
}
