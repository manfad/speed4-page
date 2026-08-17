type FeatureKind = "timetravel" | "flashpoint" | "remnant" | "diff"

export function FeatureDemo({ kind }: { kind: FeatureKind }) {
  return (
    <figure className="feature-demo" aria-label={kind + " demonstration"}>
      <div className="feature-demo__bar">
        <span>sf-tui</span>
        <span className="text-muted-foreground">{kind}</span>
      </div>
      {kind === "timetravel" ? <TimetravelDemo /> : null}
      {kind === "flashpoint" ? <FlashpointDemo /> : null}
      {kind === "remnant" ? <RemnantDemo /> : null}
      {kind === "diff" ? <DiffDemo /> : null}
    </figure>
  )
}

function TimetravelDemo() {
  return (
    <div className="feature-demo__content">
      <div className="demo-command">
        <span>$</span> sf timetravel a19fd2
      </div>
      <div className="demo-plan">
        <p>Restore working tree</p>
        <div>
          <span>3 files changed</span>
          <span>current → a19fd2</span>
        </div>
      </div>
      <div className="demo-anchor-list">
        <p>
          <span>·</span>
          <span>
            Refactor parser<small>codex · off-path · 12m</small>
          </span>
        </p>
        <p className="is-current">
          <span>⚡</span>
          <span>
            Build first parser<small>claude-code · a19fd2 · current</small>
          </span>
        </p>
        <p>
          <span>·</span>
          <span>
            Initialize project<small>cursor · 41m</small>
          </span>
        </p>
      </div>
    </div>
  )
}

function FlashpointDemo() {
  return (
    <div className="feature-demo__content feature-demo__content--graph">
      <div className="demo-graph" aria-hidden="true">
        <svg viewBox="0 0 520 240" role="presentation">
          <path d="M74 35 V205" />
          <path className="branch" d="M74 135 C74 105 125 95 168 95 H445" />
        </svg>
        <div className="demo-node node-a">
          <i />{" "}
          <span>
            Start project<small>working tree</small>
          </span>
        </div>
        <div className="demo-node node-b">
          <i />{" "}
          <span>
            Add auth<small>claude-code · a19fd2</small>
          </span>
        </div>
        <div className="demo-node node-c">
          <i />{" "}
          <span>
            Use sessions<small>codex · timeline 1</small>
          </span>
        </div>
        <div className="demo-node node-d is-flash">
          <i />{" "}
          <span>
            Try passkeys<small>cursor · flashpoint</small>
          </span>
        </div>
        <div className="demo-node node-e">
          <i />{" "}
          <span>
            Polish passkeys<small>codex · current</small>
          </span>
        </div>
      </div>
      <p className="demo-caption">
        Both timelines remain visible. Nothing is overwritten.
      </p>
    </div>
  )
}

function RemnantDemo() {
  return (
    <div className="feature-demo__content">
      <div className="demo-command">
        <span>$</span> sf remnant 3f9a12 -- src/theme.ts
      </div>
      <div className="demo-remnant">
        <div>
          <p>anchor 3f9a12 · claude-code</p>
          <code>
            <span>12</span> accent: &quot;#ffc799&quot;
          </code>
        </div>
        <span className="demo-remnant__arrow" aria-hidden="true">
          →
        </span>
        <div>
          <p>working tree</p>
          <code className="is-added">
            <span>12</span> accent: &quot;#ffc799&quot;
          </code>
        </div>
      </div>
      <p className="demo-caption">
        Current stays here. Only the selected file returns.
      </p>
    </div>
  )
}

function DiffDemo() {
  return (
    <div className="feature-demo__content">
      <div className="demo-command">
        <span>$</span> sf diff a19fd2 c84be1 -p
      </div>
      <pre className="demo-diff" aria-label="Diff between two anchors">
        <span className="is-file">── src/hello.ts</span>
        {"\n"}
        <span className="is-context"> export function hello() &#123;</span>
        {"\n"}
        <span className="is-removed">- return &quot;hello&quot;</span>
        {"\n"}
        <span className="is-added">+ return &quot;hello, world&quot;</span>
        {"\n"}
        <span className="is-context"> &#125;</span>
      </pre>
      <div className="demo-diff__summary">
        <span>codex ↔ cursor</span>
        <span className="text-[#5ecc71]">+1</span>
        <span className="text-[#ff6762]">−1</span>
      </div>
    </div>
  )
}
