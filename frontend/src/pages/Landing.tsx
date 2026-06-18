import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Clock,
  Filter,
  ListMusic,
  Moon,
  Music2,
  Play,
  Search,
  Shield,
  Sparkles,
  Youtube,
  Zap,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useAuthModal } from '../lib/authModal';
import { Button } from '../components/Button';
import { ThemeToggle } from '../components/ThemeToggle';
import { LogoMark } from '../components/LogoMark';
import { SectionHeader } from '../components/SectionHeader';
import { GradientBlob } from '../components/GradientBlob';
import { formatDurationLong } from '../lib/format';

const FEATURES = [
  {
    icon: ListMusic,
    title: 'Multi-source ingestion',
    description:
      'Add songs manually or paste a YouTube URL — we pull title, channel, and thumbnail automatically.',
  },
  {
    icon: BarChart3,
    title: 'Playlist insights',
    description:
      'Total duration, top artists, genre distribution, source breakdown, and recently added — at a glance.',
  },
  {
    icon: Search,
    title: 'Fast search',
    description: 'Search any playlist by title, artist, or genre in milliseconds. No reloads.',
  },
  {
    icon: Filter,
    title: 'Smart filters',
    description: 'Filter by genre or source type to surface exactly what you want.',
  },
  {
    icon: Moon,
    title: 'Light & dark',
    description: 'Calm, premium light theme by default. Dark mode for late-night sessions.',
  },
  {
    icon: Shield,
    title: 'Private by default',
    description:
      'Row-level security plus JWT-verified APIs. Your playlists are yours alone.',
  },
];

interface SamplePlaylist {
  name: string;
  description: string;
  songCount: number;
  totalDuration: number;
  topGenre: string;
}

const SAMPLE_PLAYLISTS: SamplePlaylist[] = [
  {
    name: 'Morning Coffee & Code',
    description: 'Chillhop and lo-fi for deep work sessions',
    songCount: 24,
    totalDuration: 5460,
    topGenre: 'Chillhop',
  },
  {
    name: 'Friday Night Drive',
    description: 'Synthwave bangers for the open road',
    songCount: 18,
    totalDuration: 4320,
    topGenre: 'Synthwave',
  },
  {
    name: 'Gym Push',
    description: '45-minute high-energy workout queue',
    songCount: 12,
    totalDuration: 2700,
    topGenre: 'Electronic',
  },
];

