/** Canned sf-tui for the promo shot. Marks and layout follow the real TUI. */

export const PALETTE = {
  bg: "#101010",
  fg: "#ffffff",
  dim: "#838383",
  muted: "#666666",
  accent: "#ffc799",
  selectionBg: "#45382e",
  selectionBgIdle: "#2d2d2d",
  pairBg: "#28221e",
  added: "#5ecc71",
  removed: "#ff6762",
  rule: "#3b3b3b",
} as const

export const glyph = {
  bolt: "⚡",
  tip: "●",
  past: "·",
  offPath: "⑂",
  cursor: "❯",
  workspace: "◆",
} as const

export type Pane = "anchors" | "diff" | "files"

export type Selectable = { kind: "workspace" } | { kind: "anchor"; id: string }

export interface Anchor {
  id: string
  title: string
  mark: string
  meta: string
  flashpoint?: boolean
  offPath?: boolean
}

export interface DemoFile {
  path: string
  flag: "M" | "A"
  hunks: { path: string; lines: Line[] }[]
}

export interface Line {
  kind: "ctx" | "add" | "del" | "file"
  text: string
}

export interface DemoState {
  cursor: number
  focus: Pane
  file: number
  showLeft: boolean
  showRight: boolean
  help: boolean
  toast: string | null
  compare: number | null
}

interface VisualRow {
  y: number
  h: number
  target: Selectable | { kind: "header" } | { kind: "file"; index: number }
}

const ANCHORS: Anchor[] = [
  {
    id: "f1739a29",
    title: "clarify remnant copy",
    mark: glyph.tip,
    meta: "f1739a29 · current",
  },
  {
    id: "c8e4f01a",
    title: "compare across timelines",
    mark: glyph.bolt,
    meta: "flashpoint · 38m",
    flashpoint: true,
  },
  {
    id: "91b2aa10",
    title: "build the first rail",
    mark: glyph.offPath,
    meta: "off-path · 2h",
    offPath: true,
  },
  {
    id: "a99591aa",
    title: "start recording this project",
    mark: glyph.past,
    meta: "a99591aa · 2h",
    offPath: true,
  },
]

const FILES: DemoFile[] = [
  {
    path: "promo/app/page.tsx",
    flag: "M",
    hunks: [
      {
        path: "promo/app/page.tsx",
        lines: [
          { kind: "file", text: "── promo/app/page.tsx" },
          { kind: "del", text: "42 -  md:grid md:grid-cols-2" },
          { kind: "add", text: "42 +  record every agent turn" },
          { kind: "ctx", text: "43   <InstallBlock compact />" },
        ],
      },
    ],
  },
  {
    path: "promo/components/tui-frame.tsx",
    flag: "M",
    hunks: [
      {
        path: "promo/components/tui-frame.tsx",
        lines: [
          { kind: "file", text: "── promo/components/tui-frame.tsx" },
          { kind: "del", text: " 4 -  text-[10px] max-w-xl" },
          { kind: "add", text: " 4 +  interactive wterm reconstruction" },
          { kind: "ctx", text: " 5   rail · diff · files" },
        ],
      },
    ],
  },
  {
    path: "promo/components/rail.tsx",
    flag: "A",
    hunks: [
      {
        path: "promo/components/rail.tsx",
        lines: [
          { kind: "file", text: "── promo/components/rail.tsx" },
          { kind: "add", text: " 1 +  export function Rail()" },
          { kind: "add", text: " 2 +    see every anchor; compare any two" },
        ],
      },
    ],
  },
  {
    path: "cli/src/lib.rs",
    flag: "M",
    hunks: [
      {
        path: "cli/src/lib.rs",
        lines: [
          { kind: "file", text: "── cli/src/lib.rs" },
          { kind: "ctx", text: "18   pub fn setup() -> Result<()>" },
          { kind: "ctx", text: "19   pub fn hook(kind: Hook) -> Result<()>" },
        ],
      },
    ],
  },
]

