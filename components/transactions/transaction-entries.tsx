"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2Icon, Trash2Icon } from "lucide-react";

import { deleteExpenseAction } from "@/app/(app)/expenses/actions/delete";
import { deleteIncomeAction } from "@/app/(app)/income/actions/delete";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  formatCategoryLabel,
  formatMoney,
  formatTransactionDate,
  type CurrencyCode,
  type DisplayTransaction,
} from "@/lib/finance";
import { cn } from "@/lib/utils";

type TransactionEntriesProps = {
  type: "income" | "expense";
  transactions: DisplayTransaction[];
  displayCurrency: CurrencyCode;
};

export function TransactionEntries({
  type,
  transactions,
  displayCurrency,
}: TransactionEntriesProps) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const title = type === "income" ? "Income entries" : "Expense entries";

  function handleDelete(id: string) {
    setError(null);
    setPendingId(id);
    startTransition(async () => {
      const result =
        type === "income"
          ? await deleteIncomeAction(id)
          : await deleteExpenseAction(id);
      setPendingId(null);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <Card size="sm">
      <CardHeader className="border-b">
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          Shown in {displayCurrency}
          {transactions.length > 0 ? ` · ${transactions.length} items` : null}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error ? (
          <p className="mb-3 text-sm text-destructive">{error}</p>
        ) : null}

        {transactions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No {type} entries yet.
          </p>
        ) : (
          <ul className="divide-y divide-border/60">
            {transactions.map((transaction) => {
              const converted =
                transaction.currency !== transaction.displayCurrency;
              const deleting = isPending && pendingId === transaction.id;

              return (
                <li
                  key={transaction.id}
                  className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {transaction.label}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {formatTransactionDate(transaction.date)} ·{" "}
                      {formatCategoryLabel(transaction.category)}
                      {converted
                        ? ` · recorded in ${transaction.currency}`
                        : null}
                    </p>
                    {transaction.note ? (
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {transaction.note}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 items-start gap-1">
                    <div className="text-right">
                      <p
                        className={cn(
                          "text-sm font-semibold tabular-nums",
                          type === "income"
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-foreground",
                        )}
                      >
                        {type === "income" ? "+" : "−"}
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
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground hover:text-destructive"
                      disabled={isPending}
                      aria-label={`Delete ${transaction.label}`}
                      onClick={() => handleDelete(transaction.id)}
                    >
                      {deleting ? (
                        <Loader2Icon className="animate-spin" />
                      ) : (
                        <Trash2Icon />
                      )}
                    </Button>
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
