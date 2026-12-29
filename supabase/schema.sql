-- Cherry Design & Build: lead database.
-- Run once in Supabase: Dashboard -> SQL Editor -> paste this -> Run.
-- Row Level Security is ON with no public policies, so only the website's server function
-- (using the secret service key) can read or write. Nothing is reachable from a browser.

create sequence if not exists project_ref_seq start 1;

create table if not exists customers (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  name        text not null,
  email       text not null unique,
  phone       text not null,
  postcode    text not null,
  consent     boolean not null default false
);

create table if not exists projects (
  id             bigint generated always as identity primary key,
  ref            text unique,
  created_at     timestamptz not null default now(),
  submission_id  uuid not null unique,          -- stops double submissions
  customer_id    bigint not null references customers(id),
  project_type   text not null,                 -- 'ext', 'loft' or 'garden'
  description    text not null,                 -- e.g. 'single-storey rear extension'
  house_type     text,
  selections     jsonb not null,                -- every calculator choice, after server checks
  lines          jsonb not null,                -- itemised estimate as shown to the customer
  area_m2        numeric,
  estimate_low   integer not null,
  estimate_high  integer not null,
  estimate_total integer not null,
  planning       text,
  page           text,                          -- which page the lead came from
  lead_source    text not null default 'website calculator',
  status         text not null default 'New enquiry',
  update_count   integer not null default 0,    -- times the customer re-priced after the reveal
  updated_at     timestamptz,
  ip_hash        text,                          -- hashed, used only for spam limits
  pdf_path       text,                          -- filled in Stage 3
  customer_emailed_at timestamptz,              -- Stage 4
  internal_emailed_at timestamptz,              -- Stage 4
  crm_deal_id    text                           -- Stage 5
);

create index if not exists projects_ip_time on projects (ip_hash, created_at);

-- Reference numbers: CDB-2026-0001, CDB-2026-0002 ...
create or replace function set_project_ref() returns trigger language plpgsql as $$
begin
  if new.ref is null then
    new.ref := 'CDB-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('project_ref_seq')::text, 4, '0');
  end if;
  return new;
end $$;

drop trigger if exists projects_ref on projects;
create trigger projects_ref before insert on projects for each row execute function set_project_ref();

alter table customers enable row level security;
alter table projects  enable row level security;

-- Only the server's secret key may use these tables (the public anon key gets nothing).
grant usage on schema public to service_role;
grant all on table customers, projects to service_role;
grant usage, select on sequence project_ref_seq to service_role;
grant usage, select on all sequences in schema public to service_role;

-- ============================================================
-- Contact-page enquiries and calculator backup copies (added Dec 2026 for the Cloudflare move;
-- replaces the Netlify Forms inbox). Safe to run more than once.
-- ============================================================
create table if not exists enquiries (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  form        text not null default 'contact',   -- 'contact' or 'estimate' (calculator backup)
  name        text not null,
  phone       text,
  email       text,
  postcode    text,
  project     text,
  message     text,
  estimate    text,
  page        text,
  consent     boolean not null default false,
  status      text not null default 'New enquiry',
  ip_hash     text
);
alter table enquiries enable row level security;   -- only the server key can read or write

-- ============================================================
-- Lead tracker fields (Dec 2026). Safe to run more than once.
-- ============================================================
alter table projects  add column if not exists notes           text;
alter table projects  add column if not exists next_contact    date;
alter table projects  add column if not exists last_contacted_at timestamptz;
alter table enquiries add column if not exists notes           text;
alter table enquiries add column if not exists next_contact    date;
alter table enquiries add column if not exists last_contacted_at timestamptz;
alter table enquiries add column if not exists customer_emailed_at timestamptz;
alter table enquiries add column if not exists updated_at      timestamptz;

-- Server-key access to the enquiries table (and its id sequence)
grant all on table enquiries to service_role;
grant usage, select on all sequences in schema public to service_role;

-- ============================================================
-- Website visitors (Dec 2026): our own page-view counter, no Google, no cookies on customers.
-- The Worker adds one row per real page view; stats are at /owner/visitors. Safe to run more than once.
-- ============================================================
create table if not exists visits (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  path        text not null,
  source      text,          -- google, facebook, instagram, bark, direct... (null = clicked from another page on our site)
  country     text,
  city        text,
  device      text,          -- phone, tablet, computer
  visitor     text           -- one-way hash of IP + browser + day: counts unique visitors, stores no IP
);
create index if not exists visits_created_at on visits (created_at desc);
alter table visits enable row level security;   -- only the server key can read or write
grant all on table visits to service_role;
grant usage, select on all sequences in schema public to service_role;

-- ============================================================
-- Website chats (Dec 2026): one row per chat conversation from the site's chat assistant.
-- Phone numbers, emails and postcodes are blanked before saving. Shown at /owner/chats. Safe to run more than once.
-- ============================================================
create table if not exists chats (
  id          bigint generated always as identity primary key,
  session     text not null unique,         -- random id made by the visitor's browser tab, not linked to who they are
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  page        text,
  turns       int not null default 0,       -- customer messages
  messages    jsonb not null default '[]'
);
create index if not exists chats_updated_at on chats (updated_at desc);
alter table chats enable row level security;   -- only the server key can read or write
grant all on table chats to service_role;
grant usage, select on all sequences in schema public to service_role;

-- ============================================================
-- Calculator use (Dec 2026): anonymous counts for /owner/visitors. One row the first time a visitor changes
-- an option ('used') and one when they send their details ('sent'). Safe to run more than once.
-- ============================================================
create table if not exists calc_events (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  event       text not null check (event in ('used', 'sent')),
  page        text,
  source      text,          -- instagram, facebook, youtube, google, direct... (same names as visits.source)
  device      text,
  visitor     text not null, -- same one-way daily hash as visits.visitor
  unique (visitor, event)    -- at most one of each per visitor per day
);
create index if not exists calc_events_created_at on calc_events (created_at desc);
alter table calc_events enable row level security;   -- only the server key can read or write
revoke all on table calc_events from anon, authenticated;
grant all on table calc_events to service_role;
grant usage, select on all sequences in schema public to service_role;
