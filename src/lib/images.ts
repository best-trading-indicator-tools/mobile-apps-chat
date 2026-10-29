import { MAX_IMAGE_BYTES, type ImageAttachment } from "./chat-types";

// Screenshots stay in memory. The resized copy is sent only with the chat request.
export async function prepareImage(file: File, options: { maxBytes?: number; minDimension?: number } = {}): Promise<ImageAttachment> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error(`${file.name}: use a PNG, JPEG or WebP image.`);
  }
  if (file.size > 15_000_000) throw new Error(`${file.name}: choose an image under 15 MB.`);
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const maxBytes = Math.min(MAX_IMAGE_BYTES, options.maxBytes ?? MAX_IMAGE_BYTES);
    // Keep UI text at a useful resolution; the caller can require a higher floor.
    const dimensions = options.maxBytes ? [2000, 1600, 1280, 1000, 800, 640] : [2000];
    for (const dimension of dimensions.filter(size => size >= (options.minDimension ?? 640))) {
      const scale = Math.min(1, dimension / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("This browser couldn't prepare the image.");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.86, 0.74, 0.62, 0.5]) {
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        if ((dataUrl.length - dataUrl.indexOf(",") - 1) * 0.75 <= maxBytes) {
          return { id: crypto.randomUUID(), name: file.name.slice(0, 160), mediaType: "image/jpeg", dataUrl };
        }
      }
    }
    throw new Error(`${file.name}: crop this image to the screen you want reviewed, then try again.`);
  } catch (error) {
    if (error instanceof Error && error.name !== "EncodingError") throw error;
    throw new Error(`${file.name}: this image couldn't be read. Try exporting it as a PNG or JPEG.`);
  } finally {
    URL.revokeObjectURL(url);
  }
}
