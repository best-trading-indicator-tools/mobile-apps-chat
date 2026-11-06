import test from "node:test";
import assert from "node:assert/strict";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  executeIntegrationTool,
  integrationToolCatalog,
  WORKSPACE_TOOLS,
} from "../src/lib/integrations/tools";
import { safeNext } from "../src/lib/workspace/server";
import { workspaceMcp } from "../src/lib/workspace/mcp";

test("public research cannot dispatch workspace writes and the catalog labels the authenticated surface", async () => {
  await assert.rejects(
    executeIntegrationTool("save_experiment", {}),
    /Unknown tool/,
  );
  await assert.rejects(
    executeIntegrationTool("list_workspace_products", {}),
    /Unknown tool/,
  );
  const tool = integrationToolCatalog().find(
    (t) => t.name === "save_experiment",
  )!;
  assert.equal(tool.readOnly, false);
  assert.equal(tool.authentication, "workspace-oauth");
  assert.equal(tool.endpoint, "https://gimmethesauce.com/mcp/workspace");
  const response = await workspaceMcp(
    new Request("http://localhost/mcp/workspace", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    }),
  );
  assert.equal(response.status, 401);
  assert.match(
    response.headers.get("www-authenticate") || "",
    /oauth-protected-resource\/mcp\/workspace/,
  );
});

test("saving requires a user-confirmed bounded test and retries do not report an existing test as newly planned", async () => {
  const input = {
    productId: "app",
    id: "test",
    title: "Chosen test",
    detail: "Change one element",
  };
  let calls = 0;
  const client = {
    rpc: async () => {
      calls++;
      return { data: { id: "test", alreadyExists: true }, error: null };
    },
  } as unknown as SupabaseClient;
  await assert.rejects(async () =>
    WORKSPACE_TOOLS.save_experiment.run(
      { ...input, confirmed: false },
      undefined,
      client,
    ),
  );
  await assert.rejects(async () =>
    WORKSPACE_TOOLS.save_experiment.run(
      { ...input, confirmed: true, apiKey: "not-allowed" },
      undefined,
      client,
    ),
  );
  await assert.rejects(async () =>
    WORKSPACE_TOOLS.save_experiment.run(
      { ...input, confirmed: true, reviewOn: "2026-02-31" },
      undefined,
      client,
    ),
  );
  assert.equal(calls, 0);
  const result = (await WORKSPACE_TOOLS.save_experiment.run(
    { ...input, confirmed: true },
    undefined,
    client,
  )) as { note: string; url: string };
  assert.match(result.note, /nothing was overwritten/);
  assert.match(result.url, /test=test/);
  assert.equal(calls, 1);
});

test("sign-in return destinations cannot redirect to arbitrary or protocol-relative URLs", () => {
  for (const value of [
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/advertise/dashboard",
    "/workspaceevil",
    "/workspace\n",
  ])
    assert.equal(safeNext(value), "/workspace");
  assert.equal(
    safeNext("/oauth/consent?authorization_id=test"),
    "/oauth/consent?authorization_id=test",
  );
  assert.equal(safeNext("/workspace?product=test"), "/workspace?product=test");
});
