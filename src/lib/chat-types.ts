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

// Shared request allowance for uploads, store screenshots and sampled video frames.
export const MAX_VISUAL_IMAGES = 100;
export const MAX_IMAGE_BYTES = 450_000;
export const MAX_TOTAL_IMAGE_BYTES = 2_400_000;
export const MAX_REQUEST_BYTES = 4_000_000;

export type VisualConnection = { provider: string; model: string; device?: import('./device-connection').DeviceConnection };
export function connectionHasImages(connection: VisualConnection): boolean {
  return connection.device ? connection.device.capabilities?.images === true : supportsImages(connection.provider, connection.model);
}

export function imageConnectionError(connection: VisualConnection): string {
  if (connection.device && !connection.device.capabilities) return 'This copy of Sauce Connect sends text only. Update Sauce Connect in Settings and pair again to send your attachment.';
  return 'This model cannot read pictures or video frames. Choose a vision-capable model in Settings.';
}

export function supportsImages(provider: string, model: string): boolean {
  return isProvider(provider) && PROVIDERS[provider].preferred.includes(model)
    && (provider !== "deepseek" || model === "deepseek-flash");
}
