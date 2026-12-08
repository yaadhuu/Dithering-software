import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google"
import "./globals.css"

const sans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument-serif" })

export const metadata: Metadata = {
  metadataBase: new URL("https://ditherstudio-app.vercel.app"),
  title: { default: "Dither Studio: dither images and video in your browser", template: "%s · Dither Studio" },
  description:
    "A fast, private dithering studio. 21 algorithms, real palettes, before/after compare, and export to PNG, SVG, GIF and WebM. Images and video never leave your device.",
  openGraph: { title: "Dither Studio", description: "Dither images and video in your browser. 21 algorithms, export to PNG, SVG, GIF and WebM.", type: "website" },
}

export const viewport: Viewport = { themeColor: "#0b0b0a" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  )
}
