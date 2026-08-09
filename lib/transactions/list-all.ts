import { desc } from "drizzle-orm";

import { db } from "@/db";
import { transactions } from "@/db/schema";
import type { TransactionRecord } from "@/lib/finance";

import {
  buildListFilters,
  clampPagination,
  mapRow,
  type ListTransactionsOptions,
} from "./shared";

/**
 * Liste toutes les transactions d'un utilisateur (income + expenses),
 * triées du plus récent au plus ancien. Utilisé notamment par le dashboard.
 */
export async function listAllTransactions(
  userId: string,
  options: ListTransactionsOptions = {},
): Promise<TransactionRecord[]> {
  const { limit, offset } = clampPagination(options);

  const rows = await db
    .select()
    .from(transactions)
    .where(buildListFilters(userId, undefined, options))
    .orderBy(desc(transactions.date), desc(transactions.createdAt))
    .limit(limit)
    .offset(offset);

  return rows.map(mapRow);
}