const SELECTABLES: Selectable[] = [
  { kind: "workspace" },
  ...ANCHORS.map((a) => ({ kind: "anchor" as const, id: a.id })),
]

export function initialState(): DemoState {
  return {
    cursor: 0,
    focus: "anchors",
    file: 0,
    showLeft: true,
    showRight: true,
    help: false,
    toast: null,
    compare: null,
  }
}

export function selectedLabel(state: DemoState): string {
  const item = SELECTABLES[state.cursor]
  if (!item || item.kind === "workspace") return "Working tree"
  return ANCHORS.find((a) => a.id === item.id)?.title ?? "Working tree"
}

export function geometry(cols: number, rows: number, state: DemoState) {
  const inner = Math.max(1, cols - 2)
  let showLeft = state.showLeft
  let showRight = state.showRight
  let leftWidth = 0
  let rightWidth = 0
  let centreWidth = inner

  for (;;) {
    const desired = Math.min(34, Math.floor(inner / 3))
    leftWidth = showLeft ? desired : 0
    rightWidth = showRight ? desired : 0
    const rules = (showLeft ? 1 : 0) + (showRight ? 1 : 0)
    centreWidth = inner - leftWidth - rightWidth - rules
    if (centreWidth >= 40) break
    if (showRight) showRight = false
    else if (showLeft) showLeft = false
    else {
      centreWidth = inner
      break
    }
  }

  return {
    inner,
    bodyHeight: Math.max(1, rows - 5),
    leftWidth,
    centreWidth,
    rightWidth,
    showLeft,
    showRight,
  }
}

interface Cell {
  ch: string
  fg: string
  bg: string
  bold: boolean
}

class Screen {
  readonly cols: number
  readonly rows: number
  private readonly cells: Cell[]
  hits: VisualRow[] = []

  constructor(cols: number, rows: number) {
    this.cols = cols
    this.rows = rows
    this.cells = Array.from({ length: cols * rows }, () => ({
      ch: " ",
      fg: PALETTE.fg,
      bg: PALETTE.bg,
      bold: false,
    }))
  }

  at(x: number, y: number): Cell | null {
    if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return null
    return this.cells[y * this.cols + x]!
  }

  put(
    x: number,
    y: number,
    text: string,
    style: { fg?: string; bg?: string; bold?: boolean } = {},
    room = this.cols - x
  ) {
    let col = x
    const limit = Math.min(this.cols, x + Math.max(0, room))
    for (const ch of text) {
      const wide = cellWidth(ch)
      if (col + wide > limit) break
      const cell = this.at(col, y)
      if (!cell) break
      cell.ch = ch
      cell.fg = style.fg ?? PALETTE.fg
      cell.bg = style.bg ?? PALETTE.bg
      cell.bold = style.bold ?? false
      if (wide === 2) {
        const next = this.at(col + 1, y)
        if (next) {
          next.ch = ""
          next.fg = cell.fg
          next.bg = cell.bg
          next.bold = cell.bold
        }
      }
      col += wide
    }
    return col
  }

  fill(x: number, y: number, w: number, h: number, bg: string) {
    for (let row = y; row < y + h; row++) {
      for (let col = x; col < x + w; col++) {
        const cell = this.at(col, row)
        if (cell) cell.bg = bg
      }
    }
  }

  hline(x: number, y: number, w: number, ch = "─", fg = PALETTE.rule) {
    this.put(x, y, ch.repeat(Math.max(0, w)), { fg })
  }

