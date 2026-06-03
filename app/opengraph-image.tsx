import { ImageResponse } from "next/og";

export const alt =
  "CloserPrep — Find out exactly why your sales calls win or lose";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Brand tokens mirror app/globals.css.
const INK = "#0a0c13";
const WHITE = "#ffffff";
const MUTED = "#8c93a4";
const ACCENT = "#1f44ff";
const STRONG = "#36c98a";
const WARN = "#e8893f";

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
          backgroundColor: INK,
          padding: "80px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Wordmark */}
        <div style={{ display: "flex", alignItems: "center", fontSize: 30 }}>
          <span style={{ color: WHITE, fontWeight: 700, letterSpacing: "-0.01em" }}>
            closerprep
          </span>
          <span style={{ color: ACCENT, fontWeight: 700 }}>.</span>
        </div>

        {/* Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 76,
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            color: WHITE,
          }}
        >
          <div>Find out exactly why</div>
          <div>your sales calls</div>
          <div style={{ display: "flex" }}>
            <span style={{ color: STRONG }}>win</span>
            <span>&nbsp;or&nbsp;</span>
            <span style={{ color: WARN }}>lose</span>
            <span>.</span>
          </div>
        </div>

        {/* Value line */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontSize: 26,
            color: MUTED,
            letterSpacing: "-0.01em",
          }}
        >
          <span style={{ color: WHITE }}>Paste a transcript.</span>
          <span>&nbsp;&nbsp;A graded breakdown in 90 seconds.&nbsp;&nbsp;First 3 calls free.</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
