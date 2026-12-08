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
