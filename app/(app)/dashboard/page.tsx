import { DashboardSummary } from "@/components/dashboard/dashboard-summary";
import { TransactionList } from "@/components/dashboard/transaction-list";
import {
  fakeRatesToEur,
  formatMoney,
  getFinanceSummary,
  getMonthlySummary,
  getRecentTransactions,
  toDisplayTransactions,
} from "@/lib/finance";
import { requireAppUser } from "@/lib/require-app-user";
import { listAllTransactions } from "@/lib/transactions/list-all";
import { toFinanceTransaction } from "@/lib/transactions/shared/map";
import { getUserPreferredCurrency } from "@/lib/user-preferences";

export default async function DashboardPage() {
  const user = await requireAppUser();
  const displayCurrency = await getUserPreferredCurrency(user.id);
  const records = await listAllTransactions(user.id, { limit: 200 });
  const transactions = records.map(toFinanceTransaction);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const monthLabel = now.toLocaleString("en-US", { month: "short" });

  const summary = getFinanceSummary(
    transactions,
    displayCurrency,
    fakeRatesToEur,
  );
  const monthSummary = getMonthlySummary(
    transactions,
    year,
    month,
    displayCurrency,
    fakeRatesToEur,
  );
  const recent = toDisplayTransactions(
    getRecentTransactions(transactions, 8),
    displayCurrency,
    fakeRatesToEur,
  );

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 sm:gap-8 sm:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Overview of cash flow for the economat in {displayCurrency}.
          {monthSummary.balanceMinor !== 0 ? (
            <>
              {" "}
              Net {monthLabel}:{" "}
              <span className="font-medium text-foreground">
                {formatMoney(monthSummary.balanceMinor, displayCurrency)}
              </span>
            </>
          ) : null}
        </p>
      </header>

      <DashboardSummary
        summary={summary}
        monthSummary={monthSummary}
        monthLabel={monthLabel}
      />

      <TransactionList transactions={recent} />
    </main>
  );
}
