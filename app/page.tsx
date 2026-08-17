import {
  BotIcon,
  BracesIcon,
  GitCompareArrowsIcon,
  GitForkIcon,
  HistoryIcon,
  ShieldCheckIcon,
} from "lucide-react"

import { FeatureDemo } from "@/components/feature-demo"
import { InstallBlock } from "@/components/install-block"
import { RecordingDemo } from "@/components/recording-demo"
import { SiteHeader } from "@/components/site-header"

const FEATURES = [
  {
    id: "timetravel",
    eyebrow: "Restore everything",
    title: "Timetravel",
    body: "Restore the whole working tree to an earlier anchor. Speed4 shows what will change before it rewrites a file.",
    icon: HistoryIcon,
  },
  {
    id: "flashpoint",
    eyebrow: "Try another path",
    title: "Flashpoint",
    body: "Go back, try a different prompt, and keep both outcomes. The first changed turn after timetravel forks a new timeline automatically.",
    icon: GitForkIcon,
  },
  {
    id: "remnant",
    eyebrow: "Bring back one piece",
    title: "Remnant",
    body: "Pull one file or changed hunk from any anchor into the present without leaving your current timeline.",
    icon: BracesIcon,
  },
  {
    id: "diff",
    eyebrow: "See exactly what changed",
    title: "Diff",
    body: "Compare an anchor with its parent, another anchor, or the working tree as it is right now.",
    icon: GitCompareArrowsIcon,
  },
] as const

const GUARANTEES = [
  ["Automatic", "Hooks record changed agent turns for you."],
  [
    "One journey",
    "Codex, Claude Code, Cursor, and human edits share one rail.",
  ],
  ["Diff-gated", "No working-tree change means no empty anchor."],
] as const

