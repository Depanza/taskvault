import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { lists } from "@/db/schema";
import { enforceArcjet } from "@/lib/arcjet";

const body = z.object({ name: z.string().trim().min(1).max(80) });

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return Response.json(await db.select().from(lists).where(eq(lists.userId, session.user.id)).orderBy(asc(lists.createdAt)));
}

export async function POST(req: Request) {
  const denied = await enforceArcjet(req);
  if (denied) return denied;
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "List names need 1 to 80 characters." }, { status: 400 });
  const [list] = await db.insert(lists).values({ name: parsed.data.name, userId: session.user.id }).returning();
  return Response.json(list, { status: 201 });
}
