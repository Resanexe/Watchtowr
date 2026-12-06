import 'server-only';
import { CatalogSection, EpisodeInfo, EpisodePage, FilterState, MediaCategory, MediaItem, SeasonInfo } from '@/types';
import { filterCatalog, calculateTitleTimeMinutes, compareOptionalDurations } from '@/lib/recommendation-engine';
import { WATCHTOWR_CATALOG } from '@/lib/mock-data';
import {
  fetchTrendingMovies, fetchTopRatedMovies, fetchRecentlyAddedMovies, fetchTrendingTV, fetchTopRatedTV, fetchRecentlyAddedTV,
  fetchTMDBDetails, fetchTMDBSeasonEpisodes, fetchTrendingMoviesPage, fetchTrendingTVPage,
  fetchAnimatedMovies, fetchAnimatedTVShows, isJapaneseAnimeTitle, fetchUpcomingTMDB,
  searchTMDBMovies, searchTMDBTV,
  resolveTMDBDiscoverIds,
} from '@/lib/tmdb';
import type { TMDBRuntimeBounds } from '@/lib/tmdb-query';
import { fetchTrendingAnime, fetchTopRatedAnime, fetchRecentlyAddedAnime, fetchUpcomingAnime, fetchAnimeDetails, searchAnime } from '@/lib/anilist';
import { fetchTrendingGames, fetchTopRatedGames, fetchRecentlyAddedGames, fetchUpcomingGames, fetchGameDetails, searchGames } from '@/lib/rawg';
import { isAdultMedia } from '@/lib/safe-content';

export const MEDIA_CATEGORIES: MediaCategory[] = ['movie', 'tv', 'anime', 'game'];

function fallbackItems(category: MediaCategory): MediaItem[] {
  return WATCHTOWR_CATALOG.filter(item => item.category === category && !isAdultMedia(item)
    && !((category === 'movie' || category === 'tv') && isJapaneseAnimeTitle(item)));
}

function excludeJapaneseAnime(category: MediaCategory, items: MediaItem[]): MediaItem[] {
  return category === 'movie' || category === 'tv'
    ? items.filter(item => !isJapaneseAnimeTitle(item) && !isAdultMedia(item))
    : items.filter(item => !isAdultMedia(item));
}

function tmdbRuntimeBounds(filters?: FilterState): TMDBRuntimeBounds | undefined {
  if (!filters) {
    return undefined;
  }

  const genreIds = filters.genres
    .map(genre => TMDB_GENRE_IDS[filters.category === 'tv' ? 'tv' : 'movie'][genre])
    .filter((id): id is number => id !== undefined);
  const statusIds = filters.category === 'tv' && filters.seriesStatus
    ? TMDB_TV_STATUS_IDS[filters.seriesStatus]
    : undefined;
  const mins = [filters.runtimeMinMinutes].filter((value): value is number => value !== undefined);
  const maxes = [filters.runtimeMaxMinutes, filters.maxTimeMinutes]
    .filter((value): value is number => value !== undefined && value > 0);

  if (
    !mins.length && !maxes.length && !genreIds.length && !statusIds?.length
    && !filters.minRating && filters.maxRating >= 5 && !filters.releaseYearMin
    && !filters.releaseYearMax && !filters.language && !filters.minVoteCount
    && !filters.creatorQuery && !filters.tagQuery
  ) {
    return undefined;
  }

  return {
    min: mins.length ? Math.max(...mins) : undefined,
    max: maxes.length ? Math.min(...maxes) : undefined,
    genreIds,
    genreMatchMode: filters.genreMatchMode,
    statusIds,
    minRating: filters.minRating ? filters.minRating * 2 : undefined,
    maxRating: filters.maxRating < 5 ? filters.maxRating * 2 : undefined,
    releaseYearMin: filters.releaseYearMin,
    releaseYearMax: filters.releaseYearMax,
    language: filters.language,
    minVoteCount: filters.minVoteCount,
    personIds: undefined,
    keywordIds: undefined,
  };
}

