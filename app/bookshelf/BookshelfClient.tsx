"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowLeftIcon } from "@radix-ui/react-icons"
import { useEffect, useMemo, useState } from "react"
import { GridPattern } from "@/components/ui/grid-pattern"
import HeroGradient from "@/components/HeroGradient"
import type { DesignContentItem } from "@/lib/content/types"

const serif = "var(--font-instrument-serif), Georgia, serif"
const sans = "font-[family-name:var(--font-geist-sans)]"

type Shelf = "all" | "video" | "site" | "channel" | "image"

const SHELVES: { key: Shelf; label: string }[] = [
  { key: "all", label: "everything" },
  { key: "video", label: "watch" },
  { key: "site", label: "sites" },
  { key: "channel", label: "people" },
  { key: "image", label: "pictures" },
]

const KIND_LABEL: Record<DesignContentItem["type"], string> = {
  video: "watch",
  site: "site",
  channel: "person",
  image: "picture",
}

function youtubeId(url: string) {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/)
  return m ? m[1] : null
}

function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return ""
  }
}

function href(item: DesignContentItem): string | undefined {
  return item.type === "image" ? undefined : item.url
}

function useYoutubeTitle(url: string) {
  const [title, setTitle] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && d?.title && setTitle(d.title))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [url])
  return title
}

// a VHS sleeve: full-bleed cover art, black spine with the classic rainbow stripe, title on the art
function VhsTape({ url }: { url: string }) {
  const id = youtubeId(url)
  const title = useYoutubeTitle(url)
  return (
    <div className="group/vhs absolute inset-0 flex bg-black text-white">
      {/* spine */}
      <div className="relative flex w-[18%] shrink-0 flex-col items-center justify-between bg-[#0c0c0c] py-2">
        <div className="flex h-[38%] w-full flex-col">
          <span className="flex-1 bg-[#e8463a]" />
          <span className="flex-1 bg-[#f39a2b]" />
          <span className="flex-1 bg-[#f6d23a]" />
          <span className="flex-1 bg-[#3aa86b]" />
          <span className="flex-1 bg-[#3a6fd8]" />
        </div>
        <span className={`${sans} rotate-180 text-[6px] uppercase tracking-[0.3em] text-white/40 [writing-mode:vertical-rl]`}>hi-fi</span>
      </div>

      {/* cover art */}
      <div className="relative flex-1 overflow-hidden">
        {id && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full scale-[1.35] object-cover transition-transform duration-700 group-hover/vhs:scale-[1.42]"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        <p
          className="absolute inset-x-2.5 bottom-2.5 line-clamp-3 tracking-tighter text-[17px] leading-[1.02] text-white"
          style={{ fontFamily: serif, fontStyle: "normal" }}
        >
          {title ?? "untitled tape"}
        </p>
      </div>
    </div>
  )
}

function Cover({ item }: { item: DesignContentItem }) {
  if (item.type === "video") return <VhsTape url={item.url} />

  if (item.type === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={item.src} alt={item.alt ?? ""} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
    )
  }

  if (item.type === "channel") {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#f3efe8] p-4 dark:bg-[#141210]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image}
          alt=""
          loading="lazy"
          className="h-16 w-16 rounded-full object-cover shadow-md ring-2 ring-white dark:ring-black"
        />
        <span
          className="text-center text-lg leading-tight tracking-tighter text-black dark:text-white"
          style={{ fontFamily: serif, fontStyle: "normal" }}
        >
          {item.name}
        </span>
      </div>
    )
  }

  // site: a typographic cover, like a paperback
  return (
    <div className="absolute inset-0 flex flex-col justify-between bg-[#faf8f5] p-4 dark:bg-[#0f0f0f]">
      <span className={`${sans} text-[9px] uppercase tracking-[0.18em] text-gray-400 dark:text-gray-600`}>
        {host(item.url)}
      </span>
      <div className="flex flex-col gap-2">
        <span
          className="text-2xl leading-[1.0] tracking-tighter text-black dark:text-white"
          style={{ fontFamily: serif, fontStyle: "normal" }}
        >
          {item.label}
        </span>
        {item.description && (
          <span className={`${sans} line-clamp-3 text-[11px] leading-snug tracking-tighter text-gray-500 dark:text-gray-500`}>
            {item.description}
          </span>
        )}
      </div>
    </div>
  )
}

