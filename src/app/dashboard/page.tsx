import { asc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { db } from "@/db";
import { lists } from "@/db/schema";
import TodoApp from "./TodoApp";

export default async function Dashboard() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");
  const userId = session.user.id;

  let rows = await db.select().from(lists).where(eq(lists.userId, userId)).orderBy(asc(lists.createdAt));
  if (!rows.length) rows = await db.insert(lists).values({ userId, name: "Inbox" }).returning();

  async function logout() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <div className="mx-auto max-w-5xl p-4">
      <header className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <h1 className="text-xl font-bold">TaskVault</h1>
        <div className="flex min-w-0 items-center gap-3">
          <span className="truncate text-sm text-slate-400">{session.user.email}</span>
          <form action={logout}><button className="ghost whitespace-nowrap">Sign out</button></form>
        </div>
      </header>
      <TodoApp initialLists={rows.map(({ id, name }) => ({ id, name }))} />
    </div>
  );
}
