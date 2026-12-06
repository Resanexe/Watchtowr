'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Star, MoreVertical, ThumbsDown, ThumbsUp, EyeOff, Check } from 'lucide-react';
import { FeedbackType, MyListStatus } from '@/types';
import { ExtendedMediaItem } from '@/lib/mock-data';
import { addFeedbackSignal, getStoredFeedback, getStoredMyList, togglePreferenceSignal, updateMyListItem } from '@/lib/storage';
import { isAdultMedia } from '@/lib/safe-content';
import { PosterImage } from '@/components/PosterImage';
import { cacheTitleSnapshot } from '@/lib/api-service';

const MY_LIST_STATUS_COLORS: Record<MyListStatus, { row: string; dot: string; check: string }> = {
  want_to_try: { row: 'text-sky-200 hover:bg-sky-500/15', dot: 'bg-sky-400', check: 'text-sky-300' },
  in_progress: { row: 'text-violet-200 hover:bg-violet-500/15', dot: 'bg-violet-400', check: 'text-violet-300' },
  completed: { row: 'text-emerald-200 hover:bg-emerald-500/15', dot: 'bg-emerald-400', check: 'text-emerald-300' },
  dropped: { row: 'text-rose-200 hover:bg-rose-500/15', dot: 'bg-rose-400', check: 'text-rose-300' },
};

interface WatchtowrCardProps {
  item: ExtendedMediaItem;
  variant?: 'vertical' | 'home' | 'horizontal-banner' | 'mylist';
  onRemoveFromMyList?: (id: string) => void;
  onUpdateMyListStatus?: (id: string, status: MyListStatus) => void;
  myListStatus?: MyListStatus;
  showCategoryBadge?: boolean;
  onFeedback?: (id: string, type: FeedbackType, genres: string[], title: string, posterUrl: string) => void;
  onPosterError?: (id: string) => void;
}

