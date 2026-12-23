import { RiskChecker } from "@/components/risk-checker" 
import { BuiltBy } from "@/components/built-by"
export default function Home() {
  return (
    <div className="space-y-8 flex flex-col w-full">
      <section className="space-y-3 flex flex-col w-full items-center justify-center">
        <h1 className="text-3xl text-center font-bold tracking-tight sm:text-4xl">
          Check your diabetes risk
        </h1>
        <p className="max-w-7xl text-center text-muted-foreground">
          Answer a few quick questions about your health and lifestyle. Diabetes Risk
          estimates your chance of having diabetes or prediabetes, shows which
          answers raised or lowered it, and suggests practical next steps. It
          takes about two minutes and is for adults aged 18 and over.
        </p>
        <BuiltBy />
      </section>

      <RiskChecker />
    </div>
  )
}