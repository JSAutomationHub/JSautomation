create table admins (user_id uuid primary key references auth.users on delete cascade);
alter table admins enable row level security;
create function is_admin() returns boolean language sql security definer set search_path = public
as $$ select exists (select 1 from admins where user_id = auth.uid()) $$;
revoke execute on function is_admin() from public, anon;
grant execute on function is_admin() to authenticated;

create table services (id bigint generated always as identity primary key, title text not null, description text not null, sort_order int not null default 0, published boolean not null default false);
create table projects (like services including all);
create table inquiries (id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 2 and 80),
  contact text not null check (char_length(contact) between 5 and 120),
  type text not null check (type in ('project','consultation')),
  message text not null check (char_length(message) between 10 and 2000),
  created_at timestamptz not null default now());

alter table services enable row level security;
alter table projects enable row level security;
alter table inquiries enable row level security;
create policy read_published on services for select using (published);
create policy admin_all on services for all to authenticated using (is_admin()) with check (is_admin());
create policy read_published on projects for select using (published);
create policy admin_all on projects for all to authenticated using (is_admin()) with check (is_admin());
create policy anyone_send on inquiries for insert to anon, authenticated with check (true);
create policy admin_all on inquiries for all to authenticated using (is_admin()) with check (is_admin());

revoke all on admins, services, projects, inquiries from anon, authenticated;
grant select on services, projects to anon, authenticated;
grant insert on inquiries to anon, authenticated;
grant insert, update, delete on services, projects to authenticated;
grant select, update, delete on inquiries to authenticated;
