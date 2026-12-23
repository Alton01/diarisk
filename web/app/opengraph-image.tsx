import { ImageResponse } from "next/og"

export const alt =
  "Diabetes Risk: a diabetes risk checker that explains each result with explainable AI"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const TAGS = ["XGBoost", "SHAP explanations", "FastAPI", "Next.js"]

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #0b1220 0%, #12233f 55%, #1d4ed8 140%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 22,
              background: "#2563eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="64" height="64" viewBox="0 0 32 32">
              <path
                d="M16 4.5S7.5 13.8 7.5 19.8a8.5 8.5 0 0 0 17 0C24.5 13.8 16 4.5 16 4.5Z"
                fill="#ffffff"
              />
              <path
                d="M10.5 20.5h2.6l1.6-3.2 2.6 6.2 1.6-3h2.6"
                fill="none"
                stroke="#2563eb"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div style={{ fontSize: 56, fontWeight: 700, letterSpacing: -1 }}>Diabetes Risk</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1, letterSpacing: -2 }}>
            Check your diabetes risk in two minutes
          </div>
          <div style={{ fontSize: 30, color: "#bfdbfe", lineHeight: 1.4 }}>
            See which answers raised or lowered it, with practical advice and a
            clear next step.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 12 }}>
            {TAGS.map((tag) => (
              <div
                key={tag}
                style={{
                  display: "flex",
                  padding: "10px 20px",
                  borderRadius: 999,
                  border: "2px solid rgba(191, 219, 254, 0.35)",
                  fontSize: 24,
                  color: "#dbeafe",
                }}
              >
                {tag}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#93c5fd" }}>Built by Alton</div>
        </div>
      </div>
    ),
    size
  )
}