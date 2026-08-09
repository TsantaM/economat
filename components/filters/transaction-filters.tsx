"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";
import type { PeriodFilter, PeriodPreset, TypeFilter } from "@/lib/finance";

type TransactionFiltersProps = {
  period: PeriodFilter;
  onPeriodChange: (period: PeriodFilter) => void;
  /** When omitted, the type filter is hidden (income/expenses pages). */
  typeFilter?: TypeFilter;
  onTypeFilterChange?: (type: TypeFilter) => void;
  showTypeFilter?: boolean;
};

const PERIOD_OPTIONS: { value: PeriodPreset; label: string }[] = [
  { value: "this-month", label: "This month" },
  { value: "last-month", label: "Last month" },
  { value: "all-time", label: "All time" },
  { value: "custom", label: "Custom" },
];

/**
 * Barre de filtres partagée : période (mois / all / custom)
 * et optionnellement le type (income / expense / both).
 */
export function TransactionFilters({
  period,
  onPeriodChange,
  typeFilter = "all",
  onTypeFilterChange,
  showTypeFilter = false,
}: TransactionFiltersProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border/50 bg-card/40 p-3 sm:p-4">
      {showTypeFilter && onTypeFilterChange ? (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Type</Label>
          <ToggleGroup
            type="single"
            value={typeFilter}
            onValueChange={(value) => {
              if (value) onTypeFilterChange(value as TypeFilter);
            }}
            variant="outline"
            size="sm"
            className="flex flex-wrap"
          >
            <ToggleGroupItem value="all" className="px-3">
              Both
            </ToggleGroupItem>
            <ToggleGroupItem value="income" className="px-3">
              Income
            </ToggleGroupItem>
            <ToggleGroupItem value="expense" className="px-3">
              Expenses
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">Period</Label>
        <div className="flex flex-wrap gap-1.5">
          {PERIOD_OPTIONS.map((option) => (
            <Button
              key={option.value}
              type="button"
              size="sm"
              variant={period.preset === option.value ? "default" : "outline"}
              onClick={() =>
                onPeriodChange({
                  ...period,
                  preset: option.value,
                })
              }
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>

      {period.preset === "custom" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="filter-from" className="text-xs">
              From
            </Label>
            <Input
              id="filter-from"
              type="date"
              value={period.fromDate ?? ""}
              onChange={(event) =>
                onPeriodChange({
                  ...period,
                  preset: "custom",
                  fromDate: event.target.value || undefined,
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="filter-to" className="text-xs">
              To
            </Label>
            <Input
              id="filter-to"
              type="date"
              value={period.toDate ?? ""}
              onChange={(event) =>
                onPeriodChange({
                  ...period,
                  preset: "custom",
                  toDate: event.target.value || undefined,
                })
              }
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
