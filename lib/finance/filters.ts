import { convertAmount, toMajorUnits } from "./convert";
import type { CurrencyCode } from "./currency";
import type { ExchangeRates } from "./rates";
import type { Transaction, TransactionType } from "./types";

export type TypeFilter = "all" | TransactionType;

export type PeriodPreset =
  | "this-month"
  | "last-month"
  | "all-time"
  | "custom";

export type PeriodFilter = {
  preset: PeriodPreset;
  /** Used when preset is `custom` */
  fromDate?: string;
  /** Used when preset is `custom` */
  toDate?: string;
};

export type DailyChartPoint = {
  day: number;
  label: string;
  date: string;
  income: number;
  expense: number;
  /** Major units for chart display */
  incomeMajor: number;
  expenseMajor: number;
};

function pad2(value: number) {
  return String(value).padStart(2, "0");
}

/**
 * Retourne les bornes `YYYY-MM-DD` pour un preset de période.
 * `all-time` → pas de bornes.
 */
export function resolvePeriodBounds(
  period: PeriodFilter,
  now = new Date(),
): { fromDate?: string; toDate?: string } {
  if (period.preset === "custom") {
    return {
      fromDate: period.fromDate,
      toDate: period.toDate,
    };
  }

  if (period.preset === "all-time") {
    return {};
  }

  const year = now.getFullYear();
  const monthIndex = now.getMonth(); // 0-based

  if (period.preset === "this-month") {
    const lastDay = new Date(year, monthIndex + 1, 0).getDate();
    return {
      fromDate: `${year}-${pad2(monthIndex + 1)}-01`,
      toDate: `${year}-${pad2(monthIndex + 1)}-${pad2(lastDay)}`,
    };
  }

  // last-month
  const lastMonthDate = new Date(year, monthIndex - 1, 1);
  const lastYear = lastMonthDate.getFullYear();
  const lastMonth = lastMonthDate.getMonth() + 1;
  const lastDay = new Date(lastYear, lastMonth, 0).getDate();
  return {
    fromDate: `${lastYear}-${pad2(lastMonth)}-01`,
    toDate: `${lastYear}-${pad2(lastMonth)}-${pad2(lastDay)}`,
  };
}

/**
 * Filtre les transactions par type et/ou plage de dates inclusive.
 */
export function filterTransactions(
  transactions: Transaction[],
  options: {
    type?: TypeFilter;
    fromDate?: string;
    toDate?: string;
  },
): Transaction[] {
  return transactions.filter((transaction) => {
    if (options.type && options.type !== "all" && transaction.type !== options.type) {
      return false;
    }
    if (options.fromDate && transaction.date < options.fromDate) {
      return false;
    }
    if (options.toDate && transaction.date > options.toDate) {
      return false;
    }
    return true;
  });
}

/**
 * Applique type + période (preset ou custom) sur une liste de transactions.
 */
export function applyTransactionFilters(
  transactions: Transaction[],
  type: TypeFilter,
  period: PeriodFilter,
  now = new Date(),
): Transaction[] {
  const bounds = resolvePeriodBounds(period, now);
  return filterTransactions(transactions, {
    type,
    fromDate: bounds.fromDate,
    toDate: bounds.toDate,
  });
}

/**
 * Construit une série journalière pour le graphique :
 * un point par jour entre `fromDate` et `toDate` (inclus),
 * avec income/expense convertis dans la devise d'affichage.
 */
export function buildDailyChartSeries(
  transactions: Transaction[],
  fromDate: string,
  toDate: string,
  displayCurrency: CurrencyCode,
  rates: ExchangeRates,
): DailyChartPoint[] {
  const start = new Date(`${fromDate}T12:00:00`);
  const end = new Date(`${toDate}T12:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    return [];
  }

  const byDate = new Map<string, { income: number; expense: number }>();

  for (const transaction of transactions) {
    if (transaction.date < fromDate || transaction.date > toDate) continue;
    const current = byDate.get(transaction.date) ?? { income: 0, expense: 0 };
    const amount = convertAmount(
      transaction.amountMinor,
      transaction.currency,
      displayCurrency,
      rates,
    );
    if (transaction.type === "income") {
      current.income += amount;
    } else {
      current.expense += amount;
    }
    byDate.set(transaction.date, current);
  }

  const points: DailyChartPoint[] = [];
  const cursor = new Date(start);

  while (cursor <= end) {
    const year = cursor.getFullYear();
    const month = cursor.getMonth() + 1;
    const day = cursor.getDate();
    const date = `${year}-${pad2(month)}-${pad2(day)}`;
    const totals = byDate.get(date) ?? { income: 0, expense: 0 };

    points.push({
      day,
      label: String(day),
      date,
      income: totals.income,
      expense: totals.expense,
      incomeMajor: toMajorUnits(totals.income, displayCurrency),
      expenseMajor: toMajorUnits(totals.expense, displayCurrency),
    });

    cursor.setDate(cursor.getDate() + 1);
  }

  return points;
}

/**
 * Pour le graphique : si la période n'a pas de bornes (all-time),
 * utilise le mois courant afin d'afficher chaque jour du mois.
 */
export function resolveChartBounds(
  period: PeriodFilter,
  now = new Date(),
): { fromDate: string; toDate: string } {
  const bounds = resolvePeriodBounds(period, now);
  if (bounds.fromDate && bounds.toDate) {
    return { fromDate: bounds.fromDate, toDate: bounds.toDate };
  }

  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const lastDay = new Date(year, month, 0).getDate();
  return {
    fromDate: `${year}-${pad2(month)}-01`,
    toDate: `${year}-${pad2(month)}-${pad2(lastDay)}`,
  };
}
