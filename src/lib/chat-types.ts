import { isProvider, PROVIDERS } from "./provider-catalog";

export type ImageAttachment = {
  id: string;
  name: string;
  mediaType: "image/jpeg" | "image/png" | "image/webp";
  dataUrl: string;
};

export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
  personaSlug?: string;
  appContext?: import("./app-profile").AppContext;
  contextAppId?: string;
  webLookup?: import("./web-lookup").WebLookup;
  images?: ImageAttachment[];
  video?: import("./video-types").VideoAttachment;
};

export const MAX_IMAGES_PER_MESSAGE = 4;
// Keep combined screenshots and sampled video frames within the smallest supported vision request.
export const MAX_VISUAL_IMAGES = 100;
export const MAX_IMAGE_BYTES = 450_000;
export const MAX_TOTAL_IMAGE_BYTES = 2_400_000;
export const MAX_REQUEST_BYTES = 4_000_000;

export function supportsImages(provider: string, model: string): boolean {
  return isProvider(provider) && PROVIDERS[provider].preferred.includes(model)
    && (provider !== "deepseek" || model === "deepseek-flash");
}
