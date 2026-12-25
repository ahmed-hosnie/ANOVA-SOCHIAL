-- NOVA MVP schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (char_length(username) between 3 and 24),
  display_name text not null default '',
  bio text not null default '',
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create table if not exists public.likes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create index if not exists posts_created_at_idx on public.posts(created_at desc);
create index if not exists posts_author_id_idx on public.posts(author_id);
create index if not exists likes_post_id_idx on public.likes(post_id);

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.likes enable row level security;

create policy "Profiles are readable by everyone" on public.profiles
  for select using (true);
create policy "Users can create their own profile" on public.profiles
  for insert with check (auth.uid() = id);
create policy "Users can update their own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Posts are readable by everyone" on public.posts
  for select using (true);
create policy "Authenticated users can create posts as themselves" on public.posts
  for insert with check (auth.uid() = author_id);
create policy "Authors can delete their own posts" on public.posts
  for delete using (auth.uid() = author_id);

create policy "Likes are readable by everyone" on public.likes
  for select using (true);
create policy "Users can like as themselves" on public.likes
  for insert with check (auth.uid() = user_id);
create policy "Users can remove their own likes" on public.likes
  for delete using (auth.uid() = user_id);

-- Create a profile automatically when a new auth user is registered.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  requested_username text;
begin
  requested_username := coalesce(
    nullif(new.raw_user_meta_data ->> 'username', ''),
    'nova_' || substr(new.id::text, 1, 8)
  );
  insert into public.profiles (id, username, display_name)
  values (new.id, requested_username,
    coalesce(new.raw_user_meta_data ->> 'display_name', 'New NOVA user'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
