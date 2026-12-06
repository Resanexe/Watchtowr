import type { MediaItem } from '@/types';

const ADULT_CONTENT_PATTERN = /(?:\bhentai\b|\becchi\b|\bnsfw\b|\bporn(?:ographic)?\b|\berotica?\b|\bnude\b|\bnudity\b|\buncensored\b|\badult\s+(?:only|content|animation|game|video)\b|\bexplicit(?:\s+(?:sex|sexual|content))?\b|\bsexual\s+content\b)/i;

/** Conservative title-card safety check for clearly adult-labelled catalog entries. */
export function isAdultMedia(item: MediaItem): boolean {
  if (item.adultContent) return true;
  const metadata = [item.title, item.originalTitle, ...item.genres, ...(item.genreTags || [])]
    .filter(Boolean)
    .join(' ');
  return ADULT_CONTENT_PATTERN.test(metadata);
}
