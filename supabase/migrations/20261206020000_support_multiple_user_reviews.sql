-- A user may keep multiple written reviews for the same title.
alter table public.user_reviews
  drop constraint if exists user_reviews_user_id_media_id_key;

alter table public.user_reviews
  add column if not exists client_review_id text;

update public.user_reviews
set client_review_id = 'legacy:' || id::text
where client_review_id is null;

alter table public.user_reviews
  alter column client_review_id set not null;

alter table public.user_reviews
  add constraint user_reviews_user_client_review_unique
  unique (user_id, client_review_id);

grant insert (client_review_id) on public.user_reviews to authenticated;

drop function if exists public.get_my_user_reviews();

create function public.get_my_user_reviews()
returns table (
  id uuid,
  client_review_id text,
  media_id text,
  category text,
  title text,
  rating smallint,
  genres text[],
  review_text text,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
security definer
set search_path = ''
as $function$
  select r.id, r.client_review_id, r.media_id, r.category, r.title,
         r.rating, r.genres, r.review_text, r.created_at, r.updated_at
  from public.user_reviews as r
  where r.user_id = (select auth.uid());
$function$;

revoke all on function public.get_my_user_reviews() from public, anon;
grant execute on function public.get_my_user_reviews() to authenticated;
