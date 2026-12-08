import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"

const sans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

export const metadata: Metadata = {
  metadataBase: new URL("https://ditherstudio-app.vercel.app"),
  title: { default: "Dither Studio: dither images and video in your browser", template: "%s · Dither Studio" },
  description:
    "A fast, private dithering studio. 21 algorithms, real palettes, before/after compare, and export to PNG, SVG, GIF and WebM. Images and video never leave your device.",
  openGraph: { title: "Dither Studio", description: "Dither images and video in your browser. 21 algorithms, export to PNG, SVG, GIF and WebM.", type: "website" },
}

export const viewport: Viewport = { themeColor: "#121212" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  )
}
