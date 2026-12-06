'use client';

import {
  GUEST_USER,
  REGISTERED_DEMO_USER,
  STORAGE_KEYS,
  getStoredFeedback,
  getStoredMyList,
  getStoredPreferences,
  getStoredReviews,
  getStoredSession,
  normalizePreferences,
  normalizeSession,
  saveStoredPreferences,
  saveStoredSession,
} from '@/lib/storage';
import { notifyStoredValueChanged } from '@/lib/use-stored-value';
import { createClient } from '@/lib/supabase/client';
import type { FeedbackType, MyListItem, MediaCategory, PresetMood, UserFeedback, UserReview } from '@/types';

type DbMyList = {
  media_id: string; category: MediaCategory; title: string; poster_url: string;
  external_rating: number | null; status: MyListItem['status']; added_at: string; updated_at: string;
};
type DbReview = {
  id: string; client_review_id: string;
  media_id: string; category: MediaCategory; title: string; rating: number;
  genres: string[]; review_text: string | null; created_at: string; updated_at: string;
};
type DbFeedback = {
  media_id: string; category: MediaCategory; feedback_type: FeedbackType;
  reason_genres: string[]; title: string | null; poster_url: string | null; created_at: string;
};
type DbPreferences = {
  preferred_categories: MediaCategory[]; preferred_genres: string[]; disliked_genres: string[];
  preferred_moods: string[]; min_rating: number; max_available_time_minutes: number | null;
  discovery_level: number;
};

const asIso = (value: unknown, fallback: string) => {
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) return fallback;
  return value;
};

function mergeLatest<T>(left: T[], right: T[], keyOf: (item: T) => string, dateOf: (item: T) => string): T[] {
  const merged = new Map<string, T>();
  for (const item of [...left, ...right]) {
    const key = keyOf(item);
    const current = merged.get(key);
    if (!current || dateOf(item).localeCompare(dateOf(current)) >= 0) merged.set(key, item);
  }
  return [...merged.values()];
}

function fromDbList(row: DbMyList): MyListItem {
  return {
    mediaId: row.media_id, category: row.category, title: row.title, posterUrl: row.poster_url,
    externalRating: row.external_rating ?? undefined, status: row.status,
    addedAt: asIso(row.added_at, new Date(0).toISOString()), updatedAt: asIso(row.updated_at, new Date(0).toISOString()),
  };
}
function toDbList(userId: string, item: MyListItem) {
  return {
    user_id: userId, media_id: item.mediaId, category: item.category, title: item.title,
    poster_url: item.posterUrl, external_rating: item.externalRating ?? null, status: item.status,
    added_at: item.addedAt, updated_at: item.updatedAt,
  };
}
function fromDbReview(row: DbReview): UserReview {
  const updatedAt = asIso(row.updated_at, new Date(0).toISOString());
  return {
    id: row.client_review_id, mediaId: row.media_id, category: row.category, title: row.title,
    rating: Number(row.rating), genres: row.genres ?? [], reviewText: row.review_text ?? undefined,
    createdAt: asIso(row.created_at, updatedAt), updatedAt,
  };
}
function toDbReview(userId: string, item: UserReview) {
  return {
    user_id: userId, client_review_id: item.id, media_id: item.mediaId, category: item.category, title: item.title,
    rating: item.rating, genres: item.genres ?? [], review_text: item.reviewText?.trim() || null,
  };
}

