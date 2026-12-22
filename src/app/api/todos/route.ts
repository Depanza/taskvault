import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/db";
import { lists, todos } from "@/db/schema";
import { enforceArcjet } from "@/lib/arcjet";

const body = z.object({ listId: z.string().uuid(), title: z.string().trim().min(1).max(500) });
const notFound = () => Response.json({ error: "List not found." }, { status: 404 });

async function ownsList(listId: string, userId: string) {
  const rows = await db.select({ id: lists.id }).from(lists).where(and(eq(lists.id, listId), eq(lists.userId, userId)));
  return rows.length > 0;
}

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const listId = z.string().uuid().safeParse(new URL(req.url).searchParams.get("listId"));
  if (!listId.success || !(await ownsList(listId.data, session.user.id))) return notFound();
  return Response.json(await db.select().from(todos)
    .where(and(eq(todos.listId, listId.data), eq(todos.userId, session.user.id))).orderBy(asc(todos.createdAt)));
}

export async function POST(req: Request) {
  const denied = await enforceArcjet(req);
  if (denied) return denied;
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Tasks need 1 to 500 characters." }, { status: 400 });
  if (!(await ownsList(parsed.data.listId, session.user.id))) return notFound();
  const [todo] = await db.insert(todos).values({ ...parsed.data, userId: session.user.id }).returning();
  return Response.json(todo, { status: 201 });
}
