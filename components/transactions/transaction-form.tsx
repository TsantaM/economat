"use client";

import { useMemo, useRef, useState, useTransition } from "react";

import { createExpenseAction } from "@/app/(app)/expenses/actions/create";
import { updateExpenseAction } from "@/app/(app)/expenses/actions/update";
import { createIncomeAction } from "@/app/(app)/income/actions/create";
import { updateIncomeAction } from "@/app/(app)/income/actions/update";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  formatCategoryLabel,
  getCategoriesForType,
  toMajorUnits,
  type CurrencyCode,
  type DisplayTransaction,
  type TransactionCategory,
  type TransactionType,
} from "@/lib/finance";

export type TransactionFormValues = {
  label: string;
  amount: string;
  date: string;
  category: TransactionCategory;
  note: string;
  currency: CurrencyCode;
};

type TransactionFormProps = {
  type: TransactionType;
  mode: "create" | "edit";
  currency: CurrencyCode;
  initialValues?: TransactionFormValues;
  transactionId?: string;
  onSuccess: () => void;
  onCancel?: () => void;
};

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

export function valuesFromTransaction(
  transaction: DisplayTransaction,
): TransactionFormValues {
  return {
    label: transaction.label,
    amount: String(toMajorUnits(transaction.amountMinor, transaction.currency)),
    date: transaction.date,
    category: transaction.category,
    note: transaction.note ?? "",
    currency: transaction.currency,
  };
}

export function defaultCreateValues(
  currency: CurrencyCode,
  type: TransactionType,
): TransactionFormValues {
  const categories = getCategoriesForType(type);
  return {
    label: "",
    amount: "",
    date: todayIsoDate(),
    category: categories[0]!,
    note: "",
    currency,
  };
}

/**
 * Formulaire partagé création / édition, destiné à être placé dans une Dialog.
 * Remonter le composant avec une `key` différente pour réinitialiser l'état.
 */
export function TransactionForm({
  type,
  mode,
  currency,
  initialValues,
  transactionId,
  onSuccess,
  onCancel,
}: TransactionFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const categories = useMemo(() => getCategoriesForType(type), [type]);
  const defaults = initialValues ?? defaultCreateValues(currency, type);
  const [category, setCategory] = useState<TransactionCategory>(
    defaults.category,
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const submitLabel =
    mode === "create"
      ? type === "income"
        ? "Add income"
        : "Add expense"
      : "Save changes";

  function handleSubmit(formData: FormData) {
    setError(null);
    formData.set("category", category);
    formData.set("currency", defaults.currency);

    startTransition(async () => {
      const result =
        mode === "create"
          ? type === "income"
            ? await createIncomeAction(formData)
            : await createExpenseAction(formData)
          : type === "income"
            ? await updateIncomeAction(transactionId!, formData)
            : await updateExpenseAction(transactionId!, formData);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      formRef.current?.reset();
      onSuccess();
    });
  }

  const formId = `${type}-${mode}-form`;

  return (
    <form ref={formRef} id={formId} className="space-y-4" action={handleSubmit}>
      <div className="space-y-2">
        <Label htmlFor={`${formId}-label`}>Title</Label>
        <Input
          id={`${formId}-label`}
          name="label"
          required
          defaultValue={defaults.label}
          placeholder={
            type === "income" ? "Counter sales" : "Dry goods restock"
          }
          disabled={isPending}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={`${formId}-amount`}>
            Amount ({defaults.currency})
          </Label>
          <Input
            id={`${formId}-amount`}
            name="amount"
            inputMode="decimal"
            required
            defaultValue={defaults.amount}
            placeholder={defaults.currency === "MGA" ? "15000" : "12.50"}
            disabled={isPending}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${formId}-date`}>Date</Label>
          <Input
            id={`${formId}-date`}
            name="date"
            type="date"
            required
            defaultValue={defaults.date}
            disabled={isPending}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Category</Label>
        <Select
          value={category}
          onValueChange={(value) => {
            if (value) setCategory(value as TransactionCategory);
          }}
          disabled={isPending}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((item) => (
              <SelectItem key={item} value={item}>
                {formatCategoryLabel(item)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${formId}-note`}>Note (optional)</Label>
        <Textarea
          id={`${formId}-note`}
          name="note"
          rows={3}
          defaultValue={defaults.note}
          placeholder="Add a short description"
          disabled={isPending}
        />
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onCancel}
          >
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