  toAnsi(): string {
    const parts: string[] = ["\x1b[?2026h\x1b[H\x1b[2J"]
    let last = ""
    for (let y = 0; y < this.rows; y++) {
      parts.push(`\x1b[${y + 1};1H`)
      last = ""
      for (let x = 0; x < this.cols; x++) {
        const cell = this.at(x, y)!
        if (cell.ch === "") continue
        const key = `${cell.fg}|${cell.bg}|${cell.bold}`
        if (key !== last) {
          parts.push(
            `\x1b[0m${cell.bold ? "\x1b[1m" : ""}${rgb(38, cell.fg)}${rgb(48, cell.bg)}`
          )
          last = key
        }
        parts.push(cell.ch)
      }
    }
    parts.push("\x1b[0m\x1b[?25l\x1b[?2026l")
    return parts.join("")
  }
}

function rgb(kind: 38 | 48, hex: string): string {
  const n = hex.replace("#", "")
  const r = Number.parseInt(n.slice(0, 2), 16)
  const g = Number.parseInt(n.slice(2, 4), 16)
  const b = Number.parseInt(n.slice(4, 6), 16)
  return `\x1b[${kind};2;${r};${g};${b}m`
}

function cellWidth(ch: string): number {
  const cp = ch.codePointAt(0) ?? 0
  return cp === 0x26a1 ||
    (cp >= 0x1f300 && cp <= 0x1faff) ||
    (cp >= 0x2e80 && cp <= 0xa4cf)
    ? 2
    : 1
}

function textCols(s: string): number {
  let n = 0
  for (const ch of s) n += cellWidth(ch)
  return n
}

function fit(s: string, room: number): string {
  if (textCols(s) <= room) return s
  if (room <= 1) return room === 1 ? "…" : ""
  let out = ""
  let n = 0
  for (const ch of s) {
    const w = cellWidth(ch)
    if (n + w > room - 1) break
    out += ch
    n += w
  }
  return `${out}…`
}

export function bootSequence(): string {
  return "\x1b[?1049h\x1b[?25l\x1b[?7l"
}

export function mousePress(col: number, row: number): string {
  return `\x1b[<0;${col};${row}M`
}

export function paint(
  cols: number,
  rows: number,
  state: DemoState
): { ansi: string; hits: VisualRow[] } {
  const screen = new Screen(Math.max(20, cols), Math.max(10, rows))
  const geo = geometry(screen.cols, screen.rows, state)
  const {
    inner,
    bodyHeight,
    leftWidth,
    centreWidth,
    rightWidth,
    showLeft,
    showRight,
  } = geo

  screen.hline(0, 0, screen.cols, "─")
  screen.put(0, 0, "┌", { fg: PALETTE.rule })
  screen.put(screen.cols - 1, 0, "┐", { fg: PALETTE.rule })
  for (let y = 1; y < screen.rows - 1; y++) {
    screen.put(0, y, "│", { fg: PALETTE.rule })
    screen.put(screen.cols - 1, y, "│", { fg: PALETTE.rule })
  }
  screen.hline(0, screen.rows - 1, screen.cols, "─")
  screen.put(0, screen.rows - 1, "└", { fg: PALETTE.rule })
  screen.put(screen.cols - 1, screen.rows - 1, "┘", { fg: PALETTE.rule })

  const brand = `${glyph.bolt} speed4 · speed4`
  const summary = summaryFor(state)
  screen.put(2, 1, brand, { fg: PALETTE.accent })
  const summaryRoom = Math.max(0, inner - textCols(brand) - 3)
  const shown = fit(summary, summaryRoom)
  const summaryX = Math.max(
    2 + textCols(brand) + 1,
    screen.cols - 2 - textCols(shown)
  )
  screen.put(summaryX, 1, shown, { fg: PALETTE.dim })
  screen.hline(1, 2, inner)

  const bodyY = 3
  let x = 1
  if (showLeft) {
    paintAnchors(screen, x, bodyY, leftWidth, bodyHeight, state)
    x += leftWidth
    for (let y = 0; y < bodyHeight; y++)
      screen.put(x, bodyY + y, "│", { fg: PALETTE.rule })
    x += 1
  }

  paintCentre(screen, x, bodyY, centreWidth, bodyHeight, state)
  x += centreWidth

  if (showRight) {
    for (let y = 0; y < bodyHeight; y++)
      screen.put(x, bodyY + y, "│", { fg: PALETTE.rule })
    x += 1
    paintFiles(screen, x, bodyY, rightWidth, bodyHeight, state)
  }

  const status = state.toast ?? statusFor(state)
  screen.put(2, screen.rows - 2, fit(status, inner - 2), {
    fg: state.toast ? PALETTE.accent : PALETTE.dim,
  })

  if (state.help) paintHelp(screen)

  return { ansi: screen.toAnsi(), hits: screen.hits }
}

