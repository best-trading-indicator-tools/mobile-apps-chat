import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { RANKED } from "@/lib/founders";
import { MODES } from "@/lib/modes";

export const alt = "Sauce — founders, paywalls & search";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const faces = await Promise.all(
    RANKED.slice(0, 9).map(async (f) => {
      const data = await readFile(join(process.cwd(), "public", f.avatar));
      return `data:image/jpeg;base64,${data.toString("base64")}`;
    }),
  );
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "radial-gradient(70% 90% at 50% -10%, #5a1d14 0%, #1a0b10 45%, #07070a 75%)",
          color: "#f5f5f4",
        }}
      >
        <div style={{ display: "flex", fontSize: 40, fontStyle: "italic", color: "#ff7a3d" }}>sauce</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -2.5, lineHeight: 1.04, maxWidth: 1000 }}>
            Get the sauce from founders who print.
          </div>
          <div style={{ marginTop: 22, fontSize: 30, color: "#a8a29e" }}>
            AI personas grounded in public posts and interviews. {MODES.length} chat modes. Pick your vibe.
          </div>
        </div>
        <div style={{ display: "flex" }}>
          {faces.map((src, i) => (
            <img
              key={i}
              src={src}
              width={84}
              height={84}
              style={{ borderRadius: 42, border: "4px solid #07070a", marginLeft: i ? -18 : 0 }}
              alt=""
            />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
