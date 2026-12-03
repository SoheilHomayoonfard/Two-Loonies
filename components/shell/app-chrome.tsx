"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, PieChart, Plus, Receipt, Wallet } from "lucide-react";
import { logout } from "@/actions/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { personLabel } from "@/lib/income-display";
import type { Person } from "@/lib/types";
import { cn } from "cn";
import { ExpenseCreateDialog } from "@/components/expenses/expense-editor";
import { Button } from "@/components/ui/button";

const NAV = [
  { href: "/expenses", label: "Expenses", icon: Receipt },
  { href: "/overview", label: "Overview", icon: PieChart },
  { href: "/income", label: "Income", icon: Wallet },
];

export function AppChrome({
  role,
  children,
}: {
  role: Person;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [createOpen, setCreateOpen] = useState(false);
  const showQuickAdd = pathname !== "/income";

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col">
      <header className="sticky top-0 z-30 border-b bg-background/95 px-4 backdrop-blur">
        <div className="relative flex min-h-[56px] items-center justify-between gap-3">
          <p className="font-semibold tracking-tight">Two Loonies</p>
          <img
            src="/icon.png"
            alt=""
            className="pointer-events-none absolute top-1/2 left-1/2 size-10 -translate-x-1/2 -translate-y-1/2 rounded-lg object-cover"
          />
          <div className="flex items-center">
            <ThemeToggle />
            <span className="px-1 text-sm text-muted-foreground sm:px-2">{personLabel(role)}</span>
            <form action={logout}>
              <Button type="submit" variant="ghost" className="min-h-[44px] px-2" aria-label="Log out">
                <LogOut className="sm:hidden" />
                <span className="hidden sm:inline">Log out</span>
              </Button>
            </form>
          </div>
        </div>
        <nav className="hidden items-center justify-between gap-2 pb-3 md:flex">
          <div className="flex gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium",
                  pathname === item.href ? "bg-primary text-primary-foreground" : "hover:bg-muted",
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
          {showQuickAdd ? (
            <Button type="button" className="min-h-[44px]" onClick={() => setCreateOpen(true)}>
              <Plus />
              Quick Add
            </Button>
          ) : null}
        </nav>
      </header>
      <main className="flex-1 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-10">
        {children}
      </main>
      {showQuickAdd ? (
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-lg md:hidden"
        >
          <Plus className="size-4" />
          Quick Add
        </button>
      ) : null}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-safe md:hidden">
        <div className="mx-auto grid max-w-2xl grid-cols-3">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-[44px] flex-col items-center justify-center gap-0.5 py-2 text-xs",
                  active ? "font-semibold text-primary" : "text-muted-foreground",
                )}
              >
                <Icon className="size-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
      {showQuickAdd && createOpen ? (
        <ExpenseCreateDialog onOpenChange={setCreateOpen} />
      ) : null}
    </div>
  );
}
