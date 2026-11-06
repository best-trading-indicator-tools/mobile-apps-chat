import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
import {
  accountSession,
  sameOrigin,
  workspaceConfig,
  workspaceHeaders,
} from "@/lib/workspace/server";
import { z } from "zod";
const id = z.string().regex(/^[\w-]{1,100}$/);
const bucket = "sauce-test-assets";
function admin() {
  const { url } = workspaceConfig();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Asset storage unavailable.");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
export async function GET(request: Request) {
  try {
    const { client } = await accountSession(request),
      params = new URL(request.url).searchParams;
    const product = id.parse(params.get("product")),
      memory = id.parse(params.get("memory"));
    const { data, error } = await client
      .from("sauce_test_assets")
      .select("id,name,stage,path")
      .eq("product_id", product)
      .eq("memory_id", memory)
      .order("created_at");
    if (error) throw error;
    const assets = await Promise.all(
      data.map(async (asset) => {
        const { data: signed, error } = await client.storage
          .from(bucket)
          .createSignedUrl(asset.path, 300);
        if (error) throw error;
        return {
          id: asset.id,
          name: asset.name,
          stage: asset.stage,
          url: signed.signedUrl,
        };
      }),
    );
    return Response.json({ assets }, { headers: workspaceHeaders });
  } catch {
    return Response.json(
      { error: "Could not load these pictures. Sign in and retry." },
      { status: 400, headers: workspaceHeaders },
    );
  }
}
export async function POST(request: Request) {
  let reserved: { id: string; path: string } | null = null;
  try {
    sameOrigin(request);
    const { client } = await accountSession(request);
    // Read with a streaming bound before parsing multipart data.
    const reader = request.body?.getReader();
    if (!reader) throw new Error("Attach a picture.");
    const parts: Uint8Array[] = [];
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > 2200000) {
        await reader.cancel();
        throw new Error("Use a picture smaller than 2 MB.");
      }
      parts.push(value);
    }
    const form = await new Response(Buffer.concat(parts), {
      headers: { "Content-Type": request.headers.get("content-type") || "" },
    }).formData();
    const product = id.parse(form.get("product")),
      memory = id.parse(form.get("memory")),
      stage = z.enum(["before", "after"]).parse(form.get("stage")),
      file = form.get("file");
    if (
      !(file instanceof File) ||
      file.size > 2000000 ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    )
      throw new Error("Choose a JPG, PNG or WebP picture under 2 MB.");
    const bytes = await sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 25_000_000,
    })
      .rotate()
      .resize({
        width: 1800,
        height: 1800,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({ quality: 88 })
      .toBuffer();
    const { data, error } = await client.rpc("sauce_reserve_test_asset", {
      product_id: product,
      memory_id: memory,
      stage,
      filename: file.name.slice(0, 160) || `Picture ${randomUUID()}`,
    });
    if (error)
      throw new Error("Save this test first. Each test can hold six pictures.");
    reserved = data;
    const { error: uploadError } = await admin()
      .storage.from(bucket)
      .upload(reserved!.path, bytes, {
        contentType: "image/jpeg",
        upsert: false,
      });
    if (uploadError) throw uploadError;
    return Response.json({ ok: true }, { headers: workspaceHeaders });
  } catch (error) {
    if (reserved) {
      const service = admin();
      await service.storage.from(bucket).remove([reserved.path]);
      await service.from("sauce_test_assets").delete().eq("id", reserved.id);
    }
    return Response.json(
      {
        error:
          error instanceof z.ZodError
            ? "Select a saved test."
            : error instanceof Error
              ? error.message
              : "Could not save this picture.",
      },
      { status: 400, headers: workspaceHeaders },
    );
  }
}
export async function DELETE(request: Request) {
  try {
    sameOrigin(request);
    const { client, user } = await accountSession(request);
    const assetId = z.uuid().parse(new URL(request.url).searchParams.get("id"));
    const { data, error } = await client
      .from("sauce_test_assets")
      .select("path")
      .eq("id", assetId)
      .single();
    if (error || !data) throw new Error();
    const service = admin();
    const removed = await service.storage.from(bucket).remove([data.path]);
    if (removed.error) throw removed.error;
    const deleted = await service
      .from("sauce_test_assets")
      .delete()
      .eq("id", assetId)
      .eq("user_id", user.id);
    if (deleted.error) throw deleted.error;
    return Response.json({ ok: true }, { headers: workspaceHeaders });
  } catch {
    return Response.json(
      { error: "Could not remove this picture." },
      { status: 400, headers: workspaceHeaders },
    );
  }
}
