# Watchtowr Product Requirements Document

**Prepared by:** Hossain MD Siam  
**Student ID:** 202409010735  
**Supervisor / Lecturer:** Jibril Mohamed Hassan  
**Version:** 2.1
**Status:** Working draft for student and lecturer review  
**Last updated:** 7 December 2026

## 1. Executive summary

Watchtowr is a web application for discovering games, anime, movies, and television shows in one place. It combines cross-category browsing, search, metadata-based filters, title details, and a transparent recommendation score. The project aims to help people decide what to watch or play based on their interests, mood, available time, and discovery preferences.

The current application is a functional prototype built with Next.js, React, and TypeScript. It retrieves catalog data from AniList, TMDB, and RAWG through server-side code, with sample catalog data as a fallback. Project 2 adds Supabase authentication and account-backed data features alongside the existing guest/local experience. The account foundation, guest-data merge, immediate review/rating synchronization, and public title review feed are implemented in the repository; the public-review database migration and live end-to-end behavior still require verification in the configured Supabase project.

This document defines the product goal, users, requirements, acceptance criteria, implementation phases, and evaluation plan. API availability, provider terms, user research, and academic evaluation targets must be confirmed during development with the supervisor.

## 2. Product overview

### 2.1 Problem statement

Entertainment catalogs are spread across different services and product categories. People can spend substantial time comparing options or may not find suitable choices when they have a specific mood, rating threshold, or limited free time. Watchtowr provides a unified discovery experience and filters results using metadata that is actually available.

### 2.2 Product vision

Give users one convenient place to discover entertainment across four categories, balancing familiar interests with useful new suggestions.

### 2.3 Product principles

- Make browsing useful before sign-in.
- Explain recommendations in terms of signals the system actually has.
- Treat missing metadata as unknown; never imply a title meets a strict filter when its value is unknown.
- Keep recommendation behavior understandable and adjustable.
- Describe prototype behavior honestly and avoid presenting local browser data as secure account storage.

### 2.4 Target users

**Primary audience:** young adults aged 15–30, subject to confirmation with the supervisor and any research ethics requirements.

**Primary device:** desktop and laptop browsers. Responsive mobile-browser support is desirable, but desktop usability is the first implementation priority.

| User type | Needs | Access |
| --- | --- | --- |
| Guest | Browse and search titles, explore categories, apply filters, view details, and see general suggestions | No account required; personal actions in the prototype are device-local and should be clearly described |
| Returning user | Find relevant titles based on preferences and past actions | Can sign in with Project 2; selected guest data can be merged, and ratings/written reviews sync directly; some profile, list, preference, and feedback changes remain local or require explicit merge |
| Project evaluator | Verify requirements, behavior, and limitations | Demonstration data, documented acceptance criteria, and test evidence |

## 3. Goals and success measures

### 3.1 Product goals

1. Bring games, anime, movies, and TV shows into one discovery experience.
2. Support a mixed For You feed and dedicated category pages.
3. Let users narrow results with relevant filters, including strict time limits when reliable time metadata exists.
4. Rank suggestions using explicit preferences and available interactions.
5. Provide a working prototype for project demonstration and structured evaluation.
6. Establish a path from device-local prototype behavior to secure, persistent accounts if time and project scope permit.

### 3.2 Success measures

| Measure | How it will be evaluated | Target |
| --- | --- | --- |
| Core task completion | Participants complete browse, search, filter, open details, and save/rate tasks | Set after pilot testing and supervisor agreement |
| Filter correctness | Compare results with known test records, especially strict time and category filters | No known false matches for filters with required metadata |
| Recommendation adaptation | Change preferences or feedback and observe ranking changes | Ranking responds predictably to documented signals |
| Cold-start behavior | Evaluate guest and new-user feeds with no interaction history | Feed is populated and usable |
| Perceived relevance | Ask participants to rate usefulness of recommendations | Set after choosing a study method and sample |
| Usability | Observe completion issues and gather brief user feedback | Set after pilot testing |
| Resilience | Simulate missing data or unavailable providers | Useful fallback or clear empty/error state, never a broken page |

Numeric targets, sample size, and study method require supervisor approval. Do not report a measure as achieved without recorded evidence.

## 4. Scope

### 4.1 Initial product scope

