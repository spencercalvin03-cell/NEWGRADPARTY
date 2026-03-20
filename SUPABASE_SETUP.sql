-- ============================================================
-- GRADPARTY — Run this entire file in Supabase SQL Editor
-- ============================================================

-- Schools table (loaded by the import script)
create table if not exists schools (
  id         text primary key,
  name       text not null,
  city       text not null,
  county     text not null,
  state_abbr text not null,
  state_name text not null,
  zip        text
);
create index if not exists schools_state_idx  on schools(state_abbr);
create index if not exists schools_county_idx on schools(county, state_abbr);
create index if not exists schools_name_idx   on schools using gin(to_tsvector('english', name));
alter table schools enable row level security;
create policy "anyone can read schools" on schools for select using (true);

-- Profiles
create table if not exists profiles (
  id          uuid references auth.users primary key,
  name        text not null,
  initials    text,
  school_id   text references schools(id),
  school_name text,
  county      text,
  state_abbr  text,
  grad_year   int,
  bio         text,
  created_at  timestamp default now()
);
alter table profiles enable row level security;
create policy "anyone can read profiles"  on profiles for select using (true);
create policy "insert own profile"        on profiles for insert with check (auth.uid() = id);
create policy "update own profile"        on profiles for update using (auth.uid() = id);

-- Events
create table if not exists events (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  emoji          text default '🎉',
  cover_url      text,
  date           date not null,
  time           time not null,
  description    text,
  location       text,
  theme          text,
  privacy        text default 'pub',
  school_id      text,
  school_name    text,
  host_id        uuid references profiles(id),
  host_name      text,
  host_initials  text,
  grad_year      int,
  created_at     timestamp default now()
);
create index if not exists events_school_idx on events(school_id);
create index if not exists events_date_idx   on events(date);
alter table events enable row level security;
create policy "anyone can read events"       on events for select using (true);
create policy "auth users can create events" on events for insert with check (auth.uid() = host_id);
create policy "host can update event"        on events for update using (auth.uid() = host_id);
create policy "host can delete event"        on events for delete using (auth.uid() = host_id);

-- RSVPs
create table if not exists rsvps (
  id         uuid primary key default gen_random_uuid(),
  event_id   uuid references events(id) on delete cascade,
  user_id    uuid references profiles(id) on delete cascade,
  status     text not null,
  unique(event_id, user_id)
);
alter table rsvps enable row level security;
create policy "anyone can read rsvps"  on rsvps for select using (true);
create policy "insert own rsvp"        on rsvps for insert with check (auth.uid() = user_id);
create policy "update own rsvp"        on rsvps for update using (auth.uid() = user_id);
create policy "delete own rsvp"        on rsvps for delete using (auth.uid() = user_id);
