"use client"

import { useId, type ReactNode } from "react"

export function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="border-b border-line px-4 py-4">
      <div className="mb-3 flex min-h-6 items-center justify-between">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-2">{title}</h2>
        {action}
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  )
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  onCommit,
  format,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  onCommit: () => void
  format?: (v: number) => string
}) {
  const id = useId()
  const p = ((value - min) / (max - min)) * 100
  return (
    <div>
      <div className="flex items-baseline justify-between text-[13px]">
        <label htmlFor={id} className="text-fg">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-[12px] tabular-nums text-fg-2">
          {format ? format(value) : value}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ ["--p" as string]: `${p}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerUp={onCommit}
        onKeyUp={onCommit}
        onBlur={onCommit}
      />
    </div>
  )
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="relative flex min-h-11 cursor-pointer items-center justify-between text-[13px] text-fg">
      {label}
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden="true"
        className="relative h-5 w-9 border border-line bg-panel-2 transition-colors peer-checked:border-fg peer-checked:bg-fg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:top-[3px] after:left-[3px] after:h-3 after:w-3 after:bg-fg-2 after:transition-transform peer-checked:after:translate-x-4 peer-checked:after:bg-bg"
      />
    </label>
  )
}

export function Seg<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col border border-line">
      {options.map((o) => (
        <button
          key={String(o.value)}
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={`min-h-11 px-2 text-[12px] transition-colors ${o.value === value ? "bg-fg text-bg" : "text-fg-2 hover:bg-panel-2 hover:text-fg"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Btn({
  children,
  onClick,
  label,
  disabled,
  variant = "ghost",
  className = "",
}: {
  children: ReactNode
  onClick?: () => void
  label?: string
  disabled?: boolean
  variant?: "ghost" | "solid" | "outline"
  className?: string
}) {
  const v =
    variant === "solid"
      ? "bg-fg text-bg hover:bg-white"
      : variant === "outline"
        ? "border border-line text-fg hover:border-fg-2"
        : "text-fg-2 hover:bg-panel-2 hover:text-fg"
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-3 text-[13px] transition-colors disabled:pointer-events-none disabled:opacity-35 ${v} ${className}`}
    >
      {children}
    </button>
  )
}

// Minimal stroke icons (24px grid).
const paths: Record<string, string> = {
  undo: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  redo: "m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3",
  open: "M12 16V4m0 0-4 4m4-4 4 4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4",
  download: "M12 4v12m0 0-4-4m4 4 4-4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4",
  compare: "M12 3v18M5 6h4M5 18h4M15 6h4v12h-4",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  fit: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  play: "M7 4.5v15l13-7.5z",
  pause: "M7 4h3v16H7zM14 4h3v16h-3z",
  prev: "M15 6 9 12l6 6",
  next: "m9 6 6 6-6 6",
  x: "M6 6l12 12M18 6 6 18",
  keyboard: "M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M7 14h10",
  copy: "M8 8h12v12H8zM4 16V4h12",
  shuffle: "M4 17h3l10-10h3M4 7h3l3 3m4 4 3 3h3m-3-13 3 3-3 3m0 4 3 3-3 3",
}

export function Icon({ name, size = 18 }: { name: keyof typeof paths | string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
