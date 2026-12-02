"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency } from "@/lib/format";
import { personLabel } from "@/lib/income-display";
import type { IncomeChartPoint } from "@/lib/aggregates";

const ME = "#8d6730";
const SPOUSE = "#2f6f4e";

export function IncomeChart({
  points,
  stacked,
  person,
}: {
  points: IncomeChartPoint[];
  stacked: boolean;
  person: "ME" | "SPOUSE" | "COMBINED";
}) {
  const fill = person === "SPOUSE" ? SPOUSE : ME;

  return (
    <div className="flex flex-col gap-2">
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={points}>
            <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis
              width={72}
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value: number) => formatCurrency(value)}
            />
            <Tooltip
              formatter={(value) =>
                formatCurrency(typeof value === "number" ? value : Number(value ?? 0))
              }
            />
            {stacked ? (
              <>
                <Bar dataKey="me" name={personLabel("ME")} stackId="income" fill={ME} radius={[0, 0, 0, 0]} />
                <Bar
                  dataKey="spouse"
                  name={personLabel("SPOUSE")}
                  stackId="income"
                  fill={SPOUSE}
                  radius={[4, 4, 0, 0]}
                />
              </>
            ) : (
              <Bar dataKey="total" name="Income" fill={fill} radius={[4, 4, 0, 0]} />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>
      {stacked ? (
        <div className="flex justify-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <span className="size-2 rounded-full" style={{ backgroundColor: ME }} /> {personLabel("ME")}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-2 rounded-full" style={{ backgroundColor: SPOUSE }} /> {personLabel("SPOUSE")}
          </span>
        </div>
      ) : null}
    </div>
  );
}
