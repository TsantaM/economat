import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";

import { auth } from "@/app/lib/auth";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Economat",
  description: "Simple inventory and supply management for your organization.",
};

export default async function LandingPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <main className="relative flex flex-1 flex-col">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,oklch(0.96_0.02_70)_0%,transparent_55%),radial-gradient(ellipse_at_bottom,oklch(0.97_0.01_40)_0%,transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top,oklch(0.28_0.03_50)_0%,transparent_55%),radial-gradient(ellipse_at_bottom,oklch(0.22_0.02_40)_0%,transparent_50%)]"
      />

      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-8 sm:gap-8 sm:px-6 sm:py-24">
        <div className="max-w-xl space-y-3 sm:space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Economat
          </h1>
          <p className="text-lg font-medium leading-snug tracking-tight text-foreground/90 sm:text-xl md:text-2xl">
            Stock and supplies, kept under control.
          </p>
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base md:text-lg">
            Track inventory, manage restocks, and keep your organization&apos;s
            supplies organized in one place.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          {session ? (
            <Button asChild size="lg" className="h-12 w-full sm:h-10 sm:w-auto">
              <Link href="/dashboard">Go to dashboard</Link>
            </Button>
          ) : (
            <>
              <Button
                asChild
                size="lg"
                className="h-12 w-full sm:h-10 sm:w-auto"
              >
                <Link href="/login">Get started</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 w-full sm:h-10 sm:w-auto"
              >
                <Link href="/login">Sign in</Link>
              </Button>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
