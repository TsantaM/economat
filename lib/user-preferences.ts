import { eq } from "drizzle-orm";

import { db } from "@/db";
import { userPreferences } from "@/db/schema";
import {
  DEFAULT_CURRENCY,
  parseCurrency,
  type CurrencyCode,
} from "@/lib/finance";

/**
 * Lit la devise préférée du compte.
 * Si aucune préférence n'existe encore, retourne `DEFAULT_CURRENCY` (MGA).
 */
export async function getUserPreferredCurrency(
  userId: string,
): Promise<CurrencyCode> {
  const [row] = await db
    .select({ preferredCurrency: userPreferences.preferredCurrency })
    .from(userPreferences)
    .where(eq(userPreferences.userId, userId))
    .limit(1);

  return parseCurrency(row?.preferredCurrency, DEFAULT_CURRENCY);
}

/**
 * Enregistre (ou met à jour) la devise préférée du compte.
 * Upsert sur `user_id` : crée la ligne si absente, sinon met à jour.
 */
export async function setUserPreferredCurrency(
  userId: string,
  currency: CurrencyCode,
): Promise<CurrencyCode> {
  await db
    .insert(userPreferences)
    .values({
      userId,
      preferredCurrency: currency,
    })
    .onConflictDoUpdate({
      target: userPreferences.userId,
      set: {
        preferredCurrency: currency,
        updatedAt: new Date(),
      },
    });

  return currency;
}
