import { connection } from "next/server";
import { getStore } from "@/lib/store";

export async function GET() {
  await connection();
  const statuses = await getStore().getStatuses();
  return Response.json(
    { statuses },
    { headers: { "Cache-Control": "no-store" } },
  );
}
