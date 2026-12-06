-- Watchtowr account data foundation.
-- Catalog metadata stays with AniList, TMDB, and RAWG; this schema stores user data only.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text,
  display_name text not null default 'Watchtowr User',
  bio text not null default '',
  avatar_url text,
  avatar_color text not null default 'rose'
    check (avatar_color in ('rose', 'violet', 'blue', 'emerald', 'amber')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (
    username is null or username ~ '^[A-Za-z0-9_]{3,24}$'
  ),
  constraint profiles_display_name_length check (char_length(display_name) between 1 and 40),
  constraint profiles_bio_length check (char_length(bio) <= 300)
);

create unique index profiles_username_lower_unique
  on public.profiles (lower(username))
  where username is not null;

create table public.user_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  preferred_categories text[] not null default array['movie', 'tv', 'anime', 'game']::text[],
  preferred_genres text[] not null default array[]::text[],
  disliked_genres text[] not null default array[]::text[],
  preferred_moods text[] not null default array[]::text[],
  min_rating numeric(2, 1) not null default 0 check (min_rating between 0 and 5),
  max_available_time_minutes integer check (max_available_time_minutes is null or max_available_time_minutes > 0),
  discovery_level numeric(3, 2) not null default 0.3 check (discovery_level between 0 and 1),
  updated_at timestamptz not null default now(),
  constraint user_preferences_categories_valid check (
    preferred_categories <@ array['movie', 'tv', 'anime', 'game']::text[]
  )
);

create table public.my_list (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  media_id text not null,
  category text not null check (category in ('movie', 'tv', 'anime', 'game')),
  title text not null check (char_length(title) between 1 and 300),
  poster_url text not null default '',
  external_rating numeric(2, 1) check (external_rating is null or external_rating between 0 and 5),
  status text not null default 'want_to_try'
    check (status in ('want_to_try', 'in_progress', 'completed', 'dropped')),
  added_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, media_id)
);

create index my_list_user_status_updated_idx
  on public.my_list (user_id, status, updated_at desc);

create table public.user_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  media_id text not null,
  category text not null check (category in ('movie', 'tv', 'anime', 'game')),
  title text not null check (char_length(title) between 1 and 300),
  rating smallint not null check (rating between 1 and 5),
  genres text[] not null default array[]::text[],
  review_text text check (review_text is null or char_length(review_text) <= 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, media_id)
);

create index user_reviews_media_created_idx
  on public.user_reviews (media_id, created_at desc)
  where review_text is not null and btrim(review_text) <> '';

create index user_reviews_user_updated_idx
  on public.user_reviews (user_id, updated_at desc);

create table public.user_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  media_id text not null,
  category text not null check (category in ('movie', 'tv', 'anime', 'game')),
  feedback_type text not null check (
    feedback_type in ('liked', 'disliked', 'not_interested', 'show_less_like_this')
  ),
  reason_genres text[] not null default array[]::text[],
  title text,
  poster_url text,
  created_at timestamptz not null default now(),
  unique (user_id, media_id)
);

create index user_feedback_user_created_idx
  on public.user_feedback (user_id, created_at desc);

-- Create a private profile and default preferences whenever Supabase Auth creates a user.
create function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    nullif(lower(btrim(new.raw_user_meta_data ->> 'username')), ''),
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Watchtowr User'
    )
  );

  insert into public.user_preferences (user_id) values (new.id);
  return new;
end;
$function$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  new.updated_at = now();
  return new;
end;
$function$;

revoke all on function public.set_updated_at() from public, anon, authenticated;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger preferences_set_updated_at
  before update on public.user_preferences
  for each row execute function public.set_updated_at();

create trigger my_list_set_updated_at
  before update on public.my_list
  for each row execute function public.set_updated_at();

create trigger user_reviews_set_updated_at
  before update on public.user_reviews
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.my_list enable row level security;
alter table public.user_reviews enable row level security;
alter table public.user_feedback enable row level security;

-- Profiles, preferences, lists, and recommendation feedback are private to their owner.
create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users can insert their own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Users can manage their own preferences"
  on public.user_preferences for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can manage their own list"
  on public.my_list for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Owners can see rating-only entries. Everyone can read written reviews for the title page.
create policy "Users can read their own ratings and reviews"
  on public.user_reviews for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Written reviews are public"
  on public.user_reviews for select to anon, authenticated
  using (review_text is not null and btrim(review_text) <> '');

create policy "Users can create their own ratings and reviews"
  on public.user_reviews for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own ratings and reviews"
  on public.user_reviews for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own ratings and reviews"
  on public.user_reviews for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can manage their own recommendation feedback"
  on public.user_feedback for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Keep Data API access explicit. RLS remains the row-level boundary for every user table.
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.user_preferences to authenticated;
grant select, insert, update, delete on public.my_list to authenticated;
revoke all on public.user_reviews from anon, authenticated;
grant select (id, media_id, category, title, rating, genres, review_text, created_at, updated_at)
  on public.user_reviews to anon, authenticated;
grant insert (user_id, media_id, category, title, rating, genres, review_text)
  on public.user_reviews to authenticated;
grant update (category, title, rating, genres, review_text)
  on public.user_reviews to authenticated;
grant delete on public.user_reviews to authenticated;
grant select, insert, update, delete on public.user_feedback to authenticated;

-- Profile pictures use public URLs, but only the owner can upload, replace, or remove them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do nothing;

create policy "Avatar images are publicly readable"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can update their own avatar"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can delete their own avatar"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
