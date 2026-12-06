# WATCHTOWR: Comprehensive Technical Architecture & Codebase Guide
### File-by-File Responsibility Map & FYP Defense Presentation Cheat Sheet
**Author:** Hossain MD Siam (Student ID: 202409010735)
**Supervisor / Lecturer:** Jibril Mohamed Hassan
**Faculty:** Faculty of Information Technology, City University
**Tech Stack:** Next.js 16.4 (App Router) | React 19 | TypeScript 5 | Tailwind CSS v4 | Zustand 5 | HTML5 LocalStorage

---

## 1. High-Level Architecture & End-to-End Execution Flow

Watchtowr is a unified entertainment discovery and tracking web application that consolidates **Movies, TV Shows, Anime, and Video Games** into a single normalized catalog.

### The 4-Tier Layered Architecture

```
+-----------------------------------------------------------------------------------+
| 1. PRESENTATION TIER (Client Browser)                                             |
| Next.js 16 App Router | React 19 Client Components | Tailwind CSS 4 | Lucide Icons|
| Views: HomePage (12 Rails), DiscoverPage (Filter Bar), CollectionPage (MyList)   |
+-----------------------------------------+-----------------------------------------+
                                          | Asynchronous JSON Requests (/api/catalog)
                                          v
+-----------------------------------------------------------------------------------+
| 2. APPLICATION / GATEWAY TIER (Next.js Server Actions)                            |
| route.ts (Edge Handler) | catalog-server.ts (Multi-Page Scanner)                  |
| recommendation-engine.ts (Hybrid Affinity Scorer & Strict Duration Engine)        |
+-----------------------------------------+-----------------------------------------+
                                          | Normalizes Heterogeneous Payloads
                                          v
+-----------------------------------------------------------------------------------+
| 3. EXTERNAL INTEGRATION TIER (Public Third-Party APIs)                            |
| TMDB API (Movies & TV) | AniList GraphQL (Anime & Manga) | RAWG API (Video Games) |
| Adapters normalize external fields into canonical MediaItem data contract         |
+-----------------------------------------+-----------------------------------------+
                                          | Client-Side Persistence Sync
                                          v
+-----------------------------------------------------------------------------------+
| 4. PERSISTENCE & STORAGE TIER (Sandboxed Browser Storage)                         |
| HTML5 LocalStorage | IndexedDB Cache | Static Fallback Mock Data (mock-data.ts)   |
| Zero-login guest tracking: Profiles, UserPreferences, MyList, Reviews, Feedback  |
+-----------------------------------------------------------------------------------+
```

### End-to-End Data Flow (Example: User Filters by Strict Duration & Mood)
1. **User Gesture:** The user selects *"Movies"*, sets duration slider to *0–120 mins*, toggles *"Strict Duration = ON"*, and clicks *"Mind-Bending"* mood chip.
2. **Client Dispatch:** `src/components/FilterBar.tsx` captures the state and calls `fetchLiveDiscover()` in `src/lib/api-service.ts`.
3. **API Routing:** A `GET /api/catalog?mode=discover&category=movie&maxTimeMinutes=120&strictTimeOnly=true` request reaches `src/app/api/catalog/route.ts`.
4. **Server Scanning:** `src/lib/catalog-server.ts` calls `searchCatalog()`. It queries TMDB via `src/lib/tmdb.ts`, looping through provider pages (up to 10 pages) to accumulate candidate items.
5. **Data Normalization:** Raw TMDB records are normalized into canonical `MediaItem` objects.
6. **Filtering & Scoring:** `src/lib/recommendation-engine.ts` executes:
   - `calculateTitleTimeMinutes()`: Checks that the title has an exact duration $\le 120$ minutes.
   - Any title with undefined or unknown duration is strictly purged because `strictTimeOnly = true`.
   - `scoreAndRankRecommendations()` computes the hybrid score and subtracts penalties for any titles the user previously marked *"Not Interested"*.
7. **Client Re-render:** The API returns 48 normalized titles. `DiscoverPage` renders the responsive card grid (`WatchtowrCard.tsx`) with duration badges without a full page reload.
8. **Tracking:** Clicking *"Track"* dispatches directly to `src/lib/storage.ts`, updating the `watchtowr_my_list` local storage in under 5ms.

