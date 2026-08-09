"use client";

import { useState, useTransition } from "react";

import { updatePreferredCurrencyAction } from "@/app/(app)/settings/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  CURRENCY_META,
  SUPPORTED_CURRENCIES,
  type CurrencyCode,
} from "@/lib/finance";
import { cn } from "@/lib/utils";

type CurrencyPreferenceFormProps = {
  initialCurrency: CurrencyCode;
};

export function CurrencyPreferenceForm({
  initialCurrency,
}: CurrencyPreferenceFormProps) {
  const [currency, setCurrency] = useState<CurrencyCode>(initialCurrency);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function selectCurrency(next: CurrencyCode) {
    if (next === currency) return;

    const previous = currency;
    setCurrency(next);
    setError(null);

    startTransition(async () => {
      const result = await updatePreferredCurrencyAction(next);
      if (!result.ok) {
        setCurrency(previous);
        setError(result.error);
      }
    });
  }

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>Account currency</CardTitle>
        <CardDescription>
          New transactions are recorded in this currency. Dashboard totals are
          converted to it using current demo exchange rates.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {SUPPORTED_CURRENCIES.map((code) => {
          const selected = currency === code;

          return (
            <Button
              key={code}
              type="button"
              variant={selected ? "default" : "outline"}
              className={cn(
                "h-auto justify-start gap-3 px-3 py-3 text-left",
                selected && "pointer-events-none",
              )}
              disabled={isPending}
              onClick={() => selectCurrency(code)}
            >
              <span className="w-10 shrink-0 text-sm font-semibold">{code}</span>
              <span className="min-w-0 flex-1 text-sm font-normal opacity-90">
                {CURRENCY_META[code].label}
              </span>
            </Button>
          );
        })}
        {error ? (
          <p className="pt-1 text-sm text-destructive">{error}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
