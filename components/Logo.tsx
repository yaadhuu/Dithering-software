// Pixel "DS" mark on an 11×11 grid. Shared with app/icon.svg.
const D = ["1110", "1001", "1001", "1001", "1001", "1001", "1110"]
const S = ["0111", "1000", "1000", "0110", "0001", "0001", "1110"]

export const MARK_PATH = [D, S]
  .flatMap((g, gi) => g.flatMap((row, y) => [...row].map((c, x) => (c === "1" ? `M${1 + gi * 5 + x} ${2 + y}h1v1h-1z` : ""))))
  .join("")

export function Logo({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 11 11" shapeRendering="crispEdges" className={className} aria-hidden="true">
      <rect width="11" height="11" fill="currentColor" />
      <path d={MARK_PATH} fill="var(--logo-ink, #f3f1ec)" />
      <rect x="10" y="8" width="1" height="1" fill="#ff5b1f" />
    </svg>
  )
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-semibold tracking-tight ${className}`}>
      <Logo size={26} />
      <span>Dither Studio</span>
    </span>
  )
}
