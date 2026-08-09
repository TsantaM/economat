"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { auth } from "@/app/lib/auth";
import {
  getCategoriesForType,
  isCurrencyCode,
  isTransactionCategory,
} from "@/lib/finance";
import { updateExpense } from "@/lib/transactions/expenses/update";
import {
  parseAmountToMinor,
  readTransactionFormFields,
  type ActionResult,
} from "@/lib/transactions/shared/form";

/**
 * Invalide le cache Next des pages finance après une mutation.
 */
function revalidateFinancePaths() {
  revalidatePath("/dashboard");
  revalidatePath("/income");
  revalidatePath("/expenses");
}

/**
 * Server Action : met à jour une dépense existante.
 * Parse le FormData, valide les champs, puis délègue à `updateExpense`.
 */
export async function updateExpenseAction(
  id: string,
  formData: FormData,
): Promise<ActionResult> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { ok: false, error: "You must be signed in." };
  }

  try {
    const { categoryRaw, label, amountRaw, date, note, currencyRaw } =
      readTransactionFormFields(formData);
    const currency =
      typeof currencyRaw === "string" ? currencyRaw : String(currencyRaw ?? "");

    if (!isTransactionCategory(categoryRaw)) {
      return { ok: false, error: "Invalid category." };
    }
    if (
      !(getCategoriesForType("expense") as readonly string[]).includes(
        categoryRaw,
      )
    ) {
      return { ok: false, error: "Category does not match expense entries." };
    }
    if (!isCurrencyCode(currency)) {
      return { ok: false, error: "Unsupported currency." };
    }

    const amountMinor = parseAmountToMinor(amountRaw, currency);
    const updated = await updateExpense(session.user.id, id, {
      category: categoryRaw,
      label,
      amountMinor,
      currency,
      date,
      note: note || null,
    });

    if (!updated) {
      return { ok: false, error: "Expense entry not found." };
    }

    revalidateFinancePaths();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to update expense.",
    };
  }
}
