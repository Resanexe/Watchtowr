-- Expose written reviews with their public author profile, without exposing email or user IDs.
create or replace function public.get_public_title_reviews(p_media_id text)
returns table (
  client_review_id text,
  media_id text,
  category text,
  title text,
  rating smallint,
  review_text text,
  created_at timestamptz,
  username text,
  display_name text,
  avatar_url text
)
language sql
stable
security definer
set search_path = ''
as $function$
  select r.client_review_id, r.media_id, r.category, r.title, r.rating,
         r.review_text, r.created_at, p.username, p.display_name, p.avatar_url
  from public.user_reviews as r
  left join public.profiles as p on p.id = r.user_id
  where r.media_id = p_media_id
    and r.review_text is not null
    and btrim(r.review_text) <> ''
  order by r.created_at desc
  limit 100;
$function$;

revoke all on function public.get_public_title_reviews(text) from public;
grant execute on function public.get_public_title_reviews(text) to anon, authenticated;
