"use client";

import { useRouter } from "next/navigation";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatCurrency } from "@/lib/format";
import { expensesPath } from "@/lib/paths";
import type { CategorySlice } from "@/lib/aggregates";

export function CategoryDonut({
  month,
  slices,
}: {
  month: string;
  slices: CategorySlice[];
}) {
  const router = useRouter();

  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={slices}
            dataKey="total"
            nameKey="category"
            innerRadius={58}
            outerRadius={84}
            paddingAngle={2}
            stroke="none"
            onClick={(_data, index) => {
              const slice = slices[index];
              if (!slice) return;
              router.push(expensesPath({ month, category: slice.category }));
            }}
          >
            {slices.map((slice) => (
              <Cell key={slice.category} fill={slice.hex} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => formatCurrency(typeof value === "number" ? value : Number(value ?? 0))}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
