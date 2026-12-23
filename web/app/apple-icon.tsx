import { ImageResponse } from "next/og"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1d4ed8",
        }}
      >
        <svg width="120" height="120" viewBox="0 0 32 32">
          <path
            d="M16 4.5S7.5 13.8 7.5 19.8a8.5 8.5 0 0 0 17 0C24.5 13.8 16 4.5 16 4.5Z"
            fill="#ffffff"
          />
          <path
            d="M10.5 20.5h2.6l1.6-3.2 2.6 6.2 1.6-3h2.6"
            fill="none"
            stroke="#1d4ed8"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    size
  )
}