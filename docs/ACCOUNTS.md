# Accounts: setting up the free Supabase project

The app works without accounts. Accounts switch on as soon as `src/core/cloud/config.ts` contains
a Supabase project URL and its **public** key. Supabase's free plan needs no credit card, so it can never
charge anything.

About 10 minutes, all in the browser.

## 1. Create the free project
1. Go to https://supabase.com and sign up (e.g. "Continue with GitHub").
2. **New project**. Name: `canamany`. Choose a strong database password (you won't need it in the app;
   keep it in your password manager). Region: the one closest to you (e.g. Frankfurt). Plan: **Free**.
3. Wait until the project is ready (1–2 minutes).

## 2. Create the table and the safety rules
Open **SQL Editor** → **New query**, paste everything below, press **Run**. It should say "Success".

```sql
-- One row per user with all their progress (the same data as a backup file).
create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  -- Keep rows small (the free database has 500 MB). A heavy learner uses well under 100 kB.
  constraint progress_size check (pg_column_size(data) < 1000000)
);

-- The server sets the time of every save (not the browser).
create or replace function public.progress_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists progress_touch on public.progress;
create trigger progress_touch before insert or update on public.progress
  for each row execute function public.progress_touch();

-- Row-level security: everyone can only see and change their OWN row.
alter table public.progress enable row level security;
drop policy if exists "read own progress" on public.progress;
drop policy if exists "add own progress" on public.progress;
drop policy if exists "change own progress" on public.progress;
create policy "read own progress" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own progress" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own progress" on public.progress for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.progress from anon;
grant select, insert, update on public.progress to authenticated;

-- "Delete my account": removes the logged-in user (their progress row goes with it).
create or replace function public.delete_own_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'not logged in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke execute on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;
```

## 3. Email + password login without emails
Supabase's free email sending is very limited (a few emails per hour, and by default only to the
project's own team). So the app uses email + password and never sends emails:

1. **Authentication → Sign In / Providers → Email**: keep **Email** enabled, switch **Confirm email** OFF, Save.
2. Optional, safer: set **Minimum password length** to 8 (the app asks for 8 anyway).

Consequence: there is no "forgot password" email. If someone forgets their password, you can delete
their user under **Authentication → Users**, and they sign up again (their saved progress is lost;
the progress on their device stays).

## 4. Allow the website
**Authentication → URL Configuration → Site URL**: `https://justinldvgt.github.io/language-learning-app/`

## 5. Copy the two public values into the app
**Project Settings → API Keys** (or **Connect**):
- **Project URL**, like `https://abcdefghijkl.supabase.co`
- the **publishable** key (`sb_publishable_…`), or, in older projects, the **anon public** key.

**Never** use the `secret` / `service_role` key: it bypasses every safety rule. The app refuses it anyway.

Send both values to Claude (they are public, safe to share), or put them into
`src/core/cloud/config.ts` yourself, then commit and push.

## Free plan: good to know
- **Pauses after about 7 days with no visits.** Then logging in and saving fail with "The account server
  isn't answering". Learning still works and progress stays on the device. Wake it up in the Supabase
  dashboard (**Restore project**); the next save brings everything up to date. No data is lost by pausing.
- Up to 50,000 monthly users, 500 MB database: far more than this app needs.
- No credit card on file means there is nothing that could be charged. Never add one.

## How it works (for developers)
- `src/core/cloud/auth.ts`: sign up, log in, refresh, log out, delete (plain `fetch`, no extra package).
- `src/core/cloud/sync.ts`: uploads all `lla:` keys (a few seconds after each change, and when the tab is
  hidden), downloads on start when the account is newer, asks which side to keep if both have progress
  at first login, clears the device on log out.
- Login tokens are stored under `lla-auth:` and sync info under `lla-sync:`, so they are never part of
  backups or synced data.
- `src/app/AccountPage.tsx`: the 👤 page (log in / create account / status / name / log out / delete,
  privacy note). The 👤 button in the header shows only when accounts are set up.
