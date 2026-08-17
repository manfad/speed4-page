"use client"

import { useEffect, useState } from "react"
import { PlayIcon, RotateCcwIcon } from "lucide-react"

import { CodexExec } from "@/components/brainless/codex/codex-exec"
import { CodexMessage } from "@/components/brainless/codex/codex-message"
import { CodexWorking } from "@/components/brainless/codex/codex-working"
import { Button } from "@/components/ui/button"
import { ReleaseCard } from "@/components/release-card"
import { cn } from "@/lib/utils"

const STEP_DELAYS = [
  [1, 500],
  [2, 1100],
  [3, 1800],
  [4, 2500],
  [5, 4700],
] as const

export function RecordingDemo({ compact = false }: { compact?: boolean }) {
  const [phase, setPhase] = useState(5)
  const [playing, setPlaying] = useState(false)
  const [played, setPlayed] = useState(false)

  useEffect(() => {
    if (!playing) return

    const timers = STEP_DELAYS.map(([nextPhase, delay]) =>
      window.setTimeout(() => {
        setPhase(nextPhase)
        if (nextPhase === 5) setPlaying(false)
      }, delay)
    )

    return () => timers.forEach(window.clearTimeout)
  }, [playing])

  function play() {
    if (playing) return

    setPlayed(true)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase(5)
      return
    }

    setPhase(0)
    setPlaying(true)
  }

  return (
    <figure
      className={cn("recording-demo", compact && "recording-demo--compact")}
    >
      <div className="recording-demo__bar">
        <div className="recording-demo__lights" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="recording-demo__title">speed4 · live recording</span>
        <Button
          type="button"
          onClick={play}
          disabled={playing}
          variant="outline"
          size="sm"
          className="ml-auto"
        >
          {played ? (
            <RotateCcwIcon data-icon="inline-start" aria-hidden="true" />
          ) : (
            <PlayIcon data-icon="inline-start" aria-hidden="true" />
          )}
          {playing ? "Agent working…" : played ? "Replay demo" : "Play demo"}
        </Button>
      </div>

      <div
        className={cn(
          "agent-build-demo",
          compact && "agent-build-demo--compact",
          played && "has-played"
        )}
      >
        <section
          className="agent-build-demo__terminal"
          aria-label="Codex agent session"
        >
          <div className="agent-build-demo__terminal-heading">
            <span>OpenAI Codex</span>
            <span>~/speed4/promo</span>
          </div>

          <div className="agent-build-demo__steps">
            <CodexMessage role="user">
              Add a release status card to the dashboard
            </CodexMessage>

            {phase >= 1 ? (
              <div className="agent-build-demo__step">
                <CodexMessage>
                  I&apos;ll add the card, place it on the dashboard, then verify
                  the build.
                </CodexMessage>
              </div>
            ) : null}

            {phase >= 2 ? (
              <div className="agent-build-demo__step">
                <CodexExec command="Read app/page.tsx" />
              </div>
            ) : null}

            {phase >= 3 ? (
              <div className="agent-build-demo__step">
                <CodexExec
                  command="Edited components/release-card.tsx"
                  result="(+46 −0)"
                />
                <CodexExec command="Edited app/page.tsx" result="(+2 −0)" />
              </div>
            ) : null}

            {phase === 4 ? (
              <div className="agent-build-demo__step">
                <CodexWorking label="Running pnpm build" />
              </div>
            ) : null}

            {phase >= 5 ? (
              <div className="agent-build-demo__step">
                <CodexExec
                  command="Ran pnpm build"
                  result="→ passed"
                  status="ok"
                />
              </div>
            ) : null}
          </div>
        </section>

        <section
          className="agent-build-demo__preview"
          aria-label="Live component preview"
        >
          <div className="agent-build-demo__preview-heading">
            <span>PREVIEW</span>
            <span>{phase >= 5 ? "Build passed" : "Waiting for build"}</span>
          </div>

          <div className="agent-build-demo__canvas">
            {phase >= 5 ? (
              <div className="agent-build-demo__component">
                <ReleaseCard />
              </div>
            ) : (
              <div className="agent-build-demo__placeholder">
                <span />
                <p>The new component will appear here.</p>
              </div>
            )}
          </div>

          <div className="agent-build-demo__anchors">
            <p className="agent-build-demo__anchors-title">SF-TUI · ANCHORS</p>
            {phase >= 5 ? (
              <div className="recording-demo__anchor recording-demo__anchor--new agent-build-demo__new-anchor">
                <span className="recording-demo__bolt">⚡</span>
                <span>
                  <strong>Add a release status card</strong>
                  <small>codex · current · just now</small>
                </span>
              </div>
            ) : null}
            <div className="recording-demo__anchor">
              <span className="agent-mark agent-mark--claude">C</span>
              <span>
                <strong>Build the dashboard shell</strong>
                <small>claude-code · 9m</small>
              </span>
            </div>
            <div className="recording-demo__anchor">
              <span className="agent-mark agent-mark--cursor">↗</span>
              <span>
                <strong>Fix mobile navigation</strong>
                <small>cursor · 18m</small>
              </span>
            </div>
          </div>
        </section>

        <div className="recording-demo__result">
          <span>
            <code>.sf/store</code>{" "}
            <b>{phase >= 5 ? "+1 anchor" : "watching"}</b>
          </span>
          <span>
            <code>.git</code> <b>untouched</b>
          </span>
        </div>

        <span className="sr-only" role="status" aria-live="polite">
          {played && phase >= 5
            ? "Build passed. The release status card appeared and Speed4 added a Codex anchor beside anchors from other agents. Git remains untouched."
            : ""}
        </span>
      </div>

      {!compact ? (
        <figcaption>
          Agent activity on the left. The component it creates—and the anchor
          Speed4 records—appear on the right.
        </figcaption>
      ) : null}
    </figure>
  )
}
