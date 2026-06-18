import { useMemo, useState } from 'react';
import { Clock, ListMusic, Music2, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Layout } from '../components/Layout';
import { Button } from '../components/Button';
import { PlaylistCardSkeletonGrid } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { PlaylistCard } from '../components/PlaylistCard';
import { PlaylistFormModal } from '../components/PlaylistFormModal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  useCreatePlaylistMutation,
  useDeletePlaylistMutation,
  usePlaylistsQuery,
  useUpdatePlaylistMutation,
} from '../hooks/usePlaylists';
import type { PlaylistWithStats } from '../types';
import { formatDurationLong } from '../lib/format';

export default function Dashboard() {
  const playlistsQuery = usePlaylistsQuery();
  const createMutation = useCreatePlaylistMutation();
  const deleteMutation = useDeletePlaylistMutation();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PlaylistWithStats | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PlaylistWithStats | null>(null);

  const updateMutation = useUpdatePlaylistMutation(editing?.id ?? '');

  const playlists = playlistsQuery.data ?? [];
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const summary = useMemo(() => {
    const totalSongs = playlists.reduce((s, p) => s + p.songCount, 0);
    const totalDuration = playlists.reduce((s, p) => s + p.totalDuration, 0);
    return {
      totalSongs,
      totalDuration,
      count: playlists.length,
    };
  }, [playlists]);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(p: PlaylistWithStats) {
    setEditing(p);
    setFormOpen(true);
  }

  async function handleSubmit(values: { name: string; description?: string }) {
    try {
      if (editing) {
        await updateMutation.mutateAsync(values);
      } else {
        await createMutation.mutateAsync(values);
      }
      setFormOpen(false);
      setEditing(null);
    } catch {
      // toast handled inside mutation
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      // toast handled inside mutation
    }
  }

  return (
    <Layout>
      {/* Page hero */}
      <section className="mb-10">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-violet-600 dark:text-violet-400">
          Your library
        </p>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-50">
              My Playlists
            </h1>
            <p className="mt-2 text-[15px] text-slate-600 dark:text-slate-400">
              {playlists.length > 0
                ? `${summary.count} ${summary.count === 1 ? 'playlist' : 'playlists'} · ${summary.totalSongs} ${summary.totalSongs === 1 ? 'song' : 'songs'} · ${formatDurationLong(summary.totalDuration)}`
                : 'Create your first playlist to get started.'}
            </p>
          </div>
          <Button shimmer onClick={openCreate} size="md">
            <Plus className="h-4 w-4" />
            New playlist
          </Button>
        </div>

        {/* Stat strip */}
        {playlists.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-7 grid grid-cols-3 gap-3"
          >
            <StatTile
              icon={<ListMusic className="h-4 w-4" />}
              label="Playlists"
              value={summary.count.toString()}
            />
            <StatTile
              icon={<Music2 className="h-4 w-4" />}
              label="Total songs"
              value={summary.totalSongs.toString()}
            />
            <StatTile
              icon={<Clock className="h-4 w-4" />}
              label="Listening time"
              value={formatDurationLong(summary.totalDuration)}
            />
          </motion.div>
        )}
      </section>

      {playlistsQuery.isLoading ? (
        <PlaylistCardSkeletonGrid count={6} />
      ) : playlistsQuery.isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {playlistsQuery.error instanceof Error
            ? playlistsQuery.error.message
            : 'Failed to load playlists'}
          <button
            type="button"
            onClick={() => playlistsQuery.refetch()}
            className="ml-2 font-semibold underline hover:text-red-900 dark:hover:text-red-200"
          >
            Retry
          </button>
        </div>
      ) : playlists.length === 0 ? (
        <EmptyState
          icon={ListMusic}
          title="No playlists yet"
          description="Create your first playlist and start adding songs from YouTube or manually."
          action={
            <Button shimmer onClick={openCreate}>
              <Plus className="h-4 w-4" />
              New playlist
            </Button>
          }
        />
      ) : (
        <motion.div
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.05 } },
          }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence initial={false}>
            {playlists.map((p) => (
              <motion.div
                key={p.id}
                layout
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  show: { opacity: 1, y: 0 },
                }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.28, ease: [0.25, 1, 0.5, 1] }}
              >
                <PlaylistCard
                  playlist={p}
                  onEdit={openEdit}
                  onDelete={(target) => setDeleteTarget(target)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <PlaylistFormModal
        open={formOpen}
        initial={editing}
        submitting={isSubmitting}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deleteTarget != null}
        title="Delete playlist?"
        message={`"${deleteTarget?.name ?? ''}" and all its songs will be permanently removed.`}
        confirmLabel="Delete"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Layout>
  );
}

function StatTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 ring-1 ring-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:ring-white/5">
      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <span className="text-violet-500 dark:text-violet-400">{icon}</span>
        {label}
      </div>
      <div className="mt-1 truncate text-lg font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-50">
        {value}
      </div>
    </div>
  );
}
