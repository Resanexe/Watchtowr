export interface TMDBRuntimeBounds {
  min?: number;
  max?: number;
  /** TMDB genre ids; pipe-separated values use the same OR semantics as the UI. */
  genreIds?: number[];
  /** TV status ids, supported only by TMDB's TV discover endpoint. */
  statusIds?: number[];
  /** TMDB ratings use a 0-10 scale. */
  minRating?: number;
  maxRating?: number;
  releaseYearMin?: number;
  releaseYearMax?: number;
  language?: string;
  minVoteCount?: number;
  genreMatchMode?: 'any' | 'all';
  personIds?: number[];
  keywordIds?: number[];
}

export function buildTMDBDiscoverUrl(
  category: 'movie' | 'tv',
  apiKey: string,
  page: number,
  bounds?: TMDBRuntimeBounds,
): string {
  const params = new URLSearchParams({ api_key: apiKey, page: String(page), sort_by: 'popularity.desc', include_adult: 'false' });
  if (bounds?.min !== undefined) params.set('with_runtime.gte', String(bounds.min));
  if (bounds?.max !== undefined) params.set('with_runtime.lte', String(bounds.max));
  if (bounds?.genreIds?.length) params.set('with_genres', [...new Set(bounds.genreIds)].join(bounds.genreMatchMode === 'all' ? ',' : '|'));
  if (bounds?.personIds?.length) params.set('with_people', [...new Set(bounds.personIds)].join('|'));
  if (bounds?.keywordIds?.length) params.set('with_keywords', [...new Set(bounds.keywordIds)].join('|'));
  if (bounds?.minRating !== undefined && bounds.minRating > 0) {
    params.set('vote_average.gte', String(bounds.minRating));
  }
  if (bounds?.maxRating !== undefined && bounds.maxRating < 10) {
    params.set('vote_average.lte', String(bounds.maxRating));
  }
  if (bounds?.minVoteCount !== undefined && bounds.minVoteCount > 0) {
    params.set('vote_count.gte', String(bounds.minVoteCount));
  }
  if (bounds?.language) params.set('with_original_language', bounds.language);
  if (bounds?.releaseYearMin !== undefined) {
    params.set(category === 'movie' ? 'primary_release_date.gte' : 'first_air_date.gte', `${bounds.releaseYearMin}-01-01`);
  }
  if (bounds?.releaseYearMax !== undefined) {
    params.set(category === 'movie' ? 'primary_release_date.lte' : 'first_air_date.lte', `${bounds.releaseYearMax}-12-31`);
  }
  if (category === 'tv' && bounds?.statusIds?.length) {
    params.set('with_status', bounds.statusIds.join('|'));
  }
  return `https://api.themoviedb.org/3/discover/${category}?${params.toString()}`;
}
