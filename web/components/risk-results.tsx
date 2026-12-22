"use client"
import { useState, type ReactNode } from "react"
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Stethoscope,
  Wrench,
} from "lucide-react"

import type { Contribution, RiskBand, RiskResponse } from "@/lib/api"
import { cn } from "@/lib/utils"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"


// Colours for each risk band, in light and dark mode
const BAND_STYLES: Record<
  RiskBand,
  { title: string; range: string; panel: string; accent: string; badge: string; marker: string }
> = {
  low: {
    title: "Low risk",
    range: "below 10%",
    panel:
      "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40",
    accent: "text-emerald-700 dark:text-emerald-400",
    badge: "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-emerald-950",
    marker: "bg-emerald-600 dark:bg-emerald-400",
  },
  moderate: {
    title: "Moderate risk",
    range: "10% to under 30%",
    panel:
      "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40",
    accent: "text-amber-700 dark:text-amber-400",
    badge: "bg-amber-500 text-amber-950 dark:bg-amber-400 dark:text-amber-950",
    marker: "bg-amber-600 dark:bg-amber-400",
  },
  high: {
    title: "High risk",
    range: "30% or more",
    panel: "border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/40",
    accent: "text-red-700 dark:text-red-400",
    badge: "bg-red-600 text-white dark:bg-red-500 dark:text-red-950",
    marker: "bg-red-600 dark:bg-red-400",
  },
}

const AGE_BANDS: Record<number, string> = {
  1: "18 to 24",
  2: "25 to 29",
  3: "30 to 34",
  4: "35 to 39",
  5: "40 to 44",
  6: "45 to 49",
  7: "50 to 54",
  8: "55 to 59",
  9: "60 to 64",
  10: "65 to 69",
  11: "70 to 74",
  12: "75 to 79",
  13: "80 or over",
}

const HEALTH_WORDS: Record<number, string> = {
  1: "Excellent",
  2: "Very good",
  3: "Good",
  4: "Fair",
  5: "Poor",
}

const SHOW_FIRST = 8

// Turns the model's numbers back into words people recognise
function formatValue(feature: string, value: number): string {
  switch (feature) {
    case "BMI":
      return `BMI ${value}`
    case "Age":
      return AGE_BANDS[value] ?? String(value)
    case "Sex":
      return value === 1 ? "Male" : "Female"
    case "GenHlth":
      return HEALTH_WORDS[value] ?? String(value)
    case "MentHlth":
    case "PhysHlth":
      return `${value} of 30 days`
    default:
      return value === 1 ? "Yes" : "No"
  }
}

function formatPoints(points: number): string {
  const sign = points > 0 ? "+" : "\u2212"
  return `${sign}${Math.abs(points).toFixed(1)} pts`
}

function RiskScale({ percent, band }: { percent: number; band: RiskBand }) {
  const position = Math.min(100, Math.max(0, percent))
  return (
    <div className="space-y-1.5">
      <div className="relative h-3 w-full overflow-hidden rounded-full">
        <div className="absolute inset-y-0 left-0 w-[10%] bg-emerald-400/70 dark:bg-emerald-600/70" />
        <div className="absolute inset-y-0 left-[10%] w-[20%] bg-amber-400/70 dark:bg-amber-600/70" />
        <div className="absolute inset-y-0 left-[30%] right-0 bg-red-400/70 dark:bg-red-600/70" />
      </div>
      <div className="relative h-4">
        <div
          className={cn(
            "absolute top-0 h-4 w-1 -translate-x-1/2 rounded-full",
            BAND_STYLES[band].marker
          )}
          style={{ left: `${position}%` }}
          aria-hidden
        />
      </div>
      <div className="relative h-4 text-xs text-muted-foreground">
        <span className="absolute left-0">0%</span>
        <span className="absolute left-[10%] -translate-x-1/2">10%</span>
        <span className="absolute left-[30%] -translate-x-1/2">30%</span>
        <span className="absolute right-0">100%</span>
      </div>
    </div>
  )
}

function FactorRow({ item, maxAbs }: { item: Contribution; maxAbs: number }) {
  const raises = item.points > 0
  const width = maxAbs > 0 ? (Math.abs(item.points) / maxAbs) * 50 : 0
  return (
    <li className="space-y-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium">{item.label}</span>
          <span className="text-xs text-muted-foreground">
            {formatValue(item.feature, item.value)}
          </span>
          {item.modifiable && raises && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800 dark:bg-sky-900/60 dark:text-sky-200">
              <Wrench className="size-3" aria-hidden />
              You can change this
            </span>
          )}
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-0.5 text-sm font-semibold tabular-nums",
            raises
              ? "text-red-700 dark:text-red-400"
              : "text-emerald-700 dark:text-emerald-400"
          )}
        >
          {raises ? (
            <ArrowUp className="size-3.5" aria-hidden />
          ) : (
            <ArrowDown className="size-3.5" aria-hidden />
          )}
          {formatPoints(item.points)}
        </span>
      </div>
      <div className="relative h-2.5 w-full rounded-full bg-muted" aria-hidden>
        <div className="absolute inset-y-0 left-1/2 w-px bg-border" />
        <div
          className={cn(
            "absolute inset-y-0 rounded-full",
            raises
              ? "left-1/2 bg-red-500 dark:bg-red-400"
              : "right-1/2 bg-emerald-500 dark:bg-emerald-400"
          )}
          style={{ width: `${width}%` }}
        />
      </div>
    </li>
  )
}

