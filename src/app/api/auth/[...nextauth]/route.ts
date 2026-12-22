import type { NextRequest } from "next/server";
import { handlers } from "@/auth";
import { enforceArcjet } from "@/lib/arcjet";

export const GET = handlers.GET;

export async function POST(req: NextRequest) {
  return (await enforceArcjet(req)) ?? handlers.POST(req);
}
