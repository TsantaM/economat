"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { auth } from "@/app/lib/auth";
import { deleteIncome } from "@/lib/transactions/income/delete";
import type { ActionResult } from "@/lib/transactions/shared/form";

/**
 * Invalide le cache Next des pages finance après une mutation.
 */
function revalidateFinancePaths() {
  revalidatePath("/dashboard");
  revalidatePath("/income");
  revalidatePath("/expenses");
}

/**
 * Server Action : supprime une entrée d'argent par id
 * (uniquement si elle appartient à l'utilisateur connecté).
 */
export async function deleteIncomeAction(id: string): Promise<ActionResult> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { ok: false, error: "You must be signed in." };
  }

  try {
    const deleted = await deleteIncome(session.user.id, id);
    if (!deleted) {
      return { ok: false, error: "Income entry not found." };
    }

    revalidateFinancePaths();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to delete income.",
    };
  }
}
