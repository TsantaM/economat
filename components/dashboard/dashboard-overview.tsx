"use client";

import { useMemo, useState } from "react";
import { ChartColumnIcon, TableIcon } from "lucide-react";

import { DashboardCashflowChart } from "@/components/dashboard/dashboard-cashflow-chart";
import { DashboardSummary } from "@/components/dashboard/dashboard-summary";
import { TransactionFilters } from "@/components/filters/transaction-filters";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";
import {
  applyTransactionFilters,
  buildDailyChartSeries,
  fakeRatesToEur,
  formatCategoryLabel,
  formatMoney,
  formatTransactionDate,
  getFinanceSummary,
  resolveChartBounds,
  resolvePeriodBounds,
  toDisplayTransactions,
  type CurrencyCode,
  type PeriodFilter,
  type Transaction,
  type TypeFilter,
} from "@/lib/finance";
import { cn } from "@/lib/utils";

type ViewMode = "table" | "chart";

type DashboardOverviewProps = {
  transactions: Transaction[];
  displayCurrency: CurrencyCode;
};

function periodLabel(period: PeriodFilter) {
  if (period.preset === "this-month") return "This month";
  if (period.preset === "last-month") return "Last month";
  if (period.preset === "all-time") return "All time (chart: current month)";
  if (period.fromDate && period.toDate) {
    return `${period.fromDate} → ${period.toDate}`;
  }
  return "Custom period";
}

/**
 * Dashboard interactif : filtres type/période, bascule tableau/graphique,
 * résumé recalculé selon les filtres.
 */
export function DashboardOverview({
  transactions,
  displayCurrency,
}: DashboardOverviewProps) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [period, setPeriod] = useState<PeriodFilter>({ preset: "this-month" });
  const [viewMode, setViewMode] = useState<ViewMode>("table");

  const filtered = useMemo(
    () => applyTransactionFilters(transactions, typeFilter, period),
    [transactions, typeFilter, period],
  );

  const displayRows = useMemo(
    () => toDisplayTransactions(filtered, displayCurrency, fakeRatesToEur),
    [filtered, displayCurrency],
  );

  const summary = useMemo(
    () => getFinanceSummary(filtered, displayCurrency, fakeRatesToEur),
    [filtered, displayCurrency],
  );

  const chartBounds = useMemo(() => resolveChartBounds(period), [period]);

  const chartTransactions = useMemo(
    () =>
      applyTransactionFilters(transactions, typeFilter, {
        preset: "custom",
        fromDate: chartBounds.fromDate,
        toDate: chartBounds.toDate,
      }),
    [transactions, typeFilter, chartBounds],
  );

  const chartData = useMemo(
    () =>
      buildDailyChartSeries(
        chartTransactions,
        chartBounds.fromDate,
        chartBounds.toDate,
        displayCurrency,
        fakeRatesToEur,
      ),
    [chartTransactions, chartBounds, displayCurrency],
  );

  const bounds = resolvePeriodBounds(period);
  const monthLabel =
    period.preset === "this-month"
      ? "This month"
      : period.preset === "last-month"
        ? "Last month"
        : "Period";

  const monthSummary = useMemo(() => {
    if (!bounds.fromDate || !bounds.toDate) {
      return summary;
    }
    return getFinanceSummary(
      applyTransactionFilters(transactions, typeFilter, {
        preset: "custom",
        fromDate: bounds.fromDate,
        toDate: bounds.toDate,
      }),
      displayCurrency,
      fakeRatesToEur,
    );
  }, [transactions, typeFilter, bounds, displayCurrency, summary]);

  return (
    <div className="space-y-6">
      <TransactionFilters
        showTypeFilter
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        period={period}
        onPeriodChange={setPeriod}
      />

      <DashboardSummary
        summary={summary}
        monthSummary={monthSummary}
        monthLabel={monthLabel}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {displayRows.length} movement
          {displayRows.length === 1 ? "" : "s"} matched
        </p>
        <ToggleGroup
          type="single"
          value={viewMode}
          onValueChange={(value) => {
            if (value) setViewMode(value as ViewMode);
          }}
          variant="outline"
          size="sm"
        >
          <ToggleGroupItem value="table" aria-label="Table view" className="gap-1.5 px-3">
            <TableIcon className="size-4" />
            Table
          </ToggleGroupItem>
          <ToggleGroupItem value="chart" aria-label="Chart view" className="gap-1.5 px-3">
            <ChartColumnIcon className="size-4" />
            Chart
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {viewMode === "table" ? (
        <Card size="sm">
          <CardHeader className="border-b">
            <CardTitle>Movements</CardTitle>
            <CardDescription>
              Filtered list in {displayCurrency}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            {displayRows.length === 0 ? (
              <p className="px-4 text-sm text-muted-foreground">
                No movements for these filters.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead className="hidden sm:table-cell">Type</TableHead>
                    <TableHead className="hidden md:table-cell">Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayRows.map((transaction) => {
                    const isIncome = transaction.type === "income";
                    const converted =
                      transaction.currency !== transaction.displayCurrency;

                    return (
                      <TableRow key={transaction.id}>
                        <TableCell className="max-w-[12rem] sm:max-w-xs">
                          <p className="truncate font-medium">
                            {transaction.label}
                          </p>
                          <p className="truncate text-xs text-muted-foreground sm:hidden">
                            {transaction.type} ·{" "}
                            {formatTransactionDate(transaction.date)}
                          </p>
                        </TableCell>
                        <TableCell className="hidden capitalize sm:table-cell">
                          {transaction.type}
                          <span className="text-muted-foreground">
                            {" "}
                            · {formatCategoryLabel(transaction.category)}
                          </span>
                        </TableCell>
                        <TableCell className="hidden whitespace-nowrap md:table-cell">
                          {formatTransactionDate(transaction.date)}
                        </TableCell>
                        <TableCell className="text-right">
                          <p
                            className={cn(
                              "font-semibold tabular-nums",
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
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      ) : (
        <DashboardCashflowChart
          data={chartData}
          displayCurrency={displayCurrency}
          typeFilter={typeFilter}
          periodLabel={periodLabel(period)}
        />
      )}
    </div>
  );
}
