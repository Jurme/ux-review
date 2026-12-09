create table if not exists workspace_records (
  kind text not null,
  id text not null,
  document text not null,
  position integer not null default 0,
  primary key (kind, id)
);

create index if not exists workspace_records_kind_position on workspace_records (kind, position);

alter table public.workspace_records enable row level security;