---

## 2. Comprehensive File-by-File Responsibility Map

### A. App Router & Page Views (`src/app/`)

| File Path | Role / Export | Core Responsibility & Technical Details |
| :--- | :--- | :--- |
| `src/app/layout.tsx` | `RootLayout` | Application root shell. Injects global metadata, font bindings (`Geist`, `Geist_Mono`), HTML header tags, and global toast notifications container (`NotificationToast`). |
| `src/app/globals.css` | CSS Directives | Imports Tailwind v4 CSS theme directives, custom glassmorphism utilities, dark obsidian color palette (`#0B0D11`, `#13161F`, `#BE123C`), and custom scrollbar styles. |
| `src/app/page.tsx` | `HomePage` | Main discovery dashboard. Renders the cinema hero spotlight with dynamic video backdrops (`anime-video.mp4`, `games-video.mp4`, etc.), category selector tabs (All, Movies, TV, Anime, Games), and 12 horizontal carousel rails (`Trending`, `Top-Rated`, `Because You Like`, `Hidden Gems`). Handles quick-add modals. |
| `src/app/discover/page.tsx` | `DiscoverPage` | Advanced search and deep-filtering interface. Integrates `FilterBar` with dual-slider time duration bounds, strict duration toggle, 17 mood presets, genre chips, sort dropdowns, and an 8-column responsive grid with infinite pagination cursor. |
| `src/app/collection/page.tsx` | `CollectionPage` | Single-pane personal media tracker. Displays all tracked items across all 4 categories with filter tabs (`All`, `Watching/Playing`, `Want to Try`, `Completed`, `Dropped`). Provides real-time episode/playtime progress incrementers, status changers, and review triggers. |
| `src/app/mylist/page.tsx` | `MyListPage` | Backward-compatible alias and redirect for `/collection`. Ensures legacy bookmarks seamlessly resolve to the active tracking manager. |
| `src/app/title/[id]/page.tsx` | `TitleDetailPage` | Deep metadata inspection page for any single title (`movie-550`, `anime-1`, `game-3498`). Fetches high-resolution backdrops, trailers, runtime, genre tags, episode listings (for TV/Anime), and related title recommendations. |
| `src/app/profile/page.tsx` | `ProfilePage` | User profile customization and algorithmic tuner. Controls genre preferences, disliked genre exclusions, mood weights, discovery tolerance slider (popular vs. hidden gems), and local data management (JSON Export, Import, Reset). |
| `src/app/search/page.tsx` | `SearchPage` | Global search results page. Receives `?q=` queries, executes multi-provider search requests in parallel across TMDB, AniList, and RAWG, and groups results with category filters. |
| `src/app/[category]/page.tsx` | `CategoryRedirect` | Dynamic route handler redirecting URLs like `/movie`, `/anime`, `/game`, or `/tv` into `/discover?category=X` for seamless SEO routing. |

---

### B. Core Engines, Data Normalizers & Server Services (`src/lib/`)

