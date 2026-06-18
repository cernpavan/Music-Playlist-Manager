import { useEffect, useState, type FormEvent } from 'react';
import clsx from 'clsx';
import { Loader2, Music, Pencil, Youtube } from 'lucide-react';
import toast from 'react-hot-toast';
import { Modal } from './Modal';
import { Button } from './Button';
import { songSchema } from '../lib/validation';
import { parseDurationInput, formatDuration } from '../lib/format';
import { importService, type ImportedSong } from '../services/importService';
import type { NewSong, SourceType } from '../types';

type Tab = 'manual' | 'youtube' | 'spotify';

interface Props {
  open: boolean;
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (values: NewSong) => Promise<void> | void;
}

const TABS: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
  { id: 'manual', label: 'Manual', icon: <Pencil className="h-3.5 w-3.5" /> },
  { id: 'youtube', label: 'YouTube', icon: <Youtube className="h-3.5 w-3.5" /> },
];

const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

const labelCls =
  'mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300';

export function ImportSongModal({ open, submitting, onClose, onSubmit }: Props) {
  const [tab, setTab] = useState<Tab>('manual');

  // Manual form state
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [genre, setGenre] = useState('');
  const [duration, setDuration] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // URL import state
  const [importUrl, setImportUrl] = useState('');
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState<ImportedSong | null>(null);
  const [manualDuration, setManualDuration] = useState('');
  const [manualGenre, setManualGenre] = useState('');

  useEffect(() => {
    if (open) {
      setTab('manual');
      setTitle('');
      setArtist('');
      setGenre('');
      setDuration('');
      setErrors({});
      setImportUrl('');
      setImported(null);
      setManualDuration('');
      setManualGenre('');
    }
  }, [open]);

  function handleManualSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const seconds = parseDurationInput(duration);
    if (seconds == null) {
      setErrors({ duration: 'Enter as M:SS (e.g. 3:45) or seconds' });
      return;
    }
    const parsed = songSchema.safeParse({ title, artist, genre, duration: seconds });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as string;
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
      sourceType: 'manual' as SourceType,
    });
  }

  async function handleFetchPreview() {
    if (!importUrl.trim()) {
      toast.error('Paste a URL first');
      return;
    }
    setImporting(true);
    setImported(null);
    try {
      const result =
        tab === 'youtube'
          ? await importService.youtube(importUrl.trim())
          : await importService.spotify(importUrl.trim());
      setImported(result);
      if (result.duration == null) {
        toast('Duration not available — please enter it before adding', { icon: '⏱️' });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setImporting(false);
    }
  }

  async function handleImportSubmit() {
    if (!imported) return;
    const finalDuration =
      imported.duration ?? parseDurationInput(manualDuration);
    if (finalDuration == null || finalDuration <= 0) {
      toast.error('Duration is required');
      return;
    }
    await onSubmit({
      title: imported.title,
      artist: imported.artist,
      genre: manualGenre.trim() || undefined,
      duration: finalDuration,
      sourceType: imported.sourceType,
      sourceUrl: imported.sourceUrl,
      thumbnailUrl: imported.thumbnailUrl ?? undefined,
      album: imported.album ?? undefined,
      externalId: imported.externalId,
    });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a song"
      description="Add manually or paste a YouTube URL — we'll fetch the details."
      eyebrow="New"
    >
      <div
        role="tablist"
        className="mb-5 inline-flex w-full rounded-xl bg-slate-100 p-1 dark:bg-slate-800/60"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={clsx(
              'flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all',
              tab === t.id
                ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/5 dark:bg-slate-900 dark:text-slate-100 dark:ring-white/10'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
            )}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'manual' ? (
        <form onSubmit={handleManualSubmit} className="space-y-5" noValidate>
          <Field
            label="Title"
            id="m-title"
            value={title}
            onChange={setTitle}
            error={errors.title}
            autoFocus
            maxLength={200}
            placeholder="Late Night Café"
            required
          />
          <Field
            label="Artist"
            id="m-artist"
            value={artist}
            onChange={setArtist}
            error={errors.artist}
            maxLength={200}
            placeholder="Nujabes"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Genre"
              optional
              id="m-genre"
              value={genre}
              onChange={setGenre}
              error={errors.genre}
              maxLength={50}
              placeholder="Pop, Rock…"
            />
            <Field
              label="Duration"
              id="m-duration"
              value={duration}
              onChange={setDuration}
              error={errors.duration}
              placeholder="3:45"
              required
            />
          </div>
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" shimmer disabled={submitting}>
              {submitting ? 'Saving…' : 'Add song'}
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          <div>
            <label htmlFor="import-url" className={labelCls}>
              {tab === 'youtube' ? 'YouTube URL' : 'Spotify track URL'}
            </label>
            <div className="flex gap-2">
              <input
                id="import-url"
                value={importUrl}
                onChange={(e) => setImportUrl(e.target.value)}
                placeholder={
                  tab === 'youtube'
                    ? 'https://youtube.com/watch?v=…'
                    : 'https://open.spotify.com/track/…'
                }
                className={inputCls}
                autoFocus
              />
              <Button onClick={handleFetchPreview} disabled={importing}>
                {importing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Fetch'}
              </Button>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              We&apos;ll fetch the title, thumbnail
              {tab === 'spotify' ? ', album,' : ''} and (when available) duration.
            </p>
          </div>

          {imported && (
            <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4 ring-1 ring-slate-900/5 dark:border-slate-700/80 dark:from-slate-800/60 dark:to-slate-900 dark:ring-white/5">
              <div className="flex gap-3">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-200 ring-1 ring-slate-900/5 dark:bg-slate-700 dark:ring-white/5">
                  {imported.thumbnailUrl ? (
                    <img
                      src={imported.thumbnailUrl}
                      alt=""
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-slate-400">
                      <Music className="h-5 w-5" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">
                    {imported.title}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {imported.artist}
                    {imported.album && (
                      <span className="ml-1 text-slate-400 dark:text-slate-500">
                        · {imported.album}
                      </span>
                    )}
                  </p>
                  {imported.duration != null ? (
                    <p className="mt-1 text-xs font-medium tabular-nums text-slate-600 dark:text-slate-300">
                      {formatDuration(imported.duration)}
                    </p>
                  ) : (
                    <p className="mt-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                      Duration not available — please enter below.
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <Field
                  label="Genre"
                  optional
                  id="import-genre"
                  value={manualGenre}
                  onChange={setManualGenre}
                  placeholder="Pop, Rock…"
                  maxLength={50}
                />
                {imported.duration == null && (
                  <Field
                    label="Duration"
                    id="import-duration"
                    value={manualDuration}
                    onChange={setManualDuration}
                    placeholder="3:45"
                    required
                  />
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button
              onClick={handleImportSubmit}
              shimmer
              disabled={!imported || submitting}
            >
              {submitting ? 'Saving…' : 'Add to playlist'}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

interface FieldProps {
  label: string;
  optional?: boolean;
  id: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
  maxLength?: number;
  autoFocus?: boolean;
  required?: boolean;
}

function Field({
  label,
  optional,
  id,
  value,
  onChange,
  error,
  placeholder,
  maxLength,
  autoFocus,
  required,
}: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>
        {label}{' '}
        {optional && (
          <span className="font-normal text-slate-400 dark:text-slate-500">
            (optional)
          </span>
        )}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        autoFocus={autoFocus}
        required={required}
        className={inputCls}
      />
      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
