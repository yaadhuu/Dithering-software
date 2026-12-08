"use client"

import Link from "next/link"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { ALGORITHMS, DEFAULT_SETTINGS, PALETTES, PRESETS, algoById, extractPalette, type Family, type Settings } from "@/lib/engine"
import { createDitherer, type Ditherer } from "@/lib/ditherer"
import { baseName, createGif, download, pickRecorderType, toPNG, toSVGBlob, upscale } from "@/lib/export"
import { drawScene } from "@/lib/sample"
import { Logo } from "@/components/Logo"
import { Btn, Icon, Section, Seg, Slider, Toggle } from "./controls"
import { Viewer, type ViewerApi } from "./Viewer"

type Source =
  | { kind: "image"; name: string; url: string; el: CanvasImageSource; w: number; h: number }
  | { kind: "video"; name: string; url: string; w: number; h: number; duration: number }

const MAX_IMAGE_PIXELS = 4_000_000
const MAX_VIDEO_WIDTH = 960
const FAMILIES: Family[] = ["Error diffusion", "Ordered", "Noise", "Halftone", "Other"]
const PRESET_KEY = "dither-studio:presets"

function workSize(src: Source, scale: number) {
  let w = Math.max(1, Math.round(src.w / scale)), h = Math.max(1, Math.round(src.h / scale))
  if (src.kind === "video" && w > MAX_VIDEO_WIDTH) { h = Math.round((h * MAX_VIDEO_WIDTH) / w); w = MAX_VIDEO_WIDTH }
  if (src.kind === "image" && w * h > MAX_IMAGE_PIXELS) { const k = Math.sqrt(MAX_IMAGE_PIXELS / (w * h)); w = Math.round(w * k); h = Math.round(h * k) }
  return { w, h }
}

function grab(el: CanvasImageSource, w: number, h: number, canvas: HTMLCanvasElement) {
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!
  ctx.imageSmoothingQuality = "high"
  ctx.clearRect(0, 0, w, h)
  ctx.drawImage(el, 0, 0, w, h)
  return ctx.getImageData(0, 0, w, h)
}

