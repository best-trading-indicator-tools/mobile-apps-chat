import { z } from 'zod';

// Supabase authorization IDs are opaque URL-safe strings, not UUIDs.
// Bound and validate the path component while supporting both provider formats.
export const workspaceOAuthId = z.string().regex(/^[A-Za-z0-9_-]{1,128}$/);
