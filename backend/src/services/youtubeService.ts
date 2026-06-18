import { env, features } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import type { ImportedSong } from '../dtos/import.dto.js';

const YOUTUBE_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'music.youtube.com'];

export function extractYouTubeVideoId(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    if (!YOUTUBE_HOSTS.includes(url.hostname)) return null;
    if (url.hostname === 'youtu.be') {
      return url.pathname.slice(1).split('/')[0] || null;
    }
    if (url.pathname === '/watch') {
      return url.searchParams.get('v');
    }
    if (url.pathname.startsWith('/shorts/')) {
      return url.pathname.split('/')[2] || null;
    }
    if (url.pathname.startsWith('/embed/')) {
      return url.pathname.split('/')[2] || null;
    }
    return null;
  } catch {
    return null;
  }
}

function parseIsoDuration(iso: string): number {
  const m = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!m) return 0;
  const hours = Number(m[1] ?? 0);
  const mins = Number(m[2] ?? 0);
  const secs = Number(m[3] ?? 0);
  return hours * 3600 + mins * 60 + secs;
}

interface YouTubeVideoApiItem {
  snippet: { title: string; channelTitle: string; thumbnails: Record<string, { url: string }> };
  contentDetails: { duration: string };
}

async function importViaDataApi(videoId: string, sourceUrl: string): Promise<ImportedSong> {
  const url = new URL('https://www.googleapis.com/youtube/v3/videos');
  url.searchParams.set('id', videoId);
  url.searchParams.set('part', 'snippet,contentDetails');
  url.searchParams.set('key', env.YOUTUBE_API_KEY);

  const res = await fetch(url);
  if (!res.ok) {
    throw AppError.badRequest(`YouTube API error (${res.status})`);
  }
  const data = (await res.json()) as { items?: YouTubeVideoApiItem[] };
  const item = data.items?.[0];
  if (!item) throw AppError.notFound('YouTube video not found');

  const thumb =
    item.snippet.thumbnails.maxres?.url ??
    item.snippet.thumbnails.high?.url ??
    item.snippet.thumbnails.medium?.url ??
    item.snippet.thumbnails.default?.url ??
    null;

  return {
    title: item.snippet.title,
    artist: item.snippet.channelTitle,
    album: null,
    duration: parseIsoDuration(item.contentDetails.duration) || null,
    thumbnailUrl: thumb,
    externalId: videoId,
    sourceUrl,
    sourceType: 'youtube',
  };
}

interface OEmbedResponse {
  title: string;
  author_name?: string;
  thumbnail_url?: string;
}

async function importViaOEmbed(videoId: string, sourceUrl: string): Promise<ImportedSong> {
  const oembed = new URL('https://www.youtube.com/oembed');
  oembed.searchParams.set('url', `https://www.youtube.com/watch?v=${videoId}`);
  oembed.searchParams.set('format', 'json');

  const res = await fetch(oembed);
  if (!res.ok) {
    throw AppError.badRequest(`YouTube oEmbed error (${res.status}). Video may be private or removed.`);
  }
  const data = (await res.json()) as OEmbedResponse;

  return {
    title: data.title,
    artist: data.author_name ?? 'Unknown',
    album: null,
    duration: null,
    thumbnailUrl: data.thumbnail_url ?? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    externalId: videoId,
    sourceUrl,
    sourceType: 'youtube',
  };
}

export async function importFromYouTube(rawUrl: string): Promise<ImportedSong> {
  const videoId = extractYouTubeVideoId(rawUrl);
  if (!videoId) {
    throw AppError.badRequest('Could not parse YouTube video id from URL');
  }
  const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;
  return features.youtubeApi
    ? importViaDataApi(videoId, canonicalUrl)
    : importViaOEmbed(videoId, canonicalUrl);
}
