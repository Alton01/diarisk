// Types and helpers for talking to the Diabetes Risk FastAPI backend.

export type Sex = "female" | "male"
export type RiskBand = "low" | "moderate" | "high"

// What the form sends (matches RiskRequest in api/schemas.py)
export interface RiskRequest {
  age: number
  sex: Sex
  height_cm: number
  weight_kg: number
  high_bp: boolean
  high_chol: boolean
  chol_check: boolean
  smoker: boolean
  stroke: boolean
  heart_disease: boolean
  phys_activity: boolean
  fruits: boolean
  veggies: boolean
  heavy_alcohol: boolean
  diff_walk: boolean
  gen_health: number // 1 = excellent ... 5 = poor
  ment_health_days: number // 0-30
  phys_health_days: number // 0-30
}

// One factor in the explanation (matches Contribution in api/schemas.py)
export interface Contribution {
  feature: string
  label: string
  value: number
  points: number
  modifiable: boolean
}

// What the API sends back (matches RiskResponse in api/schemas.py)
export interface RiskResponse {
  risk_percent: number
  band: RiskBand
  base_percent: number
  bmi: number
  contributions: Contribution[]
  advice: string[]
  next_step: string
}

// What /api/model-info returns (we will tighten this when we build the About page)
export interface ModelInfo {
  model_name: string
  data_source: string
  n_features: number
  risk_bands: Record<string, unknown>
  test_metrics: Record<string, number>
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "")

// Turns a FastAPI error response into a readable sentence
async function readError(res: Response): Promise<string> {
  try {
    const body = await res.json()
    if (Array.isArray(body?.detail)) {
      return body.detail
        .map((d: { msg?: string }) => d.msg)
        .filter(Boolean)
        .join("; ")
    }
    if (typeof body?.detail === "string") return body.detail
  } catch {
    // The response was not JSON; fall through to the generic message
  }
  return `Request failed (status ${res.status})`
}

// Sends the answers and returns the risk result
export async function predictRisk(
  input: RiskRequest,
  signal?: AbortSignal
): Promise<RiskResponse> {
  const res = await fetch(`${API_URL}/api/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal,
  })
  if (!res.ok) throw new Error(await readError(res))
  return (await res.json()) as RiskResponse
}

// Fetches the model facts for the About page (re-checked at most once an hour)
export async function getModelInfo(): Promise<ModelInfo> {
  const res = await fetch(`${API_URL}/api/model-info`, {
    next: { revalidate: 3600 },
  })
  if (!res.ok) throw new Error(await readError(res))
  return (await res.json()) as ModelInfo
}