/** Procedural sample scene: a lit sphere, rings and a soft horizon. Rich gradients that dither well. */
/** `light` (0..1 in each axis) overrides the orbiting light, e.g. to follow the pointer. */
export function drawScene(ctx: CanvasRenderingContext2D, w: number, h: number, t = 0, light?: { x: number; y: number }) {
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, "#1d2b3a")
  sky.addColorStop(0.55, "#d98a5b")
  sky.addColorStop(1, "#f5d7a8")
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  const m = Math.min(w, h)
  // Distant sun.
  const sx = w * 0.78, sy = h * 0.3
  const sun = ctx.createRadialGradient(sx, sy, 0, sx, sy, m * 0.22)
  sun.addColorStop(0, "rgba(255,244,214,1)")
  sun.addColorStop(0.35, "rgba(255,214,160,0.7)")
  sun.addColorStop(1, "rgba(255,214,160,0)")
  ctx.fillStyle = sun
  ctx.fillRect(0, 0, w, h)

  // Ground.
  const gy = h * 0.72
  const ground = ctx.createLinearGradient(0, gy, 0, h)
  ground.addColorStop(0, "#3b3f4a")
  ground.addColorStop(1, "#0d0f14")
  ctx.fillStyle = ground
  ctx.fillRect(0, gy, w, h - gy)

  // Sphere, lit from a light that orbits slowly.
  const cx = w * 0.42, cy = h * 0.52, r = m * 0.3
  const la = t * 0.6
  let lx = cx + Math.cos(la) * r * 0.55, ly = cy - r * 0.45 + Math.sin(la) * r * 0.15
  if (light) {
    // Clamp the highlight inside the sphere so it always reads as lighting.
    const dx = light.x * w - cx, dy = light.y * h - cy
    const k = Math.min(1, (r * 0.8) / (Math.hypot(dx, dy) || 1))
    lx = cx + dx * k
    ly = cy + dy * k
  }
  ctx.fillStyle = "rgba(0,0,0,0.35)"
  ctx.beginPath()
  ctx.ellipse(cx + r * 0.15, gy + r * 0.08, r * 1.05, r * 0.16, 0, 0, Math.PI * 2)
  ctx.fill()
  const ball = ctx.createRadialGradient(lx, ly, r * 0.05, cx, cy, r * 1.05)
  ball.addColorStop(0, "#fff6e8")
  ball.addColorStop(0.3, "#e9a46f")
  ball.addColorStop(0.75, "#6b3424")
  ball.addColorStop(1, "#1a0f0c")
  ctx.fillStyle = ball
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()

  // Ring around the sphere.
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(-0.35)
  ctx.lineWidth = m * 0.022
  const ring = ctx.createLinearGradient(-r * 1.6, 0, r * 1.6, 0)
  ring.addColorStop(0, "rgba(240,230,210,0.1)")
  ring.addColorStop(0.5, "rgba(250,240,225,0.95)")
  ring.addColorStop(1, "rgba(240,230,210,0.2)")
  ctx.strokeStyle = ring
  ctx.beginPath()
  ctx.ellipse(0, 0, r * 1.55, r * 0.32, 0, Math.PI * 0.02, Math.PI * 0.98)
  ctx.stroke()
  ctx.restore()

  // Small moon.
  const mx = w * 0.16 + Math.sin(t * 0.4) * w * 0.02, my = h * 0.22
  const moon = ctx.createRadialGradient(mx - m * 0.02, my - m * 0.02, 1, mx, my, m * 0.07)
  moon.addColorStop(0, "#f4efe6")
  moon.addColorStop(1, "#5d6573")
  ctx.fillStyle = moon
  ctx.beginPath()
  ctx.arc(mx, my, m * 0.065, 0, Math.PI * 2)
  ctx.fill()
}

export function sampleImageData(w: number, h: number, t = 0): ImageData {
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  const ctx = c.getContext("2d")!
  drawScene(ctx, w, h, t)
  return ctx.getImageData(0, 0, w, h)
}

type Light = { x: number; y: number }

