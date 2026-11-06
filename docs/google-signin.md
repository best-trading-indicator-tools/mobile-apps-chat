# Google sign-in

Sauce uses Supabase Auth with Google as the primary account sign-in option and email links/codes as a fallback. Guest reviews remain available without an account. The same sign-in component is used by My workspace and the optional assistant-connection consent screen.

## Production configuration

- Google Cloud project: `gimmethesauce` (GimmeTheSauce).
- OAuth client: `Sauce website sign-in`, type Web application.
- Website origin: `https://gimmethesauce.com`.
- Google redirect URI: `https://sricvqwspemvfsodklle.supabase.co/auth/v1/callback`.
- Website callback: `https://gimmethesauce.com/auth/callback`, allowed in Supabase.
- Google audience: External, In production. Only `openid`, `userinfo.email` and `userinfo.profile` are declared. No Gmail, Drive, Calendar or offline access.
- Client ID and secret are configured in Supabase's Google provider. Never commit the secret or put it in public environment variables. Google nonce checking remains enabled.
- App homepage is the Sauce website; the privacy/data link is `/trust`. No new terms of service are introduced by this change.

## Application flow

`POST /api/account/google` requires a same-origin request, starts a PKCE flow through the server-side Supabase client, and keeps the verifier and bounded return destination in HTTP-only cookies. The browser follows the generated authorization URL. The callback exchanges the code and returns to the workspace or the pending assistant consent screen. Callback failures keep the safe destination and show a retry message without exposing provider error details.

Google sign-in does not auto-import guest products. The existing per-account product isolation, explicit import, sync and sign-out behavior remain in place. The Google connection authenticates the Sauce account; the assistant connection still needs its separate scoped consent.

## Checks

Against a running server, execute:

```
SAUCE_TEST_ORIGIN=http://localhost:3086 node scripts/check-account-signin.mjs
```

This checks same-origin rejection, PKCE, private cookies, safe return URLs, cancellation and expired-code handling without creating users, sending emails or approving grants. Also test a real Google sign-in through the production website and the email-code fallback. Check the sign-in panel at narrow phone, phone, tablet and desktop sizes.
