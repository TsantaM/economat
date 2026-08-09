import type { CurrencyCode } from "./currency";

export const TRANSACTION_TYPES = ["income", "expense"] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const TRANSACTION_CATEGORIES = [
  "sales",
  "contribution",
  "refund",
  "supplies",
  "utilities",
  "maintenance",
  "other",
] as const;
export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];

/** Mouvement financier prêt pour les calculs / l'affichage. */
export type Transaction = {
  id: string;
  type: TransactionType;
  category: TransactionCategory;
  label: string;
  /** Integer minor units (cents for EUR/USD, whole ariary for MGA) */
  amountMinor: number;
  /** Currency used when the transaction was recorded */
  currency: CurrencyCode;
  date: string; // ISO date YYYY-MM-DD
  note?: string;
};

/** Transaction persistée en base, avec propriétaire et timestamps. */
export type TransactionRecord = Transaction & {
  userId: string;
  createdAt: Date;
  updatedAt: Date;
};

/** Résumé agrégé, toujours exprimé dans la devise d'affichage du compte. */
export type FinanceSummary = {
  currency: CurrencyCode;
  balanceMinor: number;
  incomeMinor: number;
  expenseMinor: number;
  transactionCount: number;
  incomeCount: number;
  expenseCount: number;
};

/** Transaction enrichie du montant converti pour l'UI. */
export type DisplayTransaction = Transaction & {
  /** Amount converted to the account display currency */
  displayAmountMinor: number;
  displayCurrency: CurrencyCode;
};

/** Type guard pour valider un type de transaction. */
export function isTransactionType(value: string): value is TransactionType {
  return (TRANSACTION_TYPES as readonly string[]).includes(value);
}

/** Type guard pour valider une catégorie de transaction. */
export function isTransactionCategory(
  value: string,
): value is TransactionCategory {
  return (TRANSACTION_CATEGORIES as readonly string[]).includes(value);
}
