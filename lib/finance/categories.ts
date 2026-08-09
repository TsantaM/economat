import type { TransactionCategory, TransactionType } from "@/lib/finance";

/** Catégories disponibles pour les entrées d'argent. */
export const INCOME_CATEGORIES = [
  "sales",
  "contribution",
  "refund",
  "other",
] as const satisfies readonly TransactionCategory[];

/** Catégories disponibles pour les dépenses. */
export const EXPENSE_CATEGORIES = [
  "supplies",
  "utilities",
  "maintenance",
  "other",
] as const satisfies readonly TransactionCategory[];

/**
 * Retourne la liste de catégories autorisées selon le type de mouvement.
 */
export function getCategoriesForType(
  type: TransactionType,
): readonly TransactionCategory[] {
  return type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

/**
 * Capitalise le libellé d'une catégorie pour l'affichage UI
 * (ex. `supplies` → `Supplies`).
 */
export function formatCategoryLabel(category: TransactionCategory): string {
  return category.charAt(0).toUpperCase() + category.slice(1);
}
