/**
 * GradientBlob — deterministic, vivid playlist-cover-style gradient.
 * Derives a colour pair from a string seed so each playlist gets a
 * consistent unique gradient without storing anything.
 */
import clsx from 'clsx';

interface Props {
  seed: string;
  className?: string;
  rounded?: string;
}

const PALETTE: Array<[string, string, string]> = [
  ['#fb7185', '#a855f7', '#6366f1'], // rose -> violet -> indigo
  ['#fbbf24', '#fb7185', '#7c3aed'], // amber -> rose -> violet
  ['#34d399', '#06b6d4', '#6366f1'], // emerald -> cyan -> indigo
  ['#a78bfa', '#ec4899', '#f97316'], // violet -> pink -> orange
  ['#60a5fa', '#a78bfa', '#f472b6'], // blue -> violet -> pink
  ['#22d3ee', '#818cf8', '#c084fc'], // cyan -> indigo -> purple
  ['#f97316', '#ef4444', '#a855f7'], // orange -> red -> purple
  ['#10b981', '#facc15', '#f97316'], // emerald -> yellow -> orange
];

function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function GradientBlob({ seed, className, rounded = 'rounded-2xl' }: Props) {
  const idx = hash(seed) % PALETTE.length;
  const [a, b, c] = PALETTE[idx];
  return (
    <div
      aria-hidden="true"
      className={clsx('relative overflow-hidden', rounded, className)}
      style={{
        backgroundImage: `
          radial-gradient(circle at 20% 20%, ${a} 0%, transparent 55%),
          radial-gradient(circle at 80% 30%, ${b} 0%, transparent 55%),
          radial-gradient(circle at 50% 90%, ${c} 0%, transparent 60%),
          linear-gradient(135deg, ${a} 0%, ${c} 100%)
        `,
      }}
    >
      {/* subtle grain via box-shadow inset */}
      <div className="absolute inset-0 opacity-30 mix-blend-overlay [background:radial-gradient(circle_at_50%_50%,rgb(255_255_255/0.25),transparent_60%)]" />
    </div>
  );
}
