'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import {
  Star,
  Clock,
  Shield,
  Check,
  ThumbsUp,
  ThumbsDown,
  ArrowLeft,
  X,
  Loader2,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { WatchtowrCard } from '@/components/WatchtowrCard';
import { PosterImage } from '@/components/PosterImage';
import { fetchLiveDetails, fetchLiveCategoryFeed, fetchTitleEpisodes, getCachedTitleSnapshot } from '@/lib/api-service';
import { EpisodePage, MediaCategory, MediaItem, MyListStatus } from '@/types';
import { DetailedReview } from '@/lib/mock-data';
import { getProfileInitials } from '@/lib/profile-utils';
import { createClient } from '@/lib/supabase/client';
import { syncReviewToAccount } from '@/lib/supabase/account-sync';
import {
  GUEST_USER,
  normalizeSession,
  STORAGE_KEYS,
  getStoredMyList,
  getStoredFeedback,
  updateMyListItem,
  getStoredReviews,
  saveStoredRating,
  saveStoredReview,
  togglePreferenceSignal,
} from '@/lib/storage';
import { useHydrated } from '@/lib/use-hydrated';
import { useStoredValue } from '@/lib/use-stored-value';

interface TitlePageProps {
  params: Promise<{
    id: string;
  }>;
}

const MY_LIST_STATUSES: MyListStatus[] = ['want_to_try', 'in_progress', 'completed', 'dropped'];
const MY_LIST_STATUS_STYLES: Record<MyListStatus, string> = {
  want_to_try: 'bg-gradient-to-b from-sky-400/25 to-sky-500/10 text-sky-100 shadow-[inset_0_0_0_1px_rgba(56,189,248,.75)]',
  in_progress: 'bg-gradient-to-b from-violet-400/25 to-violet-500/10 text-violet-100 shadow-[inset_0_0_0_1px_rgba(167,139,250,.75)]',
  completed: 'bg-gradient-to-b from-emerald-400/25 to-emerald-500/10 text-emerald-100 shadow-[inset_0_0_0_1px_rgba(52,211,153,.75)]',
  dropped: 'bg-gradient-to-b from-rose-400/25 to-rose-500/10 text-rose-100 shadow-[inset_0_0_0_1px_rgba(251,113,133,.75)]',
};
const MY_LIST_STATUS_SYMBOLS: Record<MyListStatus, string> = {
  want_to_try: '🔖',
  in_progress: '▶',
  completed: '✓',
  dropped: '×',
};

function myListStatusLabel(status: MyListStatus, category: MediaCategory): string {
  if (status === 'want_to_try') return category === 'game' ? 'To Play' : 'To Watch';
  if (status === 'in_progress') return category === 'game' ? 'Playing' : 'Watching';
  if (status === 'completed') return 'Completed';
  return 'Dropped';
}