- A rich For You homepage feed across all four categories, supporting up to 12 distinct discovery shelves: Picks for You, Trending Now, Top Rated, Recently Added, Hidden Gems, Quick Picks, New & Upcoming, Because You Like [Genre], Fresh Discoveries, One-Season Binge, Animated Movies, and Animated TV Shows.
- Compact high-density card grid layouts with broken/placeholder poster shielding across wide desktop viewports.
- Dedicated Games, Anime, Movies, and TV Shows browsing pages.
- Unified Discover page with an All tab that searches all four provider catalogs using shared genre/theme and mood filters, interleaves results across categories, identifies each result's category, and supports incremental loading.
- Search across provider catalogs and within categories, with category-scoped results and incremental loading.
- Dedicated collection pages for each homepage section, with category filtering and incremental loading.
- Title details and similar-title suggestions where data supports them.
- Title-page action controls for saving, changing progress status, liking, disliking, quick rating, and written reviews.
- Episode lists for TV shows and anime, including season selection for TV and provider episode titles where available.
- Category-relevant filters, sorting, and general discovery lists.
- Saved preferences and an explainable scoring-based recommendation prototype.
- A local profile for preferences and activity, including MyList statuses, quick ratings, written reviews, and recommendation feedback.
- Editable local profile details, including display name, username, bio, and profile picture or avatar color.
- Category-specific hero imagery and background video when a category is selected on the For You homepage, with a poster image as the video fallback.
- API-backed catalog data with a sample-data fallback.
- Clear states for loading, no results, incomplete metadata, and provider failures.
- Desktop-first interface with responsive behavior where feasible.

### 4.2 Project 2: account and cloud-data scope

Project 2 extends the guest-first catalog and recommendation application with Supabase Auth and PostgreSQL-backed user data. It covers email-based sign-up/sign-in, account profiles, migration/merge of a guest's browser data, private per-user preferences and MyList data, account ratings and written reviews, and public title review display with the review author's public profile name and avatar. Rating-only signals remain private. Review synchronization is initiated immediately when a signed-in user rates, creates, or edits a review; the explicit merge action remains available for guest data and other supported account records.

Project 2 implementation status: account routes/client setup, schema and access policies, guest-data merge, and direct rating/review synchronization are present. The public title-review RPC is defined in `supabase/migrations/20261206030000_public_title_reviews.sql` and must be applied to the connected Supabase project before community reviews can load. Verify database policies, email redirect settings, profile/avatar behavior, and live multi-account visibility before claiming production readiness. Account deletion, a complete cloud-sync lifecycle for every preference/list/feedback mutation, deployment hardening, and privacy/retention decisions remain open work.

### 4.3 Future or conditional scope

- Complete account lifecycle, including deletion and authenticated reset of persistent records.
- Full cross-device synchronization for all supported preferences, list, feedback, and profile changes.
- Production deployment, email delivery configuration, and account/security evaluation.
- Account deletion and recommendation-history reset against persistent records.
- More detailed provider coverage, cached catalog data, and richer filter metadata.
- Mobile usability improvements and accessibility refinements.

These items must be assessed against project time, academic requirements, provider rules, and technical feasibility.

### 4.3 Out of scope for the initial version

- Native Android or iOS applications.
- A trained machine-learning recommendation model.
- Social networking, review replies, or public user profiles.
- Streaming, purchasing, or game-launch functionality.
- Guarantees that every external provider field is complete or current.

## 5. Product behavior and user journeys

### 5.1 Guest discovery

Open Watchtowr → browse the mixed feed or choose a category → search or apply filters → open a title → optionally save a preference or list item locally in the prototype.

### 5.2 Personalized discovery prototype

Set preferences → view ranked titles → add a title to MyList or rate it → provide negative feedback → revisit recommendations and observe the documented scoring behavior.

### 5.3 Target account journey

Register or sign in → merge existing browser data if desired → save and synchronize supported account data → publish a written title review with a public display name/avatar → view reviews on a title page. Full cross-device synchronization and deletion remain incomplete and must be verified before this is described as a complete account journey.

### 5.4 MyList, rating, and review journey

Open a title → use the connected action tiles to add it with the category's default status or choose another status, like or dislike it, or mark it Not Interested → optionally give it a quick one-to-five-star rating → optionally write or update a review using that rating → revisit saved titles, ignored titles, and rating/review history from MyList or the local profile. Users can change a saved title's status from its detail page or its MyList card. In the current prototype these actions are browser-local.

### 5.5 Episode journey

Open a TV show or anime title → read its synopsis and reviews → browse the episode list immediately below the reviews. TV shows provide a season selector when season data is available. Episode cards show the episode number, air date, image, and title when the provider supplies it. When a provider does not supply episode records or titles, the page must state that limitation rather than present invented details.

### 5.6 Global search and collection journey

Enter a title in the navigation search → search the connected provider catalogs → narrow results by category → load additional provider results when available → open a title. From a homepage row, choose See All → view that row as a dedicated collection → optionally filter the unified collection by category and load more results. Search and collection coverage depends on provider availability and pagination; neither is an offline copy of every provider record.

### 5.7 Local profile journey

