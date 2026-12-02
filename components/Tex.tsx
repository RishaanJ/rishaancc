import katex from "katex";

/** Server-rendered LaTeX. `block` renders display math on its own line. */
export default function Tex({ children, block = false }: { children: string; block?: boolean }) {
  const html = katex.renderToString(children, { displayMode: block, throwOnError: false, output: "html" });
  return block ? (
    <div className="my-4 overflow-x-auto overflow-y-hidden py-1 text-black dark:text-white" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <span className="text-black dark:text-white" dangerouslySetInnerHTML={{ __html: html }} />
  );
}
