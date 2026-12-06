import 'server-only';
import { EpisodeInfo, MediaItem, SeasonInfo } from '@/types';
import { buildTMDBDiscoverUrl } from '@/lib/tmdb-query';
import type { TMDBRuntimeBounds } from '@/lib/tmdb-query';
import { deriveMoods } from '@/lib/media-metadata';

const TMDB_API_KEY = process.env.TMDB_API_KEY;

export async function resolveTMDBDiscoverIds(kind: 'person' | 'keyword', query: string): Promise<number[]> {
  if (!TMDB_API_KEY || !query.trim()) return [];
  try {
    const params = new URLSearchParams({ api_key: TMDB_API_KEY, query: query.trim(), page: '1' });
    const response = await fetch(`https://api.themoviedb.org/3/search/${kind}?${params}`, { next: { revalidate: 3600 } });
    if (!response.ok) return [];
    const data = await response.json();
    return ((data.results || []) as Array<{ id?: number }>).slice(0, 5)
      .map(result => result.id)
      .filter((id): id is number => Number.isInteger(id));
  } catch (error) {
    console.error(`TMDB ${kind} lookup error:`, error);
    return [];
  }
}

const TMDB_GENRES: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
  10759: 'Action & Adventure',
  10762: 'Kids',
  10763: 'News',
  10764: 'Reality',
  10765: 'Sci-Fi & Fantasy',
  10766: 'Soap',
  10767: 'Talk',
  10768: 'War & Politics',
};

interface TMDBGenre {
  id?: number;
  name?: string;
}

interface TMDBMovie {
  id: number;
  adult?: boolean;
  title?: string;
  original_title?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  genre_ids?: number[];
  genres?: TMDBGenre[];
  runtime?: number;
  original_language?: string;
}

interface TMDBShow {
  id: number;
  adult?: boolean;
  name?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  first_air_date?: string;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  genre_ids?: number[];
  genres?: TMDBGenre[];
  episode_run_time?: number[];
  number_of_episodes?: number;
  number_of_seasons?: number;
  status?: string;
  original_language?: string;
  seasons?: Array<{ season_number?: number; name?: string; episode_count?: number }>;
}

function mapGenres(ids?: number[], genres?: TMDBGenre[]): string[] {
  return (ids || genres || [])
    .map(genre => typeof genre === 'number' ? TMDB_GENRES[genre] : genre.name)
    .filter((genre): genre is string => Boolean(genre));
}

function formatTMDBMovie(m: TMDBMovie): MediaItem {
  const genres = mapGenres(m.genre_ids, m.genres);

  const year = m.release_date ? parseInt(m.release_date.slice(0, 4), 10) : 0;
  const ratingOutOfFive = Number(((m.vote_average || 0) / 2).toFixed(1));

  return {
    id: `movie-${m.id}`,
    externalId: m.id,
    category: 'movie',
    adultContent: m.adult === true,
    title: m.title || m.original_title || 'Untitled Movie',
    synopsis: m.overview || 'No synopsis available.',
    posterUrl: m.poster_path
      ? `https://image.tmdb.org/t/p/w500${m.poster_path}`
      : '/images/poster-placeholder.svg',
    posterIsPlaceholder: !m.poster_path,
    bannerUrl: m.backdrop_path
      ? `https://image.tmdb.org/t/p/original${m.backdrop_path}`
      : undefined,
    releaseDate: m.release_date,
    releaseYear: year,
    externalRating: ratingOutOfFive,
    externalVoteCount: m.vote_count,
    externalPopularity: m.popularity,
    genres,
    moods: deriveMoods(genres),
    runtimeMinutes: m.runtime || undefined,
    contentLanguage: m.original_language,
  };
}

