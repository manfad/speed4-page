"use client"

import { useState } from "react"

const LINES = [
  "git clone https://github.com/manfad/speed4.git",
  "cd speed4 && cargo install --path cli --force && sf setup",
]

export function InstallBlock({ compact = false }: { compact?: boolean }) {
  const [copied, setCopied] = useState(false)
  const shown = compact ? LINES[1] : LINES.join(" && ")

  async function copy() {
    try {
      await navigator.clipboard.writeText(LINES.join(" && "))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1400)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 rounded-[4px] border border-[var(--term-line)] bg-[var(--term-bg)] px-3.5 py-2.5 text-[var(--term-text)]">
      <span className="font-mono font-bold text-[var(--link)]" aria-hidden>
        $
      </span>
      <code className="min-w-0 [scrollbar-width:none] overflow-x-auto font-mono text-[13px] whitespace-nowrap [&::-webkit-scrollbar]:hidden">
        {shown}
      </code>
      <button
        type="button"
        onClick={copy}
        className="rounded-[2px] border border-[var(--term-line)] bg-[var(--term-elevated)] px-2.5 py-1 font-mono text-[11px] font-semibold hover:border-[var(--link)] hover:text-[var(--link)]"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  )
}