| File Path | Primary Exports | Core Responsibility & Technical Details |
| :--- | :--- | :--- |
| `src/lib/recommendation-engine.ts` | `calculateTitleTimeMinutes`<br/>`filterCatalog`<br/>`scoreAndRankRecommendations`<br/>`genreMatches` | **THE HEART OF THE ALGORITHM.** Implements hybrid multi-criteria recommendation scoring, duration calculation formulas, strict duration bounds check, cold-start handling, and negative feedback penalty logic (`not_interested` = -95% penalty; `show_less_like_this` = -40% on overlapping genres). |
| `src/lib/catalog-server.ts` | `searchCatalog`<br/>`getCatalog`<br/>`getCategoryFeed`<br/>`getTitleDetails`<br/>`getTitleEpisodes` | **SERVER DISPATCHER & SCANNER:** Orchestrates multi-page fetching across external APIs. Loops through provider pages (up to 10 pages) until page size threshold (e.g. 48 titles) is satisfied. Applies rate-limiting, error fallbacks, and deduplication. |
| `src/lib/storage.ts` | `getStoredSession`<br/>`saveStoredPreferences`<br/>`getStoredMyList`<br/>`updateMyListItem`<br/>`addFeedbackSignal` | **CLIENT PERSISTENCE STORE:** Manages schema-validated `localStorage` data for profiles, preferences, tracking states, reviews, and negative feedback. Includes export/import helpers for JSON backup. |
| `src/lib/tmdb.ts` | `fetchTrendingMovies`<br/>`fetchTrendingTV`<br/>`searchTMDBMovies`<br/>`fetchTMDBDetails` | **TMDB ADAPTER:** Connects to The Movie Database REST API. Normalizes raw TMDB JSON into canonical `MediaItem` records, mapping runtimes, posters, backdrops, and TV season episodes. |
| `src/lib/anilist.ts` | `fetchTrendingAnime`<br/>`searchAnime`<br/>`fetchAnimeDetails` | **ANILIST GRAPHQL ADAPTER:** Connects to AniList GraphQL endpoint. Converts anime metadata (episodes, studio, format) into `MediaItem` with 24-minute episode runtime conversion. |
| `src/lib/rawg.ts` | `fetchTrendingGames`<br/>`searchGames`<br/>`fetchGameDetails` | **RAWG ADAPTER:** Connects to RAWG Video Games REST API. Ingests video game titles across 50+ platforms, playtime hours, and metacritic ratings, normalizing into `MediaItem`. |
| `src/lib/api-service.ts` | `fetchLiveCatalog`<br/>`fetchLiveDiscover`<br/>`buildDiscoverUrl`<br/>`fetchLiveDetails` | Client-side HTTP fetcher wrapping `/api/catalog` with query parameter builders, error catching, and type-safe responses. |
| `src/lib/media-metadata.ts` | `deriveMoods`<br/>`platformMatches` | Heuristic deduction helper mapping arbitrary genre strings into Watchtowr's 17 normalized mood vectors (e.g. 'Cyberpunk' + 'Sci-Fi' -> 'Mind-Bending', 'Dark & Gritty'). |
| `src/lib/mock-data.ts` | `ALL_PRESET_MOODS`<br/>`WATCHTOWR_CATALOG` | Offline static fallback dataset with 200+ curated titles. Activated when third-party APIs hit quota limits or offline environments occur. |
| `src/lib/use-stored-value.ts`<br/>`use-hydrated.ts` | Custom React Hooks | Prevents Next.js SSR hydration mismatches by synchronizing `localStorage` state only after client-side mount. |
| `src/lib/utils.ts` | `cn()` helper | Merges conditional class names using `clsx` and resolves Tailwind utility conflicts with `tailwind-merge`. |

---

### C. API Routes, UI Components & Types

| File Path | Category | Core Responsibility & Technical Details |
| :--- | :--- | :--- |
| `src/app/api/catalog/route.ts` | Backend API Route | Central edge router for `/api/catalog`. Parses search parameters (`mode=list|discover|detail|episodes|search|section`) and delegates to server-side scanners. |
| `src/components/WatchtowrCard.tsx` | UI Component | Primary cinema-grade responsive card. Features poster image lazy loading, placeholder fallbacks, category pills, duration badge, star rating, and quick-action buttons. |
| `src/components/FilterBar.tsx` | UI Component | Advanced filter control bar with dual-handle duration slider, strict duration switch, mood buttons, genre selector, and active filter counter. |
| `src/components/Navbar.tsx` | UI Component | Sticky top navigation bar with Watchtowr logo, global search input, category links, and live collection count indicator. |
| `src/components/TitleDetailModal.tsx` | UI Component | In-context detail drawer allowing users to preview full metadata, trailers, and similar titles without navigating away from the active discovery feed. |
| `src/components/MyListModal.tsx` | UI Component | Quick-status selector drawer for updating items to `want_to_try`, `in_progress`, or `completed`. |
| `src/components/CustomizeModal.tsx` | UI Component | Modal allowing in-situ preference and discovery level tuning directly from any feed. |
| `src/components/NotificationToast.tsx` | UI Component | Transient alert banner informing user of successful list additions and export events. |
| `src/components/Footer.tsx` | UI Component | Application footer with API attribution notices (TMDB, AniList, RAWG). |
| `src/types/index.ts` | TypeScript Contracts | The core type definitions file. Defines `MediaItem`, `MediaCategory`, `FilterState`, `UserPreferences`, `MyListItem`, `UserReview`, `UserFeedback`, `PresetMood`, and `CatalogSection`. |
| `test-recommendations.ts` | Automated Test Suite | 19 programmatic test cases verifying duration boundary math, cold-start fallback, genre normalization, and negative feedback downweighting with 100% pass rate. |

