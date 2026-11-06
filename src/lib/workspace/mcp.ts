import "server-only";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { createWorkspaceMcpServer } from "../integrations/mcp";
import {
  integrationGuard,
  integrationHeaders,
  allowedOrigin,
} from "../integrations/http";
import { bearerClient, workspaceConfig } from "./server";
const origin = "https://gimmethesauce.com";
export function workspaceResourceMetadata() {
  return {
    resource: `${origin}/mcp/workspace`,
    authorization_servers: [`${workspaceConfig().url}/auth/v1`],
    bearer_methods_supported: ["header"],
    scopes_supported: ["openid"],
    resource_name: "Sauce workspace",
    resource_documentation: `${origin}/workspace`,
  };
}
export async function workspaceMcp(request: Request) {
  const blocked = integrationGuard(request);
  if (blocked) return blocked;
  const headers = {
    ...integrationHeaders(allowedOrigin(request)),
    "Access-Control-Allow-Headers":
      "Content-Type, Accept, Authorization, MCP-Protocol-Version, MCP-Session-Id, MCP-Method, MCP-Name",
    "Access-Control-Expose-Headers": "MCP-Protocol-Version, WWW-Authenticate",
  };
  if (request.method === "OPTIONS")
    return new Response(null, { status: 204, headers });
  let session;
  try {
    const value = request.headers.get("authorization") || "";
    if (!value.startsWith("Bearer ")) throw new Error();
    session = await bearerClient(value.slice(7));
  } catch {
    return Response.json(
      { error: "Connect your Sauce account to save tests." },
      {
        status: 401,
        headers: {
          ...headers,
          "WWW-Authenticate": `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource/mcp/workspace"`,
        },
      },
    );
  }
  if (request.method !== "POST")
    return new Response(null, {
      status: 405,
      headers: { ...headers, Allow: "POST, OPTIONS" },
    });
  const handler = createMcpHandler(
    () => createWorkspaceMcpServer(session.client),
    { legacy: "stateless", maxRequestBodySize: 16384, maxSubscriptions: 0 },
  );
  const result = await handler.fetch(request);
  const out = new Headers(result.headers);
  Object.entries(headers).forEach(([key, value]) => out.set(key, value));
  return new Response(result.body, { status: result.status, headers: out });
}
