import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

import { auth } from "@/app/lib/auth";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in | Economat",
  description: "Sign in to Economat with your Google account.",
};

export default async function LoginPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="relative flex flex-1 items-center justify-center px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,oklch(0.96_0.02_70)_0%,transparent_55%),radial-gradient(ellipse_at_bottom,oklch(0.97_0.01_40)_0%,transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top,oklch(0.28_0.03_50)_0%,transparent_55%),radial-gradient(ellipse_at_bottom,oklch(0.22_0.02_40)_0%,transparent_50%)]"
      />
      <LoginForm />
    </main>
  );
}