Open the profile from the navigation avatar → review local activity and preference summaries → optionally edit display name, username, bio, and avatar → save the changes in this browser. The profile also provides shortcuts into preferences and MyList and an expandable list of ratings and reviews. This is a guest/local profile, not an authenticated or public social profile.

### 5.8 Unified discovery journey

Open Discover → start on All or choose Games, Anime, Movies, or TV Shows → combine shared genres/themes and moods when browsing All, or use category-specific filters for one category → inspect mixed results with category labels → load more while preserving each provider's pagination position. Shared choices should represent concepts that can reasonably apply across media, such as Comedy, Fantasy, Sci-Fi, or Isekai. Provider-specific concepts such as Puzzle or Platformer appear only in the relevant category. Because providers use different names and taxonomies, known aliases (for example, Action & Adventure, Historical, Kids, and War & Politics) should map to the shared filter when appropriate. Missing or unsupported metadata must not be treated as a match.

## 6. Functional requirements

Priority meanings: **Must** is needed for the assessed core product; **Should** is important if feasible; **Could** is optional. Status describes the current prototype, not a promise of production readiness.

| ID | Requirement | Priority | Current prototype status |
| --- | --- | --- | --- |
| FR-001 | Visitors can browse categories and title details without an account. | Must | Implemented |
| FR-002 | Users can search connected provider catalogs across all four categories or narrow results by category, and load more results when available. | Must | Implemented through server-side provider search; source coverage, pagination, rate limits, and provider availability bound results |
| FR-003 | The default landing page presents a mixed For You feed across the four categories, organized into personalized, trending, top-rated, and recently-added sections. | Must | Implemented at `/`; section feeds use provider data or sample fallback, and personalized picks use local preferences and activity |
| FR-004 | Guests receive general suggestions when personalized history is unavailable. | Must | Implemented with provider feeds and sample fallback |
| FR-005 | Separate browsing views exist for Games, Anime, Movies, and TV Shows. | Must | Implemented |
| FR-006 | Users can combine relevant discovery filters supported by the selected category and available metadata, and reset all active filters in one action. All-category discovery offers shared genres/themes and moods; category-specific controls appear only for a single category. | Must | Implemented for shared genre/theme and mood filters, any/all matching, release window, language, creator/studio, tags, rating, vote-count, and artwork; duration, platform, series-status, and episode-count controls are category-specific. Coverage still depends on provider metadata and live-data evaluation |
| FR-007 | A strict time filter excludes items with unknown time data and items exceeding the selected limit. | Must | Implemented for available per-item runtime or estimated game time |
| FR-008 | Users can edit recommendation preferences, including categories, genres, moods, minimum rating, time, and discovery level. | Must | Implemented locally through the recommendation customization flow; provider metadata limits some filter coverage |
| FR-009 | Users can register, sign in, and sign out securely. | Must for account release | Supabase email authentication and account routes are implemented; verify configured redirect URLs and live sign-in/reset flows before release |
| FR-010 | Recommendations combine preferences, ratings, MyList behavior, and feedback using documented scoring rules. | Must | A client-side scoring prototype uses saved like signals to raise related genres and dislike signals to lower them; scoring quality and signal behavior still need systematic evaluation |
| FR-011 | Guests and new users receive useful cold-start suggestions. | Must | Implemented |
| FR-012 | Recommendation explanations refer only to signals that support the explanation. | Should | Implemented in the scoring prototype; verify against UI and actual data |
| FR-013 | Users can mark a title Not Interested or Show Me Less Like This, and can revisit titles marked Not Interested. | Must | Implemented with browser-local storage; ignored titles appear in the MyList “Don't Like” section |
| FR-014 | Users can add titles to MyList, set or change a category-appropriate status, and remove saved titles. Games use To Play, Playing, Completed, and Dropped; anime, movies, and TV shows use To Watch, Watching, Completed, and Dropped. | Must | Implemented with browser-local storage; the title-page primary action uses To Play or To Watch by default, with other statuses available from its menu and the MyList card menu |
| FR-015 | Users can give a title a one-to-five-star rating without writing a review, and update the rating later. | Must | Implemented with browser-local storage; the quick rating is available on title details |
| FR-016 | Users can create, edit, and delete their own written review; the review editor uses the existing rating when one is present and lets the user change it. | Must | Multiple local reviews per title and per-review editing are supported; signed-in rating/review sync and ownership policies are implemented; public title reviews use the Project 2 RPC after its migration is applied and live access is verified |
| FR-017 | Title pages show similar suggestions when supported data is available. | Should | Partially implemented; based on available local/provider data |
| FR-018 | Trending and popular lists use provider-supported data or a documented fallback. | Should | Implemented in prototype; fallback uses sample catalog |
| FR-019 | External provider metadata is normalized and missing fields are handled gracefully. | Must | Implemented for current integrations; provider field coverage remains a feasibility concern |
| FR-020 | Provider failures or missing metadata do not cause a confusing blank page. | Must | Implemented with sample-data fallback for supported catalog views |
| FR-021 | Users can review and update their saved recommendation preferences. | Must | Implemented locally |
| FR-022 | Users can reset recommendation signals without unintentionally deleting unrelated list/review data. | Must | Implemented for local prototype data; persistent-account behavior is future work |
| FR-023 | A user can delete an account and associated personal data. | Must for account release | Not implemented; account deletion and verified persistent-data erasure remain Project 2 release work |
| FR-024 | Core flows work in supported desktop and laptop browsers. | Must | Implemented; formal browser and viewport evaluation remains |
| FR-025 | The interface communicates loading, empty, missing-data, and provider-error states. | Must | Implemented in key views; confirm coverage during evaluation |
| FR-026 | Private provider credentials are kept server-side and are not exposed in browser bundles. | Must | Implemented for current TMDB/RAWG integration; keys must be configured in local environment |
| FR-027 | Users can identify that the current prototype's saved data is local to the browser. | Must | Documentation requirement; verify product UI communicates this clearly |
| FR-028 | The local profile summarizes user activity and provides an expandable history of rated and reviewed titles, including category, rating, date, and review text when present. | Should | Implemented with browser-local data; rating-only entries are labeled “Quick rating” |
| FR-029 | Users can open a dedicated page for a homepage section, filter mixed collections by category where applicable, and load additional pages. Sections include Picks for You, Trending Now, Top Rated, Recently Added, Hidden Gems, Quick Picks, New & Upcoming, Because You Like, Fresh Discoveries, One-Season Binge, Animated Movies, and Animated TV Shows. | Must | Implemented at `/collection`; additional results depend on provider pagination and availability |
| FR-030 | Users can search connected provider catalogs for titles beyond the currently loaded homepage/category feed, narrow results by category, and request more results. | Must | Implemented at `/search` via server-side provider adapters; it searches available provider results, not a guaranteed exhaustive dump of every source record |
| FR-031 | Guests can edit local profile display name, username, bio, and profile picture or avatar color, and see saved-title and activity summaries. | Should | Implemented in the browser-local profile; uploaded images are resized and stored in browser data |
| FR-032 | The For You homepage can show category-specific hero artwork and background video when a category is selected, with a static poster image available as fallback. | Could | Implemented for the four category selections; the unified For You state retains its image background |
| FR-033 | Regular Movies and TV Shows feeds exclude animation titles; dedicated Animated Movies and Animated TV Shows shelves show animated records from TMDB, with Japanese anime excluded from Animated TV Shows. | Should | Implemented using TMDB genre and original-language metadata; classification may be incomplete when provider metadata is missing |
| FR-034 | Homepage shelves hide when no eligible titles remain, and homepage cards omit records without title-specific posters or whose poster image fails to load. | Should | Implemented for homepage shelves; behavior depends on provider poster metadata and image request results |
| FR-035 | TV show and anime title pages provide an episode section below the full-width review area. TV supports season selection; episode titles, images, and dates appear when provider data is available. | Should | Implemented with TMDB season data for TV and AniList streaming-episode metadata or a numbered fallback for anime; provider coverage can be incomplete |
| FR-036 | Title detail pages provide compact, connected action tiles for MyList status, like, dislike, quick rating, and reviews. Reviews use the full available content width and episodes follow directly beneath them for series. | Should | Implemented in the local prototype; all actions remain browser-local |
| FR-037 | Discover provides an All tab alongside Games, Anime, Movies, and TV Shows. All applies shared genre/theme and mood filters across all four provider catalogs, interleaves matches, labels each result's category, and loads more results without losing each provider's pagination position. | Must | Implemented at `/discover?cat=all`; source-specific filters remain on their category tabs, and cross-category matching is limited by provider metadata and availability |

