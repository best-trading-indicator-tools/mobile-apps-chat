import roster from "../../../../../content/roster.json";
import { parseConversation } from "@/lib/chat-history";
import {
  accountSession,
  sameOrigin,
  workspaceHeaders,
} from "@/lib/workspace/server";
import { smallJson } from "@/lib/small-json";

const slugs = new Set(roster.map((mentor) => mentor.slug));
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: workspaceHeaders });

export async function GET(request: Request) {
  try {
    const { client } = await accountSession(request);
    const params = new URL(request.url).searchParams;
    if (params.has("id")) {
      const { data, error } = await client
        .from("sauce_chats")
        .select("version,conversation")
        .eq("id", params.get("id"))
        .eq("slug", params.get("slug"))
        .maybeSingle();
      if (error)
        return json({ error: "Could not open the saved conversation." }, 503);
      return data
        ? json(data)
        : json({ error: "This cloud copy has been removed." }, 404);
    }
    const { data, error } = await client
      .from("sauce_chats")
      .select(
        "slug,id,version,updated_at,title:conversation->>title,product:conversation->>appProfileId,deleted:conversation->>deletedAt",
      )
      .order("updated_at", { ascending: false });
    return error
      ? json({ error: "Could not load cloud chats." }, 503)
      : json({ chats: data });
  } catch {
    return json({ error: "Sign in to access synced chats." }, 401);
  }
}
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const { client } = await accountSession(request);
    const body = await smallJson(request, 750000);
    if (
      typeof body.slug !== "string" ||
      !slugs.has(body.slug) ||
      typeof body.id !== "string" ||
      !/^[\w-]{1,100}$/.test(body.id) ||
      !Number.isSafeInteger(body.version)
    )
      return json({ error: "Invalid chat identity." }, 400);
    const chat =
      body.remove === true
        ? null
        : parseConversation(JSON.stringify(body.conversation), slugs);
    if (
      body.remove !== true &&
      (!chat || chat.slug !== body.slug || chat.id !== body.id)
    )
      return json({ error: "Invalid conversation." }, 400);
    const { data, error } = await client.rpc("sauce_write_chat", {
      chat_slug: body.slug,
      chat_id: body.id,
      expected_version: body.version,
      payload: chat,
    });
    if (error?.code === "PT409")
      return json(
        {
          error:
            "This chat changed on another device. Open the latest copy in Workspace. Your local edits are still here.",
        },
        409,
      );
    return error
      ? json(
          {
            error:
              "Could not sync this chat. Check the cloud chat and size limits.",
          },
          400,
        )
      : json({ version: data });
  } catch {
    return json(
      { error: "Could not save. Check the account and conversation size." },
      400,
    );
  }
}
