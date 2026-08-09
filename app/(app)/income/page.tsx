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
import { listIncome } from "@/lib/transactions/income/list";
import { toFinanceTransaction } from "@/lib/transactions/shared/map";
import { getUserPreferredCurrency } from "@/lib/user-preferences";

export const metadata: Metadata = {
  title: "Income | Economat",
  description: "Manage income entries for the economat.",
};

export default async function IncomePage() {
  const user = await requireAppUser();
  const displayCurrency = await getUserPreferredCurrency(user.id);
  const records = await listIncome(user.id, {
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
          Income
        </h1>
        <p className="text-sm text-muted-foreground">
          Total income:{" "}
          <span className="font-medium text-foreground">
            {formatMoney(summary.incomeMinor, displayCurrency)}
          </span>
        </p>
      </header>

      <TransactionForm type="income" currency={displayCurrency} />
      <TransactionEntries
        type="income"
        transactions={entries}
        displayCurrency={displayCurrency}
      />
    </main>
  );
}