function summaryFor(state: DemoState): string {
  const item = SELECTABLES[state.cursor]
  if (!item || item.kind === "workspace")
    return "working tree · +12 −3 · 4 files"
  const anchor = ANCHORS.find((a) => a.id === item.id)
  return anchor ? `${anchor.id} · sealed` : ""
}

function statusFor(state: DemoState): string {
  if (state.compare !== null)
    return "compare: A set; move to B    c compare   esc cancel"
  if (state.focus === "anchors") {
    return "j/k select   enter view   c compare   t ⚡ timetravel   ? help   q quit"
  }
  if (state.focus === "diff") {
    return "j/k scroll   v file   b blame   r refresh   ? help"
  }
  return "j/k move   enter filter/fold   v file view   [ ] sidebars   ? help"
}

function paintAnchors(
  screen: Screen,
  x: number,
  y: number,
  w: number,
  h: number,
  state: DemoState
) {
  const room = w - 1
  screen.put(x + 1, y, fit(`Anchors (${ANCHORS.length})`, room), {
    fg: PALETTE.accent,
  })

  let row = y + 2
  row = paintSelectable(
    screen,
    x,
    row,
    w,
    h,
    y,
    state,
    0,
    glyph.workspace,
    PALETTE.accent,
    "Working tree",
    "4 changed files",
    { kind: "workspace" }
  )

  row += 1
  if (row < y + h) {
    screen.put(x + 1, row, fit("grok · 2 turns · 1h", room), {
      fg: PALETTE.dim,
    })
    row += 1
  }

  row = paintSelectable(
    screen,
    x,
    row,
    w,
    h,
    y,
    state,
    1,
    ANCHORS[0]!.mark,
    PALETTE.fg,
    ANCHORS[0]!.title,
    ANCHORS[0]!.meta,
    { kind: "anchor", id: ANCHORS[0]!.id }
  )
  row = paintSelectable(
    screen,
    x,
    row,
    w,
    h,
    y,
    state,
    2,
    ANCHORS[1]!.mark,
    PALETTE.accent,
    ANCHORS[1]!.title,
    ANCHORS[1]!.meta,
    { kind: "anchor", id: ANCHORS[1]!.id }
  )

  if (row < y + h) {
    screen.put(x + 1, row, fit("timeline #1", room), { fg: PALETTE.muted })
    row += 1
  }

  row = paintSelectable(
    screen,
    x,
    row,
    w,
    h,
    y,
    state,
    3,
    ANCHORS[2]!.mark,
    PALETTE.muted,
    ANCHORS[2]!.title,
    ANCHORS[2]!.meta,
    { kind: "anchor", id: ANCHORS[2]!.id },
    true
  )
  paintSelectable(
    screen,
    x,
    row,
    w,
    h,
    y,
    state,
    4,
    ANCHORS[3]!.mark,
    PALETTE.muted,
    ANCHORS[3]!.title,
    ANCHORS[3]!.meta,
    { kind: "anchor", id: ANCHORS[3]!.id },
    true
  )
}

