import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/app/lib/auth";

/**
 * Garantit qu'un utilisateur est connecté pour les pages app.
 * Redirige vers `/login` sinon, et retourne `session.user`.
 */
export async function requireAppUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  return session.user;
}
