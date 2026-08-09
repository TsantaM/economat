import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { transactions } from "@/db/schema";

/**
 * Supprime une dépense.
 * Ne supprime que si l'id appartient à l'utilisateur et que le type est `expense`.
 * Retourne `true` si une ligne a été supprimée, sinon `false`.
 */
export async function deleteExpense(
  userId: string,
  id: string,
): Promise<boolean> {
  const deleted = await db
    .delete(transactions)
    .where(
      and(
        eq(transactions.id, id),
        eq(transactions.userId, userId),
        eq(transactions.type, "expense"),
      ),
    )
    .returning({ id: transactions.id });

  return deleted.length > 0;
}