function paintSelectable(
  screen: Screen,
  x: number,
  y: number,
  w: number,
  h: number,
  bodyY: number,
  state: DemoState,
  index: number,
  mark: string,
  markColor: string,
  title: string,
  meta: string,
  target: Selectable,
  muted = false
): number {
  if (y + 1 >= bodyY + h) return y
  const selected = state.cursor === index
  const focused = state.focus === "anchors"
  const inPair = state.compare === index
  const bg = selected
    ? focused
      ? PALETTE.selectionBg
      : PALETTE.selectionBgIdle
    : inPair
      ? PALETTE.pairBg
      : PALETTE.bg
  screen.fill(x, y, w, 2, bg)
  const caret = selected ? glyph.cursor : " "
  const titleColor = muted ? PALETTE.muted : PALETTE.fg
  const metaColor = muted ? PALETTE.muted : PALETTE.dim
  const caretColor = focused && selected ? PALETTE.accent : PALETTE.muted
  screen.put(
    x + 1,
    y,
    `${caret} ${mark} ${title}`,
    { fg: titleColor, bg },
    w - 1
  )
  screen.put(x + 1, y, caret, { fg: caretColor, bg })
  screen.put(x + 1 + 2, y, mark, { fg: muted ? PALETTE.muted : markColor, bg })
  screen.put(x + 1 + 4, y + 1, fit(meta, w - 5), { fg: metaColor, bg })
  screen.hits.push({ y, h: 2, target })
  return y + 2
}

function paintCentre(
  screen: Screen,
  x: number,
  y: number,
  w: number,
  h: number,
  state: DemoState
) {
  const item = SELECTABLES[state.cursor]
  const file = FILES[state.file] ?? FILES[0]!
  if (!item || item.kind === "workspace") {
    screen.put(x + 1, y, fit("Working tree", w - 2), { fg: PALETTE.accent })
    screen.put(x + 1, y + 1, fit("unrecorded · +12 −3 · 4 files", w - 2), {
      fg: PALETTE.dim,
    })
    paintHunks(screen, x, y + 3, w, h - 3, file)
    return
  }
  const anchor = ANCHORS.find((a) => a.id === item.id)
  if (!anchor) return
  screen.put(x + 1, y, fit(anchor.title, w - 2), { fg: PALETTE.accent })
  screen.put(x + 1, y + 1, fit(`${anchor.meta} · post`, w - 2), {
    fg: PALETTE.dim,
  })
  if (anchor.flashpoint) {
    screen.put(
      x + 1,
      y + 3,
      fit("This flashpoint starts timeline #2.", w - 2),
      {
        fg: PALETTE.accent,
      }
    )
    screen.put(x + 1, y + 4, fit("It forks from timeline #1.", w - 2), {
      fg: PALETTE.dim,
    })
    return
  }
  if (anchor.offPath) {
    screen.put(
      x + 1,
      y + 3,
      fit("Not on the timeline containing current.", w - 2),
      {
        fg: PALETTE.muted,
      }
    )
    screen.put(
      x + 1,
      y + 4,
      fit("It stays on the rail for comparison.", w - 2),
      {
        fg: PALETTE.dim,
      }
    )
    return
  }
  paintHunks(screen, x, y + 3, w, h - 3, file)
}

function paintHunks(
  screen: Screen,
  x: number,
  y: number,
  w: number,
  h: number,
  file: DemoFile
) {
  let row = y
  for (const hunk of file.hunks) {
    if (row >= y + h) return
    for (const line of hunk.lines) {
      if (row >= y + h) return
      const fg =
        line.kind === "add"
          ? PALETTE.added
          : line.kind === "del"
            ? PALETTE.removed
            : PALETTE.dim
      screen.put(x + 1, row, fit(line.text, w - 2), { fg })
      row += 1
    }
    row += 1
  }
}

