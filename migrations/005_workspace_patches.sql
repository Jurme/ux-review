create table if not exists workspace_patches (
  revision integer primary key,
  patch text not null
);

alter table public.workspace_patches enable row level security;
