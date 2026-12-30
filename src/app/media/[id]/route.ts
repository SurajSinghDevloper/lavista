import type { NextRequest } from "next/server";
import { serveMedia } from "@/server/resources/website";

/** Public photos for the website (published projects, company logo). Everything else stays behind login. */
export async function GET(req: NextRequest, ctx: RouteContext<"/media/[id]">) {
  const { id } = await ctx.params;
  return serveMedia(req, id);
}