const TMDB_GENRE_IDS: Record<'movie' | 'tv', Record<string, number>> = {
  movie: {
    Action: 28,
    Adventure: 12,
    Animation: 16,
    Comedy: 35,
    Crime: 80,
    Documentary: 99,
    Drama: 18,
    Family: 10751,
    Fantasy: 14,
    History: 36,
    Horror: 27,
    Music: 10402,
    Mystery: 9648,
    Romance: 10749,
    Thriller: 53,
    'Sci-Fi': 878,
    War: 10752,
    Western: 37,
  },
  tv: {
    'Action & Adventure': 10759,
    Animation: 16,
    Comedy: 35,
    Crime: 80,
    Documentary: 99,
    Drama: 18,
    Family: 10751,
    Fantasy: 10765,
    Kids: 10762,
    Mystery: 9648,
    News: 10763,
    Reality: 10764,
    Romance: 10749,
    'Sci-Fi': 10765,
    Soap: 10766,
    Talk: 10767,
    'War & Politics': 10768,
    Western: 37,
  },
};

// TMDB TV discover status ids: Returning Series, Planned, In Production,
// Ended, Canceled, and Pilot respectively. The UI groups them by intent.
const TMDB_TV_STATUS_IDS: Record<string, number[]> = {
  Completed: [3, 4],
  Ongoing: [0, 2],
  Upcoming: [1, 5],
};

async function getProviderItems(category: MediaCategory, page: number, filters?: FilterState): Promise<MediaItem[]> {
  let items: MediaItem[];
  switch (category) {
    case 'movie': items = await fetchTrendingMovies(page, 24, tmdbRuntimeBounds(filters)); break;
    case 'tv': items = await fetchTrendingTV(page, 24, tmdbRuntimeBounds(filters)); break;
    case 'anime': items = await fetchTrendingAnime(page, 24); break;
    case 'game': items = await fetchTrendingGames(page, 24); break;
  }
  return excludeJapaneseAnime(category, items);
}

async function getSearchProviderPage(category: MediaCategory, page: number, filters: FilterState) {
  if (category === 'movie') {
    const [personIds, keywordIds] = await Promise.all([
      filters.creatorQuery ? resolveTMDBDiscoverIds('person', filters.creatorQuery) : Promise.resolve(undefined),
      filters.tagQuery ? resolveTMDBDiscoverIds('keyword', filters.tagQuery) : Promise.resolve(undefined),
    ]);
    if ((personIds && !personIds.length) || (keywordIds && !keywordIds.length)) return { items: [], available: true };
    const result = await fetchTrendingMoviesPage(page, 24, { ...tmdbRuntimeBounds(filters), personIds, keywordIds });
    return { ...result, items: excludeJapaneseAnime(category, result.items) };
  }
  if (category === 'tv') {
    const [personIds, keywordIds] = await Promise.all([
      filters.creatorQuery ? resolveTMDBDiscoverIds('person', filters.creatorQuery) : Promise.resolve(undefined),
      filters.tagQuery ? resolveTMDBDiscoverIds('keyword', filters.tagQuery) : Promise.resolve(undefined),
    ]);
    if ((personIds && !personIds.length) || (keywordIds && !keywordIds.length)) return { items: [], available: true };
    const result = await fetchTrendingTVPage(page, 24, { ...tmdbRuntimeBounds(filters), personIds, keywordIds });
    return { ...result, items: excludeJapaneseAnime(category, result.items) };
  }
  const items = await getProviderItems(category, page);
  return { items, available: items.length > 0 };
}

const DISCOVER_PAGE_SIZE = 48;
const MAX_PROVIDER_PAGES_PER_REQUEST = 10;
const HOMEPAGE_SECTION_PAGES_PER_BATCH = 3;

export interface CatalogSearchPage {
  items: MediaItem[];
  hasMore: boolean;
  nextCursor: string | null;
  isFallback: boolean;
}

export interface GlobalCatalogSearchPage {
  items: MediaItem[];
  hasMore: boolean;
  page: number;
  unavailableCategories: MediaCategory[];
}

/** Search each provider's own full text index, independent of currently loaded catalog pages. */
export async function searchAllCatalogs(query: string, requestedPage = 1): Promise<GlobalCatalogSearchPage> {
  const normalizedQuery = query.trim().slice(0, 120);
  const page = Number.isInteger(requestedPage) ? Math.max(1, Math.min(500, requestedPage)) : 1;
  if (!normalizedQuery || requestedPage > 500) {
    return { items: [], hasMore: false, page, unavailableCategories: [] };
  }

  const results = await Promise.all([
    searchTMDBMovies(normalizedQuery, page),
    searchTMDBTV(normalizedQuery, page),
    searchAnime(normalizedQuery, page),
    searchGames(normalizedQuery, page),
  ]);
  const categories: MediaCategory[] = ['movie', 'tv', 'anime', 'game'];
  const unavailableCategories = categories.filter((_, index) => !results[index].available);
  const items: MediaItem[] = [];
  const maxResultsInAnyCategory = Math.max(0, ...results.map(result => result.items.length));

  // Interleave provider-ranked results so every category appears near the top.
  for (let index = 0; index < maxResultsInAnyCategory; index += 1) {
    for (const result of results) {
      const item = result.items[index];
      if (item) items.push(item);
    }
  }

  return {
    items: uniqueItems(items),
    hasMore: results.some(result => result.available && result.hasMore),
    page,
    unavailableCategories,
  };
}

