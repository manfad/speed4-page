"use client"

import { useId, useState } from "react"

import { cn } from "@/lib/utils"

type Lane = 0 | 1

type Row = {
  id: string
  title: string
  meta: string
  who?: string
  lane: Lane
  kind: "tree" | "current" | "anchor" | "flash" | "off" | "root"
}

const ROWS: Row[] = [
  {
    id: "tree",
    title: "Working tree",
    meta: "4 changed files",
    lane: 1,
    kind: "tree",
  },
  {
    id: "a4",
    title: "clarify remnant copy",
    meta: "3m · f1739a29 · post",
    who: "claude-code",
    lane: 1,
    kind: "current",
  },
  {
    id: "a3",
    title: "record unanchored changes",
    meta: "12m · d0adf5fd · pre",
    who: "desk",
    lane: 1,
    kind: "anchor",
  },
  {
    id: "a2",
    title: "compare across timelines",
    meta: "1h · 7365f704 · post · flashpoint",
    who: "claude-code",
    lane: 1,
    kind: "flash",
  },
  {
    id: "b2",
    title: "build the first rail",
    meta: "2h · e99e835a · post",
    who: "codex",
    lane: 0,
    kind: "off",
  },
  {
    id: "a1",
    title: "start recording this project",
    meta: "5h · e99597aa · post",
    who: "claude-code",
    lane: 0,
    kind: "root",
  },
]

const ROW_H = 52
const RAIL_W = 36
const LANE_X = [11, 25] as const

export function Rail() {
  const [pick, setPick] = useState<string[]>([])
  const clip = useId()

  function toggle(id: string) {
    setPick((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= 2) return [id]
      return [...prev, id]
    })
  }

  const side = (id: string) => {
    const i = pick.indexOf(id)
    return i === 0 ? "A" : i === 1 ? "B" : null
  }

  const status =
    pick.length === 0
      ? "Choose two rows to compare, even across timelines."
      : pick.length === 1
        ? `A: ${label(pick[0]!)}. Choose B.`
        : `Comparing ${label(pick[0]!)}  ⇄  ${label(pick[1]!)}`

  return (
    <figure className="min-w-0">
      <div className="overflow-hidden rounded-[6px] border border-[var(--term-line)] bg-[var(--term-bg)] text-[var(--term-text)]">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--term-line)] px-3 py-2 font-mono text-[11px] text-[var(--term-muted)]">
          <span className="text-[var(--term-accent)]">⚡ speed4 · current</span>
          <span className="truncate">working tree · +12 −3 · 4 files</span>
        </div>
        <div className="relative" style={{ height: ROWS.length * ROW_H }}>
          <svg
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0"
            width={RAIL_W}
            height={ROWS.length * ROW_H}
          >
            <defs>
              <clipPath id={clip}>
                <rect width={RAIL_W} height={ROWS.length * ROW_H} />
              </clipPath>
            </defs>
            <g
              clipPath={`url(#${clip})`}
              fill="none"
              stroke="var(--term-accent)"
              opacity="0.75"
            >
              {/* timeline #1: root → off-path tip */}
              <path d={v(0, 5, 4)} strokeWidth="1.5" />
              {/* fork: #1 up to the flashpoint row, then across to lane #2 */}
              <path
                d={`${v(0, 4, 3)} L ${LANE_X[1]} ${cy(3)}`}
                strokeWidth="1.5"
              />
              {/* timeline #2: flashpoint → current → working tree */}
              <path d={v(1, 3, 0)} strokeWidth="1.5" />
            </g>
            {ROWS.map((row, i) => (
              <Node key={row.id} row={row} i={i} />
            ))}
          </svg>
          <ol>
            {ROWS.map((row) => {
              const badge = side(row.id)
              return (
                <li key={row.id} style={{ height: ROW_H }}>
                  <button
                    type="button"
                    onClick={() => toggle(row.id)}
                    aria-pressed={badge !== null}
                    className={cn(
                      "flex h-full w-full items-center gap-2 py-1.5 pr-2 pl-10 text-left font-mono text-xs transition-colors",
                      "hover:bg-white/5 focus-visible:bg-white/5",
                      row.kind === "current" && !badge && "bg-white/6",
                      badge && "bg-white/8",
                      row.kind === "off" && "text-[var(--term-muted)]"
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-[var(--term-text)]">
                          {row.title}
                        </span>
                        {badge ? (
                          <span className="inline-flex h-4 items-center rounded-[2px] bg-[var(--term-accent)] px-1 font-mono text-[10px] font-bold text-[var(--term-bg)]">
                            {badge}
                          </span>
                        ) : null}
                      </span>
                      <span className="block truncate text-[10px] text-[var(--term-muted)]">
                        {row.meta}
                      </span>
                    </span>
                    {row.who ? (
                      <span className="hidden text-[10px] text-[var(--term-muted)] sm:inline">
                        {row.who}
                      </span>
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
      <figcaption
        aria-live="polite"
        className="mt-2 font-mono text-xs text-muted-foreground"
      >
        {status}
      </figcaption>
    </figure>
  )
}

function label(id: string) {
  const row = ROWS.find((r) => r.id === id)
  if (!row) return id
  return row.who ? `${row.title} (${row.who})` : row.title
}

function cy(i: number) {
  return i * ROW_H + ROW_H / 2
}

function v(lane: Lane, fromRow: number, toRow: number) {
  return `M ${LANE_X[lane]} ${cy(fromRow)} L ${LANE_X[lane]} ${cy(toRow)}`
}

function Node({ row, i }: { row: Row; i: number }) {
  const x = LANE_X[row.lane]
  const y = cy(i)
  const fill =
    row.kind === "off"
      ? "var(--term-bg)"
      : row.kind === "tree" || row.kind === "flash" || row.kind === "current"
        ? "var(--term-accent)"
        : "var(--term-text)"
  const stroke = row.kind === "off" ? "var(--term-muted)" : "var(--term-accent)"

  if (row.kind === "flash") {
    return (
      <path
        d={`M ${x} ${y - 5} L ${x + 5} ${y} L ${x} ${y + 5} L ${x - 5} ${y} Z`}
        fill={fill}
      />
    )
  }
  if (row.kind === "tree") {
    return (
      <rect
        x={x - 3.5}
        y={y - 3.5}
        width={7}
        height={7}
        transform={`rotate(45 ${x} ${y})`}
        fill={fill}
      />
    )
  }
  return (
    <circle
      cx={x}
      cy={y}
      r={row.kind === "current" ? 4.5 : 3.5}
      fill={fill}
      stroke={stroke}
      strokeWidth={row.kind === "off" ? 1.5 : 0}
    />
  )
}
