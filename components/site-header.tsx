import { GitBranchIcon } from "lucide-react"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b bg-background/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1160px] items-center gap-8 px-5">
        <a
          href="#top"
          className="font-mono text-[15px] font-bold tracking-tight"
        >
          speed4
        </a>
        <nav
          aria-label="On this page"
          className="hidden items-center gap-5 font-mono text-[13px] text-muted-foreground sm:flex"
        >
          <a href="#how" className="hover:text-[var(--link)]">
            How it works
          </a>
          <a href="#features" className="hover:text-[var(--link)]">
            Features
          </a>
          <a href="#clean-git" className="hover:text-[var(--link)]">
            Clean Git
          </a>
          <a href="#setup" className="hover:text-[var(--link)]">
            Setup
          </a>
        </nav>
        <a
          href="https://github.com/manfad/speed4"
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-[4px] border px-3 font-mono text-[13px] font-semibold text-[var(--ink-soft)] hover:border-[var(--link)] hover:bg-[#ffc7991a] hover:text-[var(--link)]"
        >
          <GitBranchIcon className="size-3.5" />
          View source
        </a>
      </div>
    </header>
  )
}
