create table public.profiles (
 id uuid primary key references auth.users on delete cascade,
 name text not null check(length(trim(name)) between 1 and 60),
 education text not null check(education in ('student','hygiene','dentist','other')),
 experience text not null check(experience in ('beginner','intermediate','advanced')),
 goal text not null check(goal in ('basics','exam','skills')),
 interests text[] not null check(cardinality(interests) between 1 and 6 and interests <@ array['anatomy','biology','restorative','endo','perio','ortho']),
 minutes smallint not null check(minutes in (10,15,20,30,45,60)),
 locale text not null check(locale in ('en','nl')),
 photo boolean not null default false
);
create table public.study_sessions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.profiles on delete cascade,
 subject text not null check(subject in ('anatomy','biology','restorative','endo','perio','ortho')),
 minutes smallint not null check(minutes between 1 and 480),
 created_at timestamptz not null default now()
);
create index sessions_by_user on public.study_sessions(user_id,created_at desc);
alter table public.profiles enable row level security;
alter table public.study_sessions enable row level security;
revoke all on public.profiles, public.study_sessions from anon, authenticated, public;
grant select,insert,update on public.profiles to authenticated;
grant select,delete,insert(user_id,subject,minutes) on public.study_sessions to authenticated;
create policy own_profile on public.profiles for all to authenticated
 using (id=(select auth.uid())) with check(id=(select auth.uid()));
create policy own_sessions on public.study_sessions for all to authenticated
 using (user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('avatars','avatars',false,524288,array['image/webp']);
create policy own_photo on storage.objects for all to authenticated
 using(bucket_id='avatars' and name=(select auth.uid())::text || '.webp')
 with check(bucket_id='avatars' and name=(select auth.uid())::text || '.webp');