---

## 3. Core Technical Mechanisms Explained (Exam Traps)

### Mechanism 1: Multi-API Ingestion & The Adapter Pattern
- **Problem:** TMDB uses REST with movie/TV structures; AniList uses GraphQL with anime/manga serialization nodes; RAWG uses REST with game platforms and playtime hours.
- **Solution:** We created dedicated adapters (`tmdb.ts`, `anilist.ts`, `rawg.ts`). Each adapter parses heterogeneous response payloads and maps them into a single canonical `MediaItem` interface:
  ```typescript
  export interface MediaItem {
    id: string;              // Normalized format: "movie-550", "anime-1", "game-3498"
    externalId: string | number;
    category: 'movie' | 'tv' | 'anime' | 'game';
    title: string;
    synopsis: string;
    posterUrl: string;
    releaseYear: number;
    externalRating: number;  // Normalized 0.0 to 5.0 scale
    genres: string[];
    runtimeMinutes?: number;
    episodeCount?: number;
    gamePlaytimeHours?: number;
  }
  ```

### Mechanism 2: The Hybrid Recommendation & Scoring Algorithm
Located in `src/lib/recommendation-engine.ts`, the mathematical formula is:
$$	ext{Score}(c) = 0.35 \cdot S_{	ext{genre}}(c) + 0.25 \cdot S_{	ext{tag}}(c) + 0.15 \cdot S_{	ext{mood}}(c) + 0.15 \cdot S_{	ext{rating}}(c) + 0.10 \cdot S_{	ext{recency}}(c) - P(c)$$

1. **Genre Affinity ($w_g = 0.35$):** Computes Jaccard/cosine overlap between candidate item genres and user's high-rated / saved items.
2. **Mood Affinity ($w_m = 0.15$):** Matches user's active emotional mood presets with the item's deduced mood vectors.
3. **Rating Quality ($w_r = 0.15$):** Normalized external score (e.g. 8.4/10 on TMDB becomes 4.2/5.0).
4. **Recency Factor ($w_y = 0.10$):** Soft linear boost for recent releases.
5. **Negative Feedback Penalties ($P(c)$):**
   - If an item was explicitly marked **"Not Interested"**, penalty $P(c) = 0.95$ (deducts 95% of score), pushing it to the absolute bottom of candidate rankings.
   - If marked **"Show Less Like This"**, penalty $P(c) = 0.40$ on titles sharing its primary genre tags.

### Mechanism 3: Strict Duration Calculation
In `calculateTitleTimeMinutes(item: MediaItem)`:
- **Movies:** Directly returns `runtimeMinutes` (e.g. 115 min).
- **Anime:** Computes `episodeCount * 24 minutes` (or specific OVA/movie runtime).
- **TV Shows:** Computes `episodeCount * avgEpisodeRuntime` (or single-episode runtime).
- **Video Games:** Computes `gamePlaytimeHours * 60 minutes` (converting hours to minutes).
- **Strict Duration Filtering:** When the user enables the **"Strict Duration"** toggle (`strictTimeOnly = true`), any title with missing, unknown, or undefined runtime is **immediately purged from the pool**. Titles with valid runtimes outside the user's min–max bounds are also purged.

### Mechanism 4: Account-Free Client-Side Privacy Architecture
- Managed inside `src/lib/storage.ts`.
- Implements a schema-enforced relational store inside the browser's `localStorage`:
  - `watchtowr_user_session`: Guest session state and profile customization.
  - `watchtowr_user_preferences`: Genre weights, mood toggles, and discovery sliders.
  - `watchtowr_my_list`: Array of tracked items with status (`want_to_try`, `in_progress`, `completed`, `dropped`).
  - `watchtowr_user_reviews`: User ratings (1–5 stars) and text reviews.
  - `watchtowr_user_feedback`: User negative signals (`not_interested`, `show_less_like_this`).
