"use client"

import dynamic from "next/dynamic"

const TuiTerm = dynamic(() => import("./tui-term").then((mod) => mod.TuiTerm), {
  ssr: false,
  loading: () => (
    <div className="sf-tui-skeleton flex h-[min(56rem,calc(100svh-6rem))] min-h-[36rem] items-center justify-center font-mono text-[13px] text-[var(--term-muted)]">
      Loading the sf-tui reconstruction…
    </div>
  ),
})

export function TuiFrame() {
  return (
    <figure className="min-w-0">
      <div className="h-[min(56rem,calc(100svh-6rem))] min-h-[36rem]">
        <TuiTerm />
      </div>
      <figcaption className="mt-3 text-center font-mono text-[12px] text-muted-foreground">
        Interactive sf-tui reconstruction built in wterm. Not a screenshot.
        Select a row or press j/k.
      </figcaption>
    </figure>
  )
}
