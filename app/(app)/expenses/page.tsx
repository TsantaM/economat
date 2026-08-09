import type { Metadata } from "next";

import { TransactionEntries } from "@/components/transactions/transaction-entries";
import { TransactionForm } from "@/components/transactions/transaction-form";
import {
  fakeRatesToEur,
  formatMoney,
  getFinanceSummary,
  toDisplayTransactions,
} from "@/lib/finance";
import { requireAppUser } from "@/lib/require-app-user";
import { listExpenses } from "@/lib/transactions/expenses/list";
import { toFinanceTransaction } from "@/lib/transactions/shared/map";
import { getUserPreferredCurrency } from "@/lib/user-preferences";

export const metadata: Metadata = {
  title: "Expenses | Economat",
  description: "Manage expense entries for the economat.",
};

export default async function ExpensesPage() {
  const user = await requireAppUser();
  const displayCurrency = await getUserPreferredCurrency(user.id);
  const records = await listExpenses(user.id, {
    limit: 100,
  });
  const financeTransactions = records.map(toFinanceTransaction);
  const summary = getFinanceSummary(
    financeTransactions,
    displayCurrency,
    fakeRatesToEur,
  );
  const entries = toDisplayTransactions(
    financeTransactions,
    displayCurrency,
    fakeRatesToEur,
  );

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 sm:gap-8 sm:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Expenses
        </h1>
        <p className="text-sm text-muted-foreground">
          Total expenses:{" "}
          <span className="font-medium text-foreground">
            {formatMoney(summary.expenseMinor, displayCurrency)}
          </span>
        </p>
      </header>

      <TransactionForm type="expense" currency={displayCurrency} />
      <TransactionEntries
        type="expense"
        transactions={entries}
        displayCurrency={displayCurrency}
      />
    </main>
  );
}
