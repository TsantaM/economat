import { ArrowDownLeftIcon, ArrowUpRightIcon } from "lucide-react";

import {
  formatMoney,
  formatTransactionDate,
  type DisplayTransaction,
} from "@/lib/finance";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type TransactionListProps = {
  transactions: DisplayTransaction[];
};

export function TransactionList({ transactions }: TransactionListProps) {
  return (
    <Card size="sm">
      <CardHeader className="border-b">
        <CardTitle>Recent movements</CardTitle>
        <CardDescription>
          Latest movements in your account currency
        </CardDescription>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No movements yet.</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {transactions.map((transaction) => {
              const isIncome = transaction.type === "income";
              const converted =
                transaction.currency !== transaction.displayCurrency;

              return (
                <li
                  key={transaction.id}
                  className="flex items-center gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full",
                      isIncome
                        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                        : "bg-destructive/10 text-destructive",
                    )}
                  >
                    {isIncome ? (
                      <ArrowDownLeftIcon className="size-4" />
                    ) : (
                      <ArrowUpRightIcon className="size-4" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {transaction.label}
                    </p>
                    <p className="truncate text-xs text-muted-foreground capitalize">
                      {formatTransactionDate(transaction.date)} ·{" "}
                      {transaction.category}
                      {converted
                        ? ` · recorded in ${transaction.currency}`
                        : null}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p
                      className={cn(
                        "text-sm font-semibold tabular-nums",
                        isIncome
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-foreground",
                      )}
                    >
                      {isIncome ? "+" : "−"}
                      {formatMoney(
                        transaction.displayAmountMinor,
                        transaction.displayCurrency,
                      )}
                    </p>
                    {converted ? (
                      <p className="text-[11px] tabular-nums text-muted-foreground">
                        {formatMoney(
                          transaction.amountMinor,
                          transaction.currency,
                        )}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
