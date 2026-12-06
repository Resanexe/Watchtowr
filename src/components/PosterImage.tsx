'use client';

import Image from 'next/image';
import { useState } from 'react';

export const POSTER_FALLBACK_SRC = '/images/poster-placeholder.svg';

interface PosterImageProps {
  src?: string | null;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  onImageError?: () => void;
}

export function PosterImage({ src, alt, sizes, className, priority, onImageError }: PosterImageProps) {
  const requestedSrc = src?.trim() || POSTER_FALLBACK_SRC;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const displaySrc = failedSrc === requestedSrc ? POSTER_FALLBACK_SRC : requestedSrc;

  return (
    <Image
      src={displaySrc}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized
      className={className}
      onError={() => {
        onImageError?.();
        if (requestedSrc !== POSTER_FALLBACK_SRC) setFailedSrc(requestedSrc);
      }}
    />
  );
}
