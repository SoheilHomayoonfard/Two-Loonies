# Two Loonies

A personal expense and household income tracker for two people. One Next.js app, with the database in Supabase.

## Stack

- Next.js 16.5 (App Router). Route protection lives in `proxy.ts`. Next.js 16 renamed `middleware.ts` to `proxy.ts` and runs that file on the Node.js runtime. `jose` works there, so there is no Edge workaround.
- Supabase Postgres, accessed only on the server with the service role key.
- Passcode auth: a 6-digit code, a 90-day httpOnly JWT cookie, and a signed-cookie lockout after 5 failures (15 minutes).
- Tailwind CSS, shadcn/ui, Recharts.

Currency is CAD, shown with a plain `$`. This was checked with the installed Node runtime: `formatCurrency(29.4)` is `$29.40` and `formatCurrency(1200)` is `$1,200.00`. Dates use `America/Toronto`.

## Setup

1. Create a Supabase project.
2. Open the SQL editor and run [`supabase/schema.sql`](supabase/schema.sql). That file is the expense and income schema, plus a `categories` table so the five defaults (Groceries, Dining, Transport, Household, Other) can be extended in the app. Row level security is on, and there are no public policies.
3. Copy the project URL and the **service role** key. Do not put the service role key in any `NEXT_PUBLIC_` variable.

```bash
cp .env.example .env.local
```

| Variable | Notes |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public project URL. This is the only value the browser may see, and the app does not use it in client components. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only. |
| `ME_PASSCODE` | 6 digits. |
| `SPOUSE_PASSCODE` | 6 digits, different from `ME_PASSCODE`. |
| `SESSION_SECRET` | At least 32 random characters. |

## Local run

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000 and sign in. The app shell has Expenses, Overview, and Income.

```bash
pnpm test
pnpm lint
```

## Vercel

Create a project from this repo. Set the same five environment variables for Production (and Preview, if you use it). The framework preset is Next.js. `pnpm` is the package manager (`packageManager` is set in `package.json`).

After deploy, install it from the browser: Add to Home Screen on iOS, or Install on desktop. The installed app is online-only. There is no service worker.

## How the app behaves

- Both people see and can edit every expense and income row.
- Logging an expense is Quick Add: a bottom sheet on a phone, a dialog on a wider screen. Picking a past item fills its latest category and store.
- Categories can be added from the expense form or the Categories button. Each category keeps one of the preset colors.
- Overview can count all income, or paychecks only. If the previous month has no spending, the change reads “No prior month”.
- Deleting asks for confirmation, then removes the row.
- Income defaults to the person who signed in. Soheil starts on Paycheck. Rabi starts on Fund. Combined uses the signed-in person.
- The header has a light/dark toggle. The choice is saved in the browser.