### 6.1 Filter catalogue

Filters should be shown only where relevant and supported by useful metadata. Missing data must not be represented as a match.

| Category | Candidate filters |
| --- | --- |
| Shared | Category, title search, cross-media genres/themes (for example Action, Adventure, Comedy, Fantasy, Sci-Fi, Sports, Thriller, Supernatural, Psychological, Slice of Life, and Isekai), preset moods, any/all matching for multiple genres or moods, minimum external rating, release year window/presets, language where available, creator/studio, tag, sort order, and reset. The All tab omits category-specific genres such as Puzzle and Platformer. Known provider labels are normalized to shared choices where appropriate. |
| Games | Platform and estimated completion-time band, plus shared controls |
| Anime | Episode count, per-episode runtime band, series status, and shared controls |
| Movies | Runtime band, minimum vote count, artwork availability, and shared controls |
| TV Shows | Per-episode runtime band, series status, minimum vote count, artwork availability, and shared controls |

Numeric filters should support sensible minimum/maximum controls when there is reliable data. A combined filter should return only records satisfying all selected constraints. A strict time filter must exclude unknown required durations.

## 7. Recommendation system

### 7.1 Initial approach

Use a transparent scoring system rather than a trained model. Apply hard filters first, then rank the remaining titles using preference and interaction signals. Keep the scoring rules documented and testable.