function formatTMDBTV(t: TMDBShow): MediaItem {
  const genres = mapGenres(t.genre_ids, t.genres);

  const year = t.first_air_date ? parseInt(t.first_air_date.slice(0, 4), 10) : 0;
  const ratingOutOfFive = Number(((t.vote_average || 0) / 2).toFixed(1));

  return {
    id: `tv-${t.id}`,
    externalId: t.id,
    category: 'tv',
    adultContent: t.adult === true,
    title: t.name || t.original_name || 'Untitled Series',
    synopsis: t.overview || 'No synopsis available.',
    posterUrl: t.poster_path
      ? `https://image.tmdb.org/t/p/w500${t.poster_path}`
      : '/images/poster-placeholder.svg',
    posterIsPlaceholder: !t.poster_path,
    bannerUrl: t.backdrop_path
      ? `https://image.tmdb.org/t/p/original${t.backdrop_path}`
      : undefined,
    releaseDate: t.first_air_date,
    releaseYear: year,
    externalRating: ratingOutOfFive,
    externalVoteCount: t.vote_count,
    externalPopularity: t.popularity,
    genres,
    moods: deriveMoods(genres),
    runtimeMinutes: t.episode_run_time?.[0] || undefined,
    episodeCount: t.number_of_episodes || undefined,
    seasonCount: t.number_of_seasons || undefined,
    seasons: t.seasons
      ?.filter(season => season.season_number !== undefined && season.season_number > 0)
      .map((season): SeasonInfo => ({ number: season.season_number!, name: season.name || `Season ${season.season_number}`, episodeCount: season.episode_count || undefined })),
    seriesStatus: ['Ended', 'Canceled'].includes(t.status || '')
      ? 'Completed'
      : ['Returning Series', 'In Production'].includes(t.status || '')
        ? 'Ongoing'
        : t.status === 'Planned' ? 'Upcoming' : undefined,
    contentLanguage: t.original_language,
  };
}

export async function fetchTrendingMovies(page = 1, limit = 20, runtimeBounds?: TMDBRuntimeBounds): Promise<MediaItem[]> {
  return (await fetchTrendingMoviesPage(page, limit, runtimeBounds)).items;
}

export async function fetchTrendingMoviesPage(
  page = 1,
  limit = 20,
  runtimeBounds?: TMDBRuntimeBounds,
): Promise<{ items: MediaItem[]; available: boolean }> {
  if (!TMDB_API_KEY) return { items: [], available: false };
  try {
    const res = await fetch(
      buildTMDBDiscoverUrl('movie', TMDB_API_KEY, page, runtimeBounds),
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) throw new Error(`TMDB error ${res.status}`);
    const data = await res.json();
    return { items: ((data.results || []) as TMDBMovie[]).slice(0, limit).map(formatTMDBMovie), available: true };
  } catch (err) {
    console.error('TMDB trending movies error:', err);
    return { items: [], available: false };
  }
}

