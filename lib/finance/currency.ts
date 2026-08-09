export const SUPPORTED_CURRENCIES = ["MGA", "EUR", "USD"] as const;

export type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number];

/** Devise par défaut d'un nouveau compte (ariary). */
export const DEFAULT_CURRENCY: CurrencyCode = "MGA";

/** Métadonnées d'affichage et de précision par devise. */
export const CURRENCY_META: Record<
  CurrencyCode,
  { label: string; decimals: number }
> = {
  MGA: { label: "Malagasy Ariary", decimals: 0 },
  EUR: { label: "Euro", decimals: 2 },
  USD: { label: "US Dollar", decimals: 2 },
};

/**
 * Type guard : indique si une chaîne est une devise supportée.
 */
export function isCurrencyCode(value: string): value is CurrencyCode {
  return (SUPPORTED_CURRENCIES as readonly string[]).includes(value);
}

/**
 * Parse une devise depuis une valeur brute (cookie, DB, form).
 * Retombe sur `fallback` (MGA par défaut) si la valeur est absente ou invalide.
 */
export function parseCurrency(
  value: string | undefined,
  fallback: CurrencyCode = DEFAULT_CURRENCY,
): CurrencyCode {
  if (value && isCurrencyCode(value)) return value;
  return fallback;
}

/**
 * Nombre de décimales autorisées pour une devise
 * (0 pour MGA, 2 pour EUR/USD).
 */
export function getCurrencyDecimals(currency: CurrencyCode): number {
  return CURRENCY_META[currency].decimals;
}
