import { env, features } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../lib/logger.js';
import type { ImportedSong } from '../dtos/import.dto.js';

const SPOTIFY_HOSTS = ['open.spotify.com', 'spotify.com'];

export function extractSpotifyTrackId(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    if (!SPOTIFY_HOSTS.includes(url.hostname)) return null;
    // /track/{id} or /intl-en/track/{id}
    const parts = url.pathname.split('/').filter(Boolean);
    const trackIdx = parts.indexOf('track');
    if (trackIdx === -1 || trackIdx === parts.length - 1) return null;
    const id = parts[trackIdx + 1];
    return /^[A-Za-z0-9]+$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

interface CachedToken {
  token: string;
  expiresAt: number;
}
let tokenCache: CachedToken | null = null;

async function getAccessToken(): Promise<string> {
  if (tokenCache && tokenCache.expiresAt > Date.now() + 30_000) {
    return tokenCache.token;
  }

  const creds = Buffer.from(
    `${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`,
    'utf-8',
  ).toString('base64');

  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${creds}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (!res.ok) {
    throw AppError.badRequest(`Spotify auth failed (${res.status})`);
  }

  const json = (await res.json()) as { access_token: string; expires_in: number };
  tokenCache = {
    token: json.access_token,
    expiresAt: Date.now() + json.expires_in * 1000,
  };
  return json.access_token;
}

interface SpotifyTrack {
  name: string;
  duration_ms: number;
  artists: { name: string }[];
  album: { name: string; images: { url: string }[] };
  external_urls: { spotify?: string };
}

async function importViaWebApi(trackId: string, sourceUrl: string): Promise<ImportedSong> {
  const token = await getAccessToken();
  const res = await fetch(`https://api.spotify.com/v1/tracks/${trackId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) throw AppError.notFound('Spotify track not found');
  if (!res.ok) throw AppError.badRequest(`Spotify API error (${res.status})`);

  const track = (await res.json()) as SpotifyTrack;
  const thumb = track.album.images.find((i) => i.url)?.url ?? null;

  return {
    title: track.name,
    artist: track.artists.map((a) => a.name).join(', '),
    album: track.album.name,
    duration: Math.round(track.duration_ms / 1000),
    thumbnailUrl: thumb,
    externalId: trackId,
    sourceUrl: track.external_urls.spotify ?? sourceUrl,
    sourceType: 'spotify',
  };
}

interface SpotifyOEmbed {
  title: string;
  thumbnail_url?: string;
  author_name?: string;
}

async function importViaOEmbed(trackId: string, sourceUrl: string): Promise<ImportedSong> {
  const oembed = new URL('https://open.spotify.com/oembed');
  oembed.searchParams.set('url', sourceUrl);

  const res = await fetch(oembed);
  if (!res.ok) {
    throw AppError.badRequest(`Spotify oEmbed error (${res.status}).`);
  }
  const data = (await res.json()) as SpotifyOEmbed;

  return {
    title: data.title,
    artist: data.author_name ?? 'Unknown',
    album: null,
    duration: null,
    thumbnailUrl: data.thumbnail_url ?? null,
    externalId: trackId,
    sourceUrl,
    sourceType: 'spotify',
  };
}

export async function importFromSpotify(rawUrl: string): Promise<ImportedSong> {
  const trackId = extractSpotifyTrackId(rawUrl);
  if (!trackId) {
    throw AppError.badRequest('Could not parse Spotify track id from URL');
  }
  if (!features.spotify) {
    return importViaOEmbed(trackId, rawUrl).catch((err) => {
      logger.warn({ err }, 'Spotify oEmbed failed');
      throw err;
    });
  }
  try {
    return await importViaWebApi(trackId, rawUrl);
  } catch (err) {
    logger.warn({ err }, 'Spotify Web API failed — falling back to oEmbed');
    return importViaOEmbed(trackId, rawUrl);
  }
}