function paintFiles(
  screen: Screen,
  x: number,
  y: number,
  w: number,
  h: number,
  state: DemoState
) {
  screen.put(x + 1, y, fit(`All files (${FILES.length})`, w - 2), {
    fg: PALETTE.fg,
  })
  let row = y + 2
  let lastDir = ""
  FILES.forEach((file, index) => {
    const slash = file.path.lastIndexOf("/")
    const dir = slash === -1 ? "" : file.path.slice(0, slash + 1)
    const name = slash === -1 ? file.path : file.path.slice(slash + 1)
    if (dir !== lastDir) {
      if (row >= y + h) return
      screen.put(x + 1, row, fit(`▾ ${dir}`, w - 2), { fg: PALETTE.dim })
      row += 1
      lastDir = dir
    }
    if (row >= y + h) return
    const selected = state.file === index
    const bg =
      selected && state.focus === "files"
        ? PALETTE.selectionBg
        : selected
          ? PALETTE.selectionBgIdle
          : PALETTE.bg
    if (selected) screen.fill(x, row, w, 1, bg)
    screen.put(x + 1, row, fit(`  ${file.flag} ${name}`, w - 2), {
      fg: selected ? PALETTE.fg : PALETTE.dim,
      bg,
    })
    screen.hits.push({ y: row, h: 1, target: { kind: "file", index } })
    row += 1
  })
}

function paintHelp(screen: Screen) {
  const lines = [
    "anywhere",
    "  tab pane   [ ] sidebars   ? help   q quit",
    "anchors",
    "  j/k move   enter view   c compare",
    "  t ⚡ timetravel   select a row",
    "files",
    "  j/k move   enter open",
  ]
  const w = Math.min(48, screen.cols - 6)
  const h = lines.length + 2
  const x = Math.max(2, Math.floor((screen.cols - w) / 2))
  const y = Math.max(2, Math.floor((screen.rows - h) / 2))
  screen.fill(x, y, w, h, PALETTE.bg)
  screen.hline(x, y, w, "─")
  screen.hline(x, y + h - 1, w, "─")
  for (let i = 0; i < h; i++) {
    screen.put(x, y + i, "│", { fg: PALETTE.rule })
    screen.put(x + w - 1, y + i, "│", { fg: PALETTE.rule })
  }
  screen.put(x, y, "┌", { fg: PALETTE.rule })
  screen.put(x + w - 1, y, "┐", { fg: PALETTE.rule })
  screen.put(x, y + h - 1, "└", { fg: PALETTE.rule })
  screen.put(x + w - 1, y + h - 1, "┘", { fg: PALETTE.rule })
  screen.put(x + 2, y, " help ", { fg: PALETTE.accent })
  lines.forEach((line, i) => {
    const fg = line.startsWith("  ") ? PALETTE.dim : PALETTE.accent
    screen.put(x + 2, y + 1 + i, fit(line, w - 4), { fg })
  })
}

