import 'server-only';
import { load } from 'cheerio';
import { storeAssetUrl } from './app-profile';
import { cleanStorePreviews, type StorePreview } from './store-preview-types';

type RecordValue = Record<string, unknown>;
const object = (value: unknown): RecordValue => value && typeof value === 'object' && !Array.isArray(value) ? value as RecordValue : {};
const array = (value: unknown): unknown[] => Array.isArray(value) ? value : [];
function artwork(value: unknown): string {
  const art = object(value);
  if (typeof art.template !== 'string') return '';
  const w = typeof art.width === 'number' && art.width > 0 ? art.width : 1200;
  const h = typeof art.height === 'number' && art.height > 0 ? art.height : 2400;
  const scale = Math.min(1, 2000 / Math.max(w, h));
  return storeAssetUrl(art.template.replace('{w}', String(Math.round(w * scale))).replace('{h}', String(Math.round(h * scale))).replace('{c}', 'bb').replace('{f}', 'jpg'));
}
export function applePageMedia(html: string, appId: string): { screenshots: string[]; previews: StorePreview[] } {
  const $ = load(html), screenshots: string[] = [], previews: StorePreview[] = [];
  try {
    const data = object(JSON.parse($('#serialized-server-data').text()));
    for (const entry of array(data.data)) {
      const page = object(entry);
      // Only this product's media shelves. Editorial/recommended apps have their own videos.
      if (String(object(page.intent).id) !== appId) continue;
      const shelves = object(object(page.data).shelfMapping);
      for (const [key, shelf] of Object.entries(shelves)) {
        if (key !== 'videos' && !key.startsWith('product_media_')) continue;
        for (const raw of array(object(shelf).items)) {
          const item = object(raw), video = object(item.video);
          const screenshot = artwork(item.screenshot);
          if (screenshot) screenshots.push(screenshot);
          if (typeof video.videoUrl === 'string') previews.push({ url: video.videoUrl, poster: artwork(video.preview), label: `App Store preview ${previews.length + 1}` });
        }
      }
    }
  } catch { /* Lookup screenshots remain usable when Apple's optional page data changes. */ }
  return { screenshots, previews: cleanStorePreviews(previews, 'apple') };
}

export function googlePagePreviews(html: string): StorePreview[] {
  const $ = load(html);
  // The primary listing's visible trailer button, not arbitrary YouTube strings in recommendation data.
  const trailer = $('button[data-trailer-url]').filter((_, el) => !$(el).closest('a[href*="/store/apps/details"]').length).first();
  const url = trailer.attr('data-trailer-url');
  if (!url) return [];
  const sources = $('video source[type="video/mp4"]').map((_, el) => $(el).attr('src')).get();
  const linked = cleanStorePreviews([{ url, label: 'Google Play preview' }], 'google')[0];
  if (!linked) return [];
  const id = new URL(linked.url).searchParams.get('v');
  const mediaUrl = sources.find(src => { try { return new URL(src).pathname.endsWith(`/${id}.mp4`); } catch { return false; } });
  return cleanStorePreviews([{ ...linked, mediaUrl }], 'google');
}

export function mergeStoreScreenshots(...sets: string[][]) {
  const seen = new Set<string>();
  return sets.flat().filter(url => {
    if (!storeAssetUrl(url)) return false;
    const key = url.replace('/image/thumb/', '/image/').replace(/\/\d+x\d+[a-z]*\.(jpg|jpeg|png|webp)(\?.*)?$/i, '');
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
}
