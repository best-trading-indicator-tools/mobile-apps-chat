import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  emailChangeNotice,
  emailChangeOutcome,
  isEmailChangeStatus,
} from "../src/lib/workspace/email-change";

const base = { pending: false, code: false, exchanged: false, error: false, message: false };

test("ordinary sign-in callbacks are left to the sign-in flow", () => {
  assert.equal(emailChangeOutcome({ ...base, code: true, exchanged: true }), null);
  assert.equal(emailChangeOutcome({ ...base, code: true }), null);
  assert.equal(emailChangeOutcome({ ...base, error: true }), null);
  assert.equal(emailChangeOutcome(base), null);
  // An error with Supabase's message still belongs to sign-in unless this browser started a change.
  assert.equal(emailChangeOutcome({ ...base, error: true, message: true }), null);
});

test("an email change finishes only when the last link returns a code this browser can exchange", () => {
  assert.equal(emailChangeOutcome({ ...base, pending: true, code: true, exchanged: true }), "changed");
  // The change itself already happened at Supabase; only the session refresh failed.
  assert.equal(emailChangeOutcome({ ...base, pending: true, code: true }), "confirmed");
});

test("the first of the two links keeps the change waiting for the other inbox", () => {
  assert.equal(emailChangeOutcome({ ...base, pending: true }), "confirmed");
  assert.equal(emailChangeOutcome({ ...base, pending: true, message: true }), "confirmed");
  // Opened in another browser: Supabase's acceptance message still gets the right notice.
  assert.equal(emailChangeOutcome({ ...base, message: true }), "confirmed");
});

test("expired or reused links ask the user to start again", () => {
  assert.equal(emailChangeOutcome({ ...base, pending: true, error: true }), "failed");
  assert.equal(emailChangeOutcome({ ...base, pending: true, error: true, code: true }), "failed");
  assert.match(emailChangeNotice.failed, /Start the change again/);
  assert.match(emailChangeNotice.confirmed, /both links/);
});

test("only known statuses from the address bar are shown", () => {
  for (const value of ["changed", "confirmed", "failed"]) assert.equal(isEmailChangeStatus(value), true);
  for (const value of [null, "", "<script>", "Changed"]) assert.equal(isEmailChangeStatus(value), false);
});

test("the email change endpoint requires the signed-in account and redirects only to the allowed callback", () => {
  const route = readFileSync(new URL("../src/app/api/account/[action]/route.ts", import.meta.url), "utf8");
  const branch = route.slice(route.indexOf('if (action === "email")'), route.indexOf('if (action === "login")'));
  assert.match(branch, /accountSession\(request\)/, "must check the session and X-Sauce-Account header");
  assert.match(branch, /updateUser\(\s*\{ email \}/);
  assert.match(branch, /emailRedirectTo: `\$\{new URL\(request\.url\)\.origin\}\/auth\/callback`/);
  assert.match(route.slice(0, route.indexOf('if (action === "email")')), /sameOrigin\(request\)/);
  // A new sign-in clears a pending change so its callback is not mistaken for a confirmation link.
  assert.match(route, /action === "google" \|\| action === "login"\)\s*\(await cookies\(\)\)\.delete\(EMAIL_CHANGE_COOKIE\)/);
});
