import type { NextRequest } from "next/server";
import { isWatchItemId } from "@/data/watchlist";
import { AUTH_COOKIE, isAuthorized } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { isEditableStatus } from "@/lib/types";

export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/status/[id]">,
) {
  if (!isAuthorized(request.cookies.get(AUTH_COOKIE)?.value)) {
    return Response.json({ error: "Unlock with your PIN first." }, { status: 401 });
  }

  const id = Number((await ctx.params).id);
  if (!isWatchItemId(id)) {
    return Response.json({ error: "Unknown item." }, { status: 404 });
  }

  const body: unknown = await request.json().catch(() => null);
  const status = (body as { status?: unknown } | null)?.status;
  if (!isEditableStatus(status)) {
    return Response.json({ error: "Invalid status." }, { status: 400 });
  }

  await getStore().setStatus(id, status);
  return Response.json({ id, status });
}
