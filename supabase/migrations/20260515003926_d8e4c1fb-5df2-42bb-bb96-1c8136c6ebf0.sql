create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  address text not null,
  city text not null,
  service text not null,
  home_size text,
  preferred_date date not null,
  preferred_time text not null,
  notes text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

alter table public.bookings enable row level security;

create policy "Anyone can submit a booking"
  on public.bookings
  for insert
  to anon, authenticated
  with check (true);