function pageSizeFor(category: MediaCategory): number {
  // TMDB's v3 endpoints return 20 records per page; AniList and RAWG use 24 here.
  return category === 'movie' || category === 'tv' ? 20 : 24;
}

function parseCursor(cursor?: string | null): { page: number; offset: number; fallbackOffset?: number } {
  if (!cursor) return { page: 1, offset: 0 };
  const fallbackMatch = /^fallback:(\d+)$/.exec(cursor);
  if (fallbackMatch) return { page: 1, offset: 0, fallbackOffset: Number(fallbackMatch[1]) };
  const match = /^(\d+):(\d+)$/.exec(cursor);
  if (!match) return { page: 1, offset: 0 };
  const page = Number(match[1]);
  const offset = Number(match[2]);
  return Number.isInteger(page) && page > 0 && Number.isInteger(offset) && offset >= 0
    ? { page, offset }
    : { page: 1, offset: 0 };
}

function sortCatalog(items: MediaItem[], sortBy: FilterState['sortBy']): MediaItem[] {
  return [...items].sort((a, b) => {
    if (sortBy === 'rating') return b.externalRating - a.externalRating;
    if (sortBy === 'release') return b.releaseYear - a.releaseYear;
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    if (sortBy === 'shortest_time') {
      return compareOptionalDurations(calculateTitleTimeMinutes(a), calculateTitleTimeMinutes(b));
    }
    return 0;
  });
}

/**
 * Scan the provider's paginated catalog on the server and apply filters before
 * returning a page. The cursor tracks both provider page and row offset so no
 * matching records are lost between provider pages.
 */
export async function searchCatalog(
  category: MediaCategory,
  filters: FilterState,
  cursor?: string | null,
  resultLimit = DISCOVER_PAGE_SIZE,
): Promise<CatalogSearchPage> {
  const pageLimit = Math.max(1, Math.min(DISCOVER_PAGE_SIZE, Math.floor(resultLimit)));
  const parsedCursor = parseCursor(cursor);
  let page = parsedCursor.page;
  let offset = parsedCursor.offset;
  const fallbackOffset = parsedCursor.fallbackOffset;
  const providerPageSize = pageSizeFor(category);
  const matches: MediaItem[] = [];
  let pagesScanned = 0;
  const tmdbDurationFilter = category === 'movie' || category === 'tv';
  const localFilters = tmdbDurationFilter
    ? {
      ...filters,
      maxTimeMinutes: undefined,
      runtimeMinMinutes: undefined,
      runtimeMaxMinutes: undefined,
      // TMDB's list payload does not include status, but the discover request
      // above applies it at the source before this local pass.
      seriesStatus: undefined,
      creatorQuery: undefined,
      tagQuery: undefined,
    }
    : filters;

  if (fallbackOffset !== undefined) {
    const fallback = filterCatalog(fallbackItems(category), filters, []);
    const sortedFallback = sortCatalog(fallback, filters.sortBy);
    const items = sortedFallback.slice(fallbackOffset, fallbackOffset + pageLimit);
    const nextOffset = fallbackOffset + items.length;
    const hasMore = nextOffset < fallback.length;
    return {
      items,
      hasMore,
      nextCursor: hasMore ? `fallback:${nextOffset}` : null,
      isFallback: true,
    };
  }

  while (pagesScanned < MAX_PROVIDER_PAGES_PER_REQUEST) {
    const providerPage = await getSearchProviderPage(category, page, filters);
    const providerItems = providerPage.items;

    if (!providerPage.available && page === 1 && offset === 0) {
      const fallback = filterCatalog(fallbackItems(category), filters, []);
      const sortedFallback = sortCatalog(fallback, filters.sortBy);
      return {
        items: sortedFallback.slice(0, pageLimit),
        hasMore: fallback.length > pageLimit,
        nextCursor: fallback.length > pageLimit ? `fallback:${pageLimit}` : null,
        isFallback: true,
      };
    }

    if (providerItems.length === 0) {
      return { items: sortCatalog(matches, filters.sortBy), hasMore: false, nextCursor: null, isFallback: false };
    }

    for (let index = offset; index < providerItems.length; index += 1) {
      const item = providerItems[index];
      if (filterCatalog([item], localFilters, []).length > 0) matches.push(item);

      if (matches.length >= pageLimit) {
        const nextOffset = index + 1;
        const atEndOfProviderPage = nextOffset >= providerItems.length;
        const hasMore = atEndOfProviderPage
          ? providerItems.length >= providerPageSize
          : true;
        const nextPage = atEndOfProviderPage ? page + 1 : page;
        const nextRow = atEndOfProviderPage ? 0 : nextOffset;
        return {
          items: sortCatalog(matches, filters.sortBy),
          hasMore,
          nextCursor: hasMore ? `${nextPage}:${nextRow}` : null,
          isFallback: false,
        };
      }
    }

    if (providerItems.length < providerPageSize) {
      return { items: sortCatalog(matches, filters.sortBy), hasMore: false, nextCursor: null, isFallback: false };
    }

    page += 1;
    offset = 0;
    pagesScanned += 1;
  }

  return {
    items: sortCatalog(matches, filters.sortBy),
    hasMore: true,
    nextCursor: `${page}:${offset}`,
    isFallback: false,
  };
}

