import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Dipak Lonkar — Independent software developer, Ahmedabad";

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 64,
        background: "#111111",
        color: "#F5F1E9",
      }}
    >
      <div style={{ display: "flex", fontSize: 22, letterSpacing: 2, color: "#898989" }}>
        INDEPENDENT SOFTWARE DEVELOPER · AHMEDABAD
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 104,
          fontWeight: 700,
          letterSpacing: -4,
          lineHeight: 0.92,
        }}
      >
        <span>DESIGNING IDEAS.</span>
        <span style={{ color: "#E45B45" }}>BUILDING DIGITAL EXPERIENCES.</span>
      </div>
      <div style={{ display: "flex", fontSize: 28 }}>Dipak Lonkar</div>
    </div>,
    size,
  );
}
