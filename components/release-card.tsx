import { CheckCircle2Icon, RocketIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const CHECKS = ["Production build", "TypeScript", "Route rendering"] as const

export function ReleaseCard() {
  return (
    <Card size="sm" className="w-full max-w-[19rem]">
      <CardHeader>
        <CardTitle>Release status</CardTitle>
        <CardDescription>speed4/promo</CardDescription>
        <CardAction>
          <Badge variant="secondary">Ready</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2">
          {CHECKS.map((check) => (
            <li
              key={check}
              className="flex items-center gap-2 text-sm text-muted-foreground"
            >
              <CheckCircle2Icon
                aria-hidden="true"
                className="size-4 text-chart-3"
                strokeWidth={1.5}
              />
              <span>{check}</span>
              <span className="ml-auto font-mono text-[11px] text-chart-3">
                passed
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="gap-2">
        <RocketIcon aria-hidden="true" className="size-4" strokeWidth={1.5} />
        <span>Ready to ship</span>
      </CardFooter>
    </Card>
  )
}
