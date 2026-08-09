"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { auth } from "@/app/lib/auth";
import { isCurrencyCode, type CurrencyCode } from "@/lib/finance";
import { setUserPreferredCurrency } from "@/lib/user-preferences";

/**
 * Server Action : met à jour la devise préférée du compte connecté,
 * puis invalide les pages qui affichent des montants convertis.
 */
export async function updatePreferredCurrencyAction(
  currency: string,
): Promise<{ ok: true; currency: CurrencyCode } | { ok: false; error: string }> {
  if (!isCurrencyCode(currency)) {
    return { ok: false, error: "Unsupported currency." };
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { ok: false, error: "You must be signed in." };
  }

  const saved = await setUserPreferredCurrency(session.user.id, currency);
  revalidatePath("/dashboard");
  revalidatePath("/income");
  revalidatePath("/expenses");
  revalidatePath("/settings");

  return { ok: true, currency: saved };
}
