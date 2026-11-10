import { checkBotId } from "botid/server";
import { cookies } from "next/headers";
import {
  accountClient,
  accountSession,
  sameOrigin,
  safeNext,
  workspaceHeaders,
} from "@/lib/workspace/server";
import { EMAIL_CHANGE_COOKIE } from "@/lib/workspace/email-change";
import { smallJson } from "@/lib/small-json";
import { z } from "zod";
export async function GET(
  _request: Request,
  context: { params: Promise<{ action: string }> },
) {
  if ((await context.params).action !== "session")
    return new Response(null, { status: 404 });
  try {
    const client = await accountClient();
    const { data, error } = await client.auth.getUser();
    if (
      error &&
      !["AuthSessionMissingError", "AuthInvalidTokenResponseError"].includes(
        error.name,
      ) &&
      ![400, 401, 403].includes(error.status || 0)
    )
      throw error;
    return Response.json(
      {
        user: data.user
          ? {
              id: data.user.id,
              email: data.user.email,
              // Set by Supabase while an email change waits for its confirmation links.
              ...(data.user.new_email
                ? { pendingEmail: data.user.new_email }
                : {}),
            }
          : null,
      },
      { headers: workspaceHeaders },
    );
  } catch {
    return Response.json(
      { error: "Account connection unavailable. Try again." },
      { status: 503, headers: workspaceHeaders },
    );
  }
}
export async function POST(
  request: Request,
  context: { params: Promise<{ action: string }> },
) {
  try {
    sameOrigin(request);
    const { action } = await context.params;
    const client = await accountClient();
    if (action === "logout") {
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) throw new Error("Could not sign out. Try again.");
      return Response.json({ ok: true }, { headers: workspaceHeaders });
    }
    const body = await smallJson(request, 4096);
    // A new sign-in replaces any email change this browser started.
    if (action === "google" || action === "login")
      (await cookies()).delete(EMAIL_CHANGE_COOKIE);
    if (action === "google") {
      const { data, error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${new URL(request.url).origin}/auth/callback`,
          skipBrowserRedirect: true,
          queryParams: { access_type: "online", prompt: "select_account" },
        },
      });
      if (error || !data.url)
        throw new Error(
          "Google sign-in is unavailable. Try again or continue with email.",
        );
      (await cookies()).set("sauce-account-next", safeNext(body.next), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 600,
      });
      return Response.json({ url: data.url }, { headers: workspaceHeaders });
    }
    const email = z.email().max(254).parse(body.email).toLowerCase();
    if (action === "email") {
      // Secure email change: Supabase emails the current and the new address and switches after both links.
      const session = await accountSession(request);
      if (email === session.user.email?.toLowerCase())
        throw new Error("That’s already your account email.");
      const jar = await cookies();
      const flow = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax" as const,
        path: "/",
        maxAge: 3600,
      };
      const { error } = await session.client.auth.updateUser(
        { email },
        { emailRedirectTo: `${new URL(request.url).origin}/auth/callback` },
      );
      if (error)
        throw new Error(
          error.code === "email_exists"
            ? "Another account already uses that email."
            : error.status === 429
              ? "Too many emails were sent. Wait a few minutes and try again."
              : "Could not start the email change. Try again.",
        );
      jar.set(EMAIL_CHANGE_COOKIE, "email", flow);
      jar.set("sauce-account-next", "/workspace", flow);
      return Response.json(
        { ok: true, pendingEmail: email },
        { headers: workspaceHeaders },
      );
    }
    if (action === "login") {
      if (process.env.NODE_ENV === "production") {
        const check = await checkBotId({
          advancedOptions: { checkLevel: "basic" },
        });
        if (
          !check.isHuman ||
          check.isBot ||
          check.isVerifiedBot ||
          check.bypassed
        )
          throw new Error(
            "Could not verify this browser. Reload and try again.",
          );
      }
      const next = safeNext(body.next);
      (await cookies()).set("sauce-account-next", next, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 600,
      });
      const { error } = await client.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${new URL(request.url).origin}/auth/callback`,
          shouldCreateUser: true,
        },
      });
      if (error)
        throw new Error(
          "Could not send your sign-in email. Wait a minute and try again.",
        );
      return Response.json({ ok: true }, { headers: workspaceHeaders });
    }
    if (action === "verify") {
      const token = z
        .string()
        .regex(/^\d{6,8}$/)
        .parse(body.code);
      const { error } = await client.auth.verifyOtp({
        email,
        token,
        type: "email",
      });
      if (error)
        throw new Error(
          "That code is invalid or expired. Request a new email.",
        );
      return Response.json(
        {
          ok: true,
          next: safeNext((await cookies()).get("sauce-account-next")?.value),
        },
        { headers: workspaceHeaders },
      );
    }
    return new Response(null, { status: 404 });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof z.ZodError
            ? "Check your email address and code."
            : error instanceof Error
              ? error.message
              : "Could not sign in.",
      },
      { status: 400, headers: workspaceHeaders },
    );
  }
}