const UNIFIED_DISCOVER_PAGE_SIZE = 12;

function parseUnifiedDiscoverCursor(cursor?: string | null): Partial<Record<MediaCategory, string | null>> {
  if (!cursor || cursor.length > 1200) return {};
  try {
    const parsed: unknown = JSON.parse(cursor);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const value = parsed as Record<string, unknown>;
    return Object.fromEntries(MEDIA_CATEGORIES.map(category => [
      category,
      typeof value[category] === 'string' ? value[category] as string : null,
    ]));
  } catch {
    return {};
  }
}

/** Search all provider catalogs independently, then interleave their matches. */
export async function searchCatalogAcrossCategories(
  filters: FilterState,
  cursor?: string | null,
): Promise<CatalogSearchPage> {
  const cursorByCategory = parseUnifiedDiscoverCursor(cursor);
  const pages = await Promise.all(MEDIA_CATEGORIES.map(category =>
    searchCatalog(
      category,
      { ...filters, category },
      cursorByCategory[category],
      UNIFIED_DISCOVER_PAGE_SIZE,
    )
  ));

  const items: MediaItem[] = [];
  for (let index = 0; index < Math.max(0, ...pages.map(page => page.items.length)); index += 1) {
    for (const page of pages) {
      if (page.items[index]) items.push(page.items[index]);
    }
  }

  const orderedItems = filters.sortBy === 'recommended'
    ? items
    : sortCatalog(items, filters.sortBy);
  const hasMore = pages.some(page => page.hasMore);
  const nextCursor = hasMore
    ? JSON.stringify(Object.fromEntries(MEDIA_CATEGORIES.map((category, index) => [
      category,
      pages[index].hasMore ? pages[index].nextCursor : null,
    ])))
    : null;

  return {
    items: [...new Map(orderedItems.map(item => [item.id, item])).values()],
    hasMore,
    nextCursor,
    isFallback: pages.some(page => page.isFallback),
  };
}

export async function getCatalog(category: MediaCategory, page = 1) {
  const items = await getProviderItems(category, page);
  if (items.length > 0) return { items, isFallback: false };
  if (page > 1) return { items: [], isFallback: false };
  return { items: fallbackItems(category), isFallback: true };
}

function uniqueItems(items: MediaItem[]): MediaItem[] {
  return [...new Map(items.filter(item => !isAdultMedia(item)
    && !((item.category === 'movie' || item.category === 'tv') && isJapaneseAnimeTitle(item)))
    .map(item => [item.id, item])).values()];
}

async function fetchFirstTwoPages(fetchPage: (page: number) => Promise<MediaItem[]>): Promise<MediaItem[]> {
  const [first, second] = await Promise.all([fetchPage(1), fetchPage(2)]);
  return uniqueItems([...first, ...second]);
}

