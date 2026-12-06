export type MediaCategory = 'movie' | 'tv' | 'anime' | 'game';

export type CatalogSection =
  | 'picks'
  | 'trending'
  | 'top-rated'
  | 'recently-added'
  | 'hidden-gems'
  | 'quick-picks'
  | 'upcoming'
  | 'because-you-like'
  | 'fresh-discoveries'
  | 'one-season-binge'
  | 'animated-movies'
  | 'animated-tv';

export type MyListStatus = 'want_to_try' | 'in_progress' | 'completed' | 'dropped';

export type FeedbackType = 'liked' | 'disliked' | 'not_interested' | 'show_less_like_this';

export type ProfileAvatarColor = 'rose' | 'violet' | 'blue' | 'emerald' | 'amber';

export type PresetMood = 
  | 'Chilling / Cozy'
  | 'Adrenaline / Thrill'
  | 'Mind-Bending'
  | 'Dark & Gritty'
  | 'Feel-Good / Uplifting'
  | 'Epic Adventure'
  | 'Emotional / Tearjerker'
  | 'Laugh-Out-Loud'
  | 'Romantic Escape'
  | 'Suspense & Mystery'
  | 'Spooky / Supernatural'
  | 'Family Night'
  | 'Underdog & Inspiring'
  | 'Competitive & Sporty'
  | 'Creative & Relaxing'
  | 'Crime & Heist'
  | 'Historical & Grand'
  | 'Hopeful & Inspiring'
  | 'Survival Mode'
  | 'Tactical & Strategic'
  | 'Mythic & Magical'
  | 'Chaotic Fun'
  | 'Nostalgic'
  | 'Isekai Escape'
  | 'Exploration & Wonder';

export interface EpisodeInfo {
  number: number;
  title?: string;
  overview?: string;
  airDate?: string;
  runtimeMinutes?: number;
  thumbnailUrl?: string;
  seasonNumber?: number;
}

export interface SeasonInfo {
  number: number;
  name: string;
  episodeCount?: number;
}

export interface EpisodePage {
  episodes: EpisodeInfo[];
  seasons?: SeasonInfo[];
  selectedSeason?: number;
  titlesAvailable: boolean;
}

export interface MediaItem {
  id: string; // e.g. "movie-550", "anime-1", "game-3498"
  externalId: string | number;
  category: MediaCategory;
  title: string;
  originalTitle?: string;
  tagline?: string;
  synopsis: string;
  posterUrl: string;
  /** True when the source has no title-specific poster and a generic image is being used. */
  posterIsPlaceholder?: boolean;
  adultContent?: boolean;
  bannerUrl?: string;
  releaseDate?: string; // YYYY-MM-DD
  releaseYear: number;
  externalRating: number; // 0.0 to 5.0 scale
  externalVoteCount?: number;
  /** Source-specific popularity signal; compare within a category/provider only. */
  externalPopularity?: number;
  genres: string[];
  /** Additional provider tags that can be used by discovery genre filters. */
  genreTags?: string[];
  moods: PresetMood[];

  // Strict Time & Length Fields (PRD FR-007)
  runtimeMinutes?: number;              // Movies & per-episode runtime for TV/Anime
  episodeCount?: number;                // Total episodes for TV/Anime
  seasonCount?: number;                 // Season count for TV
  episodeList?: EpisodeInfo[];          // Provider episode records, when available
  seasons?: SeasonInfo[];               // TV season list, when available
  totalEstimatedTimeMinutes?: number;   // Calculated total watch time
  gamePlaytimeHours?: number;           // Estimated hours to complete game

  // Category-Specific Metadata (PRD FR-006)
  gamePlatforms?: string[];             // PC, PS5, Xbox Series X, Nintendo Switch, etc.
  gameModes?: string[];                 // Single-player, Multiplayer, Co-op
  gamePerspectives?: string[];          // First-person, Third-person, Isometric
  seriesStatus?: 'Ongoing' | 'Completed' | 'Upcoming';
  animationStyle?: string;              // 2D, 3D CGI, Hand-drawn
  contentLanguage?: string;
  developerOrDirector?: string;
  similarMediaIds?: string[];           // Related recommendations
}

export interface UserPreferences {
  preferredCategories: MediaCategory[];
  preferredGenres: string[];
  dislikedGenres: string[];
  preferredMoods: PresetMood[];
  minRating: number;                    // 0.0 to 5.0
  maxAvailableTimeMinutes?: number;     // e.g. 30, 60, 120, or undefined for no limit
  discoveryLevel: number;               // 0.0 (strict matching) to 1.0 (high serendipity / variety)
}

export interface MyListItem {
  mediaId: string;
  category: MediaCategory;
  title: string;
  posterUrl: string;
  externalRating?: number;
  status: MyListStatus;
  addedAt: string;
  updatedAt: string;
}

export interface UserReview {
  id: string;
  mediaId: string;
  category: MediaCategory;
  title: string;
  rating: number; // 1 to 5 stars
  /** Genre snapshot used to personalize recommendations even when the title is not in the current feed. */
  genres?: string[];
  reviewText?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserFeedback {
  mediaId: string;
  category: MediaCategory;
  type: FeedbackType;
  reasonGenres: string[];
  title?: string;
  posterUrl?: string;
  createdAt: string;
}

export interface FilterState {
  category: 'all' | MediaCategory;
  searchQuery: string;
  genres: string[];
  excludedGenres?: string[];
  genreMatchMode?: 'any' | 'all';
  mood?: PresetMood;
  moods?: PresetMood[];
  moodMatchMode?: 'any' | 'all';
  minRating: number;
  maxRating: number;
  releaseYearMin?: number;
  releaseYearMax?: number;
  language?: string;
  creatorQuery?: string;
  tagQuery?: string;
  minVoteCount?: number;
  onlyWithPoster?: boolean;
  episodeCountMin?: number;
  episodeCountMax?: number;
  maxTimeMinutes?: number;      // Strict time filter (runtime or episode or game playtime in mins)
  runtimeMinMinutes?: number;
  runtimeMaxMinutes?: number;
  strictTimeOnly: boolean;      // If true, discard titles where required time data is unknown
  platform?: string;            // Games
  seriesStatus?: string;        // TV / Anime
  sortBy: 'recommended' | 'rating' | 'release' | 'title' | 'shortest_time';
}

export interface ScoredMediaItem extends MediaItem {
  score: number;
  explanation?: string;
  matchedSignals?: string[];
}
