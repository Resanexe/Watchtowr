'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { WatchtowrCard } from '@/components/WatchtowrCard';
import { STORAGE_KEYS, updateMyListItem } from '@/lib/storage';
import { MyListItem, MyListStatus, MediaCategory, MediaItem, UserFeedback } from '@/types';
import { useHydrated } from '@/lib/use-hydrated';
import { useStoredValue } from '@/lib/use-stored-value';
import { fetchLiveDetails } from '@/lib/api-service';

type ListCategory = 'all' | MediaCategory;
type ListSection = MyListStatus | 'not_interested';

const CATEGORY_LABELS: Record<MediaCategory, string> = {
  game: 'Games',
  anime: 'Anime',
  movie: 'Movies',
  tv: 'TV Shows',
};
const CATEGORY_POSTERS: Record<MediaCategory, string> = {
  game: '/images/categories/games.jpg?v=2',
  anime: '/images/categories/anime.jpg?v=2',
  movie: '/images/categories/movie.jpg?v=2',
  tv: '/images/categories/tv.jpg?v=2',
};
const EMPTY_MY_LIST: MyListItem[] = [];
const EMPTY_FEEDBACK: UserFeedback[] = [];

function toSavedMediaItem(item: MyListItem): MediaItem {
  return {
    id: item.mediaId,
    externalId: item.mediaId,
    category: item.category,
    title: item.title,
    synopsis: '',
    posterUrl: item.posterUrl || CATEGORY_POSTERS[item.category],
    releaseYear: 2024,
    externalRating: item.externalRating ?? 4.5,
    genres: [item.category === 'tv' ? 'TV Show' : CATEGORY_LABELS[item.category]],
    moods: ['Adrenaline / Thrill'],
  };
}

function toIgnoredMediaItem(item: UserFeedback, resolvedItem?: MediaItem): MediaItem {
  return {
    id: item.mediaId,
    externalId: item.mediaId,
    category: item.category,
    title: resolvedItem?.title || item.title || 'Ignored title',
    synopsis: resolvedItem?.synopsis || '',
    posterUrl: resolvedItem?.posterUrl || item.posterUrl || CATEGORY_POSTERS[item.category],
    bannerUrl: resolvedItem?.bannerUrl,
    releaseYear: resolvedItem?.releaseYear || 0,
    externalRating: resolvedItem?.externalRating || 0,
    genres: resolvedItem?.genres || [],
    moods: resolvedItem?.moods || [],
  };
}