async function fetchUpcomingItems(category: MediaCategory, page: number): Promise<MediaItem[]> {
  switch (category) {
    case 'movie': return uniqueItems(excludeJapaneseAnime(category, await fetchUpcomingTMDB('movie', page, 24)));
    case 'tv': return uniqueItems(excludeJapaneseAnime(category, await fetchUpcomingTMDB('tv', page, 24)));
    case 'anime': return uniqueItems((await fetchUpcomingAnime(page, 24)).filter(isUpcoming));
    case 'game': return uniqueItems((await fetchUpcomingGames(page, 24)).filter(isUpcoming));
  }
}

function isUpcoming(item: MediaItem): boolean {
  if (item.seriesStatus === 'Upcoming') return true;
  const rawDate = item.releaseDate || (item.releaseYear ? `${item.releaseYear}-01-01` : '');
  if (!rawDate) return false;
  const timestamp = Date.parse(rawDate);
  if (!Number.isFinite(timestamp)) return false;
  return timestamp > Date.now();
}

async function fetchQuickPickItems(category: MediaCategory, page: number): Promise<{ items: MediaItem[]; hasMore: boolean }> {
  let items: MediaItem[];
  switch (category) {
    case 'movie':
      // TMDB applies this runtime constraint at the source; list payloads omit the actual runtime.
      items = excludeJapaneseAnime(category, await fetchTrendingMovies(page, 24, { max: 120 }));
      return { items, hasMore: items.length >= 20 };
    case 'tv':
      // TMDB applies this per-episode runtime constraint at the source.
      items = excludeJapaneseAnime(category, await fetchTrendingTV(page, 24, { max: 30 }));
      return { items, hasMore: items.length >= 20 };
    case 'anime':
      items = await fetchTrendingAnime(page, 24);
      return { items: items.filter(item => item.runtimeMinutes !== undefined && item.runtimeMinutes <= 30), hasMore: items.length >= 24 };
    case 'game':
      items = await fetchTrendingGames(page, 24);
      return { items: items.filter(item => item.gamePlaytimeHours !== undefined && item.gamePlaytimeHours <= 10), hasMore: items.length >= 24 };
  }
  return { items: [], hasMore: false };
}

async function fetchOneSeasonItems(category: MediaCategory, candidates: MediaItem[]): Promise<MediaItem[]> {
  if (category === 'anime') {
    return candidates.filter(item => item.seriesStatus === 'Completed' && item.episodeCount !== undefined && item.episodeCount <= 13);
  }
  if (category !== 'tv') return [];

  const details = await Promise.all(candidates.slice(0, 8).map(item => fetchTMDBDetails(item.externalId, true)));
  return details.filter((item): item is MediaItem => Boolean(
    item && item.seriesStatus === 'Completed' && item.seasonCount === 1
  ));
}

function getHiddenGems(candidates: MediaItem[], allowUnrankedSamples = false): MediaItem[] {
  return candidates
    .filter(item => (item.externalPopularity !== undefined || allowUnrankedSamples) && item.externalRating >= (allowUnrankedSamples ? 4 : 3.5))
    .sort((a, b) => (a.externalPopularity || 0) - (b.externalPopularity || 0) || b.externalRating - a.externalRating)
    .slice(0, 24);
}

