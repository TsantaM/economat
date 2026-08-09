"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { auth } from "@/app/lib/auth";
import { deleteExpense } from "@/lib/transactions/expenses/delete";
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
 * Server Action : supprime une dépense par id
 * (uniquement si elle appartient à l'utilisateur connecté).
 */
export async function deleteExpenseAction(id: string): Promise<ActionResult> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { ok: false, error: "You must be signed in." };
  }

  try {
    const deleted = await deleteExpense(session.user.id, id);
    if (!deleted) {
      return { ok: false, error: "Expense entry not found." };
    }

    revalidateFinancePaths();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to delete expense.",
    };
  }
}
