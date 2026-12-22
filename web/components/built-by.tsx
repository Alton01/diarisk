import { ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"

const PORTFOLIO_URL = "https://altonobinna.com"

type BuiltByProps = {
  variant?: "pill" | "inline"
  className?: string
}

export function BuiltBy({ variant = "pill", className }: BuiltByProps) {
  if (variant === "inline") {
    return (
      <a
        href={PORTFOLIO_URL}
        target="_blank"
        rel="noopener noreferrer"
        title="Visit Alton's portfolio"
        className={cn(
          "group inline-flex items-center gap-1 rounded-sm font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
      >
        Built by Alton
        <ArrowUpRight
          className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          aria-hidden
        />
        <span className="sr-only">(opens his portfolio in a new tab)</span>
      </a>
    )
  }

  return (
    <a
      href={PORTFOLIO_URL}
      target="_blank"
      rel="noopener noreferrer"
      title="Visit Alton's portfolio"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-full border bg-card py-1 pr-3.5 pl-1 text-sm shadow-sm outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <span
        className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
        aria-hidden
      >
        AO
      </span>
      <span className="text-muted-foreground">
        Built by <span className="font-semibold text-foreground">Alton</span>
      </span>
      <ArrowUpRight
        className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
        aria-hidden
      />
      <span className="sr-only">(opens his portfolio in a new tab)</span>
    </a>
  )
}