"use client"

import { useEffect, useState } from "react"
import { Loader2, RotateCcw } from "lucide-react"

import { predictRisk, type RiskBand, type RiskRequest, type RiskResponse } from "@/lib/api"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"

type HabitKey = "phys_activity" | "fruits" | "veggies" | "heavy_alcohol"
type Habits = Record<HabitKey, boolean>

const HABITS: { key: HabitKey; label: string }[] = [
  { key: "phys_activity", label: "Physically active" },
  { key: "fruits", label: "Fruit every day" },
  { key: "veggies", label: "Vegetables every day" },
  { key: "heavy_alcohol", label: "Heavy drinking" },
]

const BAND_COLOURS: Record<RiskBand, { text: string; label: string }> = {
  low: { text: "text-emerald-700 dark:text-emerald-400", label: "Low risk" },
  moderate: { text: "text-amber-700 dark:text-amber-400", label: "Moderate risk" },
  high: { text: "text-red-700 dark:text-red-400", label: "High risk" },
}

const KG_PER_LB = 0.45359237

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

type WhatIfProps = {
  request: RiskRequest
  original: RiskResponse
}

export function WhatIf({ request, original }: WhatIfProps) {
  const startWeight = request.weight_kg
  const minWeight = Math.max(25, Math.round(startWeight * 0.7))
  const maxWeight = Math.min(350, Math.round(startWeight * 1.1))

  const [weight, setWeight] = useState(startWeight)
  const [habits, setHabits] = useState<Habits>({
    phys_activity: request.phys_activity,
    fruits: request.fruits,
    veggies: request.veggies,
    heavy_alcohol: request.heavy_alcohol,
  })
  const [scenario, setScenario] = useState<RiskResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const changed =
    weight !== startWeight ||
    HABITS.some(({ key }) => habits[key] !== request[key])

  // Ask the API again a moment after the person stops changing things
  useEffect(() => {
    if (!changed) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const response = await predictRisk(
          { ...request, ...habits, weight_kg: round1(weight) },
          controller.signal
        )
        setScenario(response)
        setError(null)
      } catch {
        if (!controller.signal.aborted) {
          setError("Could not update the estimate. Please try again.")
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 350)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [changed, habits, request, weight])

  function reset() {
    setWeight(startWeight)
    setHabits({
      phys_activity: request.phys_activity,
      fruits: request.fruits,
      veggies: request.veggies,
      heavy_alcohol: request.heavy_alcohol,
    })
  }

  function loseWeight(percent: number) {
    setWeight(Math.max(minWeight, round1(startWeight * (1 - percent / 100))))
  }

  const shown = changed && scenario ? scenario : original
  const updating = changed && loading
  const difference = shown.risk_percent - original.risk_percent
  const weightChange = weight - startWeight
  const newBmi = weight / (request.height_cm / 100) ** 2
  const colours = BAND_COLOURS[shown.band]

  return (
    <Card>
      <CardHeader>
        <CardTitle>What if you made changes?</CardTitle>
        <CardDescription>
          Move the slider or switch habits on and off to see how the estimate
          responds. This shows what the model expects for someone with your
          answers. It is a guide, not a promise.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <p id="weight-label" className="text-sm font-medium">
                Weight
              </p>
              <p className="text-sm tabular-nums">
                <span className="font-semibold">{weight.toFixed(1)} kg</span>{" "}
                <span className="text-muted-foreground">
                  ({Math.round(weight / KG_PER_LB)} lb)
                </span>
              </p>
            </div>
            <Slider
              aria-labelledby="weight-label"
              min={minWeight}
              max={maxWeight}
              step={0.5}
              value={[weight]}
              onValueChange={(value) =>
                setWeight(typeof value === "number" ? value : value[0])
              }
            />
            <p className="text-xs text-muted-foreground tabular-nums">
              {weightChange === 0
                ? "Your current weight."
                : `${weightChange > 0 ? "+" : "\u2212"}${Math.abs(weightChange).toFixed(1)} kg (${weightChange > 0 ? "+" : "\u2212"}${Math.abs((weightChange / startWeight) * 100).toFixed(0)}%)`}{" "}
              New BMI: {newBmi.toFixed(1)}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => loseWeight(5)}>
                Lose 5%
              </Button>
              <Button variant="outline" size="sm" onClick={() => loseWeight(7)}>
                Lose 7%
              </Button>
              <Button variant="outline" size="sm" onClick={() => loseWeight(10)}>
                Lose 10%
              </Button>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {HABITS.map(({ key, label }) => (
              <label
                key={key}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3 text-sm transition-colors hover:bg-muted/50"
              >
                {label}
                <Switch
                  checked={habits[key]}
                  onCheckedChange={(value) =>
                    setHabits((current) => ({ ...current, [key]: value }))
                  }
                />
              </label>
            ))}
          </div>
        </div>

        <div
          className="flex flex-col justify-center gap-3 rounded-xl border bg-muted/30 p-6 text-center"
          aria-live="polite"
        >
          <p className="text-sm text-muted-foreground">Estimated risk with these changes</p>
          <p
            className={cn(
              "flex items-center justify-center gap-2 text-5xl font-bold tabular-nums transition-opacity",
              colours.text,
              updating && "opacity-50"
            )}
          >
            {updating && <Loader2 className="size-6 animate-spin" aria-hidden />}
            {shown.risk_percent.toFixed(1)}%
          </p>
          <p className={cn("text-sm font-semibold", colours.text)}>{colours.label}</p>
          <p className="text-sm tabular-nums">
            {!changed || Math.abs(difference) < 0.05 ? (
              <span className="text-muted-foreground">
                Same as your result of {original.risk_percent.toFixed(1)}%
              </span>
            ) : (
              <span
                className={cn(
                  "font-semibold",
                  difference < 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-red-700 dark:text-red-400"
                )}
              >
                {difference < 0 ? "\u2212" : "+"}
                {Math.abs(difference).toFixed(1)} points compared with your result of{" "}
                {original.risk_percent.toFixed(1)}%
              </span>
            )}
          </p>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {changed && (
            <Button variant="ghost" size="sm" className="mx-auto" onClick={reset}>
              <RotateCcw aria-hidden />
              Reset to my answers
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}