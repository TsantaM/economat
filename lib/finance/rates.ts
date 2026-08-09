import type { CurrencyCode } from "./currency";

/**
 * Taux de change fictifs pour le prototypage :
 * nombre d'unités de chaque devise pour 1 EUR.
 * À remplacer plus tard par une API FX en gardant la même forme.
 */
export const fakeRatesToEur: Record<CurrencyCode, number> = {
  EUR: 1,
  USD: 1.08,
  MGA: 4800,
};

export type ExchangeRates = Record<CurrencyCode, number>;
