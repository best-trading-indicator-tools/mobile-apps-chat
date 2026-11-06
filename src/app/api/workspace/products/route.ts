import {
  accountSession,
  sameOrigin,
  workspaceHeaders,
} from "@/lib/workspace/server";
import { cleanAppProfile } from "@/lib/app-profile";
import { smallJson } from "@/lib/small-json";
import { z } from "zod";
export async function GET(request: Request) {
  try {
    const { client } = await accountSession(request);
    const { data, error } = await client
      .from("sauce_products")
      .select("id,profile,version,deleted_at");
    if (error) throw error;
    return Response.json({ products: data }, { headers: workspaceHeaders });
  } catch {
    return Response.json(
      { error: "Sign in to load your saved products." },
      { status: 401, headers: workspaceHeaders },
    );
  }
}
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const { client } = await accountSession(request);
    const body = await smallJson(request, 220000);
    const id = z
        .string()
        .regex(/^[\w-]{1,100}$/)
        .parse(body.id),
      expected = z.number().int().min(0).parse(body.version);
    const profile =
      body.deleted === true ? null : cleanAppProfile(body.profile);
    if (profile && profile.id !== id)
      throw new Error("Product identity does not match.");
    const { data, error } = await client.rpc("sauce_save_product", {
      product_id: id,
      expected_version: expected,
      product_profile: profile,
    });
    if (error)
      return Response.json(
        {
          error:
            error.code === "PT409"
              ? "This product changed on another device. Your local changes are safe; review the conflict in My workspace."
              : "Could not save this product. Check your account limits and retry.",
        },
        {
          status: error.code === "PT409" ? 409 : 400,
          headers: workspaceHeaders,
        },
      );
    return Response.json({ product: data }, { headers: workspaceHeaders });
  } catch {
    return Response.json(
      { error: "Could not save. Sign in and check the product details." },
      { status: 400, headers: workspaceHeaders },
    );
  }
}
