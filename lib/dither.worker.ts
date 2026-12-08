import { dither, type Settings } from "./engine"

interface Job { id: number; buffer: ArrayBuffer; width: number; height: number; settings: Settings }

self.onmessage = (e: MessageEvent<Job>) => {
  const { id, buffer, width, height, settings } = e.data
  try {
    const out = dither({ data: new Uint8ClampedArray(buffer), width, height }, settings)
    ;(self as unknown as Worker).postMessage({ id, buffer: out.buffer, width, height }, [out.buffer])
  } catch (err) {
    ;(self as unknown as Worker).postMessage({ id, error: String(err) })
  }
}
