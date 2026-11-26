import type { Metadata } from "next"
import { Instrument_Serif } from "next/font/google"
import { getSection } from "@/lib/content/store"
import BookshelfClient from "./BookshelfClient"

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
})

export const revalidate = 30

export const metadata: Metadata = {
  title: "rishaan's bookshelf",
  description: "videos, sites and people i keep coming back to.",
}

export default async function BookshelfPage() {
  const design = await getSection("design")
  return (
    <div style={instrument.style}>
      <BookshelfClient items={design.items} />
    </div>
  )
}
