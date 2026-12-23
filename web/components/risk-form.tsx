"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"

import type { RiskRequest, Sex } from "@/lib/api"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

type Units = "metric" | "imperial"

type YesNoKey =
  | "high_bp"
  | "high_chol"
  | "chol_check"
  | "stroke"
  | "heart_disease"
  | "diff_walk"
  | "smoker"
  | "phys_activity"
  | "fruits"
  | "veggies"
  | "heavy_alcohol"

type YesNoQuestion = { key: YesNoKey; label: string; hint?: string }

const HEALTH_QUESTIONS: YesNoQuestion[] = [
  {
    key: "high_bp",
    label: "High blood pressure",
    hint: "A doctor or nurse has told you that you have high blood pressure.",
  },
  {
    key: "high_chol",
    label: "High cholesterol",
    hint: "A doctor or nurse has told you that your cholesterol is high.",
  },
  {
    key: "chol_check",
    label: "Cholesterol checked in the last 5 years",
  },
  { key: "stroke", label: "Ever had a stroke" },
  {
    key: "heart_disease",
    label: "Heart disease or a heart attack",
    hint: "Coronary heart disease or a heart attack, now or in the past.",
  },
  {
    key: "diff_walk",
    label: "Serious difficulty walking or climbing stairs",
  },
]

const LIFESTYLE_QUESTIONS: YesNoQuestion[] = [
  {
    key: "phys_activity",
    label: "Physically active in the past 30 days",
    hint: "Any exercise or sport outside your regular job, such as walking, running or gardening.",
  },
  { key: "fruits", label: "Eat fruit at least once a day" },
  { key: "veggies", label: "Eat vegetables at least once a day" },
  {
    key: "smoker",
    label: "Smoked at least 100 cigarettes in your life",
    hint: "That is about 5 packs. Count it even if you have since quit.",
  },
  {
    key: "heavy_alcohol",
    label: "Heavy drinking",
    hint: "More than 14 drinks a week for men, or more than 7 for women.",
  },
]

const GENERAL_HEALTH = [
  { value: "1", label: "Excellent" },
  { value: "2", label: "Very good" },
  { value: "3", label: "Good" },
  { value: "4", label: "Fair" },
  { value: "5", label: "Poor" },
]

const NO_ANSWERS: Record<YesNoKey, boolean> = {
  high_bp: false,
  high_chol: false,
  chol_check: false,
  stroke: false,
  heart_disease: false,
  diff_walk: false,
  smoker: false,
  phys_activity: false,
  fruits: false,
  veggies: false,
  heavy_alcohol: false,
}

const CM_PER_INCH = 2.54
const KG_PER_LB = 0.45359237

// Empty boxes become NaN ("not a number") so validation can catch them
function toNumber(text: string): number {
  return text.trim() === "" ? NaN : Number(text)
}

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

type Errors = Partial<Record<string, string>>

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-sm text-destructive">{message}</p>
}

function YesNoRow({
  question,
  checked,
  onChange,
}: {
  question: YesNoQuestion
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border p-3 transition-colors hover:bg-muted/50">
      <span className="space-y-0.5">
        <span className="block text-sm font-medium">{question.label}</span>
        {question.hint && (
          <span className="block text-xs text-muted-foreground">
            {question.hint}
          </span>
        )}
      </span>
      <span className="flex shrink-0 items-center gap-2 pt-0.5">
        <span className="w-7 text-right text-xs text-muted-foreground">
          {checked ? "Yes" : "No"}
        </span>
        <Switch checked={checked} onCheckedChange={onChange} />
      </span>
    </label>
  )
}

type RiskFormProps = {
  onSubmit: (data: RiskRequest) => void
  loading?: boolean
}

