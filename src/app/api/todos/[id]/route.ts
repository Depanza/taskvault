import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { todos } from "@/db/schema";
import { enforceArcjet } from "@/lib/arcjet";

type Ctx = { params: Promise<{ id: string }> };
const body = z
  .object({ title: z.string().trim().min(1).max(500).optional(), completed: z.boolean().optional() })
  .refine((v) => v.title !== undefined || v.completed !== undefined);
const notFound = () => Response.json({ error: "Task not found." }, { status: 404 });

export async function PATCH(req: Request, { params }: Ctx) {
  const denied = await enforceArcjet(req);
  if (denied) return denied;
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const id = z.string().uuid().safeParse((await params).id);
  if (!id.success) return notFound();
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid task update." }, { status: 400 });
  const [todo] = await db.update(todos).set(parsed.data)
    .where(and(eq(todos.id, id.data), eq(todos.userId, session.user.id))).returning();
  return todo ? Response.json(todo) : notFound();
}

export async function DELETE(req: Request, { params }: Ctx) {
  const denied = await enforceArcjet(req);
  if (denied) return denied;
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const id = z.string().uuid().safeParse((await params).id);
  if (!id.success) return notFound();
  const [todo] = await db.delete(todos)
    .where(and(eq(todos.id, id.data), eq(todos.userId, session.user.id))).returning();
  return todo ? Response.json({ ok: true }) : notFound();
}
