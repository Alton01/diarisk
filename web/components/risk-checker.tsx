"use client"

import { useRef, useState } from "react"

import { RiskForm } from "@/components/risk-form"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { predictRisk, type RiskRequest, type RiskResponse } from "@/lib/api"

export function RiskChecker() {
  const [result, setResult] = useState<RiskResponse | null>(null)
  const [lastRequest, setLastRequest] = useState<RiskRequest | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const resultsRef = useRef<HTMLDivElement>(null)

  async function handleSubmit(data: RiskRequest) {
    setLoading(true)
    setError(null)
    try {
      const response = await predictRisk(data)
      setResult(response)
      setLastRequest(data)
      // Wait one frame so the results exist on the page, then scroll to them
      requestAnimationFrame(() =>
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      )
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Could not reach the DiaRisk server. Please check your connection and try again."
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <RiskForm onSubmit={handleSubmit} loading={loading} />

      {error && (
        <Alert variant="destructive">
          <AlertTitle>We could not calculate your risk</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div ref={resultsRef} className="scroll-mt-20">
        {result && lastRequest && (
          // Temporary: replaced by the full results view in the next step
          <Alert>
            <AlertTitle>
              Your estimated risk: {result.risk_percent.toFixed(1)}% ({result.band})
            </AlertTitle>
            <AlertDescription>{result.next_step}</AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  )
}