export function RiskForm({ onSubmit, loading = false }: RiskFormProps) {
  const [units, setUnits] = useState<Units>("metric")
  const [age, setAge] = useState("")
  const [sex, setSex] = useState<Sex | null>(null)
  const [heightCm, setHeightCm] = useState("")
  const [weightKg, setWeightKg] = useState("")
  const [feet, setFeet] = useState("")
  const [inches, setInches] = useState("")
  const [pounds, setPounds] = useState("")
  const [answers, setAnswers] = useState<Record<YesNoKey, boolean>>(NO_ANSWERS)
  const [genHealth, setGenHealth] = useState<string | null>(null)
  const [mentDays, setMentDays] = useState("0")
  const [physDays, setPhysDays] = useState("0")
  const [errors, setErrors] = useState<Errors>({})

  // Height and weight in metric, whichever units are being shown
  const heightInCm =
    units === "metric"
      ? toNumber(heightCm)
      : (toNumber(feet) * 12 + (toNumber(inches) || 0)) * CM_PER_INCH
  const weightInKg =
    units === "metric" ? toNumber(weightKg) : toNumber(pounds) * KG_PER_LB
  const bmi =
    heightInCm > 0 && weightInKg > 0
      ? weightInKg / (heightInCm / 100) ** 2
      : NaN

  function changeUnits(next: Units) {
    if (next === units) return
    if (next === "imperial") {
      if (heightInCm > 0) {
        const totalInches = heightInCm / CM_PER_INCH
        let ft = Math.floor(totalInches / 12)
        let inch = Math.round(totalInches - ft * 12)
        if (inch === 12) {
          ft += 1
          inch = 0
        }
        setFeet(String(ft))
        setInches(String(inch))
      }
      if (weightInKg > 0) setPounds(String(round1(weightInKg / KG_PER_LB)))
    } else {
      if (heightInCm > 0) setHeightCm(String(Math.round(heightInCm)))
      if (weightInKg > 0) setWeightKg(String(round1(weightInKg)))
    }
    setUnits(next)
  }

  function setAnswer(key: YesNoKey, value: boolean) {
    setAnswers((current) => ({ ...current, [key]: value }))
  }

  function validate(): Errors {
    const found: Errors = {}
    const ageNumber = toNumber(age)
    if (!Number.isInteger(ageNumber) || ageNumber < 18 || ageNumber > 120) {
      found.age =
        "Enter your age in whole years (18 to 120). DiabetesRisk is for adults only."
    }
    if (!sex) found.sex = "Choose one."
    const inchNumber = toNumber(inches)
    if (units === "imperial" && inchNumber && (inchNumber < 0 || inchNumber >= 12)) {
      found.height = "Inches must be between 0 and 11."
    } else if (!(heightInCm >= 100 && heightInCm <= 250)) {
      found.height =
        units === "metric"
          ? "Enter a height between 100 and 250 cm."
          : "Enter a height between 3 ft 4 in and 8 ft 2 in."
    }
    if (!(weightInKg >= 25 && weightInKg <= 350)) {
      found.weight =
        units === "metric"
          ? "Enter a weight between 25 and 350 kg."
          : "Enter a weight between 56 and 770 lb."
    }
    if (!genHealth) found.genHealth = "Choose one."
    for (const [key, text] of [
      ["mentDays", mentDays],
      ["physDays", physDays],
    ] as const) {
      const days = toNumber(text)
      if (!Number.isInteger(days) || days < 0 || days > 30) {
        found[key] = "Enter a whole number from 0 to 30."
      }
    }
    return found
  }

  function handleSubmit(event: { preventDefault: () => void }) {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0 || !sex || !genHealth) return
    onSubmit({
      age: toNumber(age),
      sex,
      height_cm: round1(heightInCm),
      weight_kg: round1(weightInKg),
      ...answers,
      gen_health: Number(genHealth),
      ment_health_days: toNumber(mentDays),
      phys_health_days: toNumber(physDays),
    })
  }

  const hasErrors = Object.keys(errors).length > 0

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* 1. About you */}
      <Card>
        <CardHeader>
          <CardTitle>About you</CardTitle>
          <CardDescription>
            Your age, sex and body size. BMI is worked out for you.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="age">Age (years)</Label>
              <Input
                id="age"
                type="number"
                inputMode="numeric"
                min={18}
                max={120}
                placeholder="e.g. 45"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                aria-invalid={!!errors.age}
              />
              <FieldError message={errors.age} />
            </div>

            <div className="space-y-2">
              <p id="sex-label" className="text-sm font-medium">
                Sex
              </p>
              <RadioGroup
                aria-labelledby="sex-label"
                value={sex}
                onValueChange={(value) => setSex(value as Sex)}
                className="flex h-9 items-center gap-6"
              >
                <Label className="cursor-pointer gap-2 font-normal">
                  <RadioGroupItem value="female" /> Female
                </Label>
                <Label className="cursor-pointer gap-2 font-normal">
                  <RadioGroupItem value="male" /> Male
                </Label>
              </RadioGroup>
              <FieldError message={errors.sex} />
            </div>
          </div>

          <div className="space-y-2">
            <p id="units-label" className="text-sm font-medium">
              Units
            </p>
            <RadioGroup
              aria-labelledby="units-label"
              value={units}
              onValueChange={(value) => changeUnits(value as Units)}
              className="flex items-center gap-6"
            >
              <Label className="cursor-pointer gap-2 font-normal">
                <RadioGroupItem value="metric" /> Metric (cm, kg)
              </Label>
              <Label className="cursor-pointer gap-2 font-normal">
                <RadioGroupItem value="imperial" /> Imperial (ft/in, lb)
              </Label>
            </RadioGroup>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              {units === "metric" ? (
                <>
                  <Label htmlFor="height-cm">Height (cm)</Label>
                  <Input
                    id="height-cm"
                    type="number"
                    inputMode="decimal"
                    placeholder="e.g. 170"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    aria-invalid={!!errors.height}
                  />
                </>
              ) : (
                <>
                  <Label htmlFor="height-ft">Height (feet and inches)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="height-ft"
                      type="number"
                      inputMode="numeric"
                      placeholder="ft"
                      aria-label="Feet"
                      value={feet}
                      onChange={(e) => setFeet(e.target.value)}
                      aria-invalid={!!errors.height}
                    />
                    <Input
                      type="number"
                      inputMode="numeric"
                      placeholder="in"
                      aria-label="Inches"
                      value={inches}
                      onChange={(e) => setInches(e.target.value)}
                      aria-invalid={!!errors.height}
                    />
                  </div>
                </>
              )}
              <FieldError message={errors.height} />
            </div>

            <div className="space-y-2">
              {units === "metric" ? (
                <>
                  <Label htmlFor="weight-kg">Weight (kg)</Label>
                  <Input
                    id="weight-kg"
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    placeholder="e.g. 75"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    aria-invalid={!!errors.weight}
                  />
                </>
              ) : (
                <>
                  <Label htmlFor="weight-lb">Weight (lb)</Label>
                  <Input
                    id="weight-lb"
                    type="number"
                    inputMode="decimal"
                    placeholder="e.g. 165"
                    value={pounds}
                    onChange={(e) => setPounds(e.target.value)}
                    aria-invalid={!!errors.weight}
                  />
                </>
              )}
              <FieldError message={errors.weight} />
            </div>
          </div>

          <p className="text-sm text-muted-foreground" aria-live="polite">
            {Number.isFinite(bmi) ? (
              <>
                Your BMI:{" "}
                <span className="font-semibold text-foreground">
                  {bmi.toFixed(1)}
                </span>
              </>
            ) : (
              "Enter your height and weight to see your BMI."
            )}
          </p>
        </CardContent>
      </Card>

      {/* 2. Health history */}
      <Card>
        <CardHeader>
          <CardTitle>Health history</CardTitle>
          <CardDescription>
            Switch on each one that applies to you.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {HEALTH_QUESTIONS.map((question) => (
            <YesNoRow
              key={question.key}
              question={question}
              checked={answers[question.key]}
              onChange={(value) => setAnswer(question.key, value)}
            />
          ))}
        </CardContent>
      </Card>

      {/* 3. Lifestyle */}
      <Card>
        <CardHeader>
          <CardTitle>Lifestyle</CardTitle>
          <CardDescription>
            Switch on each one that applies to you.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {LIFESTYLE_QUESTIONS.map((question) => (
            <YesNoRow
              key={question.key}
              question={question}
              checked={answers[question.key]}
              onChange={(value) => setAnswer(question.key, value)}
            />
          ))}
        </CardContent>
      </Card>

      {/* 4. How you feel */}
      <Card>
        <CardHeader>
          <CardTitle>How you have been feeling</CardTitle>
          <CardDescription>
            Your own view of your health. There are no right or wrong answers.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="gen-health">General health</Label>
            <Select
              items={GENERAL_HEALTH}
              value={genHealth}
              onValueChange={(value) => setGenHealth(value)}
            >
              <SelectTrigger
                id="gen-health"
                className="w-full"
                aria-invalid={!!errors.genHealth}
              >
                <SelectValue placeholder="Choose one" />
              </SelectTrigger>
              <SelectContent>
                {GENERAL_HEALTH.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError message={errors.genHealth} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ment-days">Days mental health not good</Label>
            <Input
              id="ment-days"
              type="number"
              inputMode="numeric"
              min={0}
              max={30}
              value={mentDays}
              onChange={(e) => setMentDays(e.target.value)}
              aria-invalid={!!errors.mentDays}
              aria-describedby="ment-days-hint"
            />
            <p id="ment-days-hint" className="text-xs text-muted-foreground">
              Out of the past 30 days, including stress and low mood.
            </p>
            <FieldError message={errors.mentDays} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phys-days">Days physical health not good</Label>
            <Input
              id="phys-days"
              type="number"
              inputMode="numeric"
              min={0}
              max={30}
              value={physDays}
              onChange={(e) => setPhysDays(e.target.value)}
              aria-invalid={!!errors.physDays}
              aria-describedby="phys-days-hint"
            />
            <p id="phys-days-hint" className="text-xs text-muted-foreground">
              Out of the past 30 days, including illness and injury.
            </p>
            <FieldError message={errors.physDays} />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={loading}>
          {loading && <Loader2 className="animate-spin" />}
          {loading ? "Checking..." : "Check my risk"}
        </Button>
        {hasErrors && (
          <p className="text-sm text-destructive" role="alert">
            Please fix the highlighted answers above.
          </p>
        )}
      </div>
    </form>
  )
}