export default function Landing() {
  const { session, loading, signOut } = useAuth();
  const { open: openAuth } = useAuthModal();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && session) {
      navigate('/dashboard', { replace: true });
    }
  }, [session, loading, navigate]);

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* ─── Header ─── */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl dark:border-slate-800/60 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5 sm:px-8">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded-lg outline-none"
          >
            <LogoMark size="md" />
          </button>
          <nav className="hidden items-center gap-7 text-sm text-slate-600 dark:text-slate-400 md:flex">
            <a href="#features" className="transition-colors hover:text-slate-900 dark:hover:text-slate-100">
              Features
            </a>
            <a href="#preview" className="transition-colors hover:text-slate-900 dark:hover:text-slate-100">
              Preview
            </a>
            <a href="#youtube" className="transition-colors hover:text-slate-900 dark:hover:text-slate-100">
              YouTube import
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {session ? (
              <>
                <Button variant="secondary" onClick={() => navigate('/dashboard')}>
                  Dashboard
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => signOut().catch(() => undefined)}
                  className="hidden sm:inline-flex"
                >
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  onClick={() => openAuth({ tab: 'signin' })}
                  className="hidden sm:inline-flex"
                >
                  Sign in
                </Button>
                <Button shimmer onClick={() => openAuth({ tab: 'signup' })}>
                  Get started
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ─── Hero ─── */}
      <section className="relative isolate overflow-hidden">
        <div className="mesh-bg" aria-hidden="true" />
        <div
          className="dot-grid absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
          aria-hidden="true"
        />

        <div className="mx-auto grid max-w-7xl gap-14 px-6 pb-24 pt-20 sm:px-8 sm:pt-28 lg:grid-cols-12 lg:gap-10">
          {/* Copy */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200"
            >
              <span className="grid h-4 w-4 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white">
                <Sparkles className="h-2.5 w-2.5" />
              </span>
              <span>New — YouTube auto-import with thumbnails</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05, ease: [0.25, 1, 0.5, 1] }}
              className="mt-6 text-balance text-5xl font-semibold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl lg:text-7xl dark:text-slate-50"
            >
              Your music collection,{' '}
              <span className="bg-gradient-to-br from-violet-600 via-fuchsia-500 to-rose-500 bg-clip-text text-transparent">
                organised beautifully.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-slate-600 dark:text-slate-400"
            >
              Build playlists from manual entries or YouTube URLs. Search, filter, and
              analyse your library — fast, private, and gorgeous in light or dark mode.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              {session ? (
                <Button size="lg" shimmer onClick={() => navigate('/dashboard')}>
                  <Zap className="h-4 w-4" />
                  Open dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <>
                  <Button size="lg" shimmer onClick={() => openAuth({ tab: 'signup' })}>
                    Start building — free
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    size="lg"
                    variant="secondary"
                    onClick={() => openAuth({ tab: 'signin' })}
                  >
                    Sign in
                  </Button>
                </>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.32 }}
              className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-500"
            >
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                No credit card
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                Email-confirmed signup
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                Private by default
              </span>
            </motion.div>
          </div>

          {/* Floating mock card */}
          <div className="relative lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 24, rotate: -2 }}
              animate={{ opacity: 1, y: 0, rotate: -2 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.25, 1, 0.5, 1] }}
              className="float-slow relative mx-auto max-w-md"
            >
              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_30px_60px_-20px_rgb(15_23_42/0.25),0_8px_24px_-8px_rgb(15_23_42/0.1)] ring-1 ring-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:ring-white/5">
                <GradientBlob seed="hero-mock" className="h-44 w-full" />
                <div className="mt-4 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-violet-600 dark:text-violet-400">
                      Featured playlist
                    </p>
                    <h3 className="mt-1 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                      Midnight Lo-fi
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAuth({ tab: 'signup' })}
                    className="grid h-10 w-10 place-items-center rounded-full bg-slate-900 text-white shadow-lg shadow-slate-900/20 transition-transform hover:scale-105 dark:bg-white dark:text-slate-900"
                    aria-label="Play preview"
                  >
                    <Play className="h-4 w-4 translate-x-[1px]" fill="currentColor" />
                  </button>
                </div>
                <div className="mt-4 space-y-2">
                  {[
                    { t: 'Late Night Café', a: 'Nujabes', d: '3:42' },
                    { t: 'Aurora', a: 'Tycho', d: '4:18' },
                    { t: 'Drift', a: 'Bonobo', d: '5:07' },
                  ].map((s, i) => (
                    <div
                      key={s.t}
                      className="flex items-center gap-3 rounded-xl px-2 py-1.5 text-sm transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    >
                      <span className="w-4 text-right text-xs tabular-nums text-slate-400">
                        {i + 1}
                      </span>
                      <Music2 className="h-3.5 w-3.5 text-slate-400" />
                      <span className="flex-1 truncate font-medium text-slate-800 dark:text-slate-200">
                        {s.t}
                        <span className="ml-2 font-normal text-slate-500 dark:text-slate-400">
                          {s.a}
                        </span>
                      </span>
                      <span className="text-xs tabular-nums text-slate-400">{s.d}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Floating stat card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5, ease: [0.25, 1, 0.5, 1] }}
              className="float-slower absolute -left-6 -top-4 hidden rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-xl ring-1 ring-slate-900/5 sm:block dark:border-slate-800 dark:bg-slate-900 dark:ring-white/5"
            >
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Total duration
              </p>
              <p className="mt-0.5 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                2h 14m
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.6, ease: [0.25, 1, 0.5, 1] }}
              className="float-slow absolute -bottom-4 -right-2 hidden rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-xl ring-1 ring-slate-900/5 sm:block dark:border-slate-800 dark:bg-slate-900 dark:ring-white/5"
            >
              <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <Clock className="h-3 w-3" />
                Avg song
              </p>
              <p className="mt-0.5 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                3:48
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── Sample playlists ─── */}
      <section id="preview" className="border-t border-slate-200/70 dark:border-slate-800/60">
        <div className="mx-auto max-w-7xl px-6 py-24 sm:px-8">
          <SectionHeader
            eyebrow="A peek inside"
            title="What playlists look like"
            description="These are samples — yours will look just like this, with your own art and analytics."
          />

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SAMPLE_PLAYLISTS.map((p, i) => (
              <motion.button
                key={p.name}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.45, delay: i * 0.07, ease: [0.25, 1, 0.5, 1] }}
                onClick={() =>
                  openAuth({
                    tab: 'signup',
                    reason: 'Sign up to build playlists like these.',
                  })
                }
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 text-left ring-1 ring-slate-900/5 transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_20px_40px_-15px_rgb(15_23_42/0.2)] dark:border-slate-800 dark:bg-slate-900 dark:ring-white/5 dark:hover:border-slate-700"
              >
                <div className="relative">
                  <GradientBlob seed={p.name} className="h-36 w-full" />
                  <span className="absolute right-3 top-3 grid h-9 w-9 translate-y-1 place-items-center rounded-full bg-white/95 text-slate-900 opacity-0 shadow-lg ring-1 ring-slate-900/5 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <Play className="h-4 w-4 translate-x-[1px]" fill="currentColor" />
                  </span>
                </div>
                <h3 className="mt-4 truncate text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                  {p.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                  {p.description}
                </p>
                <div className="mt-5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="tabular-nums">
                    {p.songCount} songs · {formatDurationLong(p.totalDuration)}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {p.topGenre}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section
        id="features"
        className="relative border-t border-slate-200/70 bg-slate-50/60 dark:border-slate-800/60 dark:bg-slate-900/40"
      >
        <div className="mx-auto max-w-7xl px-6 py-24 sm:px-8">
          <SectionHeader
            eyebrow="Why you'll love it"
            title="Built for people who care about their library"
            description="Everything you need to organise, analyse, and rediscover music — without the bloat."
            align="center"
          />

          <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="group rounded-2xl border border-slate-200/80 bg-white p-6 ring-1 ring-slate-900/5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-14px_rgb(15_23_42/0.18)] dark:border-slate-800 dark:bg-slate-900 dark:ring-white/5"
              >
                <span className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-md shadow-violet-500/20 ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-105">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {f.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Final CTA ─── */}
      <section
        id="youtube"
        className="relative isolate overflow-hidden border-t border-slate-200/70 dark:border-slate-800/60"
      >
        <div className="mesh-bg opacity-60" aria-hidden="true" />
        <div className="mx-auto max-w-4xl px-6 py-24 text-center sm:px-8 sm:py-28">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-xl shadow-red-500/30 ring-1 ring-white/30"
          >
            <Youtube className="h-7 w-7" />
          </motion.div>
          <h2 className="text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-5xl dark:text-slate-50">
            Paste a YouTube link.
            <br />
            <span className="bg-gradient-to-br from-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
              Get a song card.
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
            We grab the title, channel, thumbnail, and duration automatically.
            Build a playlist in under a minute.
          </p>
          <div className="mt-8">
            {session ? (
              <Button size="lg" shimmer onClick={() => navigate('/dashboard')}>
                <Zap className="h-4 w-4" />
                Open dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button size="lg" shimmer onClick={() => openAuth({ tab: 'signup' })}>
                Create your first playlist
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/70 bg-white py-8 dark:border-slate-800/60 dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 sm:flex-row sm:px-8">
          <LogoMark size="sm" />
          <p className="text-xs text-slate-500 dark:text-slate-500">
            Built with React, Express &amp; Supabase.
          </p>
        </div>
      </footer>
    </div>
  );
}