async function syncProfileForWrittenReview(userId: string): Promise<void> {
  const session = normalizeSession(getStoredSession());
  const isUntouchedDemo = session.userId === REGISTERED_DEMO_USER.userId
    && session.username === REGISTERED_DEMO_USER.username
    && session.displayName === REGISTERED_DEMO_USER.displayName;
  const isUntouchedGuest = session.userId === GUEST_USER.userId
    && session.username === GUEST_USER.username
    && session.displayName === GUEST_USER.displayName
    && session.bio === GUEST_USER.bio
    && !session.avatarDataUrl
    && !session.avatarUrl;
  if (isUntouchedDemo || isUntouchedGuest) return;

  const supabase = createClient();
  let avatarUrl = session.avatarUrl;
  if (session.avatarDataUrl) {
    const avatarBlob = await (await fetch(session.avatarDataUrl)).blob();
    const { error } = await supabase.storage.from('avatars').upload(`${userId}/profile.jpg`, avatarBlob, {
      contentType: 'image/jpeg', upsert: true,
    });
    if (error) throw error;
    avatarUrl = supabase.storage.from('avatars').getPublicUrl(`${userId}/profile.jpg`).data.publicUrl;
  }
  const username = session.username.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/^_+|_+$/g, '').slice(0, 24);
  const { error } = await supabase.from('profiles').upsert({
    id: userId,
    username: username.length >= 3 ? username : null,
    display_name: session.displayName.trim().slice(0, 40) || 'Watchtowr User',
    bio: session.bio.slice(0, 300),
    avatar_color: session.avatarColor,
    avatar_url: avatarUrl ?? null,
  }, { onConflict: 'id' });
  if (error) throw error;
  saveStoredSession({ ...session, isGuest: false, userId, avatarUrl });
}

/** Save a local rating/review to the signed-in account; guests keep it local until merge. */
export async function syncReviewToAccount(review: UserReview): Promise<boolean> {
  const supabase = createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!user) return false;

  if (review.reviewText?.trim()) await syncProfileForWrittenReview(user.id);
  const { data, error: readError } = await supabase.rpc('get_my_user_reviews');
  if (readError) throw readError;
  const existing = ((data ?? []) as DbReview[]).find(row => row.client_review_id === review.id);
  const dbReview = toDbReview(user.id, review);
  if (existing) {
    const { error } = await supabase.from('user_reviews').update({
      category: dbReview.category,
      title: dbReview.title,
      rating: dbReview.rating,
      genres: dbReview.genres,
      review_text: dbReview.review_text,
    }).eq('id', existing.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('user_reviews').insert(dbReview);
    if (error) throw error;
  }
  return true;
}
function fromDbFeedback(row: DbFeedback): UserFeedback {
  return {
    mediaId: row.media_id, category: row.category, type: row.feedback_type,
    reasonGenres: row.reason_genres ?? [], title: row.title ?? undefined,
    posterUrl: row.poster_url ?? undefined, createdAt: asIso(row.created_at, new Date(0).toISOString()),
  };
}
function toDbFeedback(userId: string, item: UserFeedback) {
  return {
    user_id: userId, media_id: item.mediaId, category: item.category,
    feedback_type: item.type, reason_genres: item.reasonGenres ?? [], title: item.title ?? null,
    poster_url: item.posterUrl ?? null, created_at: item.createdAt,
  };
}