export async function fetchRecentlyAddedMovies(page = 1, limit = 20): Promise<MediaItem[]> {
  if (!TMDB_API_KEY) return [];
  try {
    const today = new Date().toISOString().slice(0, 10);
    const params = new URLSearchParams({
      api_key: TMDB_API_KEY,
      page: String(page),
      sort_by: 'primary_release_date.desc',
      'primary_release_date.lte': today,
    });
    const res = await fetch(`https://api.themoviedb.org/3/discover/movie?${params}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`TMDB recent movies error ${res.status}`);
    const data = await res.json();
    return ((data.results || []) as TMDBMovie[]).slice(0, limit).map(formatTMDBMovie);
  } catch (err) {
    console.error('TMDB recent movies error:', err);
    return [];
  }
}

export async function fetchUpcomingTMDB(category: 'movie' | 'tv', page = 1, limit = 24): Promise<MediaItem[]> {
  if (!TMDB_API_KEY) return [];
  try {
    const dateKey = category === 'movie' ? 'primary_release_date.gte' : 'first_air_date.gte';
    const params = new URLSearchParams({
      api_key: TMDB_API_KEY,
      page: String(page),
      sort_by: category === 'movie' ? 'primary_release_date.asc' : 'first_air_date.asc',
      include_adult: 'false',
      [dateKey]: new Date().toISOString().slice(0, 10),
    });
    const response = await fetch(`https://api.themoviedb.org/3/discover/${category}?${params}`, { next: { revalidate: 3600 } });
    if (!response.ok) throw new Error(`TMDB upcoming ${category} error ${response.status}`);
    const data = await response.json();
    return category === 'movie'
      ? ((data.results || []) as TMDBMovie[]).slice(0, limit).map(formatTMDBMovie)
      : ((data.results || []) as TMDBShow[]).slice(0, limit).map(formatTMDBTV);
  } catch (error) {
    console.error(`TMDB upcoming ${category} error:`, error);
    return [];
  }
}

export async function fetchAnimatedMovies(page = 1, limit = 20): Promise<MediaItem[]> {
  if (!TMDB_API_KEY) return [];
  try {
    const params = new URLSearchParams({
      api_key: TMDB_API_KEY,
      page: String(page),
      sort_by: 'popularity.desc',
      with_genres: '16',
    });
    const res = await fetch(`https://api.themoviedb.org/3/discover/movie?${params}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`TMDB animated movies error ${res.status}`);
    const data = await res.json();
    return ((data.results || []) as TMDBMovie[]).slice(0, limit).map(formatTMDBMovie);
  } catch (err) {
    console.error('TMDB animated movies error:', err);
    return [];
  }
}

export async function fetchAnimatedTVShows(page = 1, limit = 20): Promise<{ items: MediaItem[]; hasMore: boolean }> {
  if (!TMDB_API_KEY) return { items: [], hasMore: false };
  try {
    const params = new URLSearchParams({
      api_key: TMDB_API_KEY,
      page: String(page),
      sort_by: 'popularity.desc',
      with_genres: '16',
    });
    const res = await fetch(`https://api.themoviedb.org/3/discover/tv?${params}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`TMDB animated TV error ${res.status}`);
    const data = await res.json();
    const items = ((data.results || []) as TMDBShow[])
      .slice(0, limit)
      .map(formatTMDBTV)
      .filter(item => !isJapaneseAnimeTitle(item));
    return {
      items,
      hasMore: Number(data.page || page) < Number(data.total_pages || page),
    };
  } catch (err) {
    console.error('TMDB animated TV error:', err);
    return { items: [], hasMore: false };
  }
}

export function isAnimationTitle(item: MediaItem): boolean {
  return item.genres.some(genre => genre.toLowerCase() === 'animation');
}

export function isJapaneseAnimeTitle(item: MediaItem): boolean {
  return item.contentLanguage === 'ja' && isAnimationTitle(item);
}

export async function fetchTopRatedMovies(page = 1, limit = 20): Promise<MediaItem[]> {
  if (!TMDB_API_KEY) return [];
  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/movie/top_rated?api_key=${TMDB_API_KEY}&page=${page}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) throw new Error(`TMDB top rated error ${res.status}`);
    const data = await res.json();
    return ((data.results || []) as TMDBMovie[]).slice(0, limit).map(formatTMDBMovie);
  } catch (err) {
    console.error('TMDB top rated movies error:', err);
    return [];
  }
}

export async function fetchTrendingTV(page = 1, limit = 20, runtimeBounds?: TMDBRuntimeBounds): Promise<MediaItem[]> {
  return (await fetchTrendingTVPage(page, limit, runtimeBounds)).items;
}

export async function fetchTrendingTVPage(
  page = 1,
  limit = 20,
  runtimeBounds?: TMDBRuntimeBounds,
): Promise<{ items: MediaItem[]; available: boolean }> {
  if (!TMDB_API_KEY) return { items: [], available: false };
  try {
    const res = await fetch(
      buildTMDBDiscoverUrl('tv', TMDB_API_KEY, page, runtimeBounds),
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) throw new Error(`TMDB trending TV error ${res.status}`);
    const data = await res.json();
    return { items: ((data.results || []) as TMDBShow[]).slice(0, limit).map(formatTMDBTV), available: true };
  } catch (err) {
    console.error('TMDB trending TV error:', err);
    return { items: [], available: false };
  }
}

