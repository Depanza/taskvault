import { and, count, eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { lists } from "@/db/schema";
import { enforceArcjet } from "@/lib/arcjet";

type Ctx = { params: Promise<{ id: string }> };
const body = z.object({ name: z.string().trim().min(1).max(80) });
const notFound = () => Response.json({ error: "List not found." }, { status: 404 });

export async function PATCH(req: Request, { params }: Ctx) {
  const denied = await enforceArcjet(req);
  if (denied) return denied;
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const id = z.string().uuid().safeParse((await params).id);
  if (!id.success) return notFound();
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "List names need 1 to 80 characters." }, { status: 400 });
  const [list] = await db.update(lists).set({ name: parsed.data.name })
    .where(and(eq(lists.id, id.data), eq(lists.userId, session.user.id))).returning();
  return list ? Response.json(list) : notFound();
}

export async function DELETE(req: Request, { params }: Ctx) {
  const denied = await enforceArcjet(req);
  if (denied) return denied;
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const id = z.string().uuid().safeParse((await params).id);
  if (!id.success) return notFound();
  const mine = and(eq(lists.id, id.data), eq(lists.userId, session.user.id));
  const [found] = await db.select({ id: lists.id }).from(lists).where(mine);
  if (!found) return notFound();
  const [{ total }] = await db.select({ total: count() }).from(lists).where(eq(lists.userId, session.user.id));
  if (total <= 1) return Response.json({ error: "You need at least one list." }, { status: 409 });
  await db.delete(lists).where(mine);
  return Response.json({ ok: true });
}
