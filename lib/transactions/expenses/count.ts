import { sql } from "drizzle-orm";

import { db } from "@/db";
import { transactions } from "@/db/schema";

import {
  buildListFilters,
  type ListTransactionsOptions,
} from "../shared";

/**
 * Compte le nombre de dépenses d'un utilisateur,
 * avec les mêmes filtres de dates que `listExpenses` (sans pagination).
 */
export async function countExpenses(
  userId: string,
  options: Omit<ListTransactionsOptions, "limit" | "offset"> = {},
): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(transactions)
    .where(buildListFilters(userId, "expense", options));

  return row?.count ?? 0;
}