/** Sun over layered dunes. The pointer moves the sun; ridges shift with parallax. */
export function drawDunes(ctx: CanvasRenderingContext2D, w: number, h: number, t = 0, light: Light = { x: 0.6, y: 0.3 }) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.75)
  sky.addColorStop(0, "#0e1420")
  sky.addColorStop(0.6, "#7a4a3a")
  sky.addColorStop(1, "#f0b27a")
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  const sx = light.x * w, sy = (0.14 + Math.min(1, Math.max(0, light.y)) * 0.3) * h
  const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, w * 0.45)
  glow.addColorStop(0, "rgba(255,236,200,0.95)")
  glow.addColorStop(0.08, "rgba(255,220,170,0.85)")
  glow.addColorStop(0.09, "rgba(255,200,150,0.35)")
  glow.addColorStop(1, "rgba(255,180,120,0)")
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
  const layers = 5
  for (let i = 0; i < layers; i++) {
    const k = i / (layers - 1)
    const base = h * (0.55 + k * 0.12)
    const amp = h * (0.05 + k * 0.05)
    const shift = (light.x - 0.5) * w * 0.08 * (k + 0.3) + t * 6 * (k + 0.2)
    const g = ctx.createLinearGradient(0, base - amp, 0, h)
    const lum = 0.75 - k * 0.6
    const c = (v: number) => Math.round(v * lum)
    g.addColorStop(0, `rgb(${c(250)},${c(190)},${c(140)})`)
    g.addColorStop(1, `rgb(${c(70)},${c(40)},${c(40)})`)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(0, h)
    for (let x = 0; x <= w; x += 4) {
      const u = (x + shift) / w
      ctx.lineTo(x, base - amp * (Math.sin(u * 5.1 + i * 1.7) * 0.6 + Math.sin(u * 11.3 + i) * 0.25 + 0.5))
    }
    ctx.lineTo(w, h)
    ctx.fill()
  }
}

/** Slowly turning petals. The pointer moves the highlight across every petal. */
export function drawBloom(ctx: CanvasRenderingContext2D, w: number, h: number, t = 0, light: Light = { x: 0.35, y: 0.3 }) {
  const bg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.7)
  bg.addColorStop(0, "#2a1f1a")
  bg.addColorStop(1, "#050505")
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.44
  const lx = (light.x - 0.5) * R * 0.9, ly = (light.y - 0.5) * R * 0.9
  for (let ring = 0; ring < 2; ring++) {
    const n = ring ? 8 : 12
    const len = ring ? R * 0.62 : R
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + t * (ring ? -0.08 : 0.05) + ring * 0.2
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(a)
      // Light direction in the petal's own frame.
      const ca = Math.cos(-a), sa = Math.sin(-a)
      const px = lx * ca - ly * sa, py = lx * sa + ly * ca
      const g = ctx.createRadialGradient(len * 0.55 + px * 0.4, py * 0.4, 1, len * 0.5, 0, len * 0.55)
      g.addColorStop(0, ring ? "#fff1e2" : "#f6d7c0")
      g.addColorStop(0.45, ring ? "#d98c6a" : "#b9614a")
      g.addColorStop(1, "rgba(40,16,12,0.9)")
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.ellipse(len * 0.5, 0, len * 0.5, len * (ring ? 0.2 : 0.16), 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }
  const core = ctx.createRadialGradient(cx + lx * 0.15, cy + ly * 0.15, 1, cx, cy, R * 0.16)
  core.addColorStop(0, "#fff4c8")
  core.addColorStop(1, "#6a3a12")
  ctx.fillStyle = core
  ctx.beginPath()
  ctx.arc(cx, cy, R * 0.15, 0, Math.PI * 2)
  ctx.fill()
}

/** Large serif type lit by a spotlight that follows the pointer. */
export function drawType(ctx: CanvasRenderingContext2D, w: number, h: number, t = 0, light: Light = { x: 0.4, y: 0.4 }) {
  ctx.fillStyle = "#070707"
  ctx.fillRect(0, 0, w, h)
  const lx = light.x * w, ly = light.y * h
  const spot = ctx.createRadialGradient(lx, ly, 0, lx, ly, w * 0.6)
  spot.addColorStop(0, "rgba(255,240,220,0.35)")
  spot.addColorStop(1, "rgba(255,240,220,0)")
  ctx.fillStyle = spot
  ctx.fillRect(0, 0, w, h)
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-instrument-serif").trim() || "Georgia, serif"
  const size = h * 0.62
  ctx.font = `italic 400 ${size}px ${family}`
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  const g = ctx.createLinearGradient(lx - w * 0.5, ly - h * 0.5, lx + w * 0.5, ly + h * 0.5)
  g.addColorStop(0, "#fff8ec")
  g.addColorStop(0.35, "#d7c2a0")
  g.addColorStop(1, "#2a2420")
  ctx.fillStyle = g
  ctx.fillText("Dither", w / 2, h * 0.5 + Math.sin(t * 0.5) * h * 0.01)
}

export const SCENES = [
  { id: "orbit", name: "Orbit", draw: drawScene },
  { id: "dunes", name: "Dunes", draw: drawDunes },
  { id: "bloom", name: "Bloom", draw: drawBloom },
  { id: "type", name: "Type", draw: drawType },
] as const
