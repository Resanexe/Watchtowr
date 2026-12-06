'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Gamepad2, Sparkles, Film, Tv, SlidersHorizontal } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { WatchtowrCard } from '@/components/WatchtowrCard';
import { CategoryFeed, fetchLiveCategoryFeed } from '@/lib/api-service';
import { CatalogSection, MediaCategory, MediaItem, FeedbackType } from '@/types';
import { genreMatches, scoreAndRankRecommendations } from '@/lib/recommendation-engine';
import { useHydrated } from '@/lib/use-hydrated';
import { useStoredValue } from '@/lib/use-stored-value';
import {
  addFeedbackSignal,
  DEFAULT_PREFERENCES,
  getStoredFeedback,
  getStoredMyList,
  getStoredReviews,
  saveStoredPreferences,
  normalizePreferences,
  resetRecommendationHistory,
  deleteAccountData,
  STORAGE_KEYS,
} from '@/lib/storage';
import { CustomizeModal } from '@/components/CustomizeModal';

export default function HomePage() {
  const hydrated = useHydrated();
  const [activeCategory, setActiveCategory] = useState<'all' | MediaCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadedFeeds, setLoadedFeeds] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const storedPreferences = useStoredValue(STORAGE_KEYS.preferences, DEFAULT_PREFERENCES);
  const preferences = useMemo(() => normalizePreferences(storedPreferences), [storedPreferences]);
  const myList = useStoredValue(STORAGE_KEYS.myList, EMPTY_MY_LIST);
  const reviews = useStoredValue(STORAGE_KEYS.reviews, EMPTY_REVIEWS);
  const feedback = useStoredValue(STORAGE_KEYS.feedback, EMPTY_FEEDBACK);
  const [feeds, setFeeds] = useState<Partial<Record<MediaCategory, CategoryFeed>>>({});
  const [failedPosterIds, setFailedPosterIds] = useState<Set<string>>(() => new Set());
  const isLoading = !loadedFeeds;

  // Load each provider once so For You can rank every category in one feed.
  useEffect(() => {
    let isMounted = true;
    const categories: MediaCategory[] = ['movie', 'tv', 'anime', 'game'];
    Promise.allSettled(categories.map(category => fetchLiveCategoryFeed(category)))
      .then(results => {
        if (!isMounted) return;
        const nextFeeds: Partial<Record<MediaCategory, CategoryFeed>> = {};
        results.forEach((result, index) => {
          if (result.status === 'fulfilled') nextFeeds[categories[index]] = result.value;
          else console.error(`Failed to load ${categories[index]} feed:`, result.reason);
        });
        setFeeds(nextFeeds);
        setLoadedFeeds(true);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const feed = useMemo<CategoryFeed>(() => {
    const categories: MediaCategory[] = activeCategory === 'all'
      ? ['movie', 'tv', 'anime', 'game']
      : [activeCategory];
    const selectedFeeds = categories.map(category => feeds[category]).filter((value): value is CategoryFeed => Boolean(value));
    const collect = (key: Exclude<keyof CategoryFeed, 'isFallback'>) => {
      const lists = selectedFeeds.map(categoryFeed => categoryFeed[key]);
      const mixed: MediaItem[] = [];
      for (let index = 0; index < Math.max(0, ...lists.map(list => list.length)); index += 1) {
        lists.forEach(list => {
          if (list[index]) mixed.push(list[index]);
        });
      }
      return [...new Map(mixed.map(item => [item.id, item])).values()];
    };
    const topRated = collect('topRated').sort((a, b) => b.externalRating - a.externalRating);
    return {
      picksForYou: collect('picksForYou'),
      trendingNow: collect('trendingNow'),
      topRated,
      recentlyAdded: collect('recentlyAdded').sort((a, b) =>
        (b.releaseDate || `${b.releaseYear}-01-01`).localeCompare(a.releaseDate || `${a.releaseYear}-01-01`)
      ),
      hiddenGems: collect('hiddenGems'),
      quickPicks: collect('quickPicks'),
      upcoming: collect('upcoming').sort((a, b) =>
        (b.releaseDate || `${b.releaseYear}-01-01`).localeCompare(a.releaseDate || `${a.releaseYear}-01-01`)
      ),
      oneSeasonBinge: collect('oneSeasonBinge'),
      animatedMovies: collect('animatedMovies'),
      animatedTVShows: collect('animatedTVShows'),
      isFallback: selectedFeeds.some(categoryFeed => categoryFeed.isFallback),
    };
  }, [activeCategory, feeds]);

  const rankedItems = useMemo(() => {
    const categories: MediaCategory[] = activeCategory === 'all'
      ? ['movie', 'tv', 'anime', 'game']
      : [activeCategory];
    const rankedByCategory = categories.map(category => {
      const categoryFeed = feeds[category];
      if (!categoryFeed) return [];
      const unique = [...new Map(
        [...categoryFeed.picksForYou, ...categoryFeed.topRated].map(item => [item.id, item])
      ).values()];
      return scoreAndRankRecommendations(unique, preferences, myList, reviews, feedback);
    });
    if (activeCategory !== 'all') return rankedByCategory[0] || [];

    // Rotate through each category so the unified recommendations stay balanced.
    const diversified: ReturnType<typeof scoreAndRankRecommendations> = [];
    for (let rank = 0; rank < 12; rank += 1) {
      for (const categoryItems of rankedByCategory) {
        if (categoryItems[rank]) diversified.push(categoryItems[rank]);
      }
    }
    return diversified;
  }, [activeCategory, feeds, preferences, myList, reviews, feedback]);

  const becauseGenres = useMemo(() => {
    if (preferences.preferredGenres.length) return preferences.preferredGenres;
    const counts = new Map<string, number>();
    reviews.filter(review => review.rating >= 4).forEach(review =>
      (review.genres || []).forEach(genre => counts.set(genre, (counts.get(genre) || 0) + 1))
    );
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([genre]) => genre);
  }, [preferences.preferredGenres, reviews]);

  const becauseYouLikeItems = useMemo(() => {
    if (!becauseGenres.length) return [];
    return rankedItems.filter(item => becauseGenres.some(genre =>
      genreMatches(genre, [...item.genres, ...(item.genreTags || [])])
    ));
  }, [becauseGenres, rankedItems]);

  const freshDiscoveryItems = useMemo(() => {
    const seenIds = new Set([
      ...myList.map(item => item.mediaId),
      ...reviews.map(review => review.mediaId),
      ...feedback.map(item => item.mediaId),
    ]);
    return rankedItems.filter(item => !seenIds.has(item.id));
  }, [feedback, myList, rankedItems, reviews]);

  const handleFeedback = (mediaId: string, type: FeedbackType, genres: string[], title: string, posterUrl: string) => {
    const item = [...feed.picksForYou, ...feed.trendingNow, ...feed.topRated, ...feed.recentlyAdded]
      .find(candidate => candidate.id === mediaId);
    if (item) addFeedbackSignal(mediaId, item.category, type, genres, title, posterUrl);
  };

  // Hero Backdrop depending on active category
  const getHeroBackdrop = () => {
    if (activeCategory === 'all') {
      return 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1800&q=80';
    }
    switch (activeCategory) {
      case 'movie':
        return '/images/categories/movie.jpg?v=2';
      case 'tv':
        return '/images/categories/tv.jpg?v=2';
      case 'anime':
        return '/images/categories/anime.jpg?v=2';
      case 'game':
        return '/images/categories/games.jpg?v=2';
    }
  };

  const heroVideoSrc = activeCategory === 'all' ? undefined : {
    game: '/images/categories/games-video.mp4',
    anime: '/images/categories/anime-video.mp4',
    movie: '/images/categories/movies-video.mp4',
    tv: '/images/categories/tv-video.mp4',
  }[activeCategory];

  const filterBySearch = (items: MediaItem[]) => {
    const excludedIds = new Set(feedback.filter(signal => signal.type === 'not_interested').map(signal => signal.mediaId));
    const visible = items.filter(item =>
      !excludedIds.has(item.id)
      && !failedPosterIds.has(item.id)
      && !item.posterIsPlaceholder
      && typeof item.posterUrl === 'string'
      && item.posterUrl.trim().length > 0
    );
    if (!searchQuery.trim()) return visible;
    const q = searchQuery.toLowerCase();
    return visible.filter(
      i => i.title.toLowerCase().includes(q)
        || [...i.genres, ...(i.genreTags || [])].some(g => g.toLowerCase().includes(q))
    );
  };

  const renderCardGrid = (items: MediaItem[]) => {
    const filtered = filterBySearch(items);

    if (isLoading) {
      return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 2xl:grid-cols-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
            <div
              key={n}
              className="mx-auto w-full max-w-[175px] rounded-2xl bg-[#13161F]/80 p-2 border border-zinc-800/40 animate-pulse h-56 flex flex-col justify-between"
            >
              <div className="aspect-[2/3] w-full rounded-xl bg-zinc-800/60" />
              <div className="space-y-1.5 mt-2">
                <div className="h-3 w-3/4 rounded bg-zinc-800/60" />
                <div className="h-2 w-1/2 rounded bg-zinc-800/40" />
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (filtered.length === 0) {
      return (
        <div className="py-8 text-center text-xs text-zinc-500">
          {searchQuery.trim()
            ? <>No titles found matching &ldquo;{searchQuery}&rdquo;.</>
            : 'No titles are available in this section right now.'}
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 2xl:grid-cols-8">
        {filtered.slice(0, 8).map(item => (
          <WatchtowrCard
            key={item.id}
            item={item}
            variant="home"
            onFeedback={handleFeedback}
            onPosterError={id => setFailedPosterIds(current => {
              if (current.has(id)) return current;
              const next = new Set(current);
              next.add(id);
              return next;
            })}
          />
        ))}
      </div>
    );
  };

  const renderShelf = (section: CatalogSection, title: string, items: MediaItem[], subtitle?: string) => {
    if (!isLoading && filterBySearch(items).length === 0) return null;
    return (
      <section key={section}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <h2 className="truncate text-lg font-bold tracking-tight text-white">{title}</h2>
            {subtitle && <span className="hidden rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-300 sm:inline">{subtitle}</span>}
          </div>
          <Link href={`/collection?section=${section}&category=${activeCategory}`} className="shrink-0 text-xs font-medium text-rose-500 transition-colors hover:text-rose-400">See All</Link>
        </div>
        {renderCardGrid(items)}
      </section>
    );
  };

  if (!hydrated) {
    return (
      <div
        className="min-h-screen bg-[#0B0D11] text-zinc-100 flex flex-col font-sans"
        suppressHydrationWarning
      >
        <div className="flex-1 flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#BE123C] border-t-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#0B0D11] text-zinc-100 flex flex-col font-sans selection:bg-[#BE123C] selection:text-white"
      suppressHydrationWarning
    >
      {/* Top Navbar */}
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="flex-1">
        {/* Hero Section */}
        <div className="relative w-full h-[380px] sm:h-[420px] flex items-center justify-center overflow-hidden border-b border-zinc-800/60">
          <Image
            src={getHeroBackdrop()}
            alt="Hero Backdrop"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center filter brightness-40 transition-all duration-700 ease-in-out"
          />
          {heroVideoSrc && (
            <video
              key={heroVideoSrc}
              src={heroVideoSrc}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={getHeroBackdrop()}
              aria-hidden="true"
              tabIndex={-1}
              className="absolute inset-0 h-full w-full object-cover object-center brightness-40"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D11] via-[#0B0D11]/60 to-transparent" />
          <div className="absolute inset-0 bg-radial-gradient from-transparent to-[#0B0D11]/70" />

          {/* Hero Content */}
          <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-2.5">
              {activeCategory === 'all' ? 'For You' : 'What are you in the mood for?'}
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 font-normal mb-8 max-w-xl mx-auto">
              {activeCategory === 'all'
                ? 'Personalized picks across movies, TV, anime, and games all in one place.'
                : 'Discover titles matched to your interests and mood.'}
            </p>

            {/* Category Selector Pills */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {[
                { id: 'all' as const, label: 'For You', icon: Sparkles },
                { id: 'game' as MediaCategory, label: 'Games', icon: Gamepad2 },
                { id: 'anime' as MediaCategory, label: 'Anime', icon: Sparkles },
                { id: 'movie' as MediaCategory, label: 'Movies', icon: Film },
                { id: 'tv' as MediaCategory, label: 'TV Shows', icon: Tv },
              ].map(cat => {
                const Icon = cat.icon;
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`flex items-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 ${isActive
                      ? 'bg-[#BE123C] text-white shadow-lg shadow-rose-950/60 scale-105'
                      : 'bg-black/60 border border-zinc-700/70 text-zinc-300 hover:border-zinc-500 hover:text-white backdrop-blur-md'
                      }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => setIsCustomizeOpen(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-rose-500 hover:text-white"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" /> Customize recommendations
            </button>
            {feed.isFallback && !isLoading && (
              <p className="mt-2 text-xs text-amber-200">Some providers are unavailable; offline sample titles may appear in this feed.</p>
            )}
          </div>
        </div>

        {/* Catalog Rows Container */}
        <div className="mx-auto max-w-[1760px] px-4 sm:px-6 py-10 space-y-12">
          {renderShelf('picks', activeCategory === 'all' ? 'For You' : 'Picks for You', rankedItems, 'Personalized mix')}
          {renderShelf('trending', 'Trending Now', feed.trendingNow, 'Live trending')}
          {renderShelf('top-rated', 'Top Rated', feed.topRated, 'Critical acclaim')}
          {renderShelf('recently-added', 'Recently Added', feed.recentlyAdded)}
          {renderShelf('hidden-gems', 'Hidden Gems', feed.hiddenGems, 'High-rated, less-seen')}
          {renderShelf('quick-picks', 'Quick Picks', feed.quickPicks, 'Short on time')}
          {renderShelf('upcoming', 'Upcoming', feed.upcoming)}
          {renderShelf('because-you-like', `Because You Like ${becauseGenres.slice(0, 2).join(' & ') || 'Your Favorites'}`, becauseYouLikeItems)}
          {renderShelf('fresh-discoveries', 'Fresh Discoveries', freshDiscoveryItems, 'New to your lists')}
          {renderShelf('one-season-binge', 'One-Season Binge', feed.oneSeasonBinge)}
          {activeCategory === 'movie' && renderShelf('animated-movies', 'Animated Movies', feed.animatedMovies, 'All animation films')}
          {activeCategory === 'tv' && renderShelf('animated-tv', 'Animated TV Shows', feed.animatedTVShows, 'All animated series')}
        </div>
      </main>

      {/* Global Footer */}
      <Footer />
      <CustomizeModal
        key={JSON.stringify(preferences)}
        isOpen={isCustomizeOpen}
        onClose={() => setIsCustomizeOpen(false)}
        preferences={preferences}
        onSavePreferences={saveStoredPreferences}
        onResetHistory={resetRecommendationHistory}
        onDeleteAccount={deleteAccountData}
        isGuest={false}
      />
    </div>
  );
}

const EMPTY_MY_LIST: ReturnType<typeof getStoredMyList> = [];
const EMPTY_REVIEWS: ReturnType<typeof getStoredReviews> = [];
const EMPTY_FEEDBACK: ReturnType<typeof getStoredFeedback> = [];