### 7.2 Candidate signals

- Explicit preferences: categories, preferred and disliked genres, moods, minimum rating, available time, discovery level.
- Ratings: one-to-five-star ratings can be saved independently of written reviews; ratings can inform genre preferences.
- MyList status: To Play/To Watch, Playing/Watching, Completed, and Dropped have different meanings and should not be treated as equally positive. The prototype uses the category-specific labels while storing common status values.
- Feedback: Not Interested excludes the item; Show Me Less Like This reduces similar-genre recommendations; Like boosts, and Dislike penalizes, related genres in later recommendations.
- Metadata: category, genre, external rating, release year, runtime or game playtime, platform, and tags where available.

### 7.3 Rules and safeguards

1. Apply category, search, and strict metadata filters before ranking.
2. Unknown duration never passes a strict time filter.
3. Saving a title does not automatically mean it is a favorite.
4. Opening a detail page is not evidence of a preference.
5. A title marked Not Interested is omitted from later candidate lists where the feedback is available. Like and Dislike are reversible local preference signals; they affect related-title ranking but do not remove the title by themselves.
6. Cold-start users receive general suggestions rather than an empty feed.
7. Discovery level may increase variety but must not bypass hard user filters.
8. Explanations must map to real scoring signals.
9. The system should avoid repeating titles already completed when there are sufficient alternatives.
10. Scoring weights and diversity behavior are provisional until evaluated with test cases and users.

## 8. Data and integrations

### 8.1 Current prototype architecture

- **Application:** Next.js App Router, React, TypeScript, and Tailwind CSS.
- **Catalog access:** a server-side catalog route calls provider adapters and returns normalized title data to the client.
- **Providers:** AniList for anime; TMDB for movies and TV; RAWG for games. Provider access, terms, rate limits, attribution, and permitted caching must be checked before wider release.
- **Fallback:** a local sample catalog supports browsing when provider data is unavailable.
- **Guest data:** localStorage holds guest session state, preferences, MyList, ratings/reviews, and feedback. Rating-only entries are stored without review text and appear in the local profile's rating/review history.
- **Project 2 account backend:** Supabase Auth and PostgreSQL are configured through server/client Supabase helpers and SQL migrations. Account sync and the public review feed depend on the database schema, row-level security policies, and RPC migrations being applied to the user's Supabase project; verify the live project before production claims.

### 8.2 Catalog fields

Expected normalized fields include title, category, description, artwork, release date/year, genres, external rating and vote count, language, runtime or game completion estimate, platform, status, and related titles when available.

### 8.3 User data

Project 2 stores account-backed profile, preference, MyList, review/rating, and feedback records in Supabase. The browser still holds guest and local profile data. Define retention, export, reset, and deletion behavior before production use, and test the configured access policies against more than one account.

### 8.4 Provider requirements

Before relying on a provider field, verify its current documentation for coverage, rate limits, attribution, academic or commercial use restrictions, key requirements, and caching policy. Specifically test game completion time, runtime, episode counts, mood, art style, platform, and similarity data. Use only private server environment variables for secret keys; do not commit `.env.local` or expose secrets in client code.

## 9. Non-functional requirements

### 9.1 Security and privacy

- Keep provider secrets on the server.
- Project 2 account requests must use Supabase Auth and row-level security to authorize private records; public review queries must return only the intended review and profile fields.
- Validate and constrain user input on both client and server.
- Collect only information needed for product features and explain how it is used.
- Define retention, deletion, and backup behavior before launch.
- Do not describe localStorage data as secure, backed up, or synced.

### 9.2 Usability and accessibility

- Keep primary navigation and category names consistent.
- Make filters understandable, combinable, and easy to clear.
- Provide useful loading, no-results, and error states.
- Support keyboard navigation and visible focus for core controls.
- Use readable contrast, labels, and meaningful image alternatives.
- Prioritize desktop/laptop screens, while maintaining usable smaller layouts where feasible.

### 9.3 Performance and reliability

- Avoid unnecessary provider requests and respect rate limits.
- Set performance targets after a baseline on the intended demo environment.
- Handle slow providers, missing fields, and request failures without crashing the whole experience.
- Consider caching only where provider terms permit.