export default function Page() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-20 focus:rounded-[4px] focus:bg-foreground focus:px-3 focus:py-2 focus:text-background"
      >
        Skip to content
      </a>
      <SiteHeader />

      <main id="main">
        <section id="top" className="overflow-hidden border-b">
          <div className="mx-auto grid max-w-[1160px] items-center gap-12 px-5 py-20 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:py-28">
            <div>
              <p className="font-mono text-[12px] font-semibold tracking-[0.08em] text-[var(--link)] uppercase">
                Speed4 · pronounced speed-force
              </p>
              <h1 className="mt-5 max-w-3xl font-mono text-[clamp(2.65rem,7vw,5.25rem)] leading-[0.98] font-normal tracking-[-0.055em] text-pretty">
                Record every change your coding agents make.
              </h1>
              <p className="mt-6 max-w-xl text-[1.08rem] leading-relaxed text-[var(--ink-soft)]">
                Every changed turn becomes an anchor you can inspect, compare,
                or restore—without creating commits or polluting your Git
                history.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#how"
                  className="inline-flex min-h-10 items-center rounded-[4px] bg-primary px-4 py-2 font-mono text-[13px] font-bold text-primary-foreground transition-transform active:scale-[0.96]"
                >
                  See how it records
                </a>
                <a
                  href="#setup"
                  className="inline-flex min-h-10 items-center rounded-[4px] border px-4 py-2 font-mono text-[13px] font-semibold text-[var(--ink-soft)] hover:border-[var(--link)] hover:text-[var(--link)]"
                >
                  Set up Speed4
                </a>
              </div>
            </div>

            <div className="hero-grid relative rounded-[8px] border p-3 shadow-[0_24px_80px_-32px_oklch(0_0_0/0.85)] sm:p-5">
              <div className="relative z-1">
                <RecordingDemo compact />
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="scroll-mt-20 border-b">
          <div className="mx-auto max-w-[1160px] px-5 py-20 sm:py-28">
            <div className="grid items-end gap-8 lg:grid-cols-2">
              <div>
                <p className="section-label">How it works</p>
                <h2 className="section-title mt-4">
                  Every speedster leaves an anchor.
                </h2>
              </div>
              <p className="max-w-xl text-[1.02rem] leading-relaxed text-muted-foreground lg:justify-self-end">
                Run <code className="text-foreground">sf setup</code> and choose
                the agents you use. Speed4 registers them as speedsters, then
                records the working tree before and after every turn. The human
                prompt becomes the anchor title.
              </p>
            </div>

            <div className="mt-12">
              <RecordingDemo />
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {GUARANTEES.map(([title, body]) => (
                <article key={title} className="bg-card p-5">
                  <p className="font-mono text-[12px] font-bold text-[var(--link)]">
                    {title}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-20 border-b">
          <div className="mx-auto max-w-[1160px] px-5 py-20 sm:py-28">
            <div className="max-w-2xl">
              <p className="section-label">Four ways through the journey</p>
              <h2 className="section-title mt-4">
                Every anchor is somewhere you can return to.
              </h2>
              <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">
                Restore the whole project, explore another outcome, recover one
                piece, or compare any two moments.
              </p>
            </div>

            <div className="mt-16 space-y-24 sm:space-y-32">
              {FEATURES.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <article
                    key={feature.id}
                    id={feature.id}
                    className="grid scroll-mt-24 items-center gap-10 lg:grid-cols-2 lg:gap-20"
                  >
                    <div className={index % 2 ? "lg:order-2" : undefined}>
                      <div className="flex size-9 items-center justify-center rounded-[4px] bg-[#ffc79914] text-[var(--link)]">
                        <Icon
                          aria-hidden="true"
                          className="size-4.5"
                          strokeWidth={2}
                        />
                      </div>
                      <p className="section-label mt-5">{feature.eyebrow}</p>
                      <h3 className="mt-3 font-mono text-[clamp(2rem,5vw,3.7rem)] leading-none font-normal tracking-[-0.05em]">
                        {feature.title}
                      </h3>
                      <p className="mt-5 max-w-md text-[1.02rem] leading-relaxed text-muted-foreground">
                        {feature.body}
                      </p>
                    </div>
                    <div className={index % 2 ? "lg:order-1" : undefined}>
                      <FeatureDemo kind={feature.id} />
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <section id="clean-git" className="scroll-mt-20 border-b bg-card">
          <div className="mx-auto grid max-w-[1160px] items-center gap-12 px-5 py-20 sm:py-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div>
              <div className="flex size-9 items-center justify-center rounded-[4px] bg-[#99ffe414] text-[#99ffe4]">
                <ShieldCheckIcon
                  aria-hidden="true"
                  className="size-4.5"
                  strokeWidth={2}
                />
              </div>
              <p className="section-label mt-5">No Git pollution</p>
              <h2 className="section-title mt-4">
                Git records decisions. Speed4 records everything between them.
              </h2>
              <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">
                Speed4 never writes to your project&apos;s{" "}
                <code className="text-foreground">.git</code>. Anchors live
                separately in <code className="text-foreground">.sf/store</code>
                , so your commits, branches, and tags stay intentional and
                clean.
              </p>
            </div>

            <div
              className="clean-store"
              aria-label="Speed4 stores anchors separately from Git"
            >
              <div className="clean-store__row">
                <div>
                  <p className="clean-store__path">.git/</p>
                  <p className="clean-store__meta">Your project history</p>
                </div>
                <span className="clean-store__status clean-store__status--clean">
                  untouched
                </span>
              </div>
              <div className="clean-store__row clean-store__row--speed4">
                <div>
                  <p className="clean-store__path">.sf/store/</p>
                  <p className="clean-store__meta">
                    Speed4&apos;s local journey
                  </p>
                </div>
                <span className="clean-store__status">+1 anchor</span>
              </div>
              <div className="clean-store__footer">
                <BotIcon
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={1.5}
                />
                <span>No automatic commits, branches, or tags.</span>
              </div>
            </div>
          </div>
        </section>

        <section id="setup" className="scroll-mt-20 px-5 py-16 sm:py-24">
          <div className="mx-auto max-w-[1160px] rounded-[8px] border bg-card px-5 py-14 text-center sm:px-12 sm:py-16">
            <p className="section-label">Start recording</p>
            <h2 className="section-title mx-auto mt-4 max-w-2xl">
              Turn your agents into speedsters.
            </h2>
            <p className="mx-auto mt-5 max-w-xl leading-relaxed text-muted-foreground">
              Install the <code className="text-foreground">sf</code> binary,
              run setup, and choose the coding agents you want Speed4 to record.
            </p>
            <div className="mx-auto mt-8 max-w-2xl text-left">
              <InstallBlock />
            </div>
            <div className="mx-auto mt-5 flex max-w-lg flex-wrap justify-center gap-2 font-mono text-[11px] text-muted-foreground">
              <span className="agent-pill">Codex</span>
              <span className="agent-pill">Claude Code</span>
              <span className="agent-pill">Cursor</span>
              <span className="agent-pill">Grok Build</span>
            </div>
            <p className="mt-5 font-mono text-[12px] text-muted-foreground">
              Source install · Apache-2.0 · runs locally
            </p>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1160px] flex-col gap-2 px-5 py-8 font-mono text-[13px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>Speed4 · pronounced speed-force</p>
        <a
          href="https://github.com/manfad/speed4"
          className="hover:text-[var(--link)]"
        >
          View Speed4 on GitHub
        </a>
      </footer>
    </>
  )
}
