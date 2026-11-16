import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
export const workspaceHeaders = {
  "Cache-Control": "no-store, private",
  "Referrer-Policy": "no-referrer",
};
export function workspaceConfig() {
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key)
    throw new Error("Account service is unavailable. Please try again later.");
  return { url, key };
}
export async function accountClient() {
  const { url, key } = workspaceConfig();
  const jar = await cookies();
  return createServerClient(url, key, {
    cookieOptions: {
      name: "sauce-workspace",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => {
        for (const { name, value, options } of values)
          jar.set(name, value, { ...options, httpOnly: true });
      },
    },
  });
}
export async function accountSession(request?: Request) {
  const client = await accountClient();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) throw new Error("Please sign in to save your work.");
  if (request && request.headers.get("x-sauce-account") !== data.user.id)
    throw new Error("Your account changed. Reload before saving.");
  return { client, user: data.user };
}
export function sameOrigin(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin)
    throw new Error("Request not allowed.");
}
export function safeNext(value: unknown) {
  return typeof value === "string" &&
    /^\/(workspace|oauth\/consent|growth-iq(?:\/[a-z]+)?)(?:[?#]|$)/.test(value) &&
    !/[\\\r\n]/.test(value)
    ? value
    : "/workspace";
}
export async function bearerClient(token: string) {
  if (!token || token.length > 8192)
    throw new Error("Sign in to connect your Sauce workspace.");
  const { url, key } = workspaceConfig();
  const client = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user)
    throw new Error("Your Sauce connection has expired. Reconnect it.");
  // Decode only after Supabase verified this exact token. Only delegated OAuth tokens belong on the MCP resource.
  const claims = JSON.parse(
    Buffer.from(token.split(".")[1], "base64url").toString(),
  );
  if (
    claims.iss !== `${url}/auth/v1` ||
    !claims.client_id ||
    claims.role !== "authenticated" ||
    claims.sub !== data.user.id ||
    !(Array.isArray(claims.aud)
      ? claims.aud.includes("authenticated")
      : claims.aud === "authenticated")
  )
    throw new Error("Use the workspace OAuth connection.");
  return { client, user: data.user };
}
