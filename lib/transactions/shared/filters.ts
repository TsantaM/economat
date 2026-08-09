import { and, eq, gte, lte, type SQL } from "drizzle-orm";

import { transactions } from "@/db/schema";

import type { ListTransactionsOptions, TransactionKind } from "./types";
import { assertValidDate } from "./validation";

/**
 * Construit le filtre SQL WHERE pour lister des transactions.
 * Toujours limité à un utilisateur ; peut restreindre par type (income/expense)
 * et par plage de dates inclusive (`fromDate` / `toDate`).
 */
export function buildListFilters(
  userId: string,
  kind?: TransactionKind,
  options: ListTransactionsOptions = {},
): SQL {
  const filters: SQL[] = [eq(transactions.userId, userId)];

  if (kind) {
    filters.push(eq(transactions.type, kind));
  }
  if (options.fromDate) {
    assertValidDate(options.fromDate, "fromDate");
    filters.push(gte(transactions.date, options.fromDate));
  }
  if (options.toDate) {
    assertValidDate(options.toDate, "toDate");
    filters.push(lte(transactions.date, options.toDate));
  }

  return and(...filters)!;
}

/**
 * Borne la pagination pour éviter des requêtes trop larges :
 * `limit` entre 1 et 200 (défaut 50), `offset` >= 0.
 */
export function clampPagination(options: ListTransactionsOptions) {
  return {
    limit: Math.min(Math.max(options.limit ?? 50, 1), 200),
    offset: Math.max(options.offset ?? 0, 0),
  };
}