export function reduce(
  state: DemoState,
  input: string,
  size: { cols: number; rows: number },
  painted: VisualRow[]
): DemoState {
  const mouse = parseMouse(input)
  if (mouse) return reduceMouse(state, mouse, size, painted)

  if (state.help) {
    if (input === "?" || input === "\x1b" || input === "q")
      return { ...state, help: false, toast: null }
    return state
  }

  if (input === "q")
    return toast(state, "This is a reconstruction. q does not close the page.")
  if (input === "?") return { ...state, help: true, toast: null }
  if (input === "t")
    return toast(
      state,
      "Install sf to timetravel. This reconstruction cannot change files."
    )
  if (input === "a")
    return toast(state, "Install sf to seal the working tree as an anchor.")
  if (input === "\t") {
    const order: Pane[] = ["anchors", "diff", "files"]
    const i = order.indexOf(state.focus)
    return { ...state, focus: order[(i + 1) % order.length]!, toast: null }
  }
  if (input === "[") return { ...state, showLeft: !state.showLeft, toast: null }
  if (input === "]")
    return { ...state, showRight: !state.showRight, toast: null }
  if (input === "c") {
    if (state.compare === null)
      return { ...state, compare: state.cursor, toast: null }
    return {
      ...state,
      compare: null,
      toast: "Comparison set. Install sf to open the diff.",
    }
  }
  if (input === "\x1b")
    return { ...state, compare: null, help: false, toast: null }

  if (state.focus === "files") {
    if (input === "j" || input === "\x1b[B") {
      return {
        ...state,
        file: Math.min(FILES.length - 1, state.file + 1),
        toast: null,
      }
    }
    if (input === "k" || input === "\x1b[A") {
      return { ...state, file: Math.max(0, state.file - 1), toast: null }
    }
    if (input === "g") return { ...state, file: 0, toast: null }
    if (input === "G") return { ...state, file: FILES.length - 1, toast: null }
    return state
  }

  if (input === "j" || input === "\x1b[B") {
    return {
      ...state,
      cursor: Math.min(SELECTABLES.length - 1, state.cursor + 1),
      toast: null,
    }
  }
  if (input === "k" || input === "\x1b[A") {
    return { ...state, cursor: Math.max(0, state.cursor - 1), toast: null }
  }
  if (input === "g") return { ...state, cursor: 0, toast: null }
  if (input === "G")
    return { ...state, cursor: SELECTABLES.length - 1, toast: null }
  if (input === "\r") {
    const item = SELECTABLES[state.cursor]
    if (item?.kind === "workspace")
      return toast(state, "Working tree: 4 files are not yet anchored.")
    const title =
      item && item.kind === "anchor"
        ? ANCHORS.find((a) => a.id === item.id)?.title
        : null
    return title ? toast(state, `Viewing: ${title}`) : state
  }
  return state
}

function toast(state: DemoState, text: string): DemoState {
  return { ...state, toast: text }
}

function parseMouse(
  input: string
): { col: number; row: number; release: boolean } | null {
  const match = /^\x1b\[<(\d+);(\d+);(\d+)([Mm])$/.exec(input)
  if (!match) return null
  const btn = Number(match[1])
  if (btn !== 0) return null
  return {
    col: Number(match[2]),
    row: Number(match[3]),
    release: match[4] === "m",
  }
}

function reduceMouse(
  state: DemoState,
  mouse: { col: number; row: number; release: boolean },
  size: { cols: number; rows: number },
  painted: VisualRow[]
): DemoState {
  if (mouse.release) return state
  if (state.help) return { ...state, help: false, toast: null }

  const geo = geometry(size.cols, size.rows, state)
  const x = mouse.col - 1
  const y = mouse.row - 1
  let paneX = 1
  if (geo.showLeft) {
    if (x >= paneX && x < paneX + geo.leftWidth) {
      const hit = painted.find(
        (row) => y >= row.y && y < row.y + row.h && row.target.kind !== "file"
      )
      if (hit && hit.target.kind === "workspace") {
        return { ...state, focus: "anchors", cursor: 0, toast: null }
      }
      if (hit && hit.target.kind === "anchor") {
        const id = hit.target.id
        const cursor = SELECTABLES.findIndex(
          (s) => s.kind === "anchor" && s.id === id
        )
        if (cursor >= 0)
          return { ...state, focus: "anchors", cursor, toast: null }
      }
      return { ...state, focus: "anchors", toast: null }
    }
    paneX += geo.leftWidth + 1
  }
  if (x >= paneX && x < paneX + geo.centreWidth) {
    return { ...state, focus: "diff", toast: null }
  }
  paneX += geo.centreWidth
  if (geo.showRight) {
    paneX += 1
    if (x >= paneX && x < paneX + geo.rightWidth) {
      const hit = painted.find(
        (row) => y >= row.y && y < row.y + row.h && row.target.kind === "file"
      )
      if (hit && hit.target.kind === "file") {
        return { ...state, focus: "files", file: hit.target.index, toast: null }
      }
      return { ...state, focus: "files", toast: null }
    }
  }
  return state
}