function ReviewPanel({
  title,
  hasUserRated,
  userRating,
  reviews,
  profileName,
  profileAvatarUrl,
  onQuickRate,
  onEditReview,
  onWriteReview,
}: {
  title: string;
  hasUserRated: boolean;
  userRating: number;
  reviews: DetailedReview[];
  profileName: string;
  profileAvatarUrl?: string;
  onQuickRate: (rating: number) => void;
  onEditReview: (reviewId: string) => void;
  onWriteReview: () => void;
}) {
  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-900/40 bg-[#14171F] px-4 py-3 shadow-lg shadow-black/20">
        <div className="min-w-0">
          <p className="text-xs font-bold text-white">Quick rating</p>
          <p className="mt-1 text-[10px] text-zinc-400">{hasUserRated ? `Your rating: ${userRating} / 5` : 'Rate it without writing a review'}</p>
        </div>
        <div role="group" aria-label={`Quick rate ${title}`} className="flex shrink-0 items-center gap-0.5">
          {[1, 2, 3, 4, 5].map(star => (
            <button key={star} type="button" onClick={() => onQuickRate(star)} aria-label={`Rate ${star} out of 5`} aria-pressed={hasUserRated && userRating === star} className="rounded p-1 transition-transform hover:scale-125 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300">
              <Star className={`h-5 w-5 ${hasUserRated && star <= userRating ? 'fill-amber-300 text-amber-300' : 'text-zinc-600 hover:text-amber-200'}`} />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-bold text-white tracking-tight">Community Reviews</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {reviews.map((review, index) => {
          const isOwnReview = review.isOwn ?? review.username === 'you';
          const authorName = review.username === 'you' ? profileName : review.username;
          const authorAvatar = review.avatarUrl || (isOwnReview ? profileAvatarUrl : undefined);
          return (
            <div key={review.id || index} className="rounded-xl border border-zinc-800/80 bg-[#14171F] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span aria-label={`${authorName} profile picture`} role="img" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-zinc-700 bg-zinc-800 bg-cover bg-center text-[9px] font-bold text-white" style={authorAvatar ? { backgroundImage: `url("${authorAvatar}")` } : undefined}>
                    {!authorAvatar && getProfileInitials(authorName)}
                  </span>
                  <span className="truncate text-xs font-semibold text-zinc-200">{authorName}</span>
                </div>
                <div className="flex shrink-0 items-center gap-0.5 text-xs text-[#FACC15]"><Star className="h-3 w-3 fill-[#FACC15]" /><span className="font-bold text-[11px]">{review.rating.toFixed(1)}</span></div>
              </div>
              <p className="text-xs leading-relaxed text-zinc-300">{review.text}</p>
              {isOwnReview && review.id && <button type="button" onClick={() => onEditReview(review.id!)} className="text-[11px] font-semibold text-rose-300 hover:text-rose-200">Edit your review</button>}
            </div>
          );
        })}
        {reviews.length === 0 && <p className="rounded-xl border border-zinc-800/80 bg-[#14171F] p-4 text-xs text-zinc-400">You haven’t written a review for this title yet.</p>}
        </div>
        <button type="button" onClick={onWriteReview} className="w-full rounded-xl border border-rose-900/60 bg-transparent py-2.5 text-xs font-bold text-rose-400 hover:bg-rose-950/30 hover:border-rose-700 transition-colors">{reviews.length ? 'Write another review' : 'Write a Review'}</button>
      </div>
    </section>
  );
}