export async function fetchRecentlyAddedTV(page = 1, limit = 20): Promise<MediaItem[]> {
  if (!TMDB_API_KEY) return [];
  try {
    const today = new Date().toISOString().slice(0, 10);
    const params = new URLSearchParams({
      api_key: TMDB_API_KEY,
      page: String(page),
      sort_by: 'first_air_date.desc',
      'first_air_date.lte': today,
      include_null_first_air_dates: 'false',
    });
    const res = await fetch(`https://api.themoviedb.org/3/discover/tv?${params}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`TMDB recent TV error ${res.status}`);
    const data = await res.json();
    return ((data.results || []) as TMDBShow[]).slice(0, limit).map(formatTMDBTV);
  } catch (err) {
    console.error('TMDB recent TV error:', err);
    return [];
  }
}

async function searchTMDB<T>(
  type: 'movie' | 'tv',
  query: string,
  page: number,
  limit: number,
  format: (item: T) => MediaItem,
): Promise<{ items: MediaItem[]; hasMore: boolean; available: boolean }> {
  if (!TMDB_API_KEY) return { items: [], hasMore: false, available: false };
  try {
    const params = new URLSearchParams({
      api_key: TMDB_API_KEY,
      query,
      page: String(page),
      include_adult: 'false',
    });
    const res = await fetch(`https://api.themoviedb.org/3/search/${type}?${params}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) throw new Error(`TMDB ${type} search error ${res.status}`);
    const data = await res.json();
    return {
      items: ((data.results || []) as T[]).slice(0, limit).map(format),
      hasMore: Number(data.page || page) < Number(data.total_pages || 0),
      available: true,
    };
  } catch (err) {
    console.error(`TMDB ${type} search error:`, err);
    return { items: [], hasMore: false, available: false };
  }
}

export function searchTMDBMovies(query: string, page = 1, limit = 20) {
  return searchTMDB<TMDBMovie>('movie', query, page, limit, formatTMDBMovie);
}

export function searchTMDBTV(query: string, page = 1, limit = 20) {
  return searchTMDB<TMDBShow>('tv', query, page, limit, formatTMDBTV);
}

export async function fetchTopRatedTV(page = 1, limit = 20): Promise<MediaItem[]> {
  if (!TMDB_API_KEY) return [];
  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/tv/top_rated?api_key=${TMDB_API_KEY}&page=${page}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) throw new Error(`TMDB top rated TV error ${res.status}`);
    const data = await res.json();
    return ((data.results || []) as TMDBShow[]).slice(0, limit).map(formatTMDBTV);
  } catch (err) {
    console.error('TMDB top rated TV error:', err);
    return [];
  }
}

export async function fetchTMDBDetails(id: string | number, isTV = false): Promise<MediaItem | null> {
  if (!TMDB_API_KEY) return null;
  const numericId = String(id).replace(/^(movie|tv)-/, '');
  const endpoint = isTV ? `tv/${numericId}` : `movie/${numericId}`;

  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/${endpoint}?api_key=${TMDB_API_KEY}&append_to_response=recommendations`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) throw new Error(`TMDB detail error ${res.status}`);
    const data = await res.json();
    return isTV ? formatTMDBTV(data as TMDBShow) : formatTMDBMovie(data as TMDBMovie);
  } catch (err) {
    console.error('TMDB fetch detail error:', err);
    return null;
  }
}

interface TMDBEpisode {
  episode_number?: number;
  name?: string;
  overview?: string;
  air_date?: string;
  runtime?: number;
  still_path?: string | null;
}

export async function fetchTMDBSeasonEpisodes(id: string | number, seasonNumber: number): Promise<EpisodeInfo[]> {
  if (!TMDB_API_KEY || !Number.isInteger(seasonNumber) || seasonNumber < 1) return [];
  const numericId = String(id).replace(/^tv-/, '');
  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/tv/${numericId}/season/${seasonNumber}?api_key=${TMDB_API_KEY}`,
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) throw new Error(`TMDB season detail error ${res.status}`);
    const data = await res.json();
    return ((data.episodes || []) as TMDBEpisode[])
      .filter(episode => episode.episode_number !== undefined)
      .map((episode): EpisodeInfo => ({
        number: episode.episode_number!,
        title: episode.name || undefined,
        overview: episode.overview || undefined,
        airDate: episode.air_date || undefined,
        runtimeMinutes: episode.runtime || undefined,
        thumbnailUrl: episode.still_path ? `https://image.tmdb.org/t/p/w500${episode.still_path}` : undefined,
        seasonNumber,
      }));
  } catch (err) {
    console.error('TMDB season episode fetch error:', err);
    return [];
  }
}
