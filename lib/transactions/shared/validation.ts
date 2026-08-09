import {
  isCurrencyCode,
  isTransactionCategory,
  type CurrencyCode,
} from "@/lib/finance";
import { getCategoriesForType } from "@/lib/finance/categories";

import type {
  CreateTransactionInput,
  TransactionKind,
  UpdateTransactionInput,
} from "./types";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Vérifie qu'une date est au format ISO `YYYY-MM-DD`.
 * Lance une erreur si le format est invalide.
 */
export function assertValidDate(value: string, field = "date") {
  if (!DATE_RE.test(value)) {
    throw new Error(`Invalid ${field}: expected YYYY-MM-DD.`);
  }
}

/**
 * Nettoie le titre d'une transaction (trim).
 * Refuse les titres vides après nettoyage.
 */
export function normalizeLabel(label: string): string {
  const trimmed = label.trim();
  if (!trimmed) {
    throw new Error("Label is required.");
  }
  return trimmed;
}

/**
 * Normalise une note optionnelle :
 * - `null`/`undefined` → `null`
 * - chaîne vide après trim → `null`
 * - sinon → texte nettoyé
 */
export function normalizeNote(note: string | null | undefined): string | null {
  if (note == null) return null;
  const trimmed = note.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Vérifie que le montant est un entier strictement positif
 * (unités mineures : centimes EUR/USD, ariary entier pour MGA).
 */
export function assertPositiveAmount(amountMinor: number) {
  if (!Number.isInteger(amountMinor) || amountMinor <= 0) {
    throw new Error("Amount must be a positive integer in minor units.");
  }
}

/**
 * Valide tous les champs requis pour créer une entrée income/expense.
 * Contrôle aussi que la catégorie est autorisée pour le `kind` donné.
 */
export function assertCreateInput(
  kind: TransactionKind,
  input: CreateTransactionInput,
) {
  if (!isTransactionCategory(input.category)) {
    throw new Error("Invalid transaction category.");
  }
  if (
    !(getCategoriesForType(kind) as readonly string[]).includes(input.category)
  ) {
    throw new Error("Category does not match this transaction type.");
  }
  normalizeLabel(input.label);
  assertPositiveAmount(input.amountMinor);
  assertValidDate(input.date);
  if (input.currency != null && !isCurrencyCode(input.currency)) {
    throw new Error("Unsupported currency.");
  }
}

/**
 * Valide un patch de mise à jour (champs optionnels).
 * Seuls les champs fournis sont vérifiés.
 */
export function assertUpdateInput(
  kind: TransactionKind,
  input: UpdateTransactionInput,
) {
  if (input.category != null) {
    if (!isTransactionCategory(input.category)) {
      throw new Error("Invalid transaction category.");
    }
    if (
      !(getCategoriesForType(kind) as readonly string[]).includes(
        input.category,
      )
    ) {
      throw new Error("Category does not match this transaction type.");
    }
  }
  if (input.label != null) {
    normalizeLabel(input.label);
  }
  if (input.amountMinor != null) {
    assertPositiveAmount(input.amountMinor);
  }
  if (input.date != null) {
    assertValidDate(input.date);
  }
  if (input.currency != null && !isCurrencyCode(input.currency)) {
    throw new Error("Unsupported currency.");
  }
}

/**
 * Choisit la devise à enregistrer :
 * celle fournie explicitement, sinon la devise préférée du compte.
 */
export function resolveCurrency(
  currency: CurrencyCode | undefined,
  preferred: CurrencyCode,
): CurrencyCode {
  return currency ?? preferred;
}
