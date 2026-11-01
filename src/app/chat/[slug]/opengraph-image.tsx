import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";
import { getFounder } from "@/lib/founders";

export const alt = "Chat with a founder's AI mentor on GimmeTheSauce";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Read only the canonical local portrait. No remote dependency or request-supplied URL.
async function portraitData(avatar: string) {
  "use cache";
  const bytes = await readFile(join(process.cwd(), "public", avatar));
  // A few existing .jpg assets actually contain PNG bytes (e.g. Oliver's photo).
  const mime = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    ? "image/png" : extname(avatar) === ".svg" ? "image/svg+xml" : "image/jpeg";
  return `data:${mime};base64,${bytes.toString("base64")}`;
}

export default async function FounderImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const founder = getFounder(slug);
  if (!founder) return new Response("Mentor not found", { status: 404 });
  const portrait = await portraitData(founder.avatar);
  const nameSize = founder.name.length > 23 ? 58 : founder.name.length > 17 ? 68 : 82;
  const institutional = ["apple-reviewer", "adapty", "adapty-subscriptions"].includes(slug);

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#09090b", color: "#f6f2e9", padding: "54px 62px", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", flexDirection: "column", width: 680, justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 30, fontWeight: 700, letterSpacing: -1 }}>
          <span>GimmeThe</span><span style={{ color: "#ff4427" }}>Sauce</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", paddingBottom: 12 }}>
          <div style={{ color: "#b4b1ac", fontSize: 27, marginBottom: 16 }}>Have a question for</div>
          <div style={{ display: "flex", fontWeight: 700, fontSize: nameSize, lineHeight: 1.05, letterSpacing: -3, paddingRight: 24 }}>{founder.name}?</div>
          <div style={{ display: "flex", color: "#b4b1ac", fontSize: 27, marginTop: 26, maxWidth: 600, lineHeight: 1.4 }}>{founder.headline}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 21, color: "#b4b1ac" }}>
          <div style={{ background: "#ff4427", width: 9, height: 9, borderRadius: 9 }} />
          {institutional ? "Independent AI guidance for app builders" : "An AI mentor, grounded in their public work"}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 360, marginLeft: 16 }}>
        {/* next/image is unnecessary inside the image renderer. */}
        <img src={portrait} alt="" width={342} height={342} style={{ objectFit: "cover", borderRadius: 171, border: "6px solid #29292d" }} />
        <div style={{ display: "flex", marginTop: 32, background: "#ff4427", color: "#fff", padding: "15px 26px", borderRadius: 12, fontSize: 23, fontWeight: 700 }}>Let&apos;s talk →</div>
      </div>
    </div>,
    size,
  );
}
