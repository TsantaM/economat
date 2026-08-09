import { db } from "@/db";
import { transactions } from "@/db/schema";
import type { TransactionRecord } from "@/lib/finance";
import { getUserPreferredCurrency } from "@/lib/user-preferences";

import {
  assertCreateInput,
  mapRow,
  normalizeLabel,
  normalizeNote,
  resolveCurrency,
  type CreateTransactionInput,
} from "../shared";

/**
 * Crée une dépense (type `expense`) pour un utilisateur.
 * Si aucune devise n'est fournie, utilise la devise préférée du compte.
 * Retourne l'enregistrement persisté et typé.
 */
export async function createExpense(
  userId: string,
  input: CreateTransactionInput,
): Promise<TransactionRecord> {
  assertCreateInput("expense", input);

  const currency = resolveCurrency(
    input.currency,
    await getUserPreferredCurrency(userId),
  );

  const [row] = await db
    .insert(transactions)
    .values({
      id: crypto.randomUUID(),
      userId,
      type: "expense",
      category: input.category,
      label: normalizeLabel(input.label),
      amountMinor: input.amountMinor,
      currency,
      date: input.date,
      note: normalizeNote(input.note),
    })
    .returning();

  if (!row) {
    throw new Error("Failed to create expense entry.");
  }

  return mapRow(row);
}
