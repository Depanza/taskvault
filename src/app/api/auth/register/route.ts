import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { lists, users } from "@/db/schema";
import { enforceArcjet } from "@/lib/arcjet";

const body = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128),
});

const duplicate = () => Response.json({ error: "That email is already registered." }, { status: 409 });

export async function POST(req: Request) {
  const denied = await enforceArcjet(req);
  if (denied) return denied;
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return Response.json({ error: "Enter a name, a valid email and a password of 8 to 128 characters." }, { status: 400 });
  const { name, email, password } = parsed.data;
  const [existing] = await db.select({ id: users.id }).from(users).where(sql`lower(${users.email}) = ${email}`).limit(1);
  if (existing) return duplicate();

  const id = crypto.randomUUID();
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    // batch runs as one transaction: no user is left without an Inbox
    await db.batch([
      db.insert(users).values({ id, name, email, passwordHash }),
      db.insert(lists).values({ userId: id, name: "Inbox" }),
    ]);
  } catch (e) {
    const err = e as { code?: string; cause?: { code?: string } };
    if ((err.cause?.code ?? err.code) === "23505") return duplicate();
    throw e;
  }
  return Response.json({ ok: true }, { status: 201 });
}
