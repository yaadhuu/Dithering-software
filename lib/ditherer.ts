import type { Settings } from "./engine"

/** Runs dithering jobs on a Web Worker so the UI thread never blocks. */
export function createDitherer() {
  const worker = new Worker(new URL("./dither.worker.ts", import.meta.url), { type: "module" })
  let seq = 0
  const pending = new Map<number, { resolve: (d: ImageData) => void; reject: (e: Error) => void }>()
  worker.onmessage = (e) => {
    const { id, buffer, width, height, error } = e.data
    const p = pending.get(id)
    pending.delete(id)
    if (!p) return
    if (error) p.reject(new Error(error))
    else p.resolve(new ImageData(new Uint8ClampedArray(buffer), width, height))
  }
  return {
    run(img: ImageData, settings: Settings): Promise<ImageData> {
      const id = ++seq
      const copy = img.data.slice() // transfer a copy; the caller keeps its source
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject })
        worker.postMessage({ id, buffer: copy.buffer, width: img.width, height: img.height, settings }, [copy.buffer])
      })
    },
    terminate: () => worker.terminate(),
  }
}
export type Ditherer = ReturnType<typeof createDitherer>
