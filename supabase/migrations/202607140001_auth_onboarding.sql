create extension if not exists pgcrypto;
create extension if not exists unaccent;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  bio text,
  birth_confirmed_at timestamptz,
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username is null or username ~ '^[a-z0-9_]{3,20}$'),
  constraint profiles_display_name_length check (display_name is null or char_length(display_name) between 2 and 40),
  constraint profiles_bio_length check (bio is null or char_length(bio) <= 160)
);
create table public.groups (
  id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique,
  description text, avatar_url text, goal bigint not null default 1000000 check(goal > 0),
  owner_id uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint groups_name_length check(char_length(name) between 2 and 60), constraint groups_description_length check(description is null or char_length(description) <= 160)
);
create table public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade, user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check(role in ('owner','admin','member')), joined_at timestamptz not null default now(), primary key(group_id,user_id)
);
create table public.group_invites (
  id uuid primary key default gen_random_uuid(), group_id uuid not null references public.groups(id) on delete cascade,
  code text not null unique check(code ~ '^[A-Z0-9]{6}$'), created_by uuid not null references public.profiles(id) on delete cascade,
  expires_at timestamptz, revoked_at timestamptz, max_uses integer check(max_uses is null or max_uses > 0), use_count integer not null default 0 check(use_count >= 0), created_at timestamptz not null default now()
);
create index group_members_user_id_idx on public.group_members(user_id); create index group_invites_group_id_idx on public.group_invites(group_id); create index profiles_username_idx on public.profiles(username);

create or replace function public.set_updated_at() returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end $$;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger groups_updated_at before update on public.groups for each row execute function public.set_updated_at();

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into public.profiles(id) values(new.id) on conflict(id) do nothing; return new; end $$;
create trigger auth_user_profile after insert on auth.users for each row execute function public.handle_new_user();
create or replace function public.is_username_available(candidate text) returns boolean language sql security definer set search_path=public as $$ select candidate ~ '^[a-z0-9_]{3,20}$' and not exists(select 1 from profiles where username=candidate); $$;

create or replace function public.group_slug(group_name text) returns text language plpgsql as $$ declare base text:=regexp_replace(lower(unaccent(group_name)),'[^a-z0-9]+','-','g'); candidate text:=trim(both '-' from base); begin return candidate||'-'||substr(replace(gen_random_uuid()::text,'-',''),1,6); end $$;
create or replace function public.create_group_and_join(group_name text,group_description text default null,group_goal bigint default 1000000) returns uuid language plpgsql security definer set search_path=public as $$ declare id uuid; begin if auth.uid() is null then raise exception 'not authenticated'; end if char_length(trim(group_name)) not between 2 and 60 then raise exception 'invalid group name'; end if not exists(select 1 from profiles where id=auth.uid() and birth_confirmed_at is not null and username is not null) then raise exception 'onboarding incomplete'; end if; insert into groups(name,slug,description,goal,owner_id) values(trim(group_name),group_slug(group_name),group_description,group_goal,auth.uid()) returning groups.id into id; insert into group_members(group_id,user_id,role) values(id,auth.uid(),'owner'); return id; end $$;
create or replace function public.join_group_by_invite(invite_code text) returns uuid language plpgsql security definer set search_path=public as $$ declare invitation group_invites%rowtype; begin if auth.uid() is null then raise exception 'not authenticated'; end if not exists(select 1 from profiles where id=auth.uid() and birth_confirmed_at is not null and username is not null) then raise exception 'onboarding incomplete'; end if; select * into invitation from group_invites where code=upper(invite_code) for update; if not found or invitation.revoked_at is not null or (invitation.expires_at is not null and invitation.expires_at<=now()) or (invitation.max_uses is not null and invitation.use_count>=invitation.max_uses) then raise exception 'invalid invite'; end if; if exists(select 1 from group_members where group_id=invitation.group_id and user_id=auth.uid()) then raise exception 'already member'; end if; insert into group_members(group_id,user_id,role) values(invitation.group_id,auth.uid(),'member'); update group_invites set use_count=use_count+1 where id=invitation.id; return invitation.group_id; end $$;

alter table public.profiles enable row level security; alter table public.groups enable row level security; alter table public.group_members enable row level security; alter table public.group_invites enable row level security;
create policy "profiles own or shared group read" on public.profiles for select using(id=auth.uid() or exists(select 1 from group_members mine join group_members theirs on mine.group_id=theirs.group_id where mine.user_id=auth.uid() and theirs.user_id=profiles.id));
create policy "profiles own insert" on public.profiles for insert with check(id=auth.uid()); create policy "profiles own update" on public.profiles for update using(id=auth.uid()) with check(id=auth.uid());
create policy "group members read groups" on public.groups for select using(exists(select 1 from group_members where group_id=groups.id and user_id=auth.uid()));
create policy "authenticated create groups" on public.groups for insert with check(owner_id=auth.uid()); create policy "owner update groups" on public.groups for update using(owner_id=auth.uid());
create policy "members read memberships" on public.group_members for select using(exists(select 1 from group_members mine where mine.group_id=group_members.group_id and mine.user_id=auth.uid()));
create policy "owners admins manage members" on public.group_members for all using(exists(select 1 from group_members actor where actor.group_id=group_members.group_id and actor.user_id=auth.uid() and actor.role in('owner','admin')));
create policy "owners admins read invites" on public.group_invites for select using(exists(select 1 from group_members actor where actor.group_id=group_invites.group_id and actor.user_id=auth.uid() and actor.role in('owner','admin')));
create policy "owners admins create invites" on public.group_invites for insert with check(exists(select 1 from group_members actor where actor.group_id=group_invites.group_id and actor.user_id=auth.uid() and actor.role in('owner','admin')));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('avatars','avatars',true,2097152,array['image/jpeg','image/png','image/webp','image/avif']) on conflict(id) do nothing;
create policy "avatar public read" on storage.objects for select using(bucket_id='avatars');
create policy "avatar owner write" on storage.objects for insert with check(bucket_id='avatars' and auth.uid()::text=(storage.foldername(name))[1]);
create policy "avatar owner update" on storage.objects for update using(bucket_id='avatars' and auth.uid()::text=(storage.foldername(name))[1]);
