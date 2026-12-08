import type { Metadata } from "next"
import Studio from "@/components/studio/Studio"

export const metadata: Metadata = {
  title: "Studio",
  description: "Dither images and video in your browser. Pick an algorithm and palette, compare before and after, and export PNG, SVG, GIF or WebM.",
}

export default function StudioPage() {
  return <Studio />
}