export async function getCategoryFeed(category: MediaCategory) {
  let trending: MediaItem[] = [];
  let top: MediaItem[] = [];
  let recent: MediaItem[] = [];
  let quickPicks: MediaItem[] = [];
  let oneSeasonBinge: MediaItem[] = [];

  switch (category) {
    case 'movie':
      [trending, top, recent, quickPicks] = await Promise.all([
        fetchFirstTwoPages(page => getProviderItems('movie', page)),
        fetchFirstTwoPages(page => fetchTopRatedItems('movie', page)),
        fetchFirstTwoPages(page => fetchRecentlyAddedItems('movie', page)),
        fetchFirstTwoPages(page => fetchQuickPickItems(category, page).then(result => result.items)),
      ]);
      break;
    case 'tv':
      [trending, top, recent, quickPicks] = await Promise.all([
        fetchFirstTwoPages(page => getProviderItems('tv', page)),
        fetchFirstTwoPages(page => fetchTopRatedItems('tv', page)),
        fetchFirstTwoPages(page => fetchRecentlyAddedItems('tv', page)),
        fetchFirstTwoPages(page => fetchQuickPickItems(category, page).then(result => result.items)),
      ]);
      oneSeasonBinge = await fetchOneSeasonItems(category, uniqueItems([...trending, ...top]));
      break;
    case 'anime':
      [trending, top, recent] = await Promise.all([
        fetchFirstTwoPages(page => fetchTrendingAnime(page, 24)),
        fetchFirstTwoPages(page => fetchTopRatedAnime(page, 24)),
        fetchFirstTwoPages(page => fetchRecentlyAddedAnime(page, 24)),
      ]);
      quickPicks = trending.filter(item => item.runtimeMinutes !== undefined && item.runtimeMinutes <= 30);
      oneSeasonBinge = await fetchOneSeasonItems(category, uniqueItems([...trending, ...top]));
      break;
    case 'game':
      [trending, top, recent] = await Promise.all([
        fetchFirstTwoPages(page => fetchTrendingGames(page, 24)),
        fetchFirstTwoPages(page => fetchTopRatedGames(page, 24)),
        fetchFirstTwoPages(page => fetchRecentlyAddedGames(page, 24)),
      ]);
      quickPicks = trending.filter(item => item.gamePlaytimeHours !== undefined && item.gamePlaytimeHours <= 10);
      break;
  }

  const isFallback = trending.length === 0 && top.length === 0;
  if (isFallback) {
    trending = fallbackItems(category);
    top = trending;
    recent = trending;
    quickPicks = trending.filter(item =>
      (item.category === 'movie' && item.runtimeMinutes !== undefined && item.runtimeMinutes <= 120)
      || ((item.category === 'tv' || item.category === 'anime') && item.runtimeMinutes !== undefined && item.runtimeMinutes <= 30)
      || (item.category === 'game' && item.gamePlaytimeHours !== undefined && item.gamePlaytimeHours <= 10)
    );
    oneSeasonBinge = category === 'anime'
      ? trending.filter(item => item.seriesStatus === 'Completed' && item.episodeCount !== undefined && item.episodeCount <= 13)
      : [];
  }
  const unique = uniqueItems;
  trending = unique(trending);
  top = unique(top);
  const availablePicks = trending.length ? trending : top;

  return {
    // Give the client a broader pool to personalize instead of reusing the
    // exact same trending rows for both the Picks and Trending shelves.
    picksForYou: uniqueItems([...trending, ...top]),
    trendingNow: availablePicks,
    topRated: top,
    recentlyAdded: [...recent].sort((a, b) =>
      (b.releaseDate || `${b.releaseYear}-01-01`).localeCompare(a.releaseDate || `${a.releaseYear}-01-01`)
    ),
    hiddenGems: isFallback
      ? getHiddenGems(uniqueItems([...top, ...trending, ...recent]), true)
      : getHiddenGems(uniqueItems([...top, ...trending, ...recent])),
    quickPicks: uniqueItems(quickPicks),
    upcoming: uniqueItems(await fetchFirstTwoPages(page => fetchUpcomingItems(category, page))).sort((a, b) =>
      (b.releaseDate || `${b.releaseYear}-01-01`).localeCompare(a.releaseDate || `${a.releaseYear}-01-01`)
    ),
    oneSeasonBinge: uniqueItems(oneSeasonBinge),
    animatedMovies: category === 'movie' ? uniqueItems(await fetchAnimatedMovies(1, 24)) : [],
    animatedTVShows: category === 'tv' ? uniqueItems((await fetchAnimatedTVShows(1, 24)).items) : [],
    isFallback,
  };
}

export interface HomepageSectionPage {
  items: MediaItem[];
  hasMore: boolean;
  page: number;
  isFallback: boolean;
}

async function fetchTopRatedItems(category: MediaCategory, page: number): Promise<MediaItem[]> {
  switch (category) {
    case 'movie': return excludeJapaneseAnime(category, await fetchTopRatedMovies(page, 24));
    case 'tv': return excludeJapaneseAnime(category, await fetchTopRatedTV(page, 24));
    case 'anime': return fetchTopRatedAnime(page, 24);
    case 'game': return fetchTopRatedGames(page, 24);
  }
}

async function fetchRecentlyAddedItems(category: MediaCategory, page: number): Promise<MediaItem[]> {
  switch (category) {
    case 'movie': return excludeJapaneseAnime(category, await fetchRecentlyAddedMovies(page, 24));
    case 'tv': return excludeJapaneseAnime(category, await fetchRecentlyAddedTV(page, 24));
    case 'anime': return fetchRecentlyAddedAnime(page, 24);
    case 'game': return fetchRecentlyAddedGames(page, 24);
  }
}

