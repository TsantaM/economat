import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { requireAppUser } from "@/lib/require-app-user";
import { listAllTransactions } from "@/lib/transactions/list-all";
import { toFinanceTransaction } from "@/lib/transactions/shared/map";
import { getUserPreferredCurrency } from "@/lib/user-preferences";

export default async function DashboardPage() {
  const user = await requireAppUser();
  const displayCurrency = await getUserPreferredCurrency(user.id);
  const records = await listAllTransactions(user.id, { limit: 500 });
  const transactions = records.map(toFinanceTransaction);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 sm:gap-8 sm:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Overview of cash flow for the economat in {displayCurrency}. Filter by
          type and period, then switch between table and daily chart.
        </p>
      </header>

      <DashboardOverview
        transactions={transactions}
        displayCurrency={displayCurrency}
      />
    </main>
  );
}
