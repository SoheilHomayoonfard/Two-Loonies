import Link from "next/link";
import { incomeChart, incomeSnapshot, filterIncomes } from "@/lib/aggregates";
import { listIncomes } from "@/lib/data";
import { formatCurrency, formatPercent } from "@/lib/format";
import { incomePath, readIncomeView } from "@/lib/paths";
import { requireSession } from "@/lib/session";
import { cn } from "cn";
import { personLabel } from "@/lib/income-display";
import { IncomeChart } from "@/components/income/income-chart";
import { IncomeHistory } from "@/components/income/income-history";

export default async function IncomePage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const session = await requireSession();
  const params = await searchParams;
  const view = readIncomeView(params.view, session.role);
  const incomes = filterIncomes(await listIncomes(), view);
  const snapshot = incomeSnapshot(incomes);
  const points = incomeChart(incomes, 12);
  const defaultPerson = view === "COMBINED" ? session.role : view;

  return (
    <div className="flex flex-col gap-4 py-4">
      <div className="grid grid-cols-3 rounded-xl bg-muted p-1">
        {(
          [
            ["ME", personLabel("ME")],
            ["SPOUSE", personLabel("SPOUSE")],
            ["COMBINED", "Combined"],
          ] as const
        ).map(([value, label]) => (
          <Link
            key={value}
            href={incomePath(value)}
            className={cn(
              "flex min-h-[44px] items-center justify-center rounded-lg text-sm font-medium",
              view === value && "bg-background shadow-sm",
            )}
          >
            {label}
          </Link>
        ))}
      </div>

      <section className="grid gap-3 md:grid-cols-3">
        <Kpi label="This month" value={formatCurrency(snapshot.currentTotal)} />
        <Kpi label="6-month average" value={formatCurrency(snapshot.average)} />
        <Kpi
          label="Vs last month"
          value={
            snapshot.change.kind === "empty" ? "— No prior month" : formatPercent(snapshot.change.value)
          }
        />
      </section>

      <section className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <h2 className="mb-3 font-semibold">Last 12 months</h2>
        <IncomeChart points={points} stacked={view === "COMBINED"} person={view} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">History</h2>
        <IncomeHistory incomes={incomes} view={view} defaultPerson={defaultPerson} />
      </section>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-lg font-semibold">{value}</p>
    </div>
  );
}