export const WatchtowrCard: React.FC<WatchtowrCardProps> = ({
  item,
  variant = 'vertical',
  onRemoveFromMyList,
  onUpdateMyListStatus,
  myListStatus,
  showCategoryBadge = false,
  onFeedback,
  onPosterError,
}) => {
  if (isAdultMedia(item)) return null;
  const durationText = (() => {
    if (item.category === 'game' && item.gamePlaytimeHours) {
      return `${item.gamePlaytimeHours}h Playtime`;
    }
    if (item.category === 'movie' && item.runtimeMinutes) {
      const h = Math.floor(item.runtimeMinutes / 60);
      const m = item.runtimeMinutes % 60;
      return `${h}h ${m < 10 ? '0' : ''}${m}m`;
    }
    if ((item.category === 'tv' || item.category === 'anime') && item.episodeCount) {
      return `${item.episodeCount} Episodes`;
    }
    return '';
  })();

  const genreText = item.genres.slice(0, 2).join(' / ');

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalf = rating - fullStars >= 0.5;

    return (
      <div className="flex items-center gap-1 text-[#FACC15]">
        <div className="flex items-center text-xs">
          {[1, 2, 3, 4, 5].map(starIndex => (
            <Star
              key={starIndex}
              className={`h-3 w-3 ${
                starIndex <= fullStars
                  ? 'fill-[#FACC15] text-[#FACC15]'
                  : starIndex === fullStars + 1 && hasHalf
                  ? 'fill-[#FACC15]/60 text-[#FACC15]'
                  : 'text-zinc-600'
              }`}
            />
          ))}
        </div>
        <span className="text-[11px] font-bold text-[#FACC15] ml-0.5">
          {rating.toFixed(1)}
        </span>
      </div>
    );
  };

  // Horizontal Widescreen Banner Card (Used in Games Trending & Top Rated)
  if (variant === 'horizontal-banner') {
    return (
      <div className="group relative flex flex-col rounded-2xl bg-[#13161F] p-2.5 border border-zinc-800/70 hover:border-zinc-700 transition-all shadow-md">
        <Link href={`/title/${item.id}`} className="block" onClick={() => cacheTitleSnapshot(item)}>
          <div className="relative aspect-[16/7] w-full overflow-hidden rounded-xl bg-zinc-900">
            <PosterImage
              src={item.bannerUrl || item.posterUrl}
              alt={item.title}
              sizes="(max-width: 1024px) 50vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              onImageError={() => onPosterError?.(item.id)}
            />
          </div>
          <div className="mt-2.5">
            <h4 className="font-semibold text-white text-sm truncate group-hover:text-rose-400 transition-colors">
              {item.title}
            </h4>
            <div className="flex items-center justify-between text-[11px] text-zinc-400 mt-1">
              <span className="truncate max-w-[65%]">{genreText}</span>
              {durationText && <span className="shrink-0 text-zinc-400 font-medium">{durationText}</span>}
            </div>
            <div className="mt-1">{renderStars(item.externalRating)}</div>
          </div>
        </Link>
        <QuickActionsMenu item={item} onFeedback={onFeedback} />
      </div>
    );
  }

  // MyList Card Variant (Matching MyList Figma Screenshot)
  if (variant === 'mylist') {
    return (
      <div className="group relative flex flex-col rounded-2xl bg-[#13161F] p-2 border border-zinc-800/70 hover:border-zinc-700 transition-all shadow-md">
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-zinc-900">
          <Link href={`/title/${item.id}`} className="block h-full w-full" onClick={() => cacheTitleSnapshot(item)}>
            <PosterImage
              src={item.posterUrl}
              alt={item.title}
              sizes="(max-width: 768px) 50vw, 20vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </Link>

          {/* Top-left category badge */}
          <div className="absolute top-2 left-2 pointer-events-none">
            <span className="rounded bg-black/85 backdrop-blur-md px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white border border-white/10">
              {item.category === 'tv' ? 'TV SHOW' : item.category.toUpperCase()}
            </span>
          </div>
        </div>

        <QuickActionsMenu
          item={item}
          myListStatus={myListStatus}
          onFeedback={onFeedback}
          onRemoveFromMyList={onRemoveFromMyList}
          onUpdateMyListStatus={onUpdateMyListStatus}
        />

        <div className="mt-2.5 px-0.5">
          <Link href={`/title/${item.id}`} onClick={() => cacheTitleSnapshot(item)}>
            <h4 className="font-semibold text-white text-xs sm:text-sm truncate group-hover:text-rose-400 transition-colors">
              {item.title}
            </h4>
          </Link>
          <div className="flex items-center justify-between text-[11px] text-zinc-400 mt-1">
            <span className="capitalize text-zinc-400">{item.category === 'tv' ? 'TV Show' : item.category}</span>
            <span className="text-[10px] text-zinc-500">User rating</span>
          </div>
          <div className="mt-1">{renderStars(item.externalRating)}</div>
        </div>
      </div>
    );
  }

  // Default Vertical Card (Used on Home & Discover - matching exact Figma style)
  return (
    <div className={`group relative flex w-full flex-col rounded-2xl bg-[#13161F] p-2 border border-zinc-800/70 hover:border-zinc-700 transition-all shadow-md ${variant === 'home' ? 'mx-auto max-w-[175px]' : ''}`}>
      <Link href={`/title/${item.id}`} className="block" onClick={() => cacheTitleSnapshot(item)}>
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-zinc-900">
          <PosterImage
            src={item.posterUrl}
            alt={item.title}
            sizes="(max-width: 768px) 50vw, 20vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            onImageError={variant === 'home' ? () => onPosterError?.(item.id) : undefined}
          />
          {showCategoryBadge && (
            <span className="pointer-events-none absolute left-2 top-2 rounded bg-black/85 px-2 py-1 text-[9px] font-extrabold uppercase tracking-wider text-white ring-1 ring-white/10">
              {item.category === 'tv' ? 'TV SHOW' : item.category}
            </span>
          )}
        </div>
        <div className="mt-2.5 px-0.5">
          <h4 className="font-semibold text-white text-xs sm:text-sm truncate group-hover:text-rose-400 transition-colors">
            {item.title}
          </h4>
          <div className="flex items-center justify-between text-[11px] text-zinc-400 mt-1">
            <span className="truncate max-w-[65%]">{genreText}</span>
            {durationText && <span className="shrink-0 text-zinc-400 font-medium">{durationText}</span>}
          </div>
          <div className="mt-1">{renderStars(item.externalRating)}</div>
        </div>
      </Link>
      <QuickActionsMenu item={item} onFeedback={onFeedback} />
    </div>
  );
};