### 9.4 Maintainability and compatibility

- Keep provider adapters, normalized types, recommendation scoring, storage, and UI concerns separated.
- Document environment setup and provider limitations.
- Target current mainstream desktop browsers; confirm exact support matrix for evaluation.

## 10. Development phases

Phases are ordered by dependency, not calendar dates. Adjust them after supervisor feedback and provider feasibility work.

### 10.1 Current project checkpoint

- The web prototype and provider integrations for TMDB, AniList, and RAWG are in place, with sample data as a fallback.
- The guest-facing product includes unified and category feeds, provider-backed global search, extensive category discovery filters with a one-action reset, section-specific collection pages, title details, local preferences, MyList statuses, like/dislike and negative feedback, quick ratings, reviews, TV/anime episodes, and a local editable profile.
- Title pages use connected action controls and a full-width review section; TV and anime place their episode list directly below the reviews to use the page space consistently across categories.
- Unified Discover defaults to All, interleaves provider matches with independent cursors, marks result categories, and limits its genre/theme choices to concepts intended to span media. Catalog search, filtering, and incremental loading are implemented; genre matching accounts for provider tags and known label variations. Completeness remains bounded by provider metadata, endpoint coverage, pagination, rate limits, and availability. Validate these behaviors against representative live records before claiming exhaustive coverage.
- The recommendation engine is a scoring prototype. Ranking quality, diversity, cold-start behavior, and explanations still need systematic evaluation against representative profiles and records.
- The web MVP remains guest-accessible. Project 2 adds Supabase email accounts, browser-data merge, account-backed rating/review synchronization, and public written reviews with display name/avatar attribution. Some guest/profile data remains local or is only synchronized through explicit merge; apply the pending public-review migration and test multiple signed-in accounts before claiming the cloud flow is complete. Account deletion, full mutation-by-mutation synchronization, deployment hardening, and mobile/network performance checks remain open.

### 10.2 Route from the current prototype to a web MVP

Use this sequence as the practical work plan. Each step has a deliverable and a completion check; do not move a feature to “done” based only on implementation.

| Step | Work | Deliverable | Completion check |
| --- | --- | --- | --- |
| 1. Stabilize discovery | Validate provider-backed search/loading; verify All and each category's genre labels, tags, shared aliases, combined filters, sorting, pagination, and no-match/continue-search states. | Reliable cross-category and category-specific discovery across available provider data | Representative filters return matching live records; unsupported or missing metadata is explained; loading more does not skip or duplicate records |
| 2. Make recommendations the core differentiator | Write down scoring inputs and weights; verify preference, rating, MyList, and feedback signals; fix cold-start and repetition behavior; make explanations trace to real score contributions. | Documented, explainable recommendation behavior | Example user profiles produce sensible, different rankings; hard filters remain hard; each explanation can be tied to a score signal |
| 3. Complete the guest web journey | Review homepage, category pages, title details, preferences, MyList, reviews, responsive desktop layouts, and local-data disclosure; fix confusing or broken paths. | A complete guest-facing web MVP | A new visitor can discover, inspect, save, and revisit titles without sign-in, and understands which data is only stored in their browser |
| 4. Prepare the web release | Confirm provider terms/attribution, environment variables, hosting/build setup, error handling, performance baseline, supported browsers, accessibility basics, and privacy text. | Release configuration and a launch checklist | A clean deployment can use server-only keys, withstand provider failure, and pass the agreed core-flow checks |
| 5. Deploy and evaluate | Deploy the web MVP; walk through the core tasks on the hosted site; collect agreed user feedback and record defects before calling it ready. | Hosted demo/release and evaluation notes | Core tasks work in the deployed environment, high-severity defects are fixed or disclosed, and evaluation claims have recorded evidence |
| 6. Complete Project 2 account release | Apply and verify Supabase migrations and RLS; test email auth/reset, guest merge, direct review/rating sync, public review attribution, account deletion, and cross-user isolation; deploy only after the security and privacy checklist is resolved. | Verified account-backed release | Two accounts can only access their own private records; public written reviews show permitted profile fields; all configured migrations and redirect flows pass end-to-end checks |

### Phase 0 — Confirm requirements and data feasibility

**Work:** review this PRD with the supervisor; decide the evaluation method; verify provider terms, fields, rate limits, and key handling; identify supported browsers and project constraints.

**Deliverables:** approved scope, provider/field matrix, initial risk list, and measurable evaluation plan.

**Exit criteria:** no core requirement depends on an unverified field without a fallback or documented limitation.

### Phase 1 — Application foundation and catalog browsing

**Work:** establish the app structure, shared media types, server-side provider adapters, category routes, title cards/details, and sample-data fallback.