- Provides 100% data ownership, zero server tracking, instant sub-5ms reads/writes, and JSON data backup/export.

---

## 4. Presentation Defense Cheat Sheet (Direct Answers to Examiner Questions)

### Q1: "Explain the architecture of your system."
> **Answer:** "Watchtowr is built on a 4-tier hybrid architecture using Next.js 16 App Router. The Presentation Tier is rendered with React 19 Client Components and Tailwind CSS v4. The Application Tier consists of server route handlers in `/api/catalog` that run server-side page scanners. The External Tier uses the Adapter Design Pattern (`tmdb.ts`, `anilist.ts`, `rawg.ts`) to ingest movies, TV, anime, and games into a canonical `MediaItem` contract. Finally, the Persistence Tier uses sandboxed browser LocalStorage and IndexedDB to guarantee privacy and instant sub-5ms response times."

### Q2: "Where is the recommendation algorithm located, and how does it work?"
> **Answer:** "It is implemented in `src/lib/recommendation-engine.ts` inside the function `scoreAndRankRecommendations()`. It is a transparent, explainable hybrid scoring algorithm that combines weighted genre affinity (35%), mood preset alignment (15%), rating quality (15%), tag affinity (25%), and recency (10%), while subtracting severe penalties for items or genres marked with negative feedback."

### Q3: "How do you handle different external APIs with completely different data structures?"
> **Answer:** "We implemented the Adapter Pattern. External APIs like TMDB (REST), AniList (GraphQL), and RAWG (REST) return vastly different JSON shapes. We created dedicated adapter files in `src/lib/` that parse and normalize each provider's payload into our canonical `MediaItem` TypeScript interface defined in `src/types/index.ts`. Downstream components and algorithms only interact with `MediaItem`, making the system resilient to external API changes."

### Q4: "How can you compare the duration of a 2-hour movie with a 50-hour video game?"
> **Answer:** "In `calculateTitleTimeMinutes()` inside `src/lib/recommendation-engine.ts`, all durations are converted into minute equivalents. Games convert playtime hours to minutes ($hours 	imes 60$), TV/Anime compute total commitment ($episodes 	imes 24	ext{ mins}$), and movies use runtime minutes. If the user toggles 'Strict Duration', any item with an indeterminate or missing duration is strictly filtered out."

### Q5: "What happens if a user marks an item as 'Not Interested'?"
> **Answer:** "In `src/lib/storage.ts`, the item ID is appended to the `watchtowr_user_feedback` store with the `not_interested` flag. When recommendations are scored in `recommendation-engine.ts`, items carrying this flag receive a 95% penalty ($P = 0.95$), dropping them below the visibility threshold. If the user selects 'Show Less Like This', a 40% penalty is applied to items sharing those genre tags."

### Q6: "How does the application store user data without requiring a login or database?"
> **Answer:** "All user tracking states, preferences, reviews, and negative feedback are persisted in the browser's `localStorage` and `IndexedDB` via `src/lib/storage.ts`. The store follows a normalized relational structure. This eliminates server storage costs, guarantees zero-latency updates, protects user privacy, and allows full data portability through our JSON Export/Import feature."

### Q7: "What happens if an external API goes down or hits rate limits during your demo?"
> **Answer:** "In `src/lib/catalog-server.ts`, all external network calls are wrapped in defensive try/catch blocks. If any provider fails or rate-limits, the server seamlessly falls back to our curated offline mock dataset in `src/lib/mock-data.ts`. The application never crashes or presents blank screens."

### Q8: "How did you verify and test your recommendation engine?"
> **Answer:** "We created an automated regression test suite in `test-recommendations.ts`. It executes 19 programmatic unit and integration test cases covering cold-start safety, duration filtering math, genre alias mapping (e.g. RAWG 'Role-Playing' to 'RPG'), negative feedback penalties, and non-NaN sorting stability. All 19 tests pass with a 100% success rate."