function Book({ item, index }: { item: DesignContentItem; index: number }) {
  const link = href(item)
  const inner = (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: Math.min(index, 12) * 0.04, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -8, rotate: index % 2 === 0 ? -1 : 1 }}
      className="relative aspect-[3/4] w-full overflow-hidden rounded-[4px] border border-black/5 shadow-[0_1px_0_rgba(0,0,0,0.04),0_12px_24px_-14px_rgba(0,0,0,0.35)] dark:border-white/10"
    >
      <Cover item={item} />
      {/* spine highlight */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/15 to-transparent dark:from-white/10" />
    </motion.div>
  )

  return (
    <div className="flex flex-col justify-end px-2 sm:px-3">
      {link ? (
        <a href={link} target="_blank" rel="noopener noreferrer" aria-label={KIND_LABEL[item.type]} className="block">
          {inner}
        </a>
      ) : (
        inner
      )}
    </div>
  )
}

export default function BookshelfClient({ items }: { items: DesignContentItem[] }) {
  const [shelf, setShelf] = useState<Shelf>("all")

  const counts = useMemo(() => {
    const c: Record<Shelf, number> = { all: items.length, video: 0, site: 0, channel: 0, image: 0 }
    for (const i of items) c[i.type]++
    return c
  }, [items])

  const visible = shelf === "all" ? items : items.filter((i) => i.type === shelf)

  return (
    <div className="relative flex min-h-screen justify-center overflow-hidden bg-white dark:bg-black">
      <GridPattern
        width={40}
        height={40}
        className="absolute inset-0 h-full w-full fill-transparent stroke-gray-200/30 [mask-image:radial-gradient(ellipse_at_top,white_20%,transparent_70%)] dark:stroke-gray-800/30"
      />
      <HeroGradient />

      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-col px-5 pb-24 pt-16 sm:px-8 sm:pt-20">
        <nav className={`${sans} animate-pop-in delay-1 mb-3 flex items-center gap-5 text-xs text-black dark:text-white`}>
          <Link href="/" className="nav-link flex items-center gap-1.5">
            <ArrowLeftIcon className="h-3 w-3" /> home
          </Link>
        </nav>

        <header className="animate-pop-in delay-2 mb-12 mt-8">
          <h1
            className="text-6xl leading-[0.95] tracking-tighter font-normal text-black dark:text-white sm:text-7xl"
            style={{ fontFamily: serif, fontStyle: "normal" }}
          >
            rishaan&rsquo;s
            <br />
            bookshelf.
          </h1>
          <p className={`${sans} mt-6 max-w-md text-base leading-relaxed text-gray-500 dark:text-gray-400`}>
            videos, sites and people i keep coming back to. pull something off the shelf.
          </p>
        </header>

        <div className={`${sans} animate-pop-in delay-3 mb-10 flex flex-wrap gap-2 text-xs`} role="tablist">
          {SHELVES.filter((s) => s.key === "all" || counts[s.key] > 0).map((s) => (
            <button
              key={s.key}
              role="tab"
              aria-selected={shelf === s.key}
              onClick={() => setShelf(s.key)}
              className={`rounded-full border px-3 py-1.5 transition-colors ${
                shelf === s.key
                  ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                  : "border-gray-200 text-gray-500 hover:text-black dark:border-gray-800 dark:text-gray-500 dark:hover:text-white"
              }`}
            >
              {s.label} <span className="tabular-nums opacity-50">{counts[s.key]}</span>
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className={`${sans} text-sm text-gray-400`}>this shelf is empty for now.</p>
        ) : (
          // gap-x-0 so each cell's plank joins into one continuous shelf per row
          <div className="grid grid-cols-2 gap-y-12 sm:grid-cols-4">
            {visible.map((item, i) => (
              <div key={`${shelf}-${i}`} className="flex flex-col">
                <Book item={item} index={i} />
                <div
                  aria-hidden="true"
                  className="h-2.5 bg-gradient-to-b from-[#e7e0d4] to-[#d8cfbf] shadow-[0_8px_14px_-8px_rgba(0,0,0,0.35)] dark:from-[#2a2622] dark:to-[#1c1916]"
                />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
