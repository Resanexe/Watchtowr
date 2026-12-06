import { getCatalog, getCategoryFeed, getHomepageSectionPage, getTitleDetails, getTitleEpisodes, MEDIA_CATEGORIES, searchAllCatalogs, searchCatalog, searchCatalogAcrossCategories } from '@/lib/catalog-server';
import { CatalogSection, FilterState, MediaCategory, PresetMood } from '@/types';
import { ALL_PRESET_MOODS } from '@/lib/mock-data';

function numberParam(params: URLSearchParams, key: string): number | undefined {
  const raw = params.get(key);
  if (!raw) return undefined;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : undefined;
}

function listParam(params: URLSearchParams, key: string, limit = 10): string[] {
  return (params.get(key) || '').split(',').map(value => value.trim()).filter(Boolean).slice(0, limit);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('mode') || 'list';

  if (mode === 'detail') {
    const id = searchParams.get('id');
    if (!id) return Response.json({ error: 'Missing title id' }, { status: 400 });
    return Response.json(await getTitleDetails(id));
  }

  if (mode === 'episodes') {
    const id = searchParams.get('id');
    if (!id) return Response.json({ error: 'Missing title id' }, { status: 400 });
    const season = numberParam(searchParams, 'season');
    return Response.json(await getTitleEpisodes(id, season && Number.isInteger(season) ? Math.min(100, Math.max(1, season)) : 1));
  }

  if (mode === 'search') {
    const query = (searchParams.get('q') || '').trim().slice(0, 120);
    const requestedPage = Number(searchParams.get('page') || 1);
    const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    return Response.json(await searchAllCatalogs(query, page));
  }

  if (mode === 'section') {
    const acceptedSections: CatalogSection[] = [
      'picks', 'trending', 'top-rated', 'recently-added', 'hidden-gems', 'quick-picks',
      'upcoming', 'because-you-like', 'fresh-discoveries', 'one-season-binge',
      'animated-movies', 'animated-tv',
    ];
    const section = searchParams.get('section') as CatalogSection | null;
    const requestedCategory = searchParams.get('category');
    const category = requestedCategory === 'all' || MEDIA_CATEGORIES.includes(requestedCategory as MediaCategory)
      ? requestedCategory as 'all' | MediaCategory
      : null;
    const requestedPage = Number(searchParams.get('page') || 1);
    const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

    if (!section || !acceptedSections.includes(section) || !category) {
      return Response.json({ error: 'Invalid homepage section request' }, { status: 400 });
    }
    return Response.json(await getHomepageSectionPage(category, section, page));
  }

  const category = searchParams.get('category');
  const isUnifiedDiscover = mode === 'discover' && category === 'all';
  if (!category || (!isUnifiedDiscover && !MEDIA_CATEGORIES.includes(category as MediaCategory))) {
    return Response.json({ error: 'Invalid media category' }, { status: 400 });
  }

  if (mode === 'feed') {
    return Response.json(await getCategoryFeed(category as MediaCategory));
  }
  if (mode === 'discover') {
    const moods = (searchParams.get('moods') || '')
      .split(',')
      .filter((mood): mood is PresetMood => ALL_PRESET_MOODS.includes(mood as PresetMood));
    const acceptedSorts: FilterState['sortBy'][] = ['recommended', 'rating', 'release', 'title', 'shortest_time'];
    const requestedSort = searchParams.get('sortBy') as FilterState['sortBy'] | null;
    const filters: FilterState = {
      category: isUnifiedDiscover ? 'all' : category as MediaCategory,
      searchQuery: (searchParams.get('q') || '').slice(0, 120),
      genres: listParam(searchParams, 'genres'),
      excludedGenres: listParam(searchParams, 'excludedGenres'),
      genreMatchMode: searchParams.get('genreMatchMode') === 'all' ? 'all' : 'any',
      moods,
      moodMatchMode: searchParams.get('moodMatchMode') === 'all' ? 'all' : 'any',
      minRating: Math.min(5, numberParam(searchParams, 'minRating') ?? 0),
      maxRating: Math.min(5, numberParam(searchParams, 'maxRating') ?? 5),
      releaseYearMin: numberParam(searchParams, 'releaseYearMin'),
      releaseYearMax: numberParam(searchParams, 'releaseYearMax'),
      language: (searchParams.get('language') || '').slice(0, 10).toLowerCase() || undefined,
      creatorQuery: (searchParams.get('creator') || '').slice(0, 120) || undefined,
      tagQuery: (searchParams.get('tag') || '').slice(0, 80) || undefined,
      minVoteCount: numberParam(searchParams, 'minVoteCount'),
      onlyWithPoster: searchParams.get('onlyWithPoster') === 'true',
      episodeCountMin: numberParam(searchParams, 'episodeCountMin'),
      episodeCountMax: numberParam(searchParams, 'episodeCountMax'),
      maxTimeMinutes: numberParam(searchParams, 'maxTimeMinutes'),
      runtimeMinMinutes: numberParam(searchParams, 'runtimeMinMinutes'),
      runtimeMaxMinutes: numberParam(searchParams, 'runtimeMaxMinutes'),
      strictTimeOnly: true,
      platform: (searchParams.get('platform') || '').slice(0, 80) || undefined,
      seriesStatus: (searchParams.get('seriesStatus') || '').slice(0, 40) || undefined,
      sortBy: requestedSort && acceptedSorts.includes(requestedSort) ? requestedSort : 'recommended',
    };
    return Response.json(isUnifiedDiscover
      ? await searchCatalogAcrossCategories(filters, searchParams.get('cursor'))
      : await searchCatalog(category as MediaCategory, filters, searchParams.get('cursor')));
  }
  if (mode === 'list') {
    const requestedPage = Number(searchParams.get('page') || 1);
    const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    return Response.json(await getCatalog(category as MediaCategory, page));
  }
  return Response.json({ error: 'Invalid catalog mode' }, { status: 400 });
}