**Deliverables:** a working browse experience for all four categories, clear loading/error/empty states, and documented local setup.

**Exit criteria:** guests can open each category and details; provider failure does not blank the app; private keys remain server-side.

### Phase 2 — Search, filters, and discovery experience

**Work:** add global/category search, unified All-category discovery, shared genre/theme and mood filters, category-specific metadata filters, strict time filtering, sorting, and mixed discovery feed.

**Deliverables:** usable For You and category discovery flows plus filter behavior documentation.

**Exit criteria:** test records prove category isolation, combined-filter behavior, and exclusion of unknown/too-long items from strict time results.

### Phase 3 — Preference-based recommendations

**Work:** implement preference controls, cold-start behavior, scoring rules, recommendation explanations, and discovery-level variation.

**Deliverables:** documented scoring formula, example scenarios, and recommendation tests/evaluation cases.

**Exit criteria:** controlled preference changes produce explainable ranking changes without bypassing hard filters.

### Phase 4 — Personal activity prototype

**Work:** complete local MyList statuses, ratings, reviews, feedback, reset behavior, and UI disclosures that the data is browser-local.

**Deliverables:** end-to-end demo flows and a clear prototype limitation statement.

**Exit criteria:** actions persist across reloads in the same browser; reset and data removal affect only the intended records; no feature implies cross-device sync.

### Phase 5 — Project 2 account and persistent storage

**Work:** configure Supabase authentication/database; define and apply schema and access policies; merge guest data into the authenticated account; synchronize supported ratings/reviews; publish only the intended review/profile fields; implement deletion/reset behavior.

**Deliverables:** Supabase schema and migrations, secure auth flows, access-control rules, guest merge and review-sync flows, public review endpoint, deletion approach, and privacy copy.

**Exit criteria:** configured auth and migrations pass end-to-end checks; users can access only their own private records; permitted public review fields are visible to other users; sync, merge, and deletion behavior is verified. Until these checks are complete, describe Project 2 as implemented in development but not release-verified.

### Phase 6 — Quality, evaluation, and release preparation

**Work:** perform functional, filter, recommendation, resilience, accessibility, and browser checks; conduct user evaluation; fix high-severity issues; prepare hosting configuration, demonstration, and report evidence.

**Deliverables:** test/evaluation results, known-limitations list, deployment checklist, hosted demo/release, and project demonstration materials.

**Exit criteria:** all Must requirements included in the assessed release have evidence; the deployed web experience completes the agreed core flows; unresolved scope is disclosed; supervisor agrees the submission is ready.

## 11. Verification and evaluation plan

- **Functional checks:** browse the unified and category feeds; search each provider and category; open each homepage collection; inspect title details and TV/anime episodes; edit profile and preferences; manage MyList statuses, likes/dislikes, and ignored titles; rate, review, and inspect profile activity; reset local recommendation data.
- **Filter checks:** known metadata fixtures, combined filters, genre/mood any/all modes, shared cross-category aliases, reset behavior, All versus category-specific controls, boundary values, missing metadata, and strict time exclusion.
- **Recommendation checks:** cold start, preference updates, positive/negative ratings, list statuses, likes/dislikes, negative feedback, and discovery level.
- **Resilience checks:** unavailable provider, rate-limit response, malformed/missing fields, empty result page, and sample fallback.
- **Project 2 security checks:** unauthenticated access, cross-user record access, review ownership, public review field exposure, secret exposure, reset, and deletion.
- **Usability evaluation:** representative participants complete a set of discovery tasks; record completion, confusion points, and usefulness ratings under the approved study method.
- **Compatibility checks:** agreed desktop browser/viewport matrix and core responsive layouts.

Record expected result, actual result, build/version, and issue severity for each evaluation. Establish numeric thresholds with the supervisor before claiming success.

## 12. Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Required metadata is unavailable or inconsistent | Filters and recommendation explanations may be inaccurate | Verify fields early; mark missing values unknown; hide unsupported filters or use a documented manual mapping |
| Provider outage, rate limit, or terms change | Catalog can become stale or unavailable | Use allowed caching, limit calls, show sample fallback, and review terms before release |
| Scope exceeds project time | Core flows or evaluation may remain incomplete | Prioritize catalog, filters, and scoring; stage account features as conditional work |
| Local browser storage is mistaken for full account sync | Users may assume every action syncs or is backed up | Clearly identify guest/local data and disclose that some account data still requires explicit merge or remains local |
| Recommendation signals are too weak or biased | Suggestions feel repetitive or irrelevant | Keep scoring transparent, allow feedback, test varied profiles, and tune using evaluation evidence |
| User data is exposed through the Project 2 backend | Privacy and trust impact | Use Supabase Auth, row-level security, least privilege, safe public-review fields, and cross-account ownership tests |
| External rating scales differ | Rating filters may compare unlike values | Normalize to a documented scale and preserve source/vote context where possible |
| Mood/style tags lack provider support | Mood filters may be inconsistent | Define a controlled tagging approach and assess the manual effort before committing |
| Evaluation sample or success criteria are unclear | Results may not support project conclusions | Agree research questions, sample, and thresholds with the supervisor before testing |

