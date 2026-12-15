import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isSafeUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}

export function formatDate(isoOrTimestamp: unknown, locale: 'en' | 'es-MX'): string {
  try {
    let date: Date | null = null;
    if (isoOrTimestamp instanceof Date) {
      date = isoOrTimestamp;
    } else if (typeof isoOrTimestamp === 'string') {
      date = new Date(isoOrTimestamp);
    } else if (
      isoOrTimestamp &&
      typeof isoOrTimestamp === 'object' &&
      'toDate' in isoOrTimestamp &&
      typeof (isoOrTimestamp as { toDate: () => Date }).toDate === 'function'
    ) {
      date = (isoOrTimestamp as { toDate: () => Date }).toDate();
    }
    if (!date || Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(locale === 'es-MX' ? 'es-MX' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}
