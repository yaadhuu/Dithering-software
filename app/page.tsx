import Link from "next/link"
import { Logo } from "@/components/Logo"
import { HeroDemo } from "@/components/landing/HeroDemo"
import { Gallery } from "@/components/landing/Gallery"
import { ALGORITHMS, PALETTES } from "@/lib/engine"

const GITHUB = "https://github.com/yaadhuu/Dithering-software"

const FEATURES = [
  { t: "Images and video", d: "Drop a photo or a clip. Video is dithered frame by frame on a background worker, so playback and the interface stay smooth." },
  { t: `${ALGORITHMS.length} algorithms`, d: "Floyd–Steinberg, Atkinson, Jarvis, Stucki, Burkes, all three Sierras, Riemersma, Bayer up to 16×16, blue noise, halftone screens." },
  { t: "Palettes that behave", d: `${PALETTES.length} curated palettes, a colour editor, and median-cut extraction that pulls 2 to 16 colours straight from your image.` },
  { t: "See exactly what changed", d: "A before/after split you can drag, zoom to 3200%, and pan. Every pixel is drawn sharp, never smoothed." },
  { t: "Export anywhere", d: "PNG at dot, original or double size. Vector SVG for print and plotters. Lossless GIF. WebM video with the original audio." },
  { t: "Private by design", d: "No uploads, no account, no server. Your files never leave the browser tab they were opened in." },
]

const STEPS = [
  { n: "01", t: "Drop", d: "Drag in an image or video, paste from the clipboard, or start from the sample scene." },
  { n: "02", t: "Tune", d: "Pick an algorithm and palette, set the pixel size, and adjust contrast, gamma and sharpening. Undo anything." },
  { n: "03", t: "Export", d: "Save PNG, SVG or GIF stills, or render the whole clip to WebM or an animated GIF." },
]

