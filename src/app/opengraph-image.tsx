import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const alt = `${profile.name} — ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          padding: 72,
          color: "white",
          background: "radial-gradient(120% 90% at 80% 20%, #4a4f55 0%, #2a2d31 45%, #16181b 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 22, letterSpacing: 6 }}>
          <div style={{ display: "flex", background: "white", color: "black", borderRadius: 8, padding: "4px 10px", fontWeight: 900, letterSpacing: 0 }}>{profile.initials}</div>
          {`${profile.osName.toUpperCase()} / PORTFOLIO`}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -3 }}>{profile.name}</div>
          <div style={{ fontSize: 36, opacity: 0.8 }}>{`${profile.role} · ${profile.location}`}</div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div key={c} style={{ width: 26, height: 26, borderRadius: 13, background: c }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