function mergeReviews(local: UserReview[], remote: UserReview[]): UserReview[] {
  const unmatchedRemote = new Set(remote.map(review => review.id));
  const localByMedia = new Map<string, UserReview[]>();
  const remoteByMedia = new Map<string, UserReview[]>();
  for (const review of local) localByMedia.set(review.mediaId, [...(localByMedia.get(review.mediaId) ?? []), review]);
  for (const review of remote) remoteByMedia.set(review.mediaId, [...(remoteByMedia.get(review.mediaId) ?? []), review]);

  const merged: UserReview[] = [];
  for (const localReview of local) {
    let remoteMatch = remote.find(review => review.id === localReview.id);
    if (!remoteMatch) {
      const possible = (remoteByMedia.get(localReview.mediaId) ?? []).filter(review => unmatchedRemote.has(review.id));
      const localGroup = localByMedia.get(localReview.mediaId) ?? [];
      remoteMatch = possible.find(review => review.rating === localReview.rating && review.reviewText === localReview.reviewText);
      if (!remoteMatch && localReview.id.startsWith('rev-') && possible.length === 1 && localGroup.length === 1 && possible[0].id.startsWith('legacy:')) {
        remoteMatch = possible[0];
      }
    }

    if (!remoteMatch) {
      merged.push(localReview);
      continue;
    }
    unmatchedRemote.delete(remoteMatch.id);
    const winner = localReview.updatedAt.localeCompare(remoteMatch.updatedAt) > 0 ? localReview : remoteMatch;
    // Preserve the cloud's stable client ID when reconciling reviews created before this migration.
    merged.push({ ...winner, id: remoteMatch.id });
  }
  for (const remoteReview of remote) if (unmatchedRemote.has(remoteReview.id)) merged.push(remoteReview);
  return mergeLatest([], merged, review => review.id, review => review.updatedAt);
}
function toDbPreferences(userId: string, prefs: ReturnType<typeof normalizePreferences>) {
  return {
    user_id: userId, preferred_categories: prefs.preferredCategories,
    preferred_genres: prefs.preferredGenres, disliked_genres: prefs.dislikedGenres,
    preferred_moods: prefs.preferredMoods, min_rating: prefs.minRating,
    max_available_time_minutes: prefs.maxAvailableTimeMinutes ?? null,
    discovery_level: prefs.discoveryLevel,
  };
}
function fromDbPreferences(row: DbPreferences) {
  return normalizePreferences({
    preferredCategories: row.preferred_categories, preferredGenres: row.preferred_genres,
    dislikedGenres: row.disliked_genres, preferredMoods: row.preferred_moods as PresetMood[],
    minRating: Number(row.min_rating), maxAvailableTimeMinutes: row.max_available_time_minutes ?? undefined,
    discoveryLevel: Number(row.discovery_level),
  });
}

