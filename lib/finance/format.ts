import {
  getCurrencyDecimals,
  type CurrencyCode,
} from "./currency";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

/**
 * Formate un montant en unités mineures pour l'affichage UI
 * (ex. `1250` + `EUR` → `"€12.50"`), en respectant les décimales de la devise.
 */
export function formatMoney(
  amountMinor: number,
  currency: CurrencyCode,
): string {
  const decimals = getCurrencyDecimals(currency);

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amountMinor / 10 ** decimals);
}

/**
 * Comme `formatMoney`, avec un signe explicite `+` / `-` selon le montant.
 */
export function formatSignedMoney(
  amountMinor: number,
  currency: CurrencyCode,
): string {
  const absolute = formatMoney(Math.abs(amountMinor), currency);
  if (amountMinor > 0) return `+${absolute}`;
  if (amountMinor < 0) return `-${absolute}`;
  return absolute;
}

/**
 * Formate une date ISO `YYYY-MM-DD` pour l'affichage (ex. `Aug 10, 2026`).
 * Midi UTC localisé évite les décalages de fuseau sur la date seule.
 */
export function formatTransactionDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T12:00:00`));
}
