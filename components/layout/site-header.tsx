import Link from "next/link";
import { headers, cookies } from "next/headers";

import { auth } from "@/app/lib/auth";
import { UserMenu } from "@/components/layout/user-menu";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { parseTheme, THEME_COOKIE } from "@/lib/theme";

export async function SiteHeader() {
  const [session, cookieStore] = await Promise.all([
    auth.api.getSession({ headers: await headers() }),
    cookies(),
  ]);
  const theme = parseTheme(cookieStore.get(THEME_COOKIE)?.value);

  return (
    <header className="sticky top-0 z-50 border-b border-border/30 bg-background/40 pt-[env(safe-area-inset-top)] backdrop-blur-xl supports-[backdrop-filter]:bg-background/25">
      <div className="mx-auto flex h-12 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:h-14 sm:gap-4 sm:px-6">
        <Link
          href="/"
          className="min-h-11 min-w-0 truncate py-2 text-base font-semibold tracking-tight text-foreground transition-opacity hover:opacity-80 active:opacity-70"
        >
          Economat
        </Link>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <ThemeToggle initialTheme={theme} />
          {session ? (
            <UserMenu
              user={{
                name: session.user.name,
                email: session.user.email,
                image: session.user.image,
              }}
            />
          ) : (
            <Button asChild size="sm" className="min-h-9 px-3 sm:min-h-8">
              <Link href="/login">Sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
