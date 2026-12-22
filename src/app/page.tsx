import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import AuthForm from "./AuthForm";

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if ((await auth())?.user?.id) redirect("/dashboard");
  const { error } = await searchParams;

  async function oauth(form: FormData) {
    "use server";
    const provider = form.get("provider") === "google" ? "google" : "github";
    await signIn(provider, { redirectTo: "/dashboard" });
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6">
      <header>
        <h1 className="text-4xl font-bold tracking-tight">TaskVault</h1>
        <p className="mt-2 text-slate-400">Your lists, visible only to your account.</p>
      </header>
      {error && (
        <p role="alert" className="text-sm text-rose-400">
          {error === "OAuthAccountNotLinked"
            ? "That email already has an account. Sign in the way you first did."
            : "Sign-in failed. Try again."}
        </p>
      )}
      <form action={oauth} className="grid gap-2">
        <button className="ghost" name="provider" value="github">Continue with GitHub</button>
        <button className="ghost" name="provider" value="google">Continue with Google</button>
      </form>
      <AuthForm />
    </main>
  );
}