async function getCategorySectionPage(
  category: MediaCategory,
  section: CatalogSection,
  page: number,
): Promise<HomepageSectionPage> {
  if (section === 'animated-movies' || section === 'animated-tv') {
    const isMovieSection = section === 'animated-movies';
    if (category !== (isMovieSection ? 'movie' : 'tv')) return { items: [], hasMore: false, page, isFallback: false };
    if (isMovieSection) {
      const items = await fetchAnimatedMovies(page, 20);
      return { items, hasMore: items.length >= 20, page, isFallback: false };
    }
    const result = await fetchAnimatedTVShows(page, 20);
    return { ...result, page, isFallback: false };
  }
  const providerPageSize = category === 'movie' || category === 'tv' ? 20 : 24;
  let items: MediaItem[];
  let hasMore = false;

  if (section === 'picks' || section === 'because-you-like' || section === 'fresh-discoveries') {
    const [trending, topRated] = await Promise.all([
      getProviderItems(category, page),
      fetchTopRatedItems(category, page),
    ]);
    items = [...new Map([...trending, ...topRated].map(item => [item.id, item])).values()];
    hasMore = trending.length >= providerPageSize || topRated.length >= providerPageSize;
  } else if (section === 'hidden-gems') {
    const [trending, topRated, recent] = await Promise.all([
      getProviderItems(category, page),
      fetchTopRatedItems(category, page),
      fetchRecentlyAddedItems(category, page),
    ]);
    items = getHiddenGems(uniqueItems([...trending, ...topRated, ...recent]));
    hasMore = [trending, topRated, recent].some(batch => batch.length >= providerPageSize);
  } else if (section === 'quick-picks') {
    const quickPage = await fetchQuickPickItems(category, page);
    items = quickPage.items;
    hasMore = quickPage.hasMore;
  } else if (section === 'upcoming') {
    items = await fetchUpcomingItems(category, page);
    hasMore = items.length >= providerPageSize;
  } else if (section === 'one-season-binge') {
    const [trending, topRated] = await Promise.all([getProviderItems(category, page), fetchTopRatedItems(category, page)]);
    const candidates = uniqueItems([...trending, ...topRated]);
    items = await fetchOneSeasonItems(category, candidates);
    hasMore = trending.length >= providerPageSize || topRated.length >= providerPageSize;
  } else {
    items = section === 'top-rated'
      ? await fetchTopRatedItems(category, page)
      : section === 'recently-added'
        ? await fetchRecentlyAddedItems(category, page)
        : await getProviderItems(category, page);
    hasMore = items.length >= providerPageSize;
  }

  if (section === 'recently-added') {
    items = [...items].sort((a, b) =>
      (b.releaseDate || `${b.releaseYear}-01-01`).localeCompare(a.releaseDate || `${a.releaseYear}-01-01`)
    );
  }
  if (section === 'top-rated') {
    items = [...items].sort((a, b) => b.externalRating - a.externalRating);
  }
  if (section === 'hidden-gems') {
    items = [...items].sort((a, b) => (a.externalPopularity || 0) - (b.externalPopularity || 0) || b.externalRating - a.externalRating);
  }

  if (items.length === 0 && page === 1) {
    const fallback = fallbackItems(category);
    if (section === 'top-rated') items = [...fallback].sort((a, b) => b.externalRating - a.externalRating);
    else if (section === 'recently-added') items = [...fallback].sort((a, b) => (b.releaseDate || `${b.releaseYear}-01-01`).localeCompare(a.releaseDate || `${a.releaseYear}-01-01`));
    else if (section === 'hidden-gems') items = getHiddenGems(fallback, true);
    else if (section === 'quick-picks') items = fallback.filter(item =>
      (item.category === 'movie' && item.runtimeMinutes !== undefined && item.runtimeMinutes <= 120)
      || ((item.category === 'tv' || item.category === 'anime') && item.runtimeMinutes !== undefined && item.runtimeMinutes <= 30)
      || (item.category === 'game' && item.gamePlaytimeHours !== undefined && item.gamePlaytimeHours <= 10)
    );
    else if (section === 'upcoming') items = fallback.filter(isUpcoming);
    else if (section === 'one-season-binge') items = await fetchOneSeasonItems(category, fallback);
    else items = fallback;
    return { items, hasMore: false, page, isFallback: items.length > 0 };
  }

  return { items, hasMore, page, isFallback: false };
}

