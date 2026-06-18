import { useEffect, useState, type FormEvent } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { songSchema } from '../lib/validation';
import { parseDurationInput } from '../lib/format';
import type { Song } from '../types';

interface FormValues {
  title: string;
  artist: string;
  genre?: string;
  duration: number;
}

interface Props {
  open: boolean;
  initial?: Pick<Song, 'title' | 'artist' | 'genre' | 'duration'> | null;
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (values: FormValues) => void;
}

function durationToInput(seconds: number | undefined): string {
  if (!seconds || seconds <= 0) return '';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

const labelCls =
  'mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300';

const errorCls = 'mt-1.5 text-xs font-medium text-red-600 dark:text-red-400';

export function SongFormModal({ open, initial, submitting, onClose, onSubmit }: Props) {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [genre, setGenre] = useState('');
  const [duration, setDuration] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});

  useEffect(() => {
    if (open) {
      setTitle(initial?.title ?? '');
      setArtist(initial?.artist ?? '');
      setGenre(initial?.genre ?? '');
      setDuration(durationToInput(initial?.duration));
      setErrors({});
    }
  }, [open, initial]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const seconds = parseDurationInput(duration);
    if (seconds == null) {
      setErrors({ duration: 'Enter as M:SS (e.g. 3:45) or seconds' });
      return;
    }
    const parsed = songSchema.safeParse({ title, artist, genre, duration: seconds });
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof FormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FormValues;
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    onSubmit({
      title: parsed.data.title,
      artist: parsed.data.artist,
      genre: parsed.data.genre,
      duration: parsed.data.duration,
    });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit song' : 'Add a song'}
      description={
        initial
          ? 'Update the details for this song.'
          : 'Add a song to this playlist manually.'
      }
      eyebrow={initial ? 'Edit' : 'New'}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label htmlFor="song-title" className={labelCls}>
            Title
          </label>
          <input
            id="song-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
            maxLength={200}
            className={inputCls}
            placeholder="Late Night Café"
            required
          />
          {errors.title && <p className={errorCls}>{errors.title}</p>}
        </div>

        <div>
          <label htmlFor="song-artist" className={labelCls}>
            Artist
          </label>
          <input
            id="song-artist"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            maxLength={200}
            className={inputCls}
            placeholder="Nujabes"
            required
          />
          {errors.artist && <p className={errorCls}>{errors.artist}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="song-genre" className={labelCls}>
              Genre{' '}
              <span className="font-normal text-slate-400 dark:text-slate-500">
                (optional)
              </span>
            </label>
            <input
              id="song-genre"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              maxLength={50}
              placeholder="Pop, Rock…"
              className={inputCls}
            />
            {errors.genre && <p className={errorCls}>{errors.genre}</p>}
          </div>
          <div>
            <label htmlFor="song-duration" className={labelCls}>
              Duration
            </label>
            <input
              id="song-duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="3:45"
              inputMode="text"
              className={inputCls}
              required
            />
            {errors.duration && <p className={errorCls}>{errors.duration}</p>}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" shimmer disabled={submitting}>
            {submitting ? 'Saving…' : initial ? 'Save changes' : 'Add song'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
