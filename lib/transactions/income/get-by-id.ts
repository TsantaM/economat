import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { transactions } from "@/db/schema";
import type { TransactionRecord } from "@/lib/finance";

import { mapRow } from "../shared";

/**
 * Récupère une entrée d'argent par id, uniquement si elle appartient
 * à l'utilisateur et que son type est bien `income`.
 * Retourne `null` si introuvable.
 */
export async function getIncomeById(
  userId: string,
  id: string,
): Promise<TransactionRecord | null> {
  const [row] = await db
    .select()
    .from(transactions)
    .where(
      and(
        eq(transactions.id, id),
        eq(transactions.userId, userId),
        eq(transactions.type, "income"),
      ),
    )
    .limit(1);

  return row ? mapRow(row) : null;
}