export default function Home() {
  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-paper/90 backdrop-blur">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-[1240px] items-center gap-6 px-5">
          <Link href="/" className="flex min-h-11 items-center gap-2.5 text-[15px] font-semibold tracking-tight">
            <Logo size={26} className="text-ink" />
            Dither Studio
          </Link>
          <div className="ml-auto hidden items-center gap-7 text-[14px] text-ink-2 md:flex">
            <a href="#features" className="hover:text-ink">Features</a>
            <a href="#algorithms" className="hover:text-ink">Algorithms</a>
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href={GITHUB} className="hover:text-ink">GitHub</a>
          </div>
          <Link href="/studio" className="ml-auto inline-flex min-h-11 items-center bg-ink px-4 text-[14px] font-medium text-paper transition-colors hover:bg-ink-2 md:ml-0">
            Open Studio
          </Link>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-[1240px] px-5 pt-16 pb-14 md:pt-24">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr] md:items-end">
            <div>
              <p className="font-mono text-[12px] tracking-[0.14em] text-mute uppercase">Image &amp; video dithering, in the browser</p>
              <h1 className="mt-5 text-[clamp(44px,7.6vw,104px)] leading-[0.92] font-semibold tracking-[-0.045em]">
                Every pixel,
                <br />
                on purpose.
              </h1>
            </div>
            <div className="md:pb-3">
              <p className="max-w-md text-[17px] leading-relaxed text-ink-2">
                Dither Studio turns photos and video into precise 1-bit and limited-palette art. {ALGORITHMS.length} algorithms, real palettes, lossless export. Nothing leaves your device.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/studio" className="inline-flex min-h-12 items-center gap-2 bg-accent px-5 text-[15px] font-medium text-ink transition-colors hover:bg-[#ff7240]">
                  Open Studio <span aria-hidden="true">→</span>
                </Link>
                <a href="#algorithms" className="inline-flex min-h-12 items-center border border-ink/20 px-5 text-[15px] transition-colors hover:border-ink">
                  See the algorithms
                </a>
              </div>
            </div>
          </div>

          <div className="mt-14">
            <HeroDemo />
            <p className="mt-3 font-mono text-[11px] text-mute">Live. Rendered in your browser at 320×200, 24 fps. Pick an algorithm and palette.</p>
          </div>
        </section>

        {/* Numbers */}
        <section aria-label="At a glance" className="border-y border-ink/10">
          <dl className="mx-auto grid max-w-[1240px] grid-cols-2 md:grid-cols-4">
            {[
              [String(ALGORITHMS.length), "algorithms"],
              [String(PALETTES.length), "built-in palettes"],
              ["5", "export formats"],
              ["0", "bytes uploaded"],
            ].map(([n, l], i) => (
              <div key={l} className={`px-5 py-8 ${i % 2 ? "border-l" : ""} ${i === 2 ? "md:border-l" : ""} ${i > 1 ? "border-t md:border-t-0" : ""} border-ink/10`}>
                <dt className="sr-only">{l}</dt>
                <dd>
                  <span className="block text-[40px] leading-none font-semibold tracking-tight tabular-nums">{n}</span>
                  <span className="mt-2 block text-[14px] text-mute">{l}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-[1240px] scroll-mt-20 px-5 py-24">
          <div className="max-w-2xl">
            <p className="font-mono text-[12px] tracking-[0.14em] text-mute uppercase">Features</p>
            <h2 className="mt-4 text-[clamp(30px,4vw,48px)] leading-[1.02] font-semibold tracking-[-0.03em]">A complete dithering toolkit, without the install.</h2>
          </div>
          <div className="mt-14 grid gap-px border border-ink/15 bg-ink/15 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <div key={f.t} className="bg-paper p-7">
                <span className="font-mono text-[11px] text-mute">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 text-[19px] font-semibold tracking-tight">{f.t}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{f.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Gallery */}
        <section id="algorithms" className="scroll-mt-20 border-t border-ink/10 bg-paper-2/50">
          <div className="mx-auto max-w-[1240px] px-5 py-24">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                <p className="font-mono text-[12px] tracking-[0.14em] text-mute uppercase">Algorithm gallery</p>
                <h2 className="mt-4 text-[clamp(30px,4vw,48px)] leading-[1.02] font-semibold tracking-[-0.03em]">Same scene, {ALGORITHMS.length} ways.</h2>
              </div>
              <p className="max-w-sm text-[15px] leading-relaxed text-ink-2">Error diffusion spreads each pixel&rsquo;s rounding error to its neighbours. Ordered methods compare against a fixed pattern, which keeps video steady from frame to frame.</p>
            </div>
            <div className="mt-12">
              <Gallery />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto max-w-[1240px] scroll-mt-20 px-5 py-24">
          <p className="font-mono text-[12px] tracking-[0.14em] text-mute uppercase">How it works</p>
          <h2 className="mt-4 max-w-2xl text-[clamp(30px,4vw,48px)] leading-[1.02] font-semibold tracking-[-0.03em]">Three steps. No account.</h2>
          <ol className="mt-14 grid gap-10 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="border-t-2 border-ink pt-6">
                <span className="font-mono text-[12px] text-mute">{s.n}</span>
                <h3 className="mt-3 text-[24px] font-semibold tracking-tight">{s.t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* CTA */}
        <section className="bg-ink text-paper">
          <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-8 px-5 py-20">
            <h2 className="max-w-xl text-[clamp(32px,5vw,60px)] leading-[0.98] font-semibold tracking-[-0.035em]">Bring an image. Leave with something better.</h2>
            <Link href="/studio" className="inline-flex min-h-12 items-center gap-2 bg-accent px-6 text-[15px] font-medium text-ink transition-colors hover:bg-[#ff7240]">
              Open Studio <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-ink text-paper/60">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/10 px-5 py-8 text-[13px]">
          <span className="flex items-center gap-2.5 text-paper">
            <Logo size={22} className="text-paper [--logo-ink:#121212]" /> Dither Studio
          </span>
          <a href={GITHUB} className="inline-flex min-h-11 items-center hover:text-paper">Source on GitHub</a>
          <a href="https://yeadhu.vercel.app" className="inline-flex min-h-11 items-center hover:text-paper">Made by Yeadhu Krishna</a>
          <span className="ml-auto">Runs entirely in your browser.</span>
        </div>
      </footer>
    </div>
  )
}
