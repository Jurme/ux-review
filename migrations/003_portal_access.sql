create table if not exists portal_access (
  email text primary key,
  status text not null check (status in ('invited', 'active')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  accepted_at timestamptz
);