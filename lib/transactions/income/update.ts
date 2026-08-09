import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { transactions } from "@/db/schema";
import type { TransactionRecord } from "@/lib/finance";

import {
  assertUpdateInput,
  mapRow,
  normalizeLabel,
  normalizeNote,
  type UpdateTransactionInput,
} from "../shared";
import { getIncomeById } from "./get-by-id";

/**
 * Met à jour une entrée d'argent existante.
 * Seuls les champs présents dans `input` sont modifiés.
 * Si le patch est vide, renvoie simplement l'entrée courante.
 * Retourne `null` si l'entrée n'existe pas (ou n'est pas un income).
 */
export async function updateIncome(
  userId: string,
  id: string,
  input: UpdateTransactionInput,
): Promise<TransactionRecord | null> {
  assertUpdateInput("income", input);

  const patch: Partial<typeof transactions.$inferInsert> = {};

  if (input.category != null) patch.category = input.category;
  if (input.label != null) patch.label = normalizeLabel(input.label);
  if (input.amountMinor != null) patch.amountMinor = input.amountMinor;
  if (input.currency != null) patch.currency = input.currency;
  if (input.date != null) patch.date = input.date;
  if (input.note !== undefined) patch.note = normalizeNote(input.note);

  if (Object.keys(patch).length === 0) {
    return getIncomeById(userId, id);
  }

  const [row] = await db
    .update(transactions)
    .set(patch)
    .where(
      and(
        eq(transactions.id, id),
        eq(transactions.userId, userId),
        eq(transactions.type, "income"),
      ),
    )
    .returning();

  return row ? mapRow(row) : null;
}
