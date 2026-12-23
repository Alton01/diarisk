import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Lock } from "lucide-react"
import { BuiltBy } from "@/components/built-by"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export const metadata: Metadata = {
  title: "About the app | Diabetes Risk",
  description:
    "How Diabetes Risk works: the data, the XGBoost model, how it was tuned, calibrated and explained, the software behind it, and how your answers are handled.",
}

const STATS = [
  { value: "253,680", label: "adult survey responses used for training and testing" },
  { value: "17", label: "health and lifestyle answers used by the model" },
  { value: "0.82", label: "ROC-AUC on data the model never saw while learning" },
  { value: "219", label: "decision trees in the final XGBoost model (196 KB)" },
]

const METRICS = [
  {
    name: "ROC-AUC",
    value: "0.822",
    meaning:
      "If you pick one person with diabetes or prediabetes and one without, the model gives the first a higher score 82% of the time.",
  },
  {
    name: "PR-AUC",
    value: "0.409",
    meaning:
      "How well the model finds positive cases among everyone it flags. Random guessing would score about 0.14, the share of positives in the data.",
  },
  {
    name: "Brier score",
    value: "0.099",
    meaning:
      "The average squared gap between the predicted chance and what actually happened. Lower is better, and 0 would be perfect.",
  },
  {
    name: "Recall at 10%",
    value: "85.8%",
    meaning:
      "Of the people who did have diabetes or prediabetes, 86% received an estimate of 10% or more (Moderate or High).",
  },
  {
    name: "Precision at 10%",
    value: "27.1%",
    meaning:
      "Of everyone with an estimate of 10% or more, 27% had diabetes or prediabetes. That is about twice the 14% base rate, which suits a screening tool that should not miss cases.",
  },
]

const STEPS = [
  {
    title: "You answer",
    text: "The Next.js page checks your answers in the browser and works out your BMI.",
  },
  {
    title: "The API checks",
    text: "FastAPI validates every value with Pydantic and converts it into the 17 model inputs.",
  },
  {
    title: "The model scores",
    text: "XGBoost calculates your chance and the share each answer contributed (SHAP values).",
  },
  {
    title: "You get results",
    text: "Your risk band, the factor breakdown, advice and next step appear on the page.",
  },
]

const TOOLS = [
  {
    group: "Website (frontend)",
    items: ["TypeScript", "Next.js", "React", "Tailwind CSS", "shadcn/ui", "Base UI", "next-themes", "Lucide icons"],
  },
  {
    group: "API (backend)",
    items: ["Python", "FastAPI", "Pydantic", "Uvicorn", "XGBoost", "NumPy"],
  },
  {
    group: "Model training",
    items: ["Google Colab", "pandas", "scikit-learn", "Logistic regression", "XGBoost", "LightGBM", "Optuna", "SHAP"],
  },
  {
    group: "Hosting and code",
    items: ["Vercel", "GitHub", "Git"],
  },
]

const GUIDELINES = [
  "World Health Organization (2020): 150 to 300 minutes of moderate activity a week, plus muscle strengthening on 2 or more days.",
  "CDC National Diabetes Prevention Program: losing 5 to 7% of body weight and being active for 150 minutes a week cut new cases of type 2 diabetes by 58%.",
  "American Diabetes Association: test all adults from age 35, and adults of any age who are overweight and have another risk factor.",
  "US Preventive Services Task Force (2021): screen adults aged 35 to 70 who are overweight or have obesity.",
]

function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={id} className="space-y-4 flex flex-col w-full items-center justify-center">
      <h2 id={id} className="text-2xl font-semibold tracking-tight w-full items-center justify-center text-center">
        {title}
      </h2>
      {children}
    </section>
  )
}

