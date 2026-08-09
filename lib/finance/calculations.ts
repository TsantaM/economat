import { convertAmount } from "./convert";
import type { CurrencyCode } from "./currency";
import type { ExchangeRates } from "./rates";
import type {
  DisplayTransaction,
  FinanceSummary,
  Transaction,
  TransactionType,
} from "./types";

/**
 * Filtre une liste de transactions selon le type (`income` ou `expense`).
 */
export function getTransactionsByType(
  transactions: Transaction[],
  type: TransactionType,
): Transaction[] {
  return transactions.filter((transaction) => transaction.type === type);
}

/**
 * Convertit chaque montant vers `displayCurrency` puis additionne.
 * Sert de base aux totaux income / expenses / balance.
 */
function sumInDisplayCurrency(
  transactions: Transaction[],
  displayCurrency: CurrencyCode,
  rates: ExchangeRates,
): number {
  return transactions.reduce((total, transaction) => {
    return (
      total +
      convertAmount(
        transaction.amountMinor,
        transaction.currency,
        displayCurrency,
        rates,
      )
    );
  }, 0);
}

/**
 * Total des entrées d'argent, exprimé dans la devise d'affichage.
 */
export function getTotalIncomeMinor(
  transactions: Transaction[],
  displayCurrency: CurrencyCode,
  rates: ExchangeRates,
): number {
  return sumInDisplayCurrency(
    getTransactionsByType(transactions, "income"),
    displayCurrency,
    rates,
  );
}

/**
 * Total des dépenses, exprimé dans la devise d'affichage.
 */
export function getTotalExpensesMinor(
  transactions: Transaction[],
  displayCurrency: CurrencyCode,
  rates: ExchangeRates,
): number {
  return sumInDisplayCurrency(
    getTransactionsByType(transactions, "expense"),
    displayCurrency,
    rates,
  );
}

/**
 * Solde (cash on hand) = total income − total expenses,
 * après conversion dans la devise d'affichage.
 */
export function getBalanceMinor(
  transactions: Transaction[],
  displayCurrency: CurrencyCode,
  rates: ExchangeRates,
): number {
  return (
    getTotalIncomeMinor(transactions, displayCurrency, rates) -
    getTotalExpensesMinor(transactions, displayCurrency, rates)
  );
}

/**
 * Construit un résumé financier complet :
 * solde, totaux income/expenses et compteurs, dans `displayCurrency`.
 */
export function getFinanceSummary(
  transactions: Transaction[],
  displayCurrency: CurrencyCode,
  rates: ExchangeRates,
): FinanceSummary {
  const income = getTransactionsByType(transactions, "income");
  const expenses = getTransactionsByType(transactions, "expense");
  const incomeMinor = sumInDisplayCurrency(income, displayCurrency, rates);
  const expenseMinor = sumInDisplayCurrency(expenses, displayCurrency, rates);

  return {
    currency: displayCurrency,
    balanceMinor: incomeMinor - expenseMinor,
    incomeMinor,
    expenseMinor,
    transactionCount: transactions.length,
    incomeCount: income.length,
    expenseCount: expenses.length,
  };
}

/**
 * Retourne les N transactions les plus récentes (par date, puis id).
 * Ne convertit pas les montants — utiliser `toDisplayTransactions` ensuite.
 */
export function getRecentTransactions(
  transactions: Transaction[],
  limit = 8,
): Transaction[] {
  return [...transactions]
    .sort((a, b) => {
      const byDate = b.date.localeCompare(a.date);
      if (byDate !== 0) return byDate;
      return b.id.localeCompare(a.id);
    })
    .slice(0, limit);
}

/**
 * Enrichit chaque transaction avec son montant converti
 * dans la devise d'affichage (`displayAmountMinor` + `displayCurrency`).
 */
export function toDisplayTransactions(
  transactions: Transaction[],
  displayCurrency: CurrencyCode,
  rates: ExchangeRates,
): DisplayTransaction[] {
  return transactions.map((transaction) => ({
    ...transaction,
    displayCurrency,
    displayAmountMinor: convertAmount(
      transaction.amountMinor,
      transaction.currency,
      displayCurrency,
      rates,
    ),
  }));
}

/**
 * Filtre les transactions appartenant à un mois civil donné (`YYYY-MM`).
 */
export function getTransactionsInMonth(
  transactions: Transaction[],
  year: number,
  month: number,
): Transaction[] {
  const prefix = `${year}-${String(month).padStart(2, "0")}`;
  return transactions.filter((transaction) =>
    transaction.date.startsWith(prefix),
  );
}

/**
 * Résumé financier limité aux mouvements d'un mois donné.
 */
export function getMonthlySummary(
  transactions: Transaction[],
  year: number,
  month: number,
  displayCurrency: CurrencyCode,
  rates: ExchangeRates,
): FinanceSummary {
  return getFinanceSummary(
    getTransactionsInMonth(transactions, year, month),
    displayCurrency,
    rates,
  );
}
