import Link from "next/link"
import { Logo } from "@/components/Logo"
import { Hero } from "@/components/landing/Hero"
import { AlgorithmIndex } from "@/components/landing/AlgorithmIndex"
import { ALGORITHMS } from "@/lib/engine"

const GITHUB = "https://github.com/yaadhuu/Dithering-software"

const PRINCIPLES = [
  { n: "i", t: "Every classic method", d: `${ALGORITHMS.length} algorithms, from Floyd–Steinberg and Atkinson to blue noise and rotated halftone screens.` },
  { n: "ii", t: "Stills and motion", d: "Images and video alike. Export PNG, vector SVG, lossless GIF or WebM with the original sound." },
  { n: "iii", t: "Yours alone", d: "Everything runs in the browser tab. No uploads, no account, nothing stored anywhere but your device." },
]

function StudioLink({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/studio"
      className={`group inline-flex min-h-12 items-center gap-3 border border-lux-fg/30 px-6 text-[14px] tracking-tight transition-colors duration-500 hover:border-lux-fg hover:bg-lux-fg hover:text-lux ${className}`}
    >
      Open the studio
      <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
        →
      </span>
    </Link>
  )
}

export default function Home() {
  return (
    <div className="min-h-dvh bg-lux text-lux-fg selection:bg-lux-fg selection:text-lux">
      <header className="mx-auto flex h-20 max-w-[1320px] items-center gap-8 px-6">
        <Link href="/" className="flex min-h-11 items-center gap-3 text-[14px] tracking-tight">
          <Logo size={24} className="text-lux-fg [--logo-ink:#0b0b0a]" />
          Dither Studio
        </Link>
        <nav aria-label="Main" className="ml-auto flex items-center gap-7 text-[14px] text-lux-mute">
          <a href="#index" className="hidden min-h-11 items-center hover:text-lux-fg sm:inline-flex">Algorithms</a>
          <a href={GITHUB} className="hidden min-h-11 items-center hover:text-lux-fg sm:inline-flex">GitHub</a>
          <Link href="/studio" className="inline-flex min-h-11 items-center text-lux-fg underline decoration-lux-fg/30 underline-offset-[6px] hover:decoration-lux-fg">
            Open Studio
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto max-w-[1320px] px-6 pt-16 pb-28 md:pt-24">
          <div className="grid gap-10 md:grid-cols-[1.5fr_1fr] md:items-end">
            <h1 className="rise font-serif text-[clamp(56px,10vw,148px)] leading-[0.88] tracking-[-0.02em]">
              Light, reduced
              <br />
              <em className="text-lux-fg/70">to dots.</em>
            </h1>
            <div className="rise md:pb-4" style={{ animationDelay: "150ms" }}>
              <p className="max-w-sm text-[16px] leading-relaxed text-lux-mute">
                A quiet, exacting studio for dithering images and video. Every classic algorithm, real palettes, and nothing ever leaves your device.
              </p>
              <StudioLink className="mt-8" />
            </div>
          </div>

          <div className="rise mt-20" style={{ animationDelay: "300ms" }}>
            <Hero />
            <p className="mt-4 font-mono text-[11px] tracking-[0.12em] text-lux-mute/80 uppercase">Move across the image to relight it. Drop in your own to try it.</p>
          </div>
        </section>

        <section aria-label="What it does" className="border-t border-lux-line">
          <div className="mx-auto grid max-w-[1320px] gap-14 px-6 py-24 md:grid-cols-3 md:gap-10">
            {PRINCIPLES.map((p) => (
              <div key={p.n}>
                <span className="font-serif text-[22px] text-lux-mute italic">{p.n}.</span>
                <h2 className="mt-5 font-serif text-[34px] leading-[1.05]">{p.t}</h2>
                <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-lux-mute">{p.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="index" className="scroll-mt-8 border-t border-lux-line">
          <div className="mx-auto max-w-[1320px] px-6 py-24">
            <div className="mb-16 flex flex-wrap items-end justify-between gap-6">
              <h2 className="font-serif text-[clamp(44px,6vw,84px)] leading-[0.95]">
                The index<span className="text-lux-mute">.</span>
              </h2>
              <p className="max-w-xs text-[14px] leading-relaxed text-lux-mute">{ALGORITHMS.length} methods, one scene. Hover a name to see it.</p>
            </div>
            <AlgorithmIndex />
          </div>
        </section>

        <section className="border-t border-lux-line">
          <div className="mx-auto flex max-w-[1320px] flex-col items-center px-6 py-32 text-center">
            <h2 className="font-serif text-[clamp(44px,7vw,104px)] leading-[0.92]">
              Begin with <em className="text-lux-fg/70">an image.</em>
            </h2>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-lux-mute">Drop a photo or a clip. Free, private, no sign-up.</p>
            <StudioLink className="mt-10" />
          </div>
        </section>
      </main>

      <footer className="border-t border-lux-line">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-x-8 gap-y-2 px-6 py-6 text-[13px] text-lux-mute">
          <span className="text-lux-fg">Dither Studio</span>
          <a href={GITHUB} className="inline-flex min-h-11 items-center hover:text-lux-fg">Source</a>
          <a href="https://yeadhu.vercel.app" className="inline-flex min-h-11 items-center hover:text-lux-fg">Made by Yeadhu Krishna</a>
          <span className="ml-auto">Runs entirely in your browser.</span>
        </div>
      </footer>
    </div>
  )
}
