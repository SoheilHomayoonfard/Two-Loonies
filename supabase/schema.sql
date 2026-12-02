-- Two Loonies schema. Run this in the Supabase SQL editor.
-- Access is server-only through the service role key. RLS stays on with no public policies.

-- 1. Enums
create type public.person_type as enum ('ME', 'SPOUSE');
create type public.income_type as enum ('PAYCHECK', 'FUND', 'OTHER');

-- 2. Expenses
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  item_name text not null,
  amount numeric(10, 2) not null,
  store text not null,
  category text not null,
  date date not null default current_date,
  created_by public.person_type,
  created_at timestamptz not null default now()
);
create index idx_expenses_date on public.expenses(date desc);
create index idx_expenses_item_name on public.expenses(lower(item_name));
create index idx_expenses_category on public.expenses(category);
create index idx_expenses_store on public.expenses(lower(store));

-- 3. Incomes
create table public.incomes (
  id uuid primary key default gen_random_uuid(),
  person public.person_type not null,
  type public.income_type not null default 'PAYCHECK',
  source text not null,
  amount numeric(10, 2) not null,
  date date not null default current_date,
  period_start date,
  period_end date,
  hours_worked numeric(6, 2),
  reason text,
  created_by public.person_type,
  created_at timestamptz not null default now()
);
create index idx_incomes_date on public.incomes(date desc);
create index idx_incomes_person on public.incomes(person);

-- 4. Categories (app-managed, in addition to the five defaults)
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  color text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create unique index categories_name_lower_idx on public.categories (lower(name));

insert into public.categories (name, color, sort_order) values
  ('Groceries', 'green', 1),
  ('Dining', 'amber', 2),
  ('Transport', 'blue', 3),
  ('Household', 'stone', 4),
  ('Other', 'zinc', 5);

-- 5. Lock tables
alter table public.expenses enable row level security;
alter table public.incomes enable row level security;
alter table public.categories enable row level security;
-- Intentionally NO public policies.
