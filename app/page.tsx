import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/app/lib/auth";
import { SignOutButton } from "@/components/auth/sign-out-button";

export default async function Home() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-2xl font-semibold tracking-tight">Economat</h1>
      <p className="text-muted-foreground">
        Connecté en tant que{" "}
        <span className="font-medium text-foreground">{session.user.email}</span>
      </p>
      <SignOutButton />
    </main>
  );
}