export default function MyListPage() {
  const hydrated = useHydrated();
  const [activeTab, setActiveTab] = useState<ListCategory>('all');
  const [activeStatus, setActiveStatus] = useState<ListSection>('want_to_try');
  const [searchQuery, setSearchQuery] = useState('');
  const [resolvedIgnoredItems, setResolvedIgnoredItems] = useState<Record<string, MediaItem>>({});
  const [attemptedIgnoredIds, setAttemptedIgnoredIds] = useState<Set<string>>(() => new Set());
  const myList = useStoredValue(STORAGE_KEYS.myList, EMPTY_MY_LIST);
  const feedback = useStoredValue(STORAGE_KEYS.feedback, EMPTY_FEEDBACK);
  const ignoredFeedback = useMemo(
    () => [...new Map(feedback
      .filter(item => item.type === 'not_interested')
      .map(item => [item.mediaId, item])).values()],
    [feedback],
  );

  useEffect(() => {
    const unresolvedIds = [...new Set(ignoredFeedback
      .filter(item => (!item.title || !item.posterUrl)
        && !resolvedIgnoredItems[item.mediaId]
        && !attemptedIgnoredIds.has(item.mediaId))
      .map(item => item.mediaId))];
    if (unresolvedIds.length === 0) return;

    let isCurrent = true;
    Promise.all(unresolvedIds.map(async mediaId => {
      try {
        return [mediaId, await fetchLiveDetails(mediaId)] as const;
      } catch {
        return [mediaId, null] as const;
      }
    })).then(results => {
      if (!isCurrent) return;
      setAttemptedIgnoredIds(current => new Set([...current, ...unresolvedIds]));
      setResolvedIgnoredItems(current => {
        const next = { ...current };
        results.forEach(([mediaId, item]) => {
          if (item) next[mediaId] = item;
        });
        return next;
      });
    });

    return () => {
      isCurrent = false;
    };
  }, [attemptedIgnoredIds, ignoredFeedback, resolvedIgnoredItems]);

  const handleRemove = (mediaId: string) => {
    const item = myList.find(entry => entry.mediaId === mediaId);
    if (item) updateMyListItem(mediaId, item.category, item.title, item.posterUrl, null);
  };

  const handleUpdateStatus = (mediaId: string, status: MyListStatus) => {
    const item = myList.find(entry => entry.mediaId === mediaId);
    if (item) updateMyListItem(mediaId, item.category, item.title, item.posterUrl, status, item.externalRating);
  };

  const query = searchQuery.trim().toLowerCase();
  const visibleSavedItems = myList.filter(item =>
    (activeTab === 'all' || item.category === activeTab)
      && (!query || item.title.toLowerCase().includes(query))
  );
  const visibleIgnoredItems = ignoredFeedback.filter(item =>
    (activeTab === 'all' || item.category === activeTab)
      && (!query || (resolvedIgnoredItems[item.mediaId]?.title || item.title || item.mediaId).toLowerCase().includes(query))
  );
  const visibleCards = activeStatus === 'not_interested'
    ? visibleIgnoredItems.map(item => ({ item: toIgnoredMediaItem(item, resolvedIgnoredItems[item.mediaId]), removable: false, status: undefined }))
    : visibleSavedItems
      .filter(item => item.status === activeStatus)
      .map(item => ({ item: toSavedMediaItem(item), removable: true, status: item.status }));

  const statusTabs: { id: ListSection; label: string; count: number }[] = [
    {
      id: 'want_to_try',
      label: activeTab === 'game' ? 'To Play' : activeTab === 'all' ? 'Want to Try' : 'To Watch',
      count: visibleSavedItems.filter(item => item.status === 'want_to_try').length,
    },
    {
      id: 'in_progress',
      label: activeTab === 'game' ? 'Playing' : activeTab === 'all' ? 'In Progress' : 'Watching',
      count: visibleSavedItems.filter(item => item.status === 'in_progress').length,
    },
    { id: 'completed', label: 'Completed', count: visibleSavedItems.filter(item => item.status === 'completed').length },
    { id: 'dropped', label: 'Dropped', count: visibleSavedItems.filter(item => item.status === 'dropped').length },
    { id: 'not_interested', label: "Don't Like", count: visibleIgnoredItems.length },
  ];

  if (!hydrated) {
    return (
      <div className="flex min-h-screen flex-col bg-[#0B0D11] font-sans text-zinc-100" suppressHydrationWarning>
        <div className="flex flex-1 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#BE123C] border-t-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0D11] font-sans text-zinc-100 selection:bg-[#BE123C] selection:text-white" suppressHydrationWarning>
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <div className="w-full border-b border-zinc-800/60 bg-[#0F1218]/90">
        <div className="mx-auto flex max-w-[1760px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all' as const, label: 'All' },
                { id: 'game' as const, label: CATEGORY_LABELS.game },
                { id: 'anime' as const, label: CATEGORY_LABELS.anime },
                { id: 'movie' as const, label: CATEGORY_LABELS.movie },
                { id: 'tv' as const, label: CATEGORY_LABELS.tv },
              ].map(tab => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-pressed={isActive}
                    className={`rounded-full px-4 py-1 text-xs font-semibold transition-all ${isActive
                      ? 'bg-[#BE123C] text-white shadow-sm shadow-rose-950'
                      : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {statusTabs.map(tab => {
                const isActive = activeStatus === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveStatus(tab.id)}
                    aria-pressed={isActive}
                    className={`rounded-full border px-4 py-1 text-xs font-semibold transition-all ${isActive
                      ? 'border-rose-700 bg-rose-700 text-white shadow-sm shadow-rose-950'
                      : 'border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                    }`}
                  >
                    {tab.label} <span className="ml-1 opacity-70">{tab.count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <span className="shrink-0 text-right text-xs font-medium text-zinc-400">
            {myList.length} Saved · {ignoredFeedback.length} Ignored
          </span>
        </div>
      </div>

      <main className="mx-auto w-full max-w-[1760px] flex-1 px-4 py-8 sm:px-6">
        {visibleCards.length === 0 ? (
          <div className="space-y-3 py-28 text-center">
            <h2 className="text-base font-bold text-white">{query ? 'No titles found' : myList.length || ignoredFeedback.length ? 'No titles in this section yet' : 'Your list is empty'}</h2>
            <p className="mx-auto max-w-sm text-xs text-zinc-400">
              {query
                ? 'Try a different search.'
                : myList.length || ignoredFeedback.length
                  ? 'Choose another status or category to see more titles.'
                  : 'Explore movies, TV shows, anime, and games. Save titles or mark them as not interested to organize them here.'}
            </p>
            {!query && myList.length === 0 && ignoredFeedback.length === 0 && (
              <div className="pt-2">
                <Link href="/discover" className="rounded-xl bg-[#BE123C] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-rose-950 transition-colors hover:bg-rose-700">
                  Browse Discover
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 2xl:grid-cols-8">
            {visibleCards.map(({ item, removable, status }) => (
              <WatchtowrCard
                key={`${removable ? 'saved' : 'ignored'}-${item.id}`}
                item={item}
                variant="mylist"
                onRemoveFromMyList={removable ? handleRemove : undefined}
                onUpdateMyListStatus={removable ? handleUpdateStatus : undefined}
                myListStatus={status}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
