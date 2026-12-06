-- Local recommendation feedback can retain more than one kind of signal per title.
alter table public.user_feedback
  drop constraint if exists user_feedback_user_id_media_id_key;

alter table public.user_feedback
  add constraint user_feedback_user_media_type_unique
  unique (user_id, media_id, feedback_type);

-- Return only the signed-in user's own ratings/reviews for account sync.
-- The public review policy must not cause other users' reviews to be imported.
create or replace function public.get_my_user_reviews()
returns table (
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
  select r.media_id, r.category, r.title, r.rating, r.genres, r.review_text, r.created_at, r.updated_at
  from public.user_reviews as r
  where r.user_id = (select auth.uid());
$function$;

revoke all on function public.get_my_user_reviews() from public, anon;
grant execute on function public.get_my_user_reviews() to authenticated;
