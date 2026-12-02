import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function SiteNav({ showHome = false, showEmail = true, orientation = "horizontal" }: { showHome?: boolean; showEmail?: boolean; orientation?: "horizontal" | "vertical" }) {
  return (
    <nav aria-label="Site navigation" className={`flex font-[family-name:var(--font-geist-sans)] text-xs text-black dark:text-white animate-pop-in delay-1 ${orientation === "vertical" ? "flex-col items-start gap-4" : "items-center gap-5 overflow-x-auto whitespace-nowrap"}`}>
      {showHome && <Link href="/" className="nav-link inline-flex items-center gap-1"><ArrowLeft size={13} strokeWidth={1.8} aria-hidden="true" /> home</Link>}
      <a href="https://x.com/thxailol" target="_blank" rel="noreferrer" className="nav-link">x/twitter</a>
      <a href="https://www.linkedin.com/in/rishaan-jain-517b80275/" target="_blank" rel="noreferrer" className="nav-link">linkedin</a>
      <a href="https://github.com/RishaanJ" target="_blank" rel="noreferrer" className="nav-link">github</a>
      <Link href="/bookshelf" className="nav-link">bookshelf</Link>
      <Link href="/algorithms" className="nav-link">algorithms</Link>
      {showEmail && <a href="mailto:rishaanjain188@gmail.com" className="nav-link ml-auto text-gray-400 dark:text-gray-600 hover:text-black dark:hover:text-white transition-colors">rishaanjain188@gmail.com</a>}
    </nav>
  );
}
