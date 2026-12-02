import Link from "next/link";
import { listCategories, listExpensesForMonth, listIncomes } from "@/lib/data";
import {
  paycheckIncomes,
  percentChange,
  spendingByCategory,
  sumAmounts,
  topBy,
} from "@/lib/aggregates";
import { formatCurrency, formatPercent } from "@/lib/format";
import { expensesPath, overviewPath, readPayOnly } from "@/lib/paths";
import { requireSession } from "@/lib/session";
import { dateInMonth, readMonth, shiftMonth } from "@/lib/timezone";
import { CategoryDonut } from "@/components/overview/category-donut";
import { MonthSwitcher } from "@/components/month-switcher";
import { cn } from "cn";

export default async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; payOnly?: string }>;
}) {
  await requireSession();
  const params = await searchParams;
  const month = readMonth(params.month);
  const payOnly = readPayOnly(params.payOnly);
  const previous = shiftMonth(month, -1);
  const [expenses, previousExpenses, incomes, categories] = await Promise.all([
    listExpensesForMonth(month),
    previous ? listExpensesForMonth(previous) : Promise.resolve([]),
    listIncomes(),
    listCategories(),
  ]);

  const incomeTotal = sumAmounts(
    paycheckIncomes(
      incomes.filter((income) => dateInMonth(income.date, month)),
      !payOnly,
    ).map((income) => income.amount),
  );
  const expenseTotal = sumAmounts(expenses.map((expense) => expense.amount));
  const previousTotal = sumAmounts(previousExpenses.map((expense) => expense.amount));
  const net = Math.round((incomeTotal - expenseTotal) * 100) / 100;
  const change = percentChange(expenseTotal, previousTotal);
  const slices = spendingByCategory(expenses, categories);
  const items = topBy(expenses, "itemName");
  const stores = topBy(expenses, "store");

  return (
    <div className="flex flex-col gap-4 py-4">
      <MonthSwitcher month={month} hrefFor={(next) => overviewPath({ month: next, payOnly })} />
      <section className="flex flex-col gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <div className="grid grid-cols-2 rounded-xl bg-muted p-1">
          <Link
            href={overviewPath({ month })}
            className={cn(
              "flex min-h-[44px] items-center justify-center rounded-lg text-sm font-medium",
              !payOnly && "bg-background shadow-sm",
            )}
          >
            All income
          </Link>
          <Link
            href={overviewPath({ month, payOnly: true })}
            className={cn(
              "flex min-h-[44px] items-center justify-center rounded-lg text-sm font-medium",
              payOnly && "bg-background shadow-sm",
            )}
          >
            Paychecks only
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Amount label="Total income" value={formatCurrency(incomeTotal)} tone="positive" />
          <Amount label="Total expenses" value={formatCurrency(expenseTotal)} tone="negative" />
        </div>
        <Amount
          label="Net balance"
          value={formatCurrency(net)}
          tone={net > 0 ? "positive" : net < 0 ? "negative" : "neutral"}
        />
        <div>
          <p className="text-sm text-muted-foreground">Spending vs last month</p>
          {change.kind === "empty" ? (
            <p className="text-lg font-semibold">
              — <span className="text-sm font-normal text-muted-foreground">No prior month</span>
            </p>
          ) : (
            <p
              className={cn(
                "text-lg font-semibold",
                change.value > 0 && "text-rose-700",
                change.value < 0 && "text-emerald-700",
              )}
            >
              {formatPercent(change.value)}
            </p>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <h2 className="font-semibold">Spending by category</h2>
        {slices.length === 0 ? (
          <p className="text-sm text-muted-foreground">No expenses this month.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 md:items-center">
            <CategoryDonut month={month} slices={slices} />
            <ul className="flex flex-col gap-2">
              {slices.map((slice) => (
                <li key={slice.category}>
                  <Link
                    href={expensesPath({ month, category: slice.category })}
                    className="flex min-h-[44px] flex-col justify-center gap-1"
                  >
                    <span className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium">{slice.category}</span>
                      <span>
                        {formatCurrency(slice.total)} · {formatPercent(slice.percent).replace("+", "")}
                      </span>
                    </span>
                    <span className="h-2 overflow-hidden rounded-full bg-muted">
                      <span
                        className="block h-2 rounded-full"
                        style={{ width: `${Math.max(slice.percent, 2)}%`, backgroundColor: slice.hex }}
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <RankCard title="Top items" rows={items} />
        <RankCard title="Top stores" rows={stores} />
      </section>
    </div>
  );
}

function Amount({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "positive" | "negative" | "neutral";
}) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={cn(
          "text-xl font-semibold",
          tone === "positive" && "text-emerald-700",
          tone === "negative" && "text-rose-700",
        )}
      >
        {value}
      </p>
    </div>
  );
}

function RankCard({
  title,
  rows,
}: {
  title: string;
  rows: { name: string; total: number }[];
}) {
  return (
    <section className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing yet.</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {rows.map((row) => (
            <li key={row.name} className="flex min-h-[44px] items-center justify-between gap-3">
              <span className="truncate">{row.name}</span>
              <span className="font-medium">{formatCurrency(row.total)}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
