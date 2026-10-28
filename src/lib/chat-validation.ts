import { MAX_IMAGE_BYTES, MAX_IMAGES_PER_MESSAGE, MAX_TOTAL_IMAGE_BYTES, type ChatTurn, type ImageAttachment } from "./chat-types";

export function cleanMessages(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw) || !raw.length || raw.length > 40) throw new Error("Send between 1 and 40 messages.");
  const turns: ChatTurn[] = [];
  let totalBytes = 0;
  let imageCount = 0;
  for (const m of raw) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string" || m.content.length > 12_000) {
      throw new Error("Each message must contain at most 12,000 characters.");
    }
    const images: ImageAttachment[] = [];
    if (m.images !== undefined) {
      if (!Array.isArray(m.images) || m.images.length > MAX_IMAGES_PER_MESSAGE || (m.role !== "user" && m.images.length)) {
        throw new Error("Attach up to 4 images to a user message.");
      }
      for (const img of m.images) {
        if (!img || typeof img.dataUrl !== "string" || typeof img.name !== "string") throw new Error("Invalid image attachment.");
        const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(img.dataUrl);
        if (!match || match[1] !== img.mediaType || match[2].length % 4 !== 0) throw new Error("Use a PNG, JPEG or WebP image.");
        const bytes = Buffer.from(match[2], "base64");
        const valid = match[1] === "image/jpeg" ? bytes.subarray(0, 3).equals(Buffer.from([255,216,255]))
          : match[1] === "image/png" ? bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
          : bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
        if (!valid || bytes.length > MAX_IMAGE_BYTES) throw new Error("An attachment is invalid or too large. Reattach it using the image button.");
        totalBytes += bytes.length;
        imageCount++;
        images.push({ id: typeof img.id === "string" ? img.id.slice(0,100) : "image", name: img.name.slice(0,160), mediaType: img.mediaType, dataUrl: img.dataUrl });
      }
    }
    if (totalBytes > MAX_TOTAL_IMAGE_BYTES || imageCount > 8) throw new Error("This chat has too many images. Start a new chat to add more.");
    const content = m.content.trim();
    if (!content && !images.length) continue;
    const previous = turns.at(-1);
    if (previous && previous.role === m.role) {
      previous.content += `\n\n${content}`;
      previous.images = [...(previous.images || []), ...images];
    } else turns.push({ role: m.role, content, ...(images.length ? { images } : {}) });
  }
  if (!turns.length || turns[0].role !== "user" || turns.at(-1)?.role !== "user") throw new Error("The conversation must start and end with a user message.");
  return turns;
}
