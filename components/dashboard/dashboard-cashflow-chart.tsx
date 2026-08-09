"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  formatMoney,
  toMinorUnits,
  type CurrencyCode,
  type DailyChartPoint,
  type TypeFilter,
} from "@/lib/finance";

const chartConfig = {
  income: {
    label: "Income",
    color: "oklch(0.62 0.15 150)",
  },
  expense: {
    label: "Expenses",
    color: "oklch(0.60 0.18 25)",
  },
} satisfies ChartConfig;

type DashboardCashflowChartProps = {
  data: DailyChartPoint[];
  displayCurrency: CurrencyCode;
  typeFilter: TypeFilter;
  periodLabel: string;
};

/**
 * Graphique journalier (une barre par jour) pour income et/ou expenses.
 */
export function DashboardCashflowChart({
  data,
  displayCurrency,
  typeFilter,
  periodLabel,
}: DashboardCashflowChartProps) {
  const showIncome = typeFilter === "all" || typeFilter === "income";
  const showExpense = typeFilter === "all" || typeFilter === "expense";

  const chartData = data.map((point) => ({
    ...point,
    income: point.incomeMajor,
    expense: point.expenseMajor,
  }));

  return (
    <Card size="sm">
      <CardHeader className="border-b">
        <CardTitle>Daily cash flow</CardTitle>
        <CardDescription>
          {periodLabel} · values in {displayCurrency}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        {chartData.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No data for this period.
          </p>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-[16/9] w-full">
            <BarChart
              accessibilityLayer
              data={chartData}
              margin={{ left: 4, right: 4, top: 8, bottom: 0 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                interval="preserveStartEnd"
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={48}
                tickFormatter={(value: number) =>
                  new Intl.NumberFormat("en-US", {
                    notation: "compact",
                    maximumFractionDigits: 1,
                  }).format(value)
                }
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(_, payload) => {
                      const point = payload?.[0]?.payload as
                        | DailyChartPoint
                        | undefined;
                      return point?.date ?? "";
                    }}
                    formatter={(value, name) => {
                      const major = typeof value === "number" ? value : 0;
                      const minor = toMinorUnits(major, displayCurrency);
                      const label =
                        name === "income"
                          ? "Income"
                          : name === "expense"
                            ? "Expenses"
                            : String(name);
                      return (
                        <div className="flex flex-1 items-center justify-between gap-4">
                          <span className="text-muted-foreground">{label}</span>
                          <span className="font-mono font-medium tabular-nums">
                            {formatMoney(minor, displayCurrency)}
                          </span>
                        </div>
                      );
                    }}
                  />
                }
              />
              <ChartLegend content={<ChartLegendContent />} />
              {showIncome ? (
                <Bar
                  dataKey="income"
                  fill="var(--color-income)"
                  radius={[4, 4, 0, 0]}
                />
              ) : null}
              {showExpense ? (
                <Bar
                  dataKey="expense"
                  fill="var(--color-expense)"
                  radius={[4, 4, 0, 0]}
                />
              ) : null}
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
