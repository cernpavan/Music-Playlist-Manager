import { useEffect, useState, type FormEvent } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { playlistSchema } from '../lib/validation';
import type { Playlist } from '../types';

interface Props {
  open: boolean;
  initial?: Pick<Playlist, 'name' | 'description'> | null;
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (values: { name: string; description?: string }) => void;
}

const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

export function PlaylistFormModal({
  open,
  initial,
  submitting,
  onClose,
  onSubmit,
}: Props) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<{ name?: string; description?: string }>({});

  useEffect(() => {
    if (open) {
      setName(initial?.name ?? '');
      setDescription(initial?.description ?? '');
      setErrors({});
    }
  }, [open, initial]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = playlistSchema.safeParse({ name, description });
    if (!parsed.success) {
      const fieldErrors: { name?: string; description?: string } = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as 'name' | 'description';
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    onSubmit({ name: parsed.data.name, description: parsed.data.description });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit playlist' : 'Create a new playlist'}
      description={
        initial
          ? 'Update the name or description of this playlist.'
          : 'Give your playlist a name. You can add songs right after.'
      }
      eyebrow={initial ? 'Edit' : 'New'}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="playlist-name"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Name
          </label>
          <input
            id="playlist-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            maxLength={100}
            className={inputCls}
            placeholder="Morning Coffee & Code"
            required
          />
          {errors.name && (
            <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="playlist-desc"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Description{' '}
            <span className="font-normal text-slate-400 dark:text-slate-500">
              (optional)
            </span>
          </label>
          <textarea
            id="playlist-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Chillhop and lo-fi for deep work sessions"
            className={`${inputCls} resize-none`}
          />
          {errors.description && (
            <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.description}
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" shimmer disabled={submitting}>
            {submitting ? 'Saving…' : initial ? 'Save changes' : 'Create playlist'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
