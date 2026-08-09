import type {
  CurrencyCode,
  TransactionCategory,
  TransactionType,
} from "@/lib/finance";

/** Données nécessaires pour créer une entrée (sans le type, fixé par le module). */
export type CreateTransactionInput = {
  category: TransactionCategory;
  label: string;
  amountMinor: number;
  /** Defaults to the account preferred currency when omitted */
  currency?: CurrencyCode;
  date: string;
  note?: string | null;
};

/** Patch partiel pour mettre à jour une entrée existante. */
export type UpdateTransactionInput = {
  category?: TransactionCategory;
  label?: string;
  amountMinor?: number;
  currency?: CurrencyCode;
  date?: string;
  note?: string | null;
};

/** Options de filtrage / pagination pour les listes. */
export type ListTransactionsOptions = {
  /** Inclusive YYYY-MM-DD */
  fromDate?: string;
  /** Inclusive YYYY-MM-DD */
  toDate?: string;
  limit?: number;
  offset?: number;
};

/** Type de mouvement géré par les modules income / expenses. */
export type TransactionKind = Extract<TransactionType, "income" | "expense">;
