import {
  accountSession,
  sameOrigin,
  workspaceHeaders,
} from "@/lib/workspace/server";
import { smallJson } from "@/lib/small-json";
import { workspaceOAuthId } from "@/lib/workspace/oauth-input";
export async function GET(request: Request) {
  try {
    const { client } = await accountSession(request);
    const id = new URL(request.url).searchParams.get("authorization_id");
    const result = id
      ? await client.auth.oauth.getAuthorizationDetails(workspaceOAuthId.parse(id))
      : await client.auth.oauth.listGrants();
    if (result.error) throw result.error;
    return Response.json({ data: result.data }, { headers: workspaceHeaders });
  } catch {
    return Response.json(
      {
        error: "Sign in again or restart this connection from your assistant.",
      },
      { status: 400, headers: workspaceHeaders },
    );
  }
}
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const { client } = await accountSession(request);
    const body = await smallJson(request, 4096);
    if (body.action === "revoke") {
      const result = await client.auth.oauth.revokeGrant({
        clientId: workspaceOAuthId.parse(body.clientId),
      });
      if (result.error) throw result.error;
      return Response.json({ ok: true }, { headers: workspaceHeaders });
    }
    const id = workspaceOAuthId.parse(body.authorization_id);
    const result =
      body.action === "approve"
        ? await client.auth.oauth.approveAuthorization(id, {
            skipBrowserRedirect: true,
          })
        : body.action === "deny"
          ? await client.auth.oauth.denyAuthorization(id, {
              skipBrowserRedirect: true,
            })
          : null;
    if (!result || result.error) throw new Error();
    return Response.json({ data: result.data }, { headers: workspaceHeaders });
  } catch {
    return Response.json(
      { error: "This authorization expired. Start the connection again." },
      { status: 400, headers: workspaceHeaders },
    );
  }
}