function QuickActionsMenu({
  item,
  myListStatus,
  onFeedback,
  onRemoveFromMyList,
  onUpdateMyListStatus,
}: {
  item: ExtendedMediaItem;
  myListStatus?: MyListStatus;
  onFeedback?: (id: string, type: FeedbackType, genres: string[], title: string, posterUrl: string) => void;
  onRemoveFromMyList?: (id: string) => void;
  onUpdateMyListStatus?: (id: string, status: MyListStatus) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [savedStatus, setSavedStatus] = useState<MyListStatus | null>(() =>
    myListStatus ?? getStoredMyList().find(entry => entry.mediaId === item.id)?.status ?? null
  );
  const [preference, setPreference] = useState<'liked' | 'disliked' | null>(() => {
    const storedPreference = getStoredFeedback().find(signal =>
      signal.mediaId === item.id && (signal.type === 'liked' || signal.type === 'disliked')
    );
    return storedPreference?.type === 'liked' || storedPreference?.type === 'disliked' ? storedPreference.type : null;
  });
  const menuRef = useRef<HTMLDivElement>(null);
  const genres = [...item.genres, ...(item.genreTags || [])];

  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  const statusLabel = (status: MyListStatus) => {
    if (status === 'want_to_try') return item.category === 'game' ? 'To Play' : 'To Watch';
    if (status === 'in_progress') return item.category === 'game' ? 'Playing' : 'Watching';
    return status === 'completed' ? 'Completed' : 'Dropped';
  };

  const setStatus = (status: MyListStatus) => {
    if (onUpdateMyListStatus) onUpdateMyListStatus(item.id, status);
    else updateMyListItem(item.id, item.category, item.title, item.posterUrl, status, item.externalRating);
    setSavedStatus(status);
    setIsOpen(false);
  };

  const removeFromList = () => {
    if (onRemoveFromMyList) onRemoveFromMyList(item.id);
    else updateMyListItem(item.id, item.category, item.title, item.posterUrl, null, item.externalRating);
    setSavedStatus(null);
    setIsOpen(false);
  };

  const setPreferenceSignal = (type: 'liked' | 'disliked') => {
    const feedback = togglePreferenceSignal(item.id, item.category, type, genres, item.title, item.posterUrl);
    setPreference(feedback.some(signal => signal.mediaId === item.id && signal.type === type) ? type : null);
  };

  const hideTitle = () => {
    if (onFeedback) onFeedback(item.id, 'not_interested', genres, item.title, item.posterUrl);
    else addFeedbackSignal(item.id, item.category, 'not_interested', genres, item.title, item.posterUrl);
    setIsOpen(false);
  };

  return (
    <div ref={menuRef} className="absolute right-3 top-3 z-20">
      <button
        type="button"
        onClick={() => setIsOpen(open => !open)}
        aria-label={`Quick actions for ${item.title}`}
        aria-expanded={isOpen}
        className="flex h-7 w-7 items-center justify-center rounded-full bg-black/80 text-zinc-200 opacity-0 backdrop-blur-md transition-all group-hover:opacity-100 focus:opacity-100 hover:bg-rose-900/90 hover:text-white"
        title="Quick actions"
      >
        <MoreVertical className="h-4 w-4" />
      </button>
      {isOpen && (
        <div className="absolute right-0 top-8 w-52 overflow-hidden rounded-xl border border-zinc-700 bg-[#11141c] p-1 shadow-2xl">
          <p className="px-2.5 pb-1 pt-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">Tune recommendations</p>
          <div className="grid grid-cols-2 gap-1 px-1 pb-1">
            <button type="button" onClick={() => setPreferenceSignal('liked')} className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition-colors ${preference === 'liked' ? 'bg-emerald-500/20 text-emerald-200' : 'text-zinc-300 hover:bg-emerald-500/10 hover:text-emerald-200'}`}>
              <ThumbsUp className="h-3.5 w-3.5" /> Like
            </button>
            <button type="button" onClick={() => setPreferenceSignal('disliked')} className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition-colors ${preference === 'disliked' ? 'bg-rose-500/20 text-rose-200' : 'text-zinc-300 hover:bg-rose-500/10 hover:text-rose-200'}`}>
              <ThumbsDown className="h-3.5 w-3.5" /> Dislike
            </button>
          </div>
          <div className="mx-1 border-t border-zinc-800" />
          <p className="px-2.5 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-zinc-500">MyList</p>
          {(['want_to_try', 'in_progress', 'completed', 'dropped'] as MyListStatus[]).map(status => (
            <button key={status} type="button" onClick={() => setStatus(status)} className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${MY_LIST_STATUS_COLORS[status].row}`}>
              <span className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${MY_LIST_STATUS_COLORS[status].dot}`} />{statusLabel(status)}</span>
              {savedStatus === status && <Check className={`h-3.5 w-3.5 ${MY_LIST_STATUS_COLORS[status].check}`} />}
            </button>
          ))}
          {savedStatus && <button type="button" onClick={removeFromList} className="mt-1 flex w-full items-center rounded-lg border-t border-zinc-800 px-2.5 py-2 text-left text-xs text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white">Remove from MyList</button>}
          <button type="button" onClick={hideTitle} className="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-rose-300 transition-colors hover:bg-rose-950/40"><EyeOff className="h-3.5 w-3.5" />Not interested</button>
        </div>
      )}
    </div>
  );
}