export async function getHomepageSectionPage(
  category: 'all' | MediaCategory,
  section: CatalogSection,
  requestedPage = 1,
): Promise<HomepageSectionPage> {
  const page = Number.isInteger(requestedPage) ? Math.max(1, Math.min(500, requestedPage)) : 1;
  if (requestedPage > 500) return { items: [], hasMore: false, page, isFallback: false };
  const lastPage = Math.min(500, page + HOMEPAGE_SECTION_PAGES_PER_BATCH - 1);
  const providerPages = Array.from({ length: lastPage - page + 1 }, (_, index) => page + index);
  const getCategoryBatch = async (itemCategory: MediaCategory): Promise<HomepageSectionPage> => {
    const pages = await Promise.all(providerPages.map(providerPage =>
      getCategorySectionPage(itemCategory, section, providerPage)
    ));
    const items = uniqueItems(pages.flatMap(result => result.items));
    if (section === 'top-rated') items.sort((a, b) => b.externalRating - a.externalRating);
    if (section === 'recently-added') {
      items.sort((a, b) => (b.releaseDate || `${b.releaseYear}-01-01`).localeCompare(a.releaseDate || `${a.releaseYear}-01-01`));
    }
    return {
      items,
      hasMore: pages.at(-1)?.hasMore ?? false,
      page: lastPage,
      isFallback: pages.some(result => result.isFallback),
    };
  };

  if (category !== 'all') return getCategoryBatch(category);

  const categories: MediaCategory[] = ['movie', 'tv', 'anime', 'game'];
  const pages = await Promise.all(categories.map(getCategoryBatch));
  const allItems = pages.flatMap(result => result.items);
  let items: MediaItem[];

  if (section === 'top-rated') {
    items = allItems.sort((a, b) => b.externalRating - a.externalRating);
  } else if (section === 'recently-added') {
    items = allItems.sort((a, b) =>
      (b.releaseDate || `${b.releaseYear}-01-01`).localeCompare(a.releaseDate || `${a.releaseYear}-01-01`)
    );
  } else {
    items = [];
    for (let index = 0; index < Math.max(0, ...pages.map(result => result.items.length)); index += 1) {
      for (const result of pages) {
        if (result.items[index]) items.push(result.items[index]);
      }
    }
  }

  return {
    items: [...new Map(items.map(item => [item.id, item])).values()],
    hasMore: pages.some(result => result.hasMore),
    page: lastPage,
    isFallback: pages.some(result => result.isFallback),
  };
}

export async function getTitleDetails(id: string): Promise<MediaItem | null> {
  let item: MediaItem | null = null;
  if (id.startsWith('movie-')) item = await fetchTMDBDetails(id, false);
  else if (id.startsWith('tv-')) item = await fetchTMDBDetails(id, true);
  else if (id.startsWith('anime-')) item = await fetchAnimeDetails(id);
  else if (id.startsWith('game-')) item = await fetchGameDetails(id);
  const safeItem = item || WATCHTOWR_CATALOG.find(fallback => fallback.id === id) || null;
  return safeItem && !isAdultMedia(safeItem) && !((safeItem.category === 'movie' || safeItem.category === 'tv') && isJapaneseAnimeTitle(safeItem))
    ? safeItem
    : null;
}

export async function getTitleEpisodes(id: string, requestedSeason = 1): Promise<EpisodePage | null> {
  if (id.startsWith('tv-')) {
    const title = await getTitleDetails(id);
    if (!title) return null;
    const seasons = title.seasons?.length
      ? title.seasons
      : Array.from({ length: title.seasonCount || 1 }, (_, index): SeasonInfo => ({ number: index + 1, name: `Season ${index + 1}` }));
    const selectedSeason = seasons.some(season => season.number === requestedSeason)
      ? requestedSeason
      : seasons[0]?.number || 1;
    const episodes = await fetchTMDBSeasonEpisodes(title.externalId, selectedSeason);
    return {
      episodes,
      seasons,
      selectedSeason,
      titlesAvailable: episodes.some(episode => Boolean(episode.title)),
    };
  }

  if (id.startsWith('anime-')) {
    const title = await getTitleDetails(id);
    if (!title) return null;
    const providerEpisodes = title.episodeList || [];
    const totalEpisodes = Math.min(title.episodeCount || providerEpisodes.length, 500);
    const episodes = providerEpisodes.length >= totalEpisodes
      ? providerEpisodes
      : [
        ...providerEpisodes,
        ...Array.from({ length: totalEpisodes - providerEpisodes.length }, (_, index): EpisodeInfo => ({ number: providerEpisodes.length + index + 1 })),
      ];
    return {
      episodes,
      titlesAvailable: episodes.some(episode => Boolean(episode.title)),
    };
  }

  return null;
}
