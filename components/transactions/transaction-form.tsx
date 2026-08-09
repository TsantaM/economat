"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";

import { createExpenseAction } from "@/app/(app)/expenses/actions/create";
import { createIncomeAction } from "@/app/(app)/income/actions/create";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  type CurrencyCode,
  type TransactionCategory,
  type TransactionType,
} from "@/lib/finance";

type TransactionFormProps = {
  type: TransactionType;
  currency: CurrencyCode;
};

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

export function TransactionForm({ type, currency }: TransactionFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const categories = useMemo(() => getCategoriesForType(type), [type]);
  const [category, setCategory] = useState<TransactionCategory>(categories[0]!);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const title = type === "income" ? "Add income" : "Add expense";
  const description =
    type === "income"
      ? "Record money coming into the economat."
      : "Record money leaving the economat.";

  function handleSubmit(formData: FormData) {
    setError(null);
    formData.set("category", category);
    formData.set("currency", currency);

    startTransition(async () => {
      const result =
        type === "income"
          ? await createIncomeAction(formData)
          : await createExpenseAction(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      formRef.current?.reset();
      setCategory(categories[0]!);
      router.refresh();
    });
  }

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {description} Amounts are saved in {currency}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          ref={formRef}
          className="space-y-4"
          action={handleSubmit}
        >
          <div className="space-y-2">
            <Label htmlFor={`${type}-label`}>Title</Label>
            <Input
              id={`${type}-label`}
              name="label"
              required
              placeholder={
                type === "income" ? "Counter sales" : "Dry goods restock"
              }
              disabled={isPending}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`${type}-amount`}>Amount ({currency})</Label>
              <Input
                id={`${type}-amount`}
                name="amount"
                inputMode="decimal"
                required
                placeholder={currency === "MGA" ? "15000" : "12.50"}
                disabled={isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${type}-date`}>Date</Label>
              <Input
                id={`${type}-date`}
                name="date"
                type="date"
                required
                defaultValue={todayIsoDate()}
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
            <Label htmlFor={`${type}-note`}>Note (optional)</Label>
            <Textarea
              id={`${type}-note`}
              name="note"
              rows={3}
              placeholder="Add a short description"
              disabled={isPending}
            />
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <Button type="submit" className="w-full sm:w-auto" disabled={isPending}>
            {isPending ? "Saving…" : title}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
