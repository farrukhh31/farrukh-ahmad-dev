import { ImageResponse } from "next/og";
export const dynamic = "force-static";
export function GET() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "linear-gradient(116deg,#10101c 48%,#58241b)",
        color: "#fff6e9",
        padding: 80,
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -130,
          top: 66,
          width: 502,
          height: 502,
          borderRadius: 260,
          background: "linear-gradient(160deg,#ffbc74,#e7502d 48%,#25132c 82%)",
          border: "3px solid #ff9160",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -305,
          top: 215,
          width: 850,
          height: 190,
          borderRadius: "50%",
          border: "8px solid #ffca9b",
          transform: "rotate(-23deg)",
        }}
      />
      <div style={{ color: "#ff9f6a", fontSize: 30, letterSpacing: 10 }}>
        REDSHIFT
      </div>
      <div style={{ fontWeight: 700, fontSize: 90, marginTop: 30 }}>
        Farrukh Ahmad
      </div>
      <div style={{ fontSize: 34, marginTop: 20 }}>
        Full stack / Games / DevOps
      </div>
      <div style={{ fontSize: 23, color: "#ffbb94", marginTop: 72 }}>
        EXPLORE THE PLAYABLE PORTFOLIO →
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
