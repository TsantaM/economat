import {
  getCurrencyDecimals,
  type CurrencyCode,
} from "./currency";
import type { ExchangeRates } from "./rates";

/**
 * Convertit un montant en unités mineures vers des unités majeures
 * (ex. 1250 centimes → 12.50 EUR ; 4800 MGA → 4800 Ar).
 */
export function toMajorUnits(
  amountMinor: number,
  currency: CurrencyCode,
): number {
  return amountMinor / 10 ** getCurrencyDecimals(currency);
}

/**
 * Convertit un montant en unités majeures vers des unités mineures
 * (ex. 12.50 EUR → 1250 centimes), avec arrondi à l'entier le plus proche.
 */
export function toMinorUnits(
  amountMajor: number,
  currency: CurrencyCode,
): number {
  return Math.round(amountMajor * 10 ** getCurrencyDecimals(currency));
}

/**
 * Convertit un montant d'une devise vers une autre.
 * Les taux sont exprimés en unités de devise pour 1 EUR (pivot).
 * Étapes : minor → major → EUR → devise cible → minor.
 */
export function convertAmount(
  amountMinor: number,
  from: CurrencyCode,
  to: CurrencyCode,
  rates: ExchangeRates,
): number {
  if (from === to) return amountMinor;

  const majorFrom = toMajorUnits(amountMinor, from);
  const amountInEur = majorFrom / rates[from];
  const majorTo = amountInEur * rates[to];

  return toMinorUnits(majorTo, to);
}
