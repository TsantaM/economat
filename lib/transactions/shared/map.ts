import { transactions } from "@/db/schema";
import {
  isCurrencyCode,
  isTransactionCategory,
  isTransactionType,
  type Transaction,
  type TransactionRecord,
} from "@/lib/finance";

type TransactionRow = typeof transactions.$inferSelect;

/**
 * Convertit une ligne Drizzle en `TransactionRecord` typé.
 * Vérifie que type / catégorie / devise stockés restent des valeurs supportées.
 */
export function mapRow(row: TransactionRow): TransactionRecord {
  if (!isTransactionType(row.type)) {
    throw new Error(`Corrupt transaction type for ${row.id}.`);
  }
  if (!isTransactionCategory(row.category)) {
    throw new Error(`Corrupt transaction category for ${row.id}.`);
  }
  if (!isCurrencyCode(row.currency)) {
    throw new Error(`Corrupt transaction currency for ${row.id}.`);
  }

  return {
    id: row.id,
    userId: row.userId,
    type: row.type,
    category: row.category,
    label: row.label,
    amountMinor: row.amountMinor,
    currency: row.currency,
    date: row.date,
    note: row.note ?? undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/**
 * Réduit un enregistrement DB au modèle finance (sans userId / timestamps).
 * Utilisé avant les calculs de solde, totaux et conversions.
 */
export function toFinanceTransaction(record: TransactionRecord): Transaction {
  return {
    id: record.id,
    type: record.type,
    category: record.category,
    label: record.label,
    amountMinor: record.amountMinor,
    currency: record.currency,
    date: record.date,
    note: record.note,
  };
}
