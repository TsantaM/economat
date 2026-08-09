import { sql } from "drizzle-orm";

import { db } from "@/db";
import { transactions } from "@/db/schema";

import {
  buildListFilters,
  type ListTransactionsOptions,
} from "../shared";

/**
 * Compte le nombre d'entrées d'argent d'un utilisateur,
 * avec les mêmes filtres de dates que `listIncome` (sans pagination).
 */
export async function countIncome(
  userId: string,
  options: Omit<ListTransactionsOptions, "limit" | "offset"> = {},
): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(transactions)
    .where(buildListFilters(userId, "income", options));

  return row?.count ?? 0;
}
