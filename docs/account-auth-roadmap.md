# Account authentication roadmap

Watchtowr uses Supabase for email authentication and has a manual account-data merge from the existing browser-based guest experience.

## Resume here for the account/database milestone

- Current checkpoint (2026-12-06): the new Watchtowr Supabase project is healthy in Southeast Asia (Singapore). The old empty Sydney project is being kept until the new setup is confirmed working.
- The Project URL and publishable key have been added to the ignored `.env.local` file. `.env.example` lists only the variable names; never commit real environment values or use a secret/service-role key in browser code.
- The initial SQL migration at `supabase/migrations/20261206000000_initial_user_data.sql` was applied successfully in the Supabase SQL Editor. It creates user data tables, RLS policies, an auth profile/preferences trigger, and the avatar bucket.
- Email/password signup, sign-in, password reset, callback, cookie refresh, and sign-out UI are connected to Supabase. Before testing email links, allow `http://localhost:3000/**` in Supabase Auth Redirect URLs.
- The Profile page offers an explicit “Merge browser data” action for importing existing local MyList, ratings/reviews, recommendation feedback, preferences, profile fields, and avatar data. New ratings/reviews sync immediately for signed-in users. Lists, preferences, feedback, and deletion propagation still rely on manual merge/future work.
- Before using the merge button, apply any unapplied SQL migrations in timestamp order. The `20261206010000` migration allows multiple feedback signals and adds private review retrieval; `20261206020000` allows multiple written reviews per title and gives each a stable client ID for syncing.
- The `20261206030000_public_title_reviews.sql` migration adds a public, title-scoped RPC that returns written reviews with display name and avatar, without exposing user IDs or email addresses. Apply this migration before testing community reviews; signed-in review posts and edits sync immediately, while guests remain local until account merge.
- Profile photos upload to Supabase Storage during account merge or when a signed-in user posts/edits a written review.
- The existing `@supabase/supabase-js` dependency and `@supabase/ssr` are used. The SSR helper is currently beta; review its release notes before future upgrades.
- Configure production SMTP before public launch; Supabase's built-in email service is rate-limited and intended for testing.
- Add automatic account sync and deletion propagation after the manual merge has been tried with real accounts. Keep the existing RLS policies and do not put server-only credentials in browser code.
- Add the deployed domain to Supabase Auth URL configuration after hosting is chosen.

The email signup/sign-in flow has been exercised with the new project. The first two follow-up migrations were applied and their schema checks passed. Apply the public-review migration, then run an end-to-end check for MyList/review/rating/preferences/feedback/profile/avatar merge and verify public author attribution using a second account.
