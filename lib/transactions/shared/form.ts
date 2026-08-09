import {
  getCurrencyDecimals,
  toMinorUnits,
  type CurrencyCode,
} from "@/lib/finance";

export type ActionResult = { ok: true } | { ok: false; error: string };

/**
 * Parse un montant saisi par l'utilisateur (unités majeures, ex. `12.50`)
 * vers un entier en unités mineures (ex. `1250` centimes).
 * Accepte la virgule comme séparateur décimal.
 */
export function parseAmountToMinor(rawAmount: string, currency: CurrencyCode) {
  const normalized = rawAmount.trim().replace(",", ".");
  const value = Number(normalized);

  if (!Number.isFinite(value) || value <= 0) {
    throw new Error("Enter a valid amount greater than zero.");
  }

  const decimals = getCurrencyDecimals(currency);
  const parts = normalized.split(".");
  if (parts[1] && parts[1].length > decimals) {
    throw new Error(
      decimals === 0
        ? "This currency does not allow decimals."
        : `Use at most ${decimals} decimal places.`,
    );
  }

  return toMinorUnits(value, currency);
}

/**
 * Extrait les champs communs d'un FormData de création / mise à jour
 * (catégorie, titre, montant, date, note, devise).
 */
export function readTransactionFormFields(formData: FormData) {
  return {
    categoryRaw: String(formData.get("category") ?? ""),
    label: String(formData.get("label") ?? ""),
    amountRaw: String(formData.get("amount") ?? ""),
    date: String(formData.get("date") ?? ""),
    note: String(formData.get("note") ?? ""),
    currencyRaw: formData.get("currency"),
  };
}