const fmtTime = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`

export default function Studio() {
  // ----- settings + history -----
  const [hist, setHist] = useState({ past: [] as Settings[], present: DEFAULT_SETTINGS, future: [] as Settings[] })
  const committed = useRef(DEFAULT_SETTINGS)
  const s = hist.present
  const settingsRef = useRef(s)
  settingsRef.current = s

  const set = useCallback((patch: Partial<Settings>, commit = true) => {
    setHist((h) => {
      const same = (Object.keys(patch) as (keyof Settings)[]).every((k) => JSON.stringify(h.present[k]) === JSON.stringify(patch[k]))
      if (same && committed.current === h.present) return h
      const present = { ...h.present, ...patch }
      if (!commit) return { ...h, present }
      const prev = committed.current
      committed.current = present
      return { past: [...h.past.slice(-99), prev], present, future: [] }
    })
  }, [])
  const commit = useCallback(() => {
    setHist((h) => {
      if (committed.current === h.present) return h
      const prev = committed.current
      committed.current = h.present
      return { past: [...h.past.slice(-99), prev], present: h.present, future: [] }
    })
  }, [])
  const undo = useCallback(() => {
    setHist((h) => {
      if (!h.past.length) return h
      const present = h.past[h.past.length - 1]
      committed.current = present
      return { past: h.past.slice(0, -1), present, future: [h.present, ...h.future] }
    })
  }, [])
  const redo = useCallback(() => {
    setHist((h) => {
      if (!h.future.length) return h
      const present = h.future[0]
      committed.current = present
      return { past: [...h.past, h.present], present, future: h.future.slice(1) }
    })
  }, [])

  // ----- source + pipeline -----
  const [source, setSource] = useState<Source | null>(null)
  const sourceRef = useRef(source)
  sourceRef.current = source
  const [compare, setCompare] = useState(false)
  const [stats, setStats] = useState<{ w: number; h: number; ms: number } | null>(null)
  const [busyMsg, setBusyMsg] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [toast, setToast] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [exportFactor, setExportFactor] = useState<"work" | "orig" | "double">("orig")
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [dragOver, setDragOver] = useState(false)
  const [showKeys, setShowKeys] = useState(false)
  const [userPresets, setUserPresets] = useState<{ name: string; settings: Settings }[]>([])
  const [presetName, setPresetName] = useState("")
  const [extractCount, setExtractCount] = useState(4)

  const outRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const viewer = useRef<ViewerApi>(null)
  const ditherer = useRef<Ditherer | null>(null)
  const grabCanvas = useRef<HTMLCanvasElement | null>(null)
  const lastOut = useRef<ImageData | null>(null)
  const srcData = useRef<ImageData | null>(null)
  const recCanvas = useRef<HTMLCanvasElement | null>(null)
  const exporting = useRef(false)
  const cancelExport = useRef(false)
  const frameBusy = useRef(false)
  const framePending = useRef(false)

  const notify = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 2600)
  }, [])

  useEffect(() => {
    ditherer.current = createDitherer()
    grabCanvas.current = document.createElement("canvas")
    try {
      setUserPresets(JSON.parse(localStorage.getItem(PRESET_KEY) || "[]"))
    } catch {}
    return () => ditherer.current?.terminate()
  }, [])

  const paint = useCallback((img: ImageData) => {
    const c = outRef.current
    if (!c) return
    if (c.width !== img.width || c.height !== img.height) { c.width = img.width; c.height = img.height }
    c.getContext("2d")!.putImageData(img, 0, 0)
    lastOut.current = img
    const rec = recCanvas.current
    if (rec) {
      const ctx = rec.getContext("2d")!
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(c, 0, 0, rec.width, rec.height)
    }
  }, [])

  // Image: one job in flight at a time. Changes during a job mark it pending, so the newest
  // settings render right after, and every finished frame is painted (live while dragging).
  const imgBusy = useRef(false)
  const imgPending = useRef(false)
  const runImage = useCallback(async () => {
    if (imgBusy.current) { imgPending.current = true; return }
    imgBusy.current = true
    try {
      do {
        imgPending.current = false
        const img = srcData.current
        if (!img || !ditherer.current || sourceRef.current?.kind !== "image") break
        const t0 = performance.now()
        const out = await ditherer.current.run(img, settingsRef.current)
        paint(out)
        setStats({ w: out.width, h: out.height, ms: Math.round(performance.now() - t0) })
      } while (imgPending.current)
    } catch (e) {
      notify(`Processing failed: ${e instanceof Error ? e.message : e}`)
    } finally {
      imgBusy.current = false
    }
  }, [paint, notify])

  useEffect(() => {
    if (source?.kind !== "image") return
    const { w, h } = workSize(source, s.scale)
    srcData.current = grab(source.el, w, h, grabCanvas.current!)
    runImage()
  }, [source, s.scale, runImage])

  useEffect(() => {
    if (source?.kind === "image") runImage()
  }, [s, source, runImage])

  // Video: dither each presented frame on the worker; drop frames while busy, keep the newest.
  const processFrame = useCallback(async () => {
    const v = videoRef.current, src = sourceRef.current
    if (!v || src?.kind !== "video" || !ditherer.current || v.readyState < 2) return
    if (frameBusy.current) { framePending.current = true; return }
    frameBusy.current = true
    try {
      do {
        framePending.current = false
        const { w, h } = workSize(src, settingsRef.current.scale)
        const t0 = performance.now()
        const out = await ditherer.current.run(grab(v, w, h, grabCanvas.current!), settingsRef.current)
        paint(out)
        setStats({ w, h, ms: Math.round(performance.now() - t0) })
      } while (framePending.current)
    } finally {
      frameBusy.current = false
    }
  }, [paint])

  useEffect(() => {
    if (source?.kind !== "video") return
    const v = videoRef.current
    if (!v) return
    let handle = 0
    const hasRVFC = "requestVideoFrameCallback" in v
    const loop = () => {
      if (!exporting.current || recCanvas.current) processFrame()
      handle = hasRVFC ? v.requestVideoFrameCallback(loop) : requestAnimationFrame(loop)
    }
    handle = hasRVFC ? v.requestVideoFrameCallback(loop) : requestAnimationFrame(loop)
    const onSeeked = () => { if (!exporting.current) processFrame() }
    const onTime = () => setTime(v.currentTime)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    v.addEventListener("seeked", onSeeked)
    v.addEventListener("loadeddata", onSeeked)
    v.addEventListener("timeupdate", onTime)
    v.addEventListener("play", onPlay)
    v.addEventListener("pause", onPause)
    return () => {
      if (hasRVFC) v.cancelVideoFrameCallback(handle)
      else cancelAnimationFrame(handle)
      v.removeEventListener("seeked", onSeeked)
      v.removeEventListener("loadeddata", onSeeked)
      v.removeEventListener("timeupdate", onTime)
      v.removeEventListener("play", onPlay)
      v.removeEventListener("pause", onPause)
    }
  }, [source, processFrame])

  // Paused video: re-dither the current frame when settings change.
  useEffect(() => {
    const v = videoRef.current
    if (source?.kind === "video" && v && v.paused && !exporting.current) processFrame()
  }, [s, source, processFrame])

  // ----- loading -----
  const loadFile = useCallback(
    async (file: File) => {
      const prev = sourceRef.current
      const url = URL.createObjectURL(file)
      try {
        if (file.type.startsWith("video/")) {
          const probe = document.createElement("video")
          probe.preload = "metadata"
          probe.src = url
          await new Promise<void>((res, rej) => {
            probe.onloadedmetadata = () => res()
            probe.onerror = () => rej(new Error("This video format is not supported by your browser."))
          })
          setSource({ kind: "video", name: file.name, url, w: probe.videoWidth, h: probe.videoHeight, duration: probe.duration })
        } else if (file.type.startsWith("image/")) {
          const img = new Image()
          img.src = url
          await img.decode()
          setSource({ kind: "image", name: file.name, url, el: img, w: img.naturalWidth, h: img.naturalHeight })
        } else {
          throw new Error("Drop an image (PNG, JPG, WebP, GIF) or a video (MP4, WebM, MOV).")
        }
        if (prev?.url.startsWith("blob:")) URL.revokeObjectURL(prev.url)
        setCompare(false)
        setTime(0)
      } catch (e) {
        URL.revokeObjectURL(url)
        notify(e instanceof Error ? e.message : "Could not open that file.")
      }
    },
    [notify],
  )

  const loadSample = useCallback(() => {
    const c = document.createElement("canvas")
    c.width = 1200
    c.height = 800
    drawScene(c.getContext("2d")!, c.width, c.height, 0.6)
    setSource({ kind: "image", name: "sample.png", url: c.toDataURL("image/png"), el: c, w: c.width, h: c.height })
  }, [])

  // Drag & drop and paste anywhere on the page.
  useEffect(() => {
    const over = (e: DragEvent) => { if (e.dataTransfer?.types.includes("Files")) { e.preventDefault(); setDragOver(true) } }
    const leave = (e: DragEvent) => { if (!e.relatedTarget) setDragOver(false) }
    const drop = (e: DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const f = e.dataTransfer?.files[0]
      if (f) loadFile(f)
    }
    const paste = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])][0]
      if (f) { e.preventDefault(); loadFile(f) }
    }
    window.addEventListener("dragover", over)
    window.addEventListener("dragleave", leave)
    window.addEventListener("drop", drop)
    window.addEventListener("paste", paste)
    return () => {
      window.removeEventListener("dragover", over)
      window.removeEventListener("dragleave", leave)
      window.removeEventListener("drop", drop)
      window.removeEventListener("paste", paste)
    }
  }, [loadFile])

  // ----- export -----
  const factor = exportFactor === "work" ? 1 : exportFactor === "orig" ? s.scale : s.scale * 2
  const outW = stats ? stats.w * factor : 0, outH = stats ? stats.h * factor : 0

  const exportImage = useCallback(
    async (fmt: "png" | "svg" | "gif" | "copy") => {
      const img = lastOut.current, src = sourceRef.current
      if (!img || !src) return
      const name = baseName(src.name)
      try {
        if (fmt === "png") download(await toPNG(img, factor), `${name}.png`)
        if (fmt === "svg") download(toSVGBlob(img, factor), `${name}.svg`)
        if (fmt === "gif") {
          const g = createGif(settingsRef.current.palette, factor)
          g.add(img, 0)
          download(g.finish(), `${name}.gif`)
        }
        if (fmt === "copy") {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": toPNG(img, factor) })])
          notify("Copied PNG to clipboard")
          return
        }
        notify(`Exported ${fmt.toUpperCase()}`)
      } catch (e) {
        notify(e instanceof Error ? e.message : "Export failed")
      }
    },
    [factor, notify],
  )

  const exportVideo = useCallback(
    async (fmt: "webm" | "gif") => {
      const v = videoRef.current, src = sourceRef.current
      if (!v || src?.kind !== "video" || !ditherer.current) return
      exporting.current = true
      cancelExport.current = false
      const wasLoop = v.loop
      v.pause()
      v.loop = false
      setProgress(0)
      const seek = (t: number) =>
        new Promise<void>((res) => {
          v.addEventListener("seeked", () => res(), { once: true })
          v.currentTime = t
        })
      try {
        const { w, h } = workSize(src, settingsRef.current.scale)
        if (fmt === "gif") {
          setBusyMsg("Encoding GIF")
          const fps = 12
          const frames = Math.min(Math.ceil(src.duration * fps), 20 * fps)
          const k = Math.max(1, Math.min(factor, Math.floor(800 / w) || 1))
          const gif = createGif(settingsRef.current.palette, k)
          for (let i = 0; i < frames && !cancelExport.current; i++) {
            await seek(i / fps)
            const out = await ditherer.current.run(grab(v, w, h, grabCanvas.current!), settingsRef.current)
            paint(out)
            gif.add(out, Math.round(1000 / fps))
            setProgress((i + 1) / frames)
          }
          if (!cancelExport.current) download(gif.finish(), `${baseName(src.name)}.gif`)
          if (src.duration > 20) notify("GIF capped at the first 20 seconds")
        } else {
          const type = pickRecorderType()
          if (!type) throw new Error("Video recording is not supported in this browser.")
          setBusyMsg("Recording video")
          const k = Math.max(1, Math.min(factor, Math.floor(1920 / w) || 1))
          const rec = document.createElement("canvas")
          rec.width = (w * k) & ~1
          rec.height = (h * k) & ~1
          recCanvas.current = rec
          await seek(0)
          await processFrame()
          const stream = rec.captureStream(30)
          try {
            const vs = (v as HTMLVideoElement & { captureStream?: () => MediaStream }).captureStream?.()
            vs?.getAudioTracks().forEach((t) => stream.addTrack(t))
          } catch {}
          const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 12_000_000 })
          const chunks: Blob[] = []
          recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data)
          const stopped = new Promise<void>((res) => (recorder.onstop = () => res()))
          recorder.start(250)
          const onTime = () => setProgress(v.currentTime / src.duration)
          v.addEventListener("timeupdate", onTime)
          await v.play()
          await new Promise<void>((res) => {
            const done = () => { clearInterval(poll); res() }
            v.addEventListener("ended", done, { once: true })
            const poll = window.setInterval(() => { if (cancelExport.current) { v.pause(); done() } }, 100)
          })
          v.removeEventListener("timeupdate", onTime)
          recorder.stop()
          await stopped
          stream.getTracks().forEach((t) => t.stop())
          if (!cancelExport.current) download(new Blob(chunks, { type }), `${baseName(src.name)}.${type.includes("mp4") ? "mp4" : "webm"}`)
        }
        notify(cancelExport.current ? "Export cancelled" : `Exported ${fmt.toUpperCase()}`)
      } catch (e) {
        notify(e instanceof Error ? e.message : "Export failed")
      } finally {
        recCanvas.current = null
        exporting.current = false
        v.loop = wasLoop
        setBusyMsg(null)
        processFrame()
      }
    },
    [factor, notify, paint, processFrame],
  )

  // ----- presets -----
  const applyPreset = (p: Partial<Settings>) => set({ ...DEFAULT_SETTINGS, ...p })
  const savePreset = () => {
    const name = presetName.trim()
    if (!name) return
    const next = [...userPresets.filter((p) => p.name !== name), { name, settings: s }]
    setUserPresets(next)
    localStorage.setItem(PRESET_KEY, JSON.stringify(next))
    setPresetName("")
    notify(`Saved preset “${name}”`)
  }
  const deletePreset = (name: string) => {
    const next = userPresets.filter((p) => p.name !== name)
    setUserPresets(next)
    localStorage.setItem(PRESET_KEY, JSON.stringify(next))
  }

  const extract = () => {
    const src = sourceRef.current
    if (!src) return
    const v = videoRef.current
    const el = src.kind === "image" ? src.el : v
    if (!el) return
    const k = Math.min(1, 300 / Math.max(src.w, src.h))
    const data = grab(el, Math.max(1, Math.round(src.w * k)), Math.max(1, Math.round(src.h * k)), document.createElement("canvas"))
    set({ palette: extractPalette(data, extractCount) })
    notify(`Extracted ${extractCount} colours`)
  }

  // ----- keyboard -----
  const togglePlay = useCallback(() => {
    const v = videoRef.current
    if (!v || exporting.current) return
    if (v.paused) v.play()
    else v.pause()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest("input, textarea, select, [contenteditable]") && !(t as HTMLInputElement).type?.match(/range|checkbox|color/)) return
      const mod = e.metaKey || e.ctrlKey
      const k = e.key.toLowerCase()
      if (mod && k === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return }
      if (mod && k === "y") { e.preventDefault(); redo(); return }
      if (mod && k === "o") { e.preventDefault(); fileRef.current?.click(); return }
      if (mod && (k === "s" || k === "e")) { e.preventDefault(); exportImage("png"); return }
      if (mod || e.altKey) return
      if (t.matches("input[type=range]") && k.startsWith("arrow")) return
      if (k === "c") setCompare((c) => !c)
      else if (k === "f") viewer.current?.fit()
      else if (k === "1") viewer.current?.actual()
      else if (k === "=" || k === "+") viewer.current?.zoomBy(1.25)
      else if (k === "-") viewer.current?.zoomBy(0.8)
      else if (k === "]" || k === "[") {
        const i = ALGORITHMS.findIndex((a) => a.id === settingsRef.current.algorithm)
        set({ algorithm: ALGORITHMS[(i + (k === "]" ? 1 : -1) + ALGORITHMS.length) % ALGORITHMS.length].id })
      } else if (k === " " && sourceRef.current?.kind === "video" && !t.closest("button")) { e.preventDefault(); togglePlay() }
      else if ((k === "," || k === ".") && videoRef.current) {
        videoRef.current.pause()
        videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime + (k === "." ? 1 / 30 : -1 / 30))
      } else if (k === "?") setShowKeys((v) => !v)
      else if (k === "escape") { setShowKeys(false); cancelExport.current = true }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [undo, redo, exportImage, set, togglePlay])

  const algo = algoById(s.algorithm)
  const has = (c: string) => algo.controls.includes(c as never)
  const grouped = useMemo(() => FAMILIES.map((f) => ({ family: f, items: ALGORITHMS.filter((a) => a.family === f) })), [])
  const paletteId = PALETTES.find((p) => p.colors.join() === s.palette.join())?.id

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-fg lg:h-dvh lg:overflow-hidden">
      {/* Top bar */}
      <header className="relative flex h-14 shrink-0 items-center gap-1 border-b border-line px-2 sm:px-3">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 px-2 text-[14px] font-semibold tracking-tight" aria-label="Dither Studio home">
          <Logo size={24} className="text-white [--logo-ink:#0c0c0d]" />
          <span className="hidden sm:inline">Dither Studio</span>
        </Link>
        <span className="mx-2 hidden h-5 w-px bg-line md:block" />
        <span className="hidden max-w-[22ch] truncate font-mono text-[12px] text-fg-2 md:block" title={source?.name}>
          {source ? source.name : "No file"}
        </span>
        <div className="ml-auto flex items-center">
          <Btn label="Open file (Ctrl+O)" onClick={() => fileRef.current?.click()}>
            <Icon name="open" />
            <span className="hidden sm:inline">Open</span>
          </Btn>
          <Btn label="Undo (Ctrl+Z)" onClick={undo} disabled={!hist.past.length}>
            <Icon name="undo" />
          </Btn>
          <Btn label="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={!hist.future.length}>
            <Icon name="redo" />
          </Btn>
          <Btn label="Compare before/after (C)" onClick={() => setCompare((c) => !c)} disabled={!source} className={compare ? "!text-accent" : ""}>
            <Icon name="compare" />
          </Btn>
          <Btn label="Keyboard shortcuts (?)" onClick={() => setShowKeys(true)} className="hidden sm:inline-flex">
            <Icon name="keyboard" />
          </Btn>
          <Btn variant="solid" className="ml-1" label="Export PNG (Ctrl+S)" onClick={() => exportImage("png")} disabled={!stats}>
            <Icon name="download" />
            <span className="hidden sm:inline">Export</span>
          </Btn>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,video/*"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) loadFile(f)
            e.target.value = ""
          }}
        />
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[232px_minmax(0,1fr)_312px] lg:grid-rows-[minmax(0,1fr)]">
        {/* Algorithms */}
        <nav aria-label="Algorithms" className="order-2 shrink-0 overflow-y-auto border-line lg:order-none lg:border-r">
          <div className="flex gap-1 overflow-x-auto p-2 lg:block lg:p-0 lg:py-2">
            {grouped.map((g) => (
              <div key={g.family} className="contents lg:block lg:pb-2">
                <h2 className="hidden px-4 pt-3 pb-1.5 font-mono text-[11px] tracking-[0.14em] text-fg-2 uppercase lg:block">{g.family}</h2>
                {g.items.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => set({ algorithm: a.id })}
                    aria-pressed={a.id === s.algorithm}
                    className={`relative flex min-h-11 shrink-0 items-center px-4 text-left text-[13px] whitespace-nowrap transition-colors lg:w-full lg:min-h-9 ${
                      a.id === s.algorithm ? "bg-panel-2 text-fg" : "text-fg-2 hover:bg-panel hover:text-fg"
                    }`}
                  >
                    {a.id === s.algorithm && <span className="absolute top-2 bottom-2 left-0 w-0.5 bg-accent" />}
                    {a.name}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </nav>

        {/* Canvas */}
        <main className="relative order-1 flex h-[58vh] min-h-[320px] flex-col lg:order-none lg:h-auto">
          <div className="relative min-h-0 flex-1">
            {source ? (
              <Viewer
                width={source.w}
                height={source.h}
                canvasRef={outRef}
                compare={compare}
                apiRef={viewer}
                onZoom={setZoom}
                original={
                  source.kind === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={source.url} alt="" draggable={false} />
                  ) : (
                    <video ref={videoRef} src={source.url} muted loop playsInline preload="auto" />
                  )
                }
              />
            ) : (
              <div className="checker flex h-full items-center justify-center p-6">
                <div className="max-w-sm border border-line bg-bg/90 p-8 text-center">
                  <Logo size={40} className="mx-auto text-white [--logo-ink:#0c0c0d]" />
                  <h1 className="mt-5 text-[17px] font-semibold tracking-tight">Drop an image or video</h1>
                  <p className="mt-2 text-[13px] leading-relaxed text-fg-2">PNG, JPG, WebP, MP4, WebM or MOV. You can also paste from the clipboard. Files stay on this device.</p>
                  <div className="mt-6 flex justify-center gap-2">
                    <Btn variant="solid" onClick={() => fileRef.current?.click()}>
                      Choose file
                    </Btn>
                    <Btn variant="outline" onClick={loadSample}>
                      Use sample
                    </Btn>
                  </div>
                </div>
              </div>
            )}
            {dragOver && (
              <div className="pointer-events-none absolute inset-3 z-20 flex items-center justify-center border-2 border-dashed border-accent bg-bg/70 text-[15px]">
                Drop to open
              </div>
            )}
            {busyMsg && (
              <div className="absolute inset-x-0 top-0 z-20 flex items-center gap-3 border-b border-line bg-bg/95 px-4 py-2 text-[13px]" role="status">
                <span>{busyMsg}</span>
                <div className="h-0.5 flex-1 bg-line">
                  <div className="h-full bg-accent transition-[width]" style={{ width: `${Math.round(progress * 100)}%` }} />
                </div>
                <span className="font-mono text-[12px] text-fg-2 tabular-nums">{Math.round(progress * 100)}%</span>
                <Btn onClick={() => (cancelExport.current = true)}>Cancel</Btn>
              </div>
            )}
          </div>

          {source?.kind === "video" && (
            <div className="flex items-center gap-1 border-t border-line px-2">
              <Btn label="Previous frame (,)" onClick={() => { const v = videoRef.current; if (v) { v.pause(); v.currentTime = Math.max(0, v.currentTime - 1 / 30) } }}>
                <Icon name="prev" />
              </Btn>
              <Btn label={playing ? "Pause (Space)" : "Play (Space)"} onClick={togglePlay}>
                <Icon name={playing ? "pause" : "play"} />
              </Btn>
              <Btn label="Next frame (.)" onClick={() => { const v = videoRef.current; if (v) { v.pause(); v.currentTime = Math.min(source.duration, v.currentTime + 1 / 30) } }}>
                <Icon name="next" />
              </Btn>
              <input
                type="range"
                className="range mx-2 flex-1"
                aria-label="Seek"
                min={0}
                max={source.duration || 0}
                step={0.01}
                value={time}
                style={{ ["--p" as string]: `${(time / (source.duration || 1)) * 100}%` }}
                onChange={(e) => { const v = videoRef.current; if (v) { v.currentTime = Number(e.target.value); setTime(v.currentTime) } }}
              />
              <span className="w-24 text-right font-mono text-[12px] text-fg-2 tabular-nums">
                {fmtTime(time)} / {fmtTime(source.duration)}
              </span>
            </div>
          )}

          <div className="flex h-9 shrink-0 items-center gap-3 border-t border-line px-3 font-mono text-[11px] text-fg-2">
            <span className="truncate">
              {source && stats ? `${source.w}×${source.h} → ${stats.w}×${stats.h} · ${s.palette.length} colours · ${stats.ms} ms` : "Ready"}
            </span>
            {source && (
              <div className="ml-auto flex items-center">
                <Btn label="Zoom out (-)" className="!min-h-9 !min-w-9" onClick={() => viewer.current?.zoomBy(0.8)}>
                  <Icon name="minus" size={14} />
                </Btn>
                <button className="min-h-9 w-14 text-center tabular-nums hover:text-fg" onClick={() => viewer.current?.actual()} title="Actual size (1)">
                  {Math.round(zoom * 100)}%
                </button>
                <Btn label="Zoom in (+)" className="!min-h-9 !min-w-9" onClick={() => viewer.current?.zoomBy(1.25)}>
                  <Icon name="plus" size={14} />
                </Btn>
                <Btn label="Fit to screen (F)" className="!min-h-9 !min-w-9" onClick={() => viewer.current?.fit()}>
                  <Icon name="fit" size={14} />
                </Btn>
              </div>
            )}
          </div>
        </main>

        {/* Controls */}
        <aside aria-label="Settings" className="relative order-3 overflow-y-auto border-line lg:order-none lg:border-l">
          <Section title="Presets">
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button key={p.name} onClick={() => applyPreset(p.settings)} className="min-h-9 border border-line px-2.5 text-[12px] text-fg-2 transition-colors hover:border-fg-2 hover:text-fg">
                  {p.name}
                </button>
              ))}
              {userPresets.map((p) => (
                <span key={p.name} className="inline-flex min-h-9 items-stretch border border-accent/50 text-[12px]">
                  <button onClick={() => set(p.settings)} className="px-2.5 text-fg hover:bg-panel-2">
                    {p.name}
                  </button>
                  <button onClick={() => deletePreset(p.name)} aria-label={`Delete preset ${p.name}`} className="px-1.5 text-fg-2 hover:text-fg">
                    <Icon name="x" size={12} />
                  </button>
                </span>
              ))}
            </div>
            <form className="flex gap-1.5" onSubmit={(e) => { e.preventDefault(); savePreset() }}>
              <label className="sr-only" htmlFor="preset-name">Preset name</label>
              <input
                id="preset-name"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                placeholder="Name this look"
                className="min-h-9 min-w-0 flex-1 border border-line bg-transparent px-2.5 text-[12px] placeholder:text-fg-2/60 focus:border-fg-2 focus:outline-none"
              />
              <button type="submit" disabled={!presetName.trim()} className="min-h-9 border border-line px-3 text-[12px] hover:border-fg-2 disabled:opacity-35">
                Save
              </button>
            </form>
          </Section>

          <Section title={algo.name}>
            <p className="text-[12px] leading-relaxed text-fg-2">{algo.blurb}</p>
            <Slider label="Pixel size" value={s.scale} min={1} max={16} onChange={(v) => set({ scale: v }, false)} onCommit={commit} format={(v) => `${v}px`} />
            {has("strength") && <Slider label="Diffusion" value={s.strength} min={0} max={100} onChange={(v) => set({ strength: v }, false)} onCommit={commit} format={(v) => `${v}%`} />}
            {has("spread") && <Slider label="Pattern strength" value={s.spread} min={0} max={150} onChange={(v) => set({ spread: v }, false)} onCommit={commit} format={(v) => `${v}%`} />}
            {has("threshold") && <Slider label="Threshold" value={s.threshold} min={0} max={255} onChange={(v) => set({ threshold: v }, false)} onCommit={commit} />}
            {has("cell") && <Slider label="Cell size" value={s.cell} min={3} max={24} onChange={(v) => set({ cell: v }, false)} onCommit={commit} format={(v) => `${v}px`} />}
            {has("angle") && <Slider label="Screen angle" value={s.angle} min={0} max={90} onChange={(v) => set({ angle: v }, false)} onCommit={commit} format={(v) => `${v}°`} />}
            {has("seed") && (
              <Btn variant="outline" className="w-full" onClick={() => set({ seed: Math.floor(Math.random() * 1e6) })}>
                <Icon name="shuffle" size={16} /> New noise seed
              </Btn>
            )}
            {has("serpentine") && <Toggle label="Serpentine scan" checked={s.serpentine} onChange={(v) => set({ serpentine: v })} />}
          </Section>

          <Section title="Palette" action={<span className="font-mono text-[11px] text-fg-2">{s.palette.length} colours</span>}>
            <div className="grid grid-cols-2 gap-1.5">
              {PALETTES.map((p) => (
                <button
                  key={p.id}
                  onClick={() => set({ palette: p.colors })}
                  aria-pressed={p.id === paletteId}
                  className={`min-h-11 border p-1.5 text-left transition-colors ${p.id === paletteId ? "border-fg" : "border-line hover:border-fg-2"}`}
                >
                  <span className="flex h-3.5">
                    {p.colors.map((c, i) => (
                      <span key={i} className="flex-1" style={{ background: c }} />
                    ))}
                  </span>
                  <span className="mt-1 block truncate text-[11px] text-fg-2">{p.name}</span>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1" aria-label="Edit palette colours">
              {s.palette.map((c, i) => (
                <label key={i} className="relative size-9 cursor-pointer border border-line" style={{ background: c }} title={`Colour ${i + 1}: ${c}`}>
                  <span className="sr-only">Colour {i + 1}</span>
                  <input
                    type="color"
                    value={c}
                    className="absolute inset-0 cursor-pointer opacity-0"
                    onChange={(e) => {
                      const next = [...s.palette]
                      next[i] = e.target.value
                      set({ palette: next }, false)
                    }}
                    onBlur={commit}
                  />
                </label>
              ))}
              <button aria-label="Add colour" disabled={s.palette.length >= 64} onClick={() => set({ palette: [...s.palette, "#808080"] })} className="flex size-9 items-center justify-center border border-dashed border-line text-fg-2 hover:text-fg">
                <Icon name="plus" size={14} />
              </button>
              <button aria-label="Remove last colour" disabled={s.palette.length <= 2} onClick={() => set({ palette: s.palette.slice(0, -1) })} className="flex size-9 items-center justify-center border border-dashed border-line text-fg-2 hover:text-fg disabled:opacity-35">
                <Icon name="minus" size={14} />
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="flex-1">
                <Seg label="Colours to extract" value={extractCount} options={[2, 4, 8, 16].map((n) => ({ value: n, label: String(n) }))} onChange={setExtractCount} />
              </div>
              <Btn variant="outline" onClick={extract} disabled={!source}>
                Extract
              </Btn>
            </div>
          </Section>

          <Section
            title="Adjust"
            action={
              <button
                className="min-h-6 font-mono text-[11px] text-fg-2 hover:text-fg"
                onClick={() => set({ brightness: 0, contrast: 0, gamma: 1, saturation: 100, sharpen: 0, invert: false })}
              >
                Reset
              </button>
            }
          >
            <Slider label="Brightness" value={s.brightness} min={-100} max={100} onChange={(v) => set({ brightness: v }, false)} onCommit={commit} />
            <Slider label="Contrast" value={s.contrast} min={-100} max={100} onChange={(v) => set({ contrast: v }, false)} onCommit={commit} />
            <Slider label="Gamma" value={s.gamma} min={0.2} max={3} step={0.05} onChange={(v) => set({ gamma: v }, false)} onCommit={commit} format={(v) => v.toFixed(2)} />
            <Slider label="Saturation" value={s.saturation} min={0} max={200} onChange={(v) => set({ saturation: v }, false)} onCommit={commit} format={(v) => `${v}%`} />
            <Slider label="Sharpen" value={s.sharpen} min={0} max={100} onChange={(v) => set({ sharpen: v }, false)} onCommit={commit} />
            <Toggle label="Invert" checked={s.invert} onChange={(v) => set({ invert: v })} />
          </Section>

          <Section title="Export">
            <Seg
              label="Export size"
              value={exportFactor}
              onChange={setExportFactor}
              options={[
                { value: "work", label: "1:1 dots" },
                { value: "orig", label: "Original" },
                { value: "double", label: "2×" },
              ]}
            />
            <p className="font-mono text-[11px] text-fg-2">{stats ? `${outW} × ${outH} px` : "Open a file to export"}</p>
            <div className="grid grid-cols-2 gap-1.5">
              <Btn variant="outline" disabled={!stats} onClick={() => exportImage("png")}>PNG</Btn>
              <Btn variant="outline" disabled={!stats} onClick={() => exportImage("svg")}>SVG</Btn>
              <Btn variant="outline" disabled={!stats} onClick={() => exportImage("gif")}>GIF</Btn>
              <Btn variant="outline" disabled={!stats} onClick={() => exportImage("copy")}>
                <Icon name="copy" size={15} /> Copy
              </Btn>
            </div>
            {source?.kind === "video" && (
              <div className="space-y-1.5 border-t border-line pt-3">
                <p className="text-[12px] text-fg-2">Whole video. Stills above export the current frame.</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <Btn variant="solid" disabled={!!busyMsg} onClick={() => exportVideo("webm")}>Video (WebM)</Btn>
                  <Btn variant="outline" disabled={!!busyMsg} onClick={() => exportVideo("gif")}>Animated GIF</Btn>
                </div>
              </div>
            )}
          </Section>
          <p className="px-4 py-4 text-[11px] leading-relaxed text-fg-2">Everything runs on this device. Nothing is uploaded.</p>
        </aside>
      </div>

      <div aria-live="polite" className="pointer-events-none fixed bottom-14 left-1/2 z-50 -translate-x-1/2">
        {toast && <div className="bg-fg px-3.5 py-2 text-[13px] text-bg shadow-lg">{toast}</div>}
      </div>

      {showKeys && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowKeys(false)}>
          <div role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" className="w-full max-w-md border border-line bg-panel p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">Keyboard shortcuts</h2>
              <Btn label="Close" onClick={() => setShowKeys(false)}>
                <Icon name="x" />
              </Btn>
            </div>
            <dl className="grid grid-cols-[1fr_auto] gap-y-2 text-[13px]">
              {[
                ["Open file", "Ctrl O"],
                ["Paste image", "Ctrl V"],
                ["Export PNG", "Ctrl S"],
                ["Undo / redo", "Ctrl Z / Ctrl ⇧ Z"],
                ["Previous / next algorithm", "[ / ]"],
                ["Compare before/after", "C"],
                ["Fit / actual size", "F / 1"],
                ["Zoom in / out", "+ / −"],
                ["Play / pause video", "Space"],
                ["Step frame", ", / ."],
                ["Cancel export", "Esc"],
              ].map(([a, b]) => (
                <div key={a} className="contents">
                  <dt className="text-fg-2">{a}</dt>
                  <dd className="font-mono text-[12px]">{b}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </div>
  )
}
