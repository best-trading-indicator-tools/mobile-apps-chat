import { digest, type Store } from './budget.mjs';

export async function writeState(store: Store, path: string, value: unknown) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const current = await store.read(path);
    const previous = (current?.value || {}) as Record<string, unknown>, next = value as Record<string, unknown>;
    const merged = next.version === 1 && next.people
      ? { ...previous, ...next, people: { ...(previous.people as object || {}), ...(next.people as object) } }
      : { ...previous, ...next };
    if (current && digest(current.value) === digest(merged)) return;
    if (await store.write(path, merged, current?.etag)) return;
    // A conditional-write conflict is not a paid-request failure. Re-read and
    // merge completed people rather than discarding progress or calling AI again.
    await new Promise(resolve => setTimeout(resolve, 200 * (attempt + 1)));
  }
  throw new Error('Research checkpoint remained busy after bounded retries; saved provider results are retained');
}