/** Merge this browser's guest data and the signed-in user's cloud data after an explicit user action. */
export async function mergeBrowserWithAccount(): Promise<{ list: number; reviews: number; feedback: number }> {
  const supabase = createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!user) throw new Error('Sign in before merging data with your account.');

  const [cloudList, cloudReviews, cloudFeedback, cloudPrefs, cloudProfile] = await Promise.all([
    supabase.from('my_list').select('*'),
    supabase.rpc('get_my_user_reviews'),
    supabase.from('user_feedback').select('*'),
    supabase.from('user_preferences').select('*').maybeSingle(),
    supabase.from('profiles').select('id,username,display_name,bio,avatar_color,avatar_url').maybeSingle(),
  ]);
  for (const result of [cloudList, cloudReviews, cloudFeedback, cloudPrefs, cloudProfile]) {
    if (result.error) throw result.error;
  }

  const localList = getStoredMyList();
  const localReviews = getStoredReviews();
  const localFeedback = getStoredFeedback();
  const mergedList = mergeLatest(localList, ((cloudList.data ?? []) as DbMyList[]).map(fromDbList), x => x.mediaId, x => x.updatedAt);
  const cloudReviewRows = (cloudReviews.data ?? []) as DbReview[];
  const cloudReviewItems = cloudReviewRows.map(fromDbReview);
  const mergedReviews = mergeReviews(localReviews, cloudReviewItems);
  const mergedFeedback = mergeLatest(localFeedback, ((cloudFeedback.data ?? []) as DbFeedback[]).map(fromDbFeedback), x => `${x.mediaId}:${x.type}`, x => x.createdAt);
  const localPrefs = normalizePreferences(getStoredPreferences());
  const remotePrefs = cloudPrefs.data ? fromDbPreferences(cloudPrefs.data as DbPreferences) : null;
  const localPrefsAreDefaults = JSON.stringify(localPrefs) === JSON.stringify(normalizePreferences(null));
  const prefs = remotePrefs && localPrefsAreDefaults ? remotePrefs : localPrefs;
  const localSession = normalizeSession(getStoredSession());
  const isUntouchedDemo = localSession.userId === REGISTERED_DEMO_USER.userId
    && localSession.username === REGISTERED_DEMO_USER.username
    && localSession.displayName === REGISTERED_DEMO_USER.displayName;
  const cloudProfileData = cloudProfile.data as { username: string | null; display_name: string; bio: string; avatar_color: string; avatar_url: string | null } | null;
  const profileSource = isUntouchedDemo && cloudProfileData
    ? { ...localSession, username: cloudProfileData.username ?? localSession.username, displayName: cloudProfileData.display_name, bio: cloudProfileData.bio, avatarColor: cloudProfileData.avatar_color as typeof localSession.avatarColor, avatarUrl: cloudProfileData.avatar_url ?? undefined }
    : localSession;
  const session = { ...profileSource, isGuest: false, userId: user.id };
  let avatarUrl = session.avatarUrl;
  if (session.avatarDataUrl) {
    const avatarBlob = await (await fetch(session.avatarDataUrl)).blob();
    const { error: uploadError } = await supabase.storage.from('avatars').upload(`${user.id}/profile.jpg`, avatarBlob, {
      contentType: 'image/jpeg', upsert: true,
    });
    if (uploadError) throw uploadError;
    avatarUrl = supabase.storage.from('avatars').getPublicUrl(`${user.id}/profile.jpg`).data.publicUrl;
  }

  const requestedUsername = isUntouchedDemo ? cloudProfileData?.username ?? '' : session.username;
  const username = requestedUsername.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/^_+|_+$/g, '').slice(0, 24);
  const validUsername = username.length >= 3 ? username : null;
  const profileResult = await supabase.from('profiles').upsert({
    id: user.id, username: validUsername, display_name: session.displayName.trim().slice(0, 40) || 'Watchtowr User',
    bio: session.bio.slice(0, 300), avatar_color: session.avatarColor, avatar_url: avatarUrl ?? null,
  }, { onConflict: 'id' });
  if (profileResult.error) throw profileResult.error;

  const writes = await Promise.all([
    supabase.from('user_preferences').upsert(toDbPreferences(user.id, prefs), { onConflict: 'user_id' }),
    mergedList.length ? supabase.from('my_list').upsert(mergedList.map(item => toDbList(user.id, item)), { onConflict: 'user_id,media_id' }) : Promise.resolve({ error: null }),
    mergedFeedback.length ? supabase.from('user_feedback').upsert(mergedFeedback.map(item => toDbFeedback(user.id, item)), { onConflict: 'user_id,media_id,feedback_type' }) : Promise.resolve({ error: null }),
  ]);
  for (const result of writes) if (result.error) throw result.error;

  // user_reviews intentionally grants update access only to editable review fields.
  // PostgREST upsert also attempts to update conflict-key columns, so split inserts and updates.
  const existingReviewsByClientId = new Map(cloudReviewRows.map(review => [review.client_review_id, review]));
  const reviewWrites = await Promise.all(mergedReviews.map(item => {
    const review = toDbReview(user.id, item);
    const editableFields = {
      category: review.category,
      title: review.title,
      rating: review.rating,
      genres: review.genres,
      review_text: review.review_text,
    };
    const existing = existingReviewsByClientId.get(item.id);
    return existing
      ? supabase.from('user_reviews').update(editableFields).eq('id', existing.id)
      : supabase.from('user_reviews').insert(review);
  }));
  for (const result of reviewWrites) if (result.error) throw result.error;

  localStorage.setItem(STORAGE_KEYS.myList, JSON.stringify(mergedList));
  notifyStoredValueChanged(STORAGE_KEYS.myList);
  localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(mergedReviews));
  notifyStoredValueChanged(STORAGE_KEYS.reviews);
  localStorage.setItem(STORAGE_KEYS.feedback, JSON.stringify(mergedFeedback));
  notifyStoredValueChanged(STORAGE_KEYS.feedback);
  saveStoredPreferences(prefs);
  saveStoredSession({ ...session, avatarUrl });

  return { list: mergedList.length, reviews: mergedReviews.length, feedback: mergedFeedback.length };
}