export default function TitleDetailPage({ params }: TitlePageProps) {
  const hydrated = useHydrated();
  const storedSession = useStoredValue(STORAGE_KEYS.session, GUEST_USER);
  const profile = normalizeSession(storedSession);
  const resolvedParams = use(params);
  const mediaId = resolvedParams.id;

  const [item, setItem] = useState<MediaItem | null>(null);
  const [similarTitles, setSimilarTitles] = useState<MediaItem[]>([]);
  const [episodePage, setEpisodePage] = useState<EpisodePage | null>(null);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [visibleEpisodeCount, setVisibleEpisodeCount] = useState(24);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [detailLoadError, setDetailLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const isLoading = loadedId !== mediaId;
  const [myListStatus, setMyListStatus] = useState<MyListStatus | null>(null);
  const [preference, setPreference] = useState<'liked' | 'disliked' | null>(null);
  const isSaved = myListStatus !== null;
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [userRating, setUserRating] = useState<number>(5);
  const [hasUserRated, setHasUserRated] = useState(false);
  const [reviewText, setReviewText] = useState('');
  const [reviewsList, setReviewsList] = useState<DetailedReview[]>([]);
  const [publicReviews, setPublicReviews] = useState<DetailedReview[]>([]);
  const [publicReviewsMediaId, setPublicReviewsMediaId] = useState('');
  const [publicReviewsRefresh, setPublicReviewsRefresh] = useState(0);
  const [reviewSyncMessage, setReviewSyncMessage] = useState('');
  const [reviewSyncError, setReviewSyncError] = useState('');
  const [publicReviewsError, setPublicReviewsError] = useState('');
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);

  // Fetch real title details from API by ID
  useEffect(() => {
    let isMounted = true;
    fetchLiveDetails(mediaId)
      .then(data => {
        if (!isMounted) return;
        setDetailLoadError(false);
        const resolvedItem = data || getCachedTitleSnapshot(mediaId);
        setItem(resolvedItem);
        setIsReviewModalOpen(false);
        setEditingReviewId(null);
        setReviewSyncMessage('');
        setReviewSyncError('');
        setUserRating(5);
        setHasUserRated(false);
        setReviewText('');
        setReviewsList([]);
        setSimilarTitles([]);
        setEpisodePage(null);
        setSelectedSeason(1);
        setVisibleEpisodeCount(24);
        setMyListStatus(null);
        setPreference(null);
        if (resolvedItem) {
          // ✅ Check if already saved in MyList (from localStorage)
          const myList = getStoredMyList();
          setMyListStatus(myList.find(m => m.mediaId === mediaId)?.status ?? null);
          const storedPreference = getStoredFeedback().find(signal =>
            signal.mediaId === mediaId && (signal.type === 'liked' || signal.type === 'disliked')
          );
          setPreference(storedPreference?.type === 'liked' || storedPreference?.type === 'disliked' ? storedPreference.type : null);

          // ✅ Load persisted user reviews for this title
          const storedReviews = getStoredReviews();
          const titleReviews = storedReviews.filter(review => review.mediaId === mediaId);
          const titleRating = titleReviews.find(review => !review.reviewText?.trim())
            ?? [...titleReviews].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
          if (titleRating) {
            setUserRating(titleRating.rating);
            setHasUserRated(true);
          }
          setReviewsList(titleReviews.filter(review => review.reviewText?.trim()).map(review => ({
            id: review.id,
            username: 'you',
            avatarUrl: '',
            rating: review.rating,
            text: review.reviewText!,
          })));

          // Fetch similar titles from the same category
          fetchLiveCategoryFeed(resolvedItem.category).then(feed => {
            if (isMounted) {
              setSimilarTitles(feed.trendingNow.filter(t => t.id !== resolvedItem.id).slice(0, 6));
            }
          });
        }
        setLoadedId(mediaId);
      })
      .catch(err => {
        console.error('Failed to fetch title detail:', err);
        if (isMounted) {
          const cachedItem = getCachedTitleSnapshot(mediaId);
          setItem(cachedItem);
          setDetailLoadError(!cachedItem);
          setLoadedId(mediaId);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [mediaId, retryCount]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => createClient().rpc('get_public_title_reviews', { p_media_id: mediaId })).then((result: {
      data: unknown;
      error: { message: string } | null;
    }) => {
        const { data, error } = result;
        if (error) throw error;
        if (!active) return;
        const rows = (data ?? []) as Array<{
          client_review_id: string;
          username: string | null;
          display_name: string | null;
          avatar_url: string | null;
          rating: number;
          review_text: string | null;
        }>;
        setPublicReviewsMediaId(mediaId);
        setPublicReviewsError('');
        setPublicReviews(rows.filter(row => row.review_text?.trim()).map(row => ({
          id: row.client_review_id,
          username: row.display_name?.trim() || row.username?.trim() || 'Watchtowr user',
          avatarUrl: row.avatar_url || '',
          rating: Number(row.rating),
          text: row.review_text!.trim(),
          isOwn: false,
        })));
      }).catch(error => {
        if (!active) return;
        setPublicReviewsMediaId(mediaId);
        setPublicReviewsError(error instanceof Error ? error.message : 'Community reviews are unavailable right now.');
      });
    return () => { active = false; };
  }, [mediaId, publicReviewsRefresh]);

  useEffect(() => {
    if (!item || (item.category !== 'tv' && item.category !== 'anime')) return;
    let isMounted = true;
    fetchTitleEpisodes(mediaId, item.category === 'tv' ? selectedSeason : undefined)
      .then(data => {
        if (isMounted) setEpisodePage(data);
      })
      .catch(error => {
        console.error('Failed to fetch episode list:', error);
        if (isMounted) setEpisodePage({ episodes: [], titlesAvailable: false });
      });
    return () => {
      isMounted = false;
    };
  }, [item, mediaId, selectedSeason]);

  // ✅ Persist review to localStorage and update local UI list
  const syncSavedReview = (review: ReturnType<typeof getStoredReviews>[number]) => {
    setReviewSyncMessage('Saved on this device. Syncing to your account…');
    setReviewSyncError('');
    syncReviewToAccount(review).then(synced => {
      if (synced) {
        setReviewSyncMessage('Saved to your account. Written reviews are visible to other users.');
        setPublicReviewsRefresh(value => value + 1);
      } else {
        setReviewSyncMessage('Saved on this device. Sign in and merge browser data to sync it.');
      }
    }).catch(error => {
      setReviewSyncError(error instanceof Error ? error.message : 'Could not sync this review. It is saved on this device.');
    });
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim() || !item) return;

    const updatedReviews = saveStoredReview(mediaId, item.category, item.title, userRating, reviewText, [...item.genres, ...(item.genreTags || [])], editingReviewId ?? undefined);
    const savedReview = editingReviewId
      ? updatedReviews.find(review => review.id === editingReviewId)
      : updatedReviews[0];
    setHasUserRated(true);
    setEditingReviewId(null);
    setReviewsList(getStoredReviews().filter(review => review.mediaId === mediaId && review.reviewText?.trim()).map(review => ({
      id: review.id,
      username: 'you',
      avatarUrl: '',
      rating: review.rating,
      text: review.reviewText!,
    })));
    if (savedReview) syncSavedReview(savedReview);

    setIsReviewModalOpen(false);
  };

  const handleQuickRating = (rating: number) => {
    if (!item) return;
    setUserRating(rating);
    setHasUserRated(true);
    const updatedReviews = saveStoredRating(mediaId, item.category, item.title, rating, [...item.genres, ...(item.genreTags || [])]);
    const savedRating = updatedReviews.find(review => review.mediaId === mediaId && !review.reviewText?.trim());
    if (savedRating) syncSavedReview(savedRating);
  };

  // ✅ Toggle MyList save/unsave with localStorage persistence
  const handleSetMyListStatus = (status: MyListStatus | null) => {
    if (!item) return;
    updateMyListItem(item.id, item.category, item.title, item.posterUrl, status, item.externalRating);
    setMyListStatus(status);
  };

  const handlePreference = (type: 'liked' | 'disliked') => {
    if (!item) return;
    const feedback = togglePreferenceSignal(
      item.id,
      item.category,
      type,
      [...item.genres, ...(item.genreTags || [])],
      item.title,
      item.posterUrl,
    );
    const signal = feedback.find(entry => entry.mediaId === item.id && entry.type === type);
    setPreference(signal ? type : null);
  };

  const currentPublicReviews = publicReviewsMediaId === mediaId ? publicReviews : [];
  const currentPublicReviewsError = publicReviewsMediaId === mediaId ? publicReviewsError : '';
  const displayedReviewsById = new Map(currentPublicReviews.filter(review => review.id).map(review => [review.id!, review]));
  for (const review of reviewsList) {
    if (!review.id) continue;
    const publicVersion = displayedReviewsById.get(review.id);
    displayedReviewsById.set(review.id, publicVersion
      ? { ...review, username: publicVersion.username, avatarUrl: publicVersion.avatarUrl, isOwn: true }
      : { ...review, isOwn: true });
  }
  const displayedReviews = [...displayedReviewsById.values()];

  if (!hydrated || isLoading) {
    return (
      <div
        className="min-h-screen bg-[#0B0D11] text-zinc-100 flex flex-col font-sans"
        suppressHydrationWarning
      >
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center py-32 space-y-3">
          <Loader2 className="h-8 w-8 text-rose-500 animate-spin" />
          <p className="text-xs text-zinc-400">Loading title details from API...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!item) {
    return (
      <div
        className="min-h-screen bg-[#0B0D11] text-zinc-100 flex flex-col font-sans"
        suppressHydrationWarning
      >
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center py-32 space-y-4">
          <h2 className="text-lg font-bold text-white">{detailLoadError ? 'Couldn’t load this title' : 'Title not found'}</h2>
          {detailLoadError && <p className="text-xs text-zinc-400">The catalog provider did not respond. Try again in a moment.</p>}
          {detailLoadError && <button onClick={() => { setDetailLoadError(false); setLoadedId(null); setRetryCount(count => count + 1); }} className="rounded-xl border border-zinc-700 px-4 py-2 text-xs font-bold text-white hover:border-zinc-500">Try again</button>}
          <Link href="/discover" className="rounded-xl bg-[#BE123C] px-4 py-2 text-xs font-bold text-white">
            Return to Discover
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#0B0D11] text-zinc-100 flex flex-col font-sans selection:bg-[#BE123C] selection:text-white"
      suppressHydrationWarning
    >
      {/* Top Navbar */}
      <Navbar />

      <main className="flex-1 pb-16">
        {/* Full-Width Cinematic Banner */}
        <div className="relative w-full h-[360px] sm:h-[460px] bg-black overflow-hidden border-b border-zinc-800/60">
          <PosterImage
            src={item.bannerUrl || item.posterUrl}
            alt={item.title}
            priority
            sizes="100vw"
            className="object-cover object-top opacity-60 filter brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D11] via-[#0B0D11]/30 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D11]/90 via-transparent to-transparent" />

          {/* Banner Title overlay */}
          <div className="absolute bottom-8 left-4 sm:left-12 max-w-xl">
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-2xl font-serif">
              {item.title}
            </h1>
          </div>
        </div>

        {/* 2-Column Detail Layout */}
        <div className="mx-auto max-w-[1760px] px-4 sm:px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Left 2 Columns: Title Info, Synopsis, Metadata */}
            <div className="lg:col-span-2 grid grid-cols-1 gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
              <div className="mx-auto w-full max-w-40 lg:mx-0 lg:max-w-none">
                <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-zinc-800 bg-[#14171F] shadow-xl shadow-black/30">
                  <PosterImage
                    src={item.posterUrl}
                    alt={`${item.title} poster`}
                    sizes="(max-width: 1023px) 160px, 220px"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="space-y-6">
              {/* Title & Tags */}
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {item.title}
                </h2>

                {/* Genre & Platform Badges */}
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {item.genres.map(g => (
                    <span
                      key={g}
                      className="rounded-md bg-zinc-800/80 px-2.5 py-0.5 text-xs font-medium text-zinc-300"
                    >
                      {g}
                    </span>
                  ))}
                  {item.gamePlatforms && (
                    <span className="rounded-md border border-amber-500/80 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                      {item.gamePlatforms.join(' / ')}
                    </span>
                  )}
                </div>

                {/* Meta details row: Stars, Playtime/Duration, Mood */}
                <div className="mt-3.5 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                  <div className="flex items-center gap-1 text-[#FACC15] font-bold">
                    <div className="flex items-center">
                      {[1, 2, 3, 4, 5].map(s => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${
                            s <= Math.floor(item.externalRating)
                              ? 'fill-[#FACC15] text-[#FACC15]'
                              : 'text-zinc-600'
                          }`}
                        />
                      ))}
                    </div>
                    <span>{item.externalRating.toFixed(1)}</span>
                  </div>

                  <span className="text-zinc-600">|</span>

                  <div className="flex items-center gap-1 text-zinc-300 font-medium">
                    <Clock className="h-3.5 w-3.5 text-zinc-400" />
                    <span>
                      {item.category === 'game'
                        ? `${item.gamePlaytimeHours || 25}h Playtime`
                        : item.runtimeMinutes
                        ? `${item.runtimeMinutes}m Duration`
                        : `${item.episodeCount || 12} Episodes`}
                    </span>
                  </div>

                  <span className="text-zinc-600">|</span>

                  <div className="flex items-center gap-1 text-zinc-300 font-medium">
                    <Shield className="h-3.5 w-3.5 text-rose-400" />
                    <span>{item.moods[0] || 'Intense/Thrilling'}</span>
                  </div>
                </div>
              </div>

              {/* Synopsis */}
              <div className="space-y-2 pt-2">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Synopsis
                </h3>
                <p className="text-sm text-zinc-300 leading-relaxed font-normal">
                  {item.synopsis}
                </p>
              </div>

              {/* Metadata Table */}
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Metadata
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between max-w-md py-1 border-b border-zinc-800/60">
                    <span className="text-zinc-400">
                      {item.category === 'game' ? 'Developer' : 'Creator / Studio'}
                    </span>
                    <span className="text-zinc-200 font-semibold">
                      {item.developerOrDirector || 'Official Release'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between max-w-md py-1 border-b border-zinc-800/60">
                    <span className="text-zinc-400">Release Date</span>
                    <span className="text-zinc-200 font-semibold">
                      {item.releaseDate || item.releaseYear || '2024'}
                    </span>
                  </div>
                </div>
              </div>
              </div>
            </div>

            {/* Right Column: Actions & User Reviews */}
            <div className="space-y-6">
              {/* Four direct list actions keep each status one tap away. */}
              <div className="overflow-hidden rounded-2xl border border-zinc-700/80 bg-[#11141B] shadow-xl shadow-black/20">
                <div className="grid grid-cols-4 gap-px bg-zinc-700/80" role="group" aria-label={`Set MyList status for ${item.title}`}>
                  {MY_LIST_STATUSES.map(status => {
                    const isActive = myListStatus === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        aria-pressed={isActive}
                        title={isActive ? `Remove ${item.title} from MyList` : `Mark as ${myListStatusLabel(status, item.category)}`}
                        onClick={() => handleSetMyListStatus(isActive ? null : status)}
                        className={`group relative flex min-h-[88px] flex-col items-center justify-center gap-1.5 bg-[#14171F] px-1.5 py-2 text-center text-[10px] font-bold leading-tight transition-all focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white ${
                          isActive
                            ? MY_LIST_STATUS_STYLES[status]
                            : 'text-zinc-400 hover:z-10 hover:bg-zinc-800 hover:text-white'
                        }`}
                      >
                        <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm transition-transform group-hover:scale-110 ${
                          isActive ? 'bg-white/15' : 'bg-zinc-800 text-zinc-400 group-hover:bg-zinc-700 group-hover:text-white'
                        }`}>
                          {isActive ? <Check className="h-4 w-4" /> : MY_LIST_STATUS_SYMBOLS[status]}
                        </span>
                        <span>{myListStatusLabel(status, item.category)}</span>
                        {isActive && <span className="absolute bottom-0 h-0.5 w-8 rounded-full bg-current" />}
                      </button>
                    );
                  })}
                </div>
                {isSaved && <p className="border-t border-zinc-800 px-3.5 py-2 text-[10px] text-zinc-500">Tap the selected status again to remove it from MyList.</p>}
              </div>

              <div className="overflow-hidden rounded-2xl border border-zinc-700/80 bg-[#11141B] shadow-xl shadow-black/20">
                <div className="grid grid-cols-2 gap-px bg-zinc-700/80">
                  <button
                    type="button"
                    aria-pressed={preference === 'liked'}
                    onClick={() => handlePreference('liked')}
                    className={`flex items-center justify-center gap-2 px-3 py-3 text-xs font-bold transition-colors ${
                      preference === 'liked'
                        ? 'bg-emerald-500/20 text-emerald-200 shadow-[inset_0_-2px_0_#34D399]'
                        : 'bg-[#14171F] text-zinc-300 hover:bg-emerald-500/10 hover:text-emerald-200'
                    }`}
                  >
                    <ThumbsUp className="h-4 w-4" /> Like
                  </button>
                  <button
                    type="button"
                    aria-pressed={preference === 'disliked'}
                    onClick={() => handlePreference('disliked')}
                    className={`flex items-center justify-center gap-2 px-3 py-3 text-xs font-bold transition-colors ${
                      preference === 'disliked'
                        ? 'bg-rose-500/20 text-rose-200 shadow-[inset_0_-2px_0_#FB7185]'
                        : 'bg-[#14171F] text-zinc-300 hover:bg-rose-500/10 hover:text-rose-200'
                    }`}
                  >
                    <ThumbsDown className="h-4 w-4" /> Dislike
                  </button>
                </div>
              </div>

            </div>
          </div>

          <div className="mt-10 border-t border-zinc-800/80 pt-8">
            <ReviewPanel
              title={item.title}
              hasUserRated={hasUserRated}
              userRating={userRating}
              reviews={displayedReviews}
              profileName={profile.displayName}
              profileAvatarUrl={profile.avatarDataUrl || profile.avatarUrl}
              onQuickRate={handleQuickRating}
              onEditReview={reviewId => {
                const existingReview = getStoredReviews().find(review => review.id === reviewId && review.mediaId === mediaId);
                if (!existingReview) return;
                setUserRating(existingReview.rating);
                setHasUserRated(true);
                setReviewText(existingReview.reviewText ?? '');
                setEditingReviewId(existingReview.id);
                setIsReviewModalOpen(true);
              }}
              onWriteReview={() => {
                setReviewText('');
                setUserRating(hasUserRated ? userRating : 5);
                setEditingReviewId(null);
                setIsReviewModalOpen(true);
              }}
            />
            {reviewSyncMessage && <p role="status" className="mt-3 text-xs text-emerald-300">{reviewSyncMessage}</p>}
            {reviewSyncError && <p role="alert" className="mt-3 text-xs text-rose-300">{reviewSyncError}</p>}
              {currentPublicReviewsError && <p role="alert" className="mt-3 text-xs text-amber-300">Couldn’t load community reviews: {currentPublicReviewsError}</p>}
          </div>

            {(item.category === 'tv' || item.category === 'anime') && (
            <section className="mt-10 border-t border-zinc-800/80 pt-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight">Episodes</h3>
                  <p className="mt-1 text-xs text-zinc-500">
                    {episodePage?.episodes.length
                      ? `${episodePage.episodes.length} episode${episodePage.episodes.length === 1 ? '' : 's'}${episodePage.titlesAvailable ? ' · titles from the provider' : ' · episode titles unavailable'}`
                      : 'Loading episode list…'}
                  </p>
                </div>
                {item.category === 'tv' && episodePage?.seasons && episodePage.seasons.length > 1 && (
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Season
                    <select
                      value={selectedSeason}
                      onChange={event => { setSelectedSeason(Number(event.target.value)); setVisibleEpisodeCount(24); }}
                      className="ml-2 rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-xs font-medium normal-case tracking-normal text-zinc-200"
                    >
                      {episodePage.seasons.map(season => <option key={season.number} value={season.number}>{season.name}{season.episodeCount ? ` (${season.episodeCount})` : ''}</option>)}
                    </select>
                  </label>
                )}
              </div>

              {episodePage === null ? (
                <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[1, 2, 3, 4].map(number => <div key={number} className="h-20 animate-pulse rounded-xl border border-zinc-800 bg-[#14171F]" />)}
                </div>
              ) : episodePage.episodes.length === 0 ? (
                <p className="mt-5 rounded-xl border border-zinc-800 bg-[#14171F] px-4 py-5 text-xs text-zinc-500">No episode records are currently available from this provider.</p>
              ) : (
                <>
                  <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {episodePage.episodes.slice(0, visibleEpisodeCount).map(episode => (
                      <article key={`${episode.seasonNumber || selectedSeason}-${episode.number}`} className="flex gap-3 rounded-xl border border-zinc-800 bg-[#14171F] p-3 transition-colors hover:border-zinc-700">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#BE123C]/15 text-xs font-bold text-rose-200">{episode.number}</span>
                        <div className="min-w-0">
                          <h4 className="truncate text-xs font-bold text-zinc-100">{episode.title || `Episode ${episode.number}`}</h4>
                          <p className="mt-0.5 text-[10px] text-zinc-500">{episode.airDate || (episode.runtimeMinutes ? `${episode.runtimeMinutes} min` : episode.title ? 'Episode title provided by source' : 'Title unavailable')}</p>
                          {episode.overview && <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-zinc-400">{episode.overview}</p>}
                        </div>
                      </article>
                    ))}
                  </div>
                  {visibleEpisodeCount < episodePage.episodes.length && (
                    <button type="button" onClick={() => setVisibleEpisodeCount(count => count + 24)} className="mt-4 rounded-lg border border-zinc-700 bg-[#14171F] px-4 py-2 text-xs font-semibold text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white">
                      Show 24 more episodes
                    </button>
                  )}
                </>
              )}
            </section>
            )}

          {/* Bottom Section: You Might Also Like */}
          {similarTitles.length > 0 && (
            <div className="mt-14 pt-8 border-t border-zinc-800/80">
              <h3 className="text-base font-bold text-white tracking-tight mb-5">
                You Might Also Like
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 2xl:grid-cols-8">
                {similarTitles.map(sim => (
                  <WatchtowrCard key={sim.id} item={sim} variant="vertical" />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Rate & Review Modal (Matching user's screenshot exactly!) */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-md rounded-2xl border border-zinc-800 bg-[#161922] p-6 shadow-2xl space-y-5">
            {/* Modal Header */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="flex items-center gap-1.5 text-xs font-bold text-zinc-300 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{editingReviewId ? 'Edit your review' : 'Write a review'}</span>
              </button>
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="text-zinc-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Selected Title Preview Box */}
            <div className="flex items-center gap-3.5 rounded-xl bg-[#0B0D11] p-3 border border-zinc-800/80">
              <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg border border-zinc-800">
                <PosterImage src={item.posterUrl} alt={item.title} sizes="44px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-white truncate">{item.title}</h4>
                <p className="text-xs text-zinc-400 mt-0.5 truncate">{item.genres.join(' / ')}</p>
              </div>
            </div>

            {/* Interactive Stars */}
            <div className="text-center space-y-2">
              <span className="text-[10px] font-bold tracking-widest uppercase text-zinc-400 block">
                TAP TO RATE
              </span>
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => {
                      setUserRating(star);
                      setHasUserRated(true);
                    }}
                    className="p-1 hover:scale-125 transition-transform"
                  >
                    <Star
                      className={`h-7 w-7 ${
                        star <= userRating
                          ? 'fill-[#FACC15] text-[#FACC15]'
                          : 'text-zinc-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Review Textarea */}
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-400">
                  <label>YOUR REVIEW</label>
                  <span className="text-[11px] text-zinc-500">{reviewText.length} / 200</span>
                </div>
                <textarea
                  value={reviewText}
                  maxLength={200}
                  required
                  onChange={e => setReviewText(e.target.value)}
                  placeholder="Share your thoughts on this title..."
                  className="w-full rounded-xl border border-zinc-800 bg-[#0B0D11] p-3 text-xs text-zinc-200 placeholder-zinc-500 focus:border-zinc-700 focus:outline-none"
                  rows={4}
                />
              </div>

              {/* Submit Review Button */}
              <button
                type="submit"
                disabled={!reviewText.trim()}
                className="w-full rounded-xl bg-[#BE123C] py-3 text-xs font-bold text-white hover:bg-rose-700 transition-colors shadow-lg shadow-rose-950/60"
              >
                {editingReviewId ? 'Save changes' : 'Post review'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
