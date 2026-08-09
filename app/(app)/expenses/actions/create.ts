"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { auth } from "@/app/lib/auth";
import {
  getCategoriesForType,
  isCurrencyCode,
  isTransactionCategory,
} from "@/lib/finance";
import { createExpense } from "@/lib/transactions/expenses/create";
import {
  parseAmountToMinor,
  readTransactionFormFields,
  type ActionResult,
} from "@/lib/transactions/shared/form";
import { getUserPreferredCurrency } from "@/lib/user-preferences";

/**
 * Invalide le cache Next des pages finance après une mutation.
 */
function revalidateFinancePaths() {
  revalidatePath("/dashboard");
  revalidatePath("/income");
  revalidatePath("/expenses");
}

/**
 * Server Action : crée une dépense depuis un FormData.
 * Vérifie la session, valide catégorie/devise, convertit le montant
 * saisi en unités mineures, puis appelle `createExpense`.
 */
export async function createExpenseAction(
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

    const currency =
      typeof currencyRaw === "string" && currencyRaw.length > 0
        ? currencyRaw
        : undefined;

    if (currency != null && !isCurrencyCode(currency)) {
      return { ok: false, error: "Unsupported currency." };
    }

    const resolvedCurrency =
      currency ?? (await getUserPreferredCurrency(session.user.id));
    const amountMinor = parseAmountToMinor(amountRaw, resolvedCurrency);

    await createExpense(session.user.id, {
      category: categoryRaw,
      label,
      amountMinor,
      currency: resolvedCurrency,
      date,
      note: note || null,
    });

    revalidateFinancePaths();
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to create expense.",
    };
  }
}