## 13. Assumptions and open decisions

- The primary audience and age range need supervisor confirmation.
- Desktop/laptop use is the first implementation priority.
- Guests can use core browsing without registration.
- Provider integration currently exists in prototype form; usage rights and metadata coverage still require confirmation.
- External ratings are normalized to a five-point scale in the application; exact provider mapping should be documented.
- Mood and art/animation styles may require curated tags if provider metadata is unavailable.
- Strict time filtering depends on reliable duration estimates; unknown values are excluded.
- Recommendation weights, diversity behavior, and any signal decay remain subject to evaluation.
- Supabase Auth and PostgreSQL are the Project 2 implementation; retention, export, account deletion, and complete synchronization remain open decisions.
- Performance targets, supported browser matrix, research sample size, and faculty documentation requirements need agreement.
- The schedule and phase dates depend on the academic timeline and supervisor review.

## 14. Proposed implementation priority

1. **Finish catalog discovery:** provider-wide paginated search, genre/tag correctness, combined filters, sorting, and useful empty/loading states.
2. **Improve the recommendation algorithm:** make this the main product differentiator; document and tune scoring, cold-start, feedback, diversity, and explanations.
3. **Complete the guest web experience:** homepage, category browsing, title details, preferences, and local MyList/reviews with clear browser-local data disclosure.
4. **Harden and deploy the web MVP:** provider terms, secret configuration, failure handling, accessibility/browser checks, hosting, and deployed core-flow verification.
5. **Evaluate and iterate:** use recorded task results and user feedback to fix the highest-impact issues and support project claims.
6. **Complete Project 2 accounts and plan mobile:** verify database migrations, security policies, live email flows, review sharing, full sync/deletion behavior, and privacy decisions; start mobile work after the website goal is met.

## 15. Glossary

- **Catalog item:** a normalized movie, TV show, anime, or game record.
- **Cold start:** a user has no or too little interaction history for personal ranking.
- **Strict time filter:** a hard limit that excludes items whose known duration exceeds the limit and items whose required duration is unknown.
- **MyList:** a user's saved titles and progress statuses.
- **Fallback catalog:** local sample records used when live provider data is unavailable.
- **Prototype-local data:** browser storage that is not authenticated, backed up, or synchronized between devices.

## 16. Document control

| Version | Date | Change |
| --- | --- | --- |
| 1.1 | 2026-10-18 | Source draft supplied for conversion |
| 1.2 | 2026-10-23 | Converted to Markdown; clarified prototype status; added development phases, acceptance criteria, evaluation, security/privacy, and risks |
| 1.3 | 2026-10-23 | Updated discovery and recommendation status; added a current checkpoint and ordered route from the working prototype to a deployed web MVP, with accounts/mobile staged afterward |
| 1.4 | 2026-10-23 | Documented discovery genre-filter fixes for provider-specific tags and label variations, and updated the current implementation status |
| 1.5 | 2026-11-02 | Updated MyList category-specific statuses, ignored-title access, standalone quick ratings, review rating prefill, and local profile ratings/reviews history |
| 1.6 | 2026-11-02 | Added source-wide search, homepage collection pages, editable local profile, and category hero media; refreshed prototype status and verification coverage |
| 1.7 | 2026-11-03 | Documented 12 curated homepage shelves (Hidden Gems, Quick Picks, New & Upcoming, Because You Like, Fresh Discoveries, One-Season Binge, Animation), small-tile density layouts, and image error fallback shielding |
| 1.8 | 2026-11-06 | Documented animated-title separation, empty-shelf behavior, and homepage poster requirements |
| 1.9 | 2026-11-07 | Added broad discovery filtering and reset behavior, like/dislike recommendation signals, TV/anime episode lists, and the connected title action/full-width review layout. |
| 2.0 | 2026-11-12 | Added unified All-category discovery with shared cross-media genre/theme and mood filters, interleaved provider results, category labels, and independent pagination; documented provider-label aliases and category-specific genre controls. |
| 2.1 | 2026-12-07 | Added a clearly labeled Project 2 account/cloud scope: Supabase Auth and PostgreSQL implementation status, guest-data merge, direct rating/review sync, multiple reviews, public title reviews with safe profile attribution, pending migration and live verification requirements, and remaining account-release work. |
