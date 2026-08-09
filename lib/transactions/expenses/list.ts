import { desc } from "drizzle-orm";

import { db } from "@/db";
import { transactions } from "@/db/schema";
import type { TransactionRecord } from "@/lib/finance";

import {
  buildListFilters,
  clampPagination,
  mapRow,
  type ListTransactionsOptions,
} from "../shared";

/**
 * Liste les dépenses d'un utilisateur, du plus récent au plus ancien.
 * Accepte une plage de dates et une pagination bornée.
 */
export async function listExpenses(
  userId: string,
  options: ListTransactionsOptions = {},
): Promise<TransactionRecord[]> {
  const { limit, offset } = clampPagination(options);

  const rows = await db
    .select()
    .from(transactions)
    .where(buildListFilters(userId, "expense", options))
    .orderBy(desc(transactions.date), desc(transactions.createdAt))
    .limit(limit)
    .offset(offset);

  return rows.map(mapRow);
}
