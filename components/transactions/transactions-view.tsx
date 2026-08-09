"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Loader2Icon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";

import { deleteExpenseAction } from "@/app/(app)/expenses/actions/delete";
import { deleteIncomeAction } from "@/app/(app)/income/actions/delete";
import { TransactionFilters } from "@/components/filters/transaction-filters";
import {
  TransactionForm,
  defaultCreateValues,
  valuesFromTransaction,
} from "@/components/transactions/transaction-form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  applyTransactionFilters,
  formatCategoryLabel,
  formatMoney,
  formatTransactionDate,
  type CurrencyCode,
  type DisplayTransaction,
  type PeriodFilter,
  type TransactionType,
} from "@/lib/finance";
import { cn } from "@/lib/utils";

type TransactionsViewProps = {
  type: TransactionType;
  displayCurrency: CurrencyCode;
  transactions: DisplayTransaction[];
};

/**
 * Vue complète d'une page income/expenses :
 * filtres de période, bouton d'ajout (Dialog), tableau,
 * édition (Dialog), suppression (AlertDialog).
 */
export function TransactionsView({
  type,
  displayCurrency,
  transactions,
}: TransactionsViewProps) {
  const router = useRouter();
  const [period, setPeriod] = useState<PeriodFilter>({ preset: "this-month" });
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<DisplayTransaction | null>(null);
  const [deleting, setDeleting] = useState<DisplayTransaction | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const filtered = useMemo(
    () =>
      applyTransactionFilters(transactions, type, period) as DisplayTransaction[],
    [transactions, type, period],
  );

  const title = type === "income" ? "Income entries" : "Expense entries";
  const addLabel = type === "income" ? "Add income" : "Add expense";

  function refreshAndClose() {
    setCreateOpen(false);
    setEditing(null);
    router.refresh();
  }

  function confirmDelete() {
    if (!deleting) return;

    setDeleteError(null);
    startDeleteTransition(async () => {
      const result =
        type === "income"
          ? await deleteIncomeAction(deleting.id)
          : await deleteExpenseAction(deleting.id);

      if (!result.ok) {
        setDeleteError(result.error);
        return;
      }

      setDeleting(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <TransactionFilters period={period} onPeriodChange={setPeriod} />
        </div>
        <Button
          type="button"
          className="shrink-0 self-end sm:self-start"
          onClick={() => setCreateOpen(true)}
        >
          <PlusIcon data-icon="inline-start" />
          {addLabel}
        </Button>
      </div>

      <Card size="sm">
        <CardHeader className="border-b">
          <CardTitle>{title}</CardTitle>
          <CardDescription>
            Shown in {displayCurrency}
            {` · ${filtered.length} of ${transactions.length} items`}
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 sm:px-0">
          {filtered.length === 0 ? (
            <p className="px-4 text-sm text-muted-foreground">
              {transactions.length === 0
                ? `No ${type} entries yet. Use “${addLabel}” to create one.`
                : "No entries match these filters."}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead className="hidden sm:table-cell">Date</TableHead>
                  <TableHead className="hidden md:table-cell">
                    Category
                  </TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="w-[88px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((transaction) => {
                  const converted =
                    transaction.currency !== transaction.displayCurrency;

                  return (
                    <TableRow key={transaction.id}>
                      <TableCell className="max-w-[10rem] sm:max-w-xs">
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {transaction.label}
                          </p>
                          <p className="truncate text-xs text-muted-foreground sm:hidden">
                            {formatTransactionDate(transaction.date)} ·{" "}
                            {formatCategoryLabel(transaction.category)}
                          </p>
                          {transaction.note ? (
                            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                              {transaction.note}
                            </p>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="hidden whitespace-nowrap sm:table-cell">
                        {formatTransactionDate(transaction.date)}
                      </TableCell>
                      <TableCell className="hidden capitalize md:table-cell">
                        {formatCategoryLabel(transaction.category)}
                      </TableCell>
                      <TableCell className="text-right">
                        <p
                          className={cn(
                            "font-semibold tabular-nums",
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
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-0.5">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Edit ${transaction.label}`}
                            onClick={() => setEditing(transaction)}
                          >
                            <PencilIcon />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground hover:text-destructive"
                            aria-label={`Delete ${transaction.label}`}
                            onClick={() => {
                              setDeleteError(null);
                              setDeleting(transaction);
                            }}
                          >
                            <Trash2Icon />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{addLabel}</DialogTitle>
            <DialogDescription>
              Amounts are saved in {displayCurrency}.
            </DialogDescription>
          </DialogHeader>
          {createOpen ? (
            <TransactionForm
              key={`create-${type}`}
              type={type}
              mode="create"
              currency={displayCurrency}
              initialValues={defaultCreateValues(displayCurrency, type)}
              onSuccess={refreshAndClose}
              onCancel={() => setCreateOpen(false)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={editing != null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Edit {type === "income" ? "income" : "expense"}
            </DialogTitle>
            <DialogDescription>
              Update this entry. Amount stays in{" "}
              {editing?.currency ?? displayCurrency}.
            </DialogDescription>
          </DialogHeader>
          {editing ? (
            <TransactionForm
              key={`edit-${editing.id}`}
              type={type}
              mode="edit"
              currency={editing.currency}
              transactionId={editing.id}
              initialValues={valuesFromTransaction(editing)}
              onSuccess={refreshAndClose}
              onCancel={() => setEditing(null)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleting != null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setDeleting(null);
            setDeleteError(null);
          }
        }}
      >
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting
                ? `“${deleting.label}” will be permanently removed. This cannot be undone.`
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError ? (
            <p className="text-sm text-destructive">{deleteError}</p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting}
              onClick={(event) => {
                event.preventDefault();
                confirmDelete();
              }}
            >
              {isDeleting ? (
                <>
                  <Loader2Icon className="animate-spin" />
                  Deleting…
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
