import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { accountClient, safeNext } from "@/lib/workspace/server";
export async function GET(request: Request) {
  const origin = new URL(request.url).origin,
    code = new URL(request.url).searchParams.get("code");
  if (code && code.length < 4096) {
    const client = await accountClient();
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) {
      const jar = await cookies();
      const next = safeNext(jar.get("sauce-account-next")?.value);
      jar.delete("sauce-account-next");
      return NextResponse.redirect(new URL(next, origin));
    }
  }
  return NextResponse.redirect(new URL("/workspace?signin=expired", origin));
}
