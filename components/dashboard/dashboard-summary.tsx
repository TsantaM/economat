import { ArrowDownLeftIcon, ArrowUpRightIcon, WalletIcon } from "lucide-react";

import { formatMoney, type FinanceSummary } from "@/lib/finance";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type DashboardSummaryProps = {
  summary: FinanceSummary;
  monthSummary: FinanceSummary;
  monthLabel: string;
};

export function DashboardSummary({
  summary,
  monthSummary,
  monthLabel,
}: DashboardSummaryProps) {
  const { currency } = summary;

  return (
    <section className="space-y-3 sm:space-y-4">
      <Card size="sm" className="bg-primary/5 ring-primary/10">
        <CardHeader>
          <CardDescription className="text-xs font-medium tracking-wide uppercase">
            Cash on hand · {currency}
          </CardDescription>
          <CardTitle className="truncate text-3xl font-semibold tracking-tight sm:text-4xl">
            {formatMoney(summary.balanceMinor, currency)}
          </CardTitle>
          <CardDescription>
            Across {summary.transactionCount} recorded movements
          </CardDescription>
          <CardAction>
            <span className="flex size-10 items-center justify-center rounded-full bg-primary/15 text-primary">
              <WalletIcon className="size-5" />
            </span>
          </CardAction>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card size="sm">
          <CardHeader>
            <CardDescription className="flex items-center gap-2">
              <ArrowDownLeftIcon className="size-4" />
              Income
            </CardDescription>
            <CardTitle
              className={cn(
                "truncate text-xl font-semibold tracking-tight sm:text-2xl",
                "text-emerald-700 dark:text-emerald-400",
              )}
            >
              {formatMoney(summary.incomeMinor, currency)}
            </CardTitle>
            <CardDescription>
              {summary.incomeCount} entries · {monthLabel}{" "}
              {formatMoney(monthSummary.incomeMinor, currency)}
            </CardDescription>
          </CardHeader>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardDescription className="flex items-center gap-2">
              <ArrowUpRightIcon className="size-4" />
              Expenses
            </CardDescription>
            <CardTitle className="truncate text-xl font-semibold tracking-tight text-destructive sm:text-2xl">
              {formatMoney(summary.expenseMinor, currency)}
            </CardTitle>
            <CardDescription>
              {summary.expenseCount} entries · {monthLabel}{" "}
              {formatMoney(monthSummary.expenseMinor, currency)}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </section>
  );
}