export function RiskResults({
  result,
  children,
}: {
  result: RiskResponse
  children?: ReactNode
}) {
  const [showAll, setShowAll] = useState(false)
  const style = BAND_STYLES[result.band]

  const factors = result.contributions
  const shown = showAll ? factors : factors.slice(0, SHOW_FIRST)
  const maxAbs = Math.max(...factors.map((f) => Math.abs(f.points)), 0)
  const changeable = factors.filter((f) => f.modifiable && f.points > 0).slice(0, 3)
  const timesAverage = result.base_percent > 0 ? result.risk_percent / result.base_percent : 0

  return (
    <div className="space-y-6">
      {/* 1. The headline result, coloured by band */}
      <section
        aria-labelledby="result-heading"
        className={cn("space-y-5 rounded-xl border-2 p-5 sm:p-6", style.panel)}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 id="result-heading" className="text-sm font-medium text-muted-foreground">
              Your estimated risk of diabetes or prediabetes
            </h2>
            <p className={cn("text-5xl font-bold tabular-nums", style.accent)}>
              {result.risk_percent.toFixed(1)}%
            </p>
          </div>
          <span className={cn("rounded-full px-3 py-1 text-sm font-semibold", style.badge)}>
            {style.title}
          </span>
        </div>

        <RiskScale percent={result.risk_percent} band={result.band} />

        <p className="text-sm">
          {style.title} means an estimate {style.range}. The average adult in
          the survey the model learned from is at{" "}
          <span className="font-semibold">{result.base_percent.toFixed(1)}%</span>
          {timesAverage >= 1.1 && (
            <>
              , so your estimate is about{" "}
              <span className="font-semibold">{timesAverage.toFixed(1)} times</span>{" "}
              the average
            </>
          )}
          . Your BMI is <span className="font-semibold">{result.bmi.toFixed(1)}</span>.
        </p>
      </section>

      {/* 2. Recommended next step */}
      <Alert className={cn("border-2", style.panel)}>
        <Stethoscope className={style.accent} />
        <AlertTitle>Recommended next step</AlertTitle>
        <AlertDescription className="text-foreground">{result.next_step}</AlertDescription>
      </Alert>

      {/* 3. What drove the result */}
      <Card>
        <CardHeader>
          <CardTitle>What affected your result</CardTitle>
          <CardDescription>
            Starting from the average of {result.base_percent.toFixed(1)}%, each
            answer pushed your estimate up (red) or down (green). The numbers are
            percentage points, and together they add up to your{" "}
            {result.risk_percent.toFixed(1)}%.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {changeable.length > 0 && (
            <p className="rounded-lg bg-sky-50 p-3 text-sm text-sky-900 dark:bg-sky-950/50 dark:text-sky-100">
              <span className="font-semibold">Your biggest changeable factors: </span>
              {changeable.map((f) => f.label).join(", ")}. The advice below
              explains how to work on them.
            </p>
          )}

          <ul className="space-y-4">
            {shown.map((item) => (
              <FactorRow key={item.feature} item={item} maxAbs={maxAbs} />
            ))}
          </ul>

          {factors.length > SHOW_FIRST && (
            <Button variant="outline" size="sm" onClick={() => setShowAll((v) => !v)}>
              {showAll ? "Show fewer factors" : `Show all ${factors.length} factors`}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* 4. How to lower the risk */}
      <Card>
        <CardHeader>
          <CardTitle>How to lower your risk</CardTitle>
          <CardDescription>
            Based on your answers and guidance from the WHO, the American
            Diabetes Association and the CDC Diabetes Prevention Program.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {result.advice.map((tip) => (
              <li key={tip} className="flex gap-3 text-sm leading-relaxed">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden
                />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

     {/* 5. Extra sections passed in, such as the "what if" tool */}
      {children}

      {/* 6. Safety notice */}
      <Alert variant="destructive">
        <AlertTriangle />
        <AlertTitle>Get medical help promptly if you feel unwell</AlertTitle>
        <AlertDescription>
          Whatever your result, see a doctor soon if you are very thirsty,
          passing urine much more often, losing weight without trying, or have
          blurred vision. Seek emergency care if you are vomiting, breathing
          fast, very drowsy or confused.
        </AlertDescription>
      </Alert>
    </div>
  )
}