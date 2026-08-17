"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react"
import { Terminal, useTerminal } from "@wterm/react"
import "@wterm/react/css"

import {
  bootSequence,
  initialState,
  mousePress,
  paint,
  reduce,
  selectedLabel,
} from "@/lib/tui-demo"
import type { DemoState } from "@/lib/tui-demo"

export function TuiTerm() {
  const { ref, write, focus } = useTerminal()
  const stateRef = useRef<DemoState>(initialState())
  const sizeRef = useRef({ cols: 120, rows: 28 })
  const hitsRef = useRef(paint(120, 28, stateRef.current).hits)
  const [live, setLive] = useState("Working tree")
  const readyRef = useRef(false)

  const redraw = useCallback(() => {
    const { cols, rows } = sizeRef.current
    const drawn = paint(cols, rows, stateRef.current)
    hitsRef.current = drawn.hits
    write(drawn.ansi)
    setLive(selectedLabel(stateRef.current))
  }, [write])

  const apply = useCallback(
    (data: string) => {
      const next = reduce(
        stateRef.current,
        data,
        sizeRef.current,
        hitsRef.current
      )
      if (next === stateRef.current) return
      stateRef.current = next
      redraw()
      if (next.toast) {
        window.setTimeout(() => {
          if (stateRef.current.toast === next.toast) {
            stateRef.current = { ...stateRef.current, toast: null }
            redraw()
          }
        }, 2200)
      }
    },
    [redraw]
  )

  const onReady = useCallback(() => {
    readyRef.current = true
    write(bootSequence())
    redraw()
  }, [redraw, write])

  const onResize = useCallback(
    (cols: number, rows: number) => {
      sizeRef.current = { cols, rows }
      if (readyRef.current) redraw()
    },
    [redraw]
  )

  const onPointerDown = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (event.button !== 0) return
      const root = ref.current?.instance?.element
      const rowEl = root?.querySelector<HTMLElement>(
        ".term-row:not(.term-scrollback-row)"
      )
      if (!root || !rowEl) return
      const rect = rowEl.getBoundingClientRect()
      const { cols, rows } = sizeRef.current
      const charWidth = rect.width / cols
      const rowHeight = rowEl.getBoundingClientRect().height
      if (charWidth <= 0 || rowHeight <= 0) return
      const col = Math.max(
        1,
        Math.min(cols, Math.floor((event.clientX - rect.left) / charWidth) + 1)
      )
      const row = Math.max(
        1,
        Math.min(rows, Math.floor((event.clientY - rect.top) / rowHeight) + 1)
      )
      apply(mousePress(col, row))
      focus()
    },
    [apply, focus, ref]
  )

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return
      const root = ref.current?.instance?.element
      if (!root?.classList.contains("focused")) return
      event.preventDefault()
    }
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [ref])

  return (
    <div className="h-full" onMouseDown={onPointerDown}>
      <Terminal
        ref={ref}
        className="sf-tui h-full min-h-[36rem] w-full"
        cols={120}
        rows={40}
        autoResize
        cursorBlink={false}
        onReady={onReady}
        onResize={onResize}
        onData={apply}
        aria-label="Interactive sf-tui reconstruction. Select a row or use j and k to move."
      />
      <p className="sr-only" role="status" aria-live="polite">
        {live}
      </p>
    </div>
  )
}