export default function AboutPage() {
  return (
    <div className="space-y-12 flex flex-col w-full items-center justify-center max-w-7xl">
      {/* Intro */}
      <section className="space-y-5 w-full flex flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
          About the Application & Model
        </h1>
        <BuiltBy />
        <p className="max-w-7xl text-muted-foreground">
          Diabetes Risk estimates an adult&apos;s chance of having diabetes or
          prediabetes from 17 everyday health and lifestyle answers. It then
          shows which answers raised or lowered the estimate, gives practical
          advice based on public health guidelines, and recommends a next step.
          It is a screening aid built to help people decide whether to get a
          blood test, not a diagnosis.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((stat) => (
            <Card key={stat.label} size="sm">
              <CardContent className="space-y-1">
                <p className="text-3xl font-bold tabular-nums">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Privacy */}
      <section
        aria-labelledby="privacy"
        className="flex gap-4 rounded-xl border-2 border-emerald-300 bg-emerald-50 p-5 dark:border-emerald-800 dark:bg-emerald-950/40"
      >
        <Lock
          className="mt-1 size-5 shrink-0 text-emerald-700 dark:text-emerald-400"
          aria-hidden
        />
        <div className="space-y-2">
          <h2 id="privacy" className="text-lg font-semibold">
            Your answers are not saved
          </h2>
          <p className="text-sm leading-relaxed">
            DiabetesRisk has no authentication accounts and no database. Your answers travel over an
            encrypted (HTTPS) connection to the Diabetes Risk server, are used once to
            calculate your result, and are discarded as soon as the result is
            sent back. Nothing you enter is stored, shared or used to retrain
            the model. The only thing kept in your browser is your light or
            dark mode choice.
          </p>
        </div>
      </section>

      {/* Data */}
      <Section id="data" title="The data behind the model">
        <div className="max-w-7xl space-y-3 text-muted-foreground">
          <p>
            The model learned from the{" "}
            <span className="font-medium text-foreground">
              CDC Diabetes Health Indicators dataset
            </span>
            , built from the 2015 Behavioral Risk Factor Surveillance System
            (BRFSS), a yearly health survey run by the US Centers for Disease
            Control and Prevention. The data used is gotten from Kaggle.
          </p>
          <p>
            Each response records whether the person had been told they have
            diabetes or prediabetes (13.9% had) along with 21 health and
            lifestyle answers. Diabetes Risk uses 17 of them: blood pressure,
            cholesterol and whether it was checked, BMI, smoking, stroke, heart
            disease, physical activity, fruit, vegetables, heavy drinking,
            general health, days of poor mental and physical health, difficulty
            walking, sex and age group. The four socioeconomic questions
            (education, income, health insurance and cost barriers to seeing a
            doctor) were left out so the result depends only on health and
            lifestyle.
          </p>
          <p>
            BMI values above 60 were capped at 60 to limit the effect of
            unusual entries. The data was split, keeping the 13.9% positive rate
            in every part, into 70% for training, 15% for tuning and
            calibration, and 15% held back for the final test.
          </p>
        </div>
      </Section>

      {/* Building the model */}
      <Section id="model" title="How the model was built">
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>1. A simple baseline</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-muted-foreground">
              A logistic regression model was trained first. It is quick and
              easy to interpret, and it set the score any more advanced model
              had to beat.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>2. Comparing tree models</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-muted-foreground">
              Two gradient-boosted decision tree libraries, XGBoost and
              LightGBM, were compared. Gradient boosting builds many small
              decision trees in sequence, each one correcting the errors of the
              trees before it. XGBoost was chosen.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>3. Tuning with Optuna</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-muted-foreground">
              Optuna&apos;s Bayesian search (the TPE method) tried many
              combinations of settings such as tree depth, learning sample sizes
              and penalties that stop the model memorising the data. Each
              combination was scored with 3-fold cross-validation on log loss,
              and early stopping picked the number of trees.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>4. Keeping it medically sensible</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-muted-foreground">
              The explanations revealed a few quirks in the survey data, such
              as heavy drinking appearing to lower risk. Monotonic constraints
              were added so that, for example, a higher BMI or high blood
              pressure can never lower the estimate. This cost only about 0.005
              in ROC-AUC and makes every result easier to trust.
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>5. Checking calibration</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-muted-foreground">
              A calibrated model means that among people given a 30% estimate,
              about 30% really have the condition. Isotonic and Platt
              calibration were tested with 5-fold cross-validation. Neither
              improved the model, so its own probabilities are used directly
              (Brier score 0.099).
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>6. Explaining each result</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-muted-foreground">
              SHAP values, calculated by XGBoost itself, split every estimate
              into the share each answer contributed. Diabetes Risk converts them
              into percentage points that add up exactly from the average risk
              to your risk, which is what the factor bars show.
            </CardContent>
          </Card>
        </div>
      </Section>

      {/* Performance */}
      <Section id="performance" title="How well it performs">
        <p className="max-w-7xl text-muted-foreground">
          These scores come from the 15% test set, about 38,000 responses the
          model never saw while it was being built.
        </p>
        <Card>
          <CardContent className="divide-y">
            {METRICS.map((metric) => (
              <div
                key={metric.name}
                className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[10rem_5rem_1fr] sm:items-baseline sm:gap-4"
              >
                <p className="font-medium">{metric.name}</p>
                <p className="text-lg font-semibold tabular-nums">{metric.value}</p>
                <p className="text-sm text-muted-foreground">{metric.meaning}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <p className="max-w-7xl text-sm text-muted-foreground">
          The model was also checked separately for women and men and for each
          age group. Its estimates are well calibrated in every group. It finds
          fewer cases among adults under 40 and gives more false alarms after
          60, so the next-step advice also follows age-based testing
          guidelines rather than relying on the estimate alone.
        </p>
      </Section>

      {/* Risk bands and advice */}
      <Section id="bands" title="Risk bands and advice">
        <div className="max-w-7xl flex w-full"> 
        <div className="grid w-full gap-4 sm:grid-cols-3">
          <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
            <p className="font-semibold text-emerald-700 dark:text-emerald-400">Low</p>
            <p className="text-sm">Below 10%</p>
          </div>
          <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/40">
            <p className="font-semibold text-amber-700 dark:text-amber-400">Moderate</p>
            <p className="text-sm">10% to under 30%</p>
          </div>
          <div className="rounded-xl border-2 border-red-300 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/40">
            <p className="font-semibold text-red-700 dark:text-red-400">High</p>
            <p className="text-sm">30% or more</p>
          </div>
        </div>
         </div>
        <p className="max-w-7xl flex w-full text-muted-foreground">
          The advice is written by fixed rules, not by an AI chatbot, so the
          same answers always give the same advice. The rules follow these
          guidelines:
        </p>
        <ul className="max-w-7xl flex flex-col w-full list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          {GUIDELINES.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>

      {/* Software */}
      <Section id="software" title="How the software works">
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="space-y-2 rounded-xl border p-4">
              <span className="flex size-7 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                {index + 1}
              </span>
              <p className="font-medium">{step.title}</p>
              <p className="text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="max-w-7xl text-muted-foreground">
          The website and the API are two separate projects on Vercel. The
          trained model is a small file loaded once when the API starts, so
          each result takes a fraction of a second. The &quot;what if&quot;
          tool sends your answers again with your trial changes and shows the
          new estimate.
        </p>
      </Section>

      {/* Tools */}
      <Section id="tools" title="Tools and technologies">
        <div className="grid gap-4 md:grid-cols-2">
          {TOOLS.map((tool) => (
            <Card key={tool.group}>
              <CardHeader>
                <CardTitle>{tool.group}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {tool.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground"
                  >
                    {item}
                  </span>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      {/* Limits */}
      <Section id="limits" title="Important limits">
        <Card className="max-w-7xl w-full">
          <CardHeader>
            <CardTitle>A screening aid, not a diagnosis</CardTitle>
            <CardDescription>Please keep these points in mind.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
              <li>
                Only a blood test (HbA1c, fasting glucose or a glucose tolerance
                test) can confirm or rule out diabetes or prediabetes.
              </li>
              <li>
                The model learned from people&apos;s own answers to a survey,
                not from blood tests, so it estimates risk rather than measuring
                it.
              </li>
              <li>
                It does not tell type 1 and type 2 diabetes apart, and it is
                not designed for pregnancy or for people already diagnosed.
              </li>
              <li>
                Diabetes Risk is for adults aged 18 and over and does not replace
                advice from a doctor.
              </li>
            </ul>
          </CardContent>
        </Card>
      </Section>

      <div>
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          Check your risk
          <ArrowRight aria-hidden />
        </Link>
      </div>
    </div>
  )
}