import {type WorkDocument} from './workspace/documents';
import { cleanAppMemories, type AppMemory } from './app-memory';
import { cleanAppProfile, type AppProfile } from './app-profile';
export const APP_PROFILE_PREFIX = 'sauce.app.v1.';
export const APP_DEFAULT_KEY = 'sauce.app-default.v1';
export type AppLibrarySnapshot = { profiles: AppProfile[]; defaultId: string | null; ready: boolean; error: string | null };
export const EMPTY_APPS: AppLibrarySnapshot = { profiles: [], defaultId: null, ready: false, error: null };
type StorageLike = Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>;

/** One record per app prevents unrelated edits in other tabs from replacing the library. */
export class AppProfileLibrary {
  private snapshot: AppLibrarySnapshot = { ...EMPTY_APPS, ready: true };
  private listeners = new Set<() => void>();
  constructor(private storage: StorageLike | null, private onMutation?: (id: string, profile: AppProfile | null) => void) {
    const profiles: AppProfile[] = [];
    try {
      if (!storage) throw new Error('Storage unavailable');
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (!key?.startsWith(APP_PROFILE_PREFIX)) continue;
        try {
          const profile = cleanAppProfile(JSON.parse(storage.getItem(key)!));
          if (key === APP_PROFILE_PREFIX + profile.id) profiles.push(profile);
        } catch { this.snapshot.error = 'An product profile could not be read. Its original data is still in this browser.'; }
      }
      const defaultId = storage.getItem(APP_DEFAULT_KEY);
      this.snapshot = { ...this.snapshot, profiles, defaultId: profiles.some(p => p.id === defaultId) ? defaultId : null };
    } catch { this.snapshot.error = 'Product profiles cannot be saved in this browser. Check browser storage and try again.'; }
  }
  getSnapshot = () => this.snapshot;
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  private publish(next: Partial<AppLibrarySnapshot>) { this.snapshot = { ...this.snapshot, ...next }; this.listeners.forEach(l => l()); }
  private persist(action: () => void) {
    try { if (!this.storage) throw new Error(); action(); }
    catch { const message = 'Could not save your product profile. Free some browser storage and try again. Your draft is still open.'; this.publish({ error: message }); throw new Error(message); }
  }
  save(raw: AppProfile) {
    const current = this.snapshot.profiles.find(p => p.id === raw.id);
    if (this.onMutation && current && current.updatedAt !== raw.updatedAt) throw new Error('This product changed while you were editing. Reopen it to review the latest version before saving.');
    const profile = cleanAppProfile({ ...raw, updatedAt: new Date().toISOString() });
    if (!this.snapshot.profiles.some(p => p.id === profile.id) && this.snapshot.profiles.length >= 10) throw new Error('You can save up to 10 products. Remove an unused profile first.');
    this.onMutation?.(profile.id, profile);
    this.persist(() => this.storage!.setItem(APP_PROFILE_PREFIX + profile.id, JSON.stringify(profile)));
    this.publish({ profiles: [...this.snapshot.profiles.filter(p => p.id !== profile.id), profile], error: null });
    return profile;
  }
  updateMemories(id: string, change: (records: AppMemory[]) => AppMemory[]) {
    const stored = this.storage?.getItem(APP_PROFILE_PREFIX + id);
    if (!stored) throw new Error('This product is no longer available. Choose a saved product.');
    const latest = cleanAppProfile(JSON.parse(stored));
    // Reconcile a storage event that has not yet reached this tab before merging records.
    if (this.snapshot.profiles.find(p => p.id === id)?.updatedAt !== latest.updatedAt) {
      this.receive(APP_PROFILE_PREFIX + id, stored);
    }
    return this.save({ ...latest, memories: cleanAppMemories(change(latest.memories || [])) });
  }
  updateDocuments(id: string, change: (docs: WorkDocument[]) => WorkDocument[]) {
    const raw=this.storage?.getItem(APP_PROFILE_PREFIX+id);
    if(!raw) throw new Error('Choose a saved product.');
    const latest=cleanAppProfile(JSON.parse(raw));
    this.receive(APP_PROFILE_PREFIX+id,raw);
    const next={...latest,documents:change(latest.documents || [])};
    if(new TextEncoder().encode(JSON.stringify(next)).length>205000)throw new Error('This product is full. Shorten or remove a working draft before saving.');
    return this.save(next);
  }
  select(id: string | null) {
    if (id && !this.snapshot.profiles.some(p => p.id === id)) throw new Error('This product profile is no longer available.');
    this.persist(() => id ? this.storage!.setItem(APP_DEFAULT_KEY, id) : this.storage!.removeItem(APP_DEFAULT_KEY));
    this.publish({ defaultId: id, error: null });
  }
  remove(id: string) {
    this.onMutation?.(id, null);
    this.persist(() => {
      if (this.snapshot.defaultId === id) this.storage!.removeItem(APP_DEFAULT_KEY);
      this.storage!.removeItem(APP_PROFILE_PREFIX + id);
    });
    this.publish({ profiles: this.snapshot.profiles.filter(p => p.id !== id), defaultId: this.snapshot.defaultId === id ? null : this.snapshot.defaultId, error: null });
  }
  replaceFromCloud(profiles: AppProfile[]) {
    const cleaned = profiles.map(cleanAppProfile);
    this.persist(() => {
      for (const old of this.snapshot.profiles) if (!cleaned.some(p => p.id === old.id)) this.storage!.removeItem(APP_PROFILE_PREFIX + old.id);
      for (const profile of cleaned) this.storage!.setItem(APP_PROFILE_PREFIX + profile.id, JSON.stringify(profile));
    });
    this.publish({ profiles: cleaned, defaultId: cleaned.some(p => p.id === this.snapshot.defaultId) ? this.snapshot.defaultId : null });
  }
  receive(key: string | null, raw: string | null) {
    if (key === null) { this.publish({ profiles: [], defaultId: null }); return; }
    if (key === APP_DEFAULT_KEY) { this.publish({ defaultId: raw }); return; }
    if (!key.startsWith(APP_PROFILE_PREFIX)) return;
    try {
      const profile = raw ? cleanAppProfile(JSON.parse(raw)) : null;
      if (profile && key !== APP_PROFILE_PREFIX + profile.id) return;
      const profiles = this.snapshot.profiles.filter(p => APP_PROFILE_PREFIX + p.id !== key);
      if (profile) profiles.push(profile);
      this.publish({ profiles, defaultId: profiles.some(p => p.id === this.snapshot.defaultId) ? this.snapshot.defaultId : null });
    } catch { /* Keep readable data when another tab writes a malformed record. */ }
  }
}
