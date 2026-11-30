// VERIFIED DATA-DRIVEN (auto-extending map): WorldLandscape renders by iterating
// the `worlds` prop (worlds.map(...)). The ten curated POSITIONS lay out the
// canonical worlds nicely; any world beyond that count is placed by
// serpentinePosition(), a programmatic fallback, so adding worlds to
// hierarchy.json extends the map automatically instead of stacking them.
'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useProgressStore } from '@/store/progressStore';
import type { World } from '@/lib/hierarchy';
import { availableChapterIds } from '@/lib/hierarchy';
import { getProgressStats, type Count } from '@/lib/progressStats';
import { useHydrated } from '@/shared/lib/useHydrated';

/** Props for {@link WorldLandscape}. */
export interface WorldLandscapeProps {
  /** Worlds from the hierarchy, rendered in order across the map. */
  worlds: World[];
}

const GOLD = '#DAA520';
const WHITE = '#FFFFFF';

/** Fixed serpentine positions for the ten worlds in a vertical layout (500×1300). */
const POSITIONS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 130, y: 80 },
  { x: 370, y: 200 },
  { x: 130, y: 320 },
  { x: 370, y: 440 },
  { x: 130, y: 560 },
  { x: 370, y: 680 },
  { x: 130, y: 800 },
  { x: 370, y: 920 },
  { x: 130, y: 1040 },
  { x: 370, y: 1160 },
];

/**
 * Programmatic position for any world index beyond the curated {@link POSITIONS}
 * list, so a hierarchy with more than ten worlds still lays out cleanly (a
 * serpentine band down the canvas) rather than stacking extra worlds on one
 * point. Keeps the landscape fully data-driven: more worlds → more zones.
 */
function serpentinePosition(index: number): { x: number; y: number } {
  return {
    x: index % 2 === 0 ? 130 : 370,
    y: 80 + index * 120,
  };
}

/** Ordered mission ids across all of a world's regions. */
function missionIds(world: World): string[] {
  return world.regions.flatMap((region) => region.missions);
}

/** True when the learner has completed at least one mission in the world. */
function hasProgress(world: World, completed: Set<string>): boolean {
  return missionIds(world).some((id) => completed.has(id));
}

/* ----------------------------------------------------------- world icons */

/**
 * Draws the terrain emblem for a world, centred at (cx, cy) within roughly a
 * 60×60 area. Stroke colour is driven by hover (accent) vs idle (white).
 */
function worldIcon(id: number, cx: number, cy: number, stroke: string): ReactNode {
  const s = { stroke, strokeWidth: 2, fill: 'none', strokeLinecap: 'round' as const };

  switch (id) {
    case 1: // The Mirror — a small lake
      return (
        <g {...s}>
          <ellipse cx={cx} cy={cy + 6} rx={30} ry={14} />
          <path d={`M ${cx - 16} ${cy + 2} q 8 -6 16 0 q 8 6 16 0`} />
          <path d={`M ${cx - 12} ${cy + 10} q 6 -4 12 0 q 6 4 12 0`} />
        </g>
      );
    case 2: // The Crowd — cluster of houses
      return (
        <g {...s}>
          {[
            [cx - 20, cy + 8],
            [cx + 2, cy + 4],
            [cx + 20, cy + 10],
          ].map(([hx, hy], i) => (
            <g key={i}>
              <rect x={hx - 9} y={hy - 4} width={18} height={16} />
              <polyline points={`${hx - 9},${hy - 4} ${hx},${hy - 14} ${hx + 9},${hy - 4}`} />
            </g>
          ))}
        </g>
      );
    case 3: // The Campfire — mountain + fire/smoke
      return (
        <g {...s}>
          <polyline points={`${cx - 26},${cy + 16} ${cx - 6},${cy - 14} ${cx + 14},${cy + 16}`} />
          <path d={`M ${cx + 18} ${cy + 16} l -4 -10 l 6 -6 l -3 -8`} />
          <path d={`M ${cx + 8} ${cy + 16} q 4 -8 0 -16`} />
        </g>
      );
    case 4: // The Summit — tall peak
      return (
        <g {...s}>
          <polyline points={`${cx - 24},${cy + 18} ${cx},${cy - 24} ${cx + 24},${cy + 18}`} />
          <polyline points={`${cx - 8},${cy - 4} ${cx},${cy - 12} ${cx + 8},${cy - 4}`} />
        </g>
      );
    case 5: // The Maze — small labyrinth grid
      return (
        <g {...s}>
          <rect x={cx - 24} y={cy - 18} width={48} height={36} />
          <line x1={cx - 12} y1={cy - 18} x2={cx - 12} y2={cy + 6} />
          <line x1={cx} y1={cy - 6} x2={cx} y2={cy + 18} />
          <line x1={cx + 12} y1={cy - 18} x2={cx + 12} y2={cy + 6} />
          <line x1={cx - 24} y1={cy} x2={cx} y2={cy} />
        </g>
      );
    case 6: // The Crossroads — forking paths
      return (
        <g {...s}>
          <line x1={cx} y1={cy + 18} x2={cx} y2={cy} />
          <line x1={cx} y1={cy} x2={cx - 20} y2={cy - 18} />
          <line x1={cx} y1={cy} x2={cx + 20} y2={cy - 18} />
        </g>
      );
    case 7: // The Bridge — two platforms + span
      return (
        <g {...s}>
          <line x1={cx - 30} y1={cy + 8} x2={cx - 12} y2={cy + 8} />
          <line x1={cx + 12} y1={cy + 8} x2={cx + 30} y2={cy + 8} />
          <path d={`M ${cx - 12} ${cy + 8} Q ${cx} ${cy - 16} ${cx + 12} ${cy + 8}`} />
          <line x1={cx - 4} y1={cy - 2} x2={cx - 4} y2={cy + 8} />
          <line x1={cx + 4} y1={cy - 2} x2={cx + 4} y2={cy + 8} />
        </g>
      );
    case 8: // The Arena — circular ring
      return (
        <g {...s}>
          <ellipse cx={cx} cy={cy + 4} rx={28} ry={16} />
          <ellipse cx={cx} cy={cy + 4} rx={16} ry={9} />
        </g>
      );
    case 9: // The Scale — balance
      return (
        <g {...s}>
          <line x1={cx} y1={cy - 18} x2={cx} y2={cy + 16} />
          <line x1={cx - 22} y1={cy - 12} x2={cx + 22} y2={cy - 12} />
          <path d={`M ${cx - 22} ${cy - 12} l -6 12 h 12 z`} />
          <path d={`M ${cx + 22} ${cy - 12} l -6 12 h 12 z`} />
          <line x1={cx - 12} y1={cy + 16} x2={cx + 12} y2={cy + 16} />
        </g>
      );
    case 10: // The Horizon — wavy road to a point
    default:
      return (
        <g {...s}>
          <line x1={cx - 24} y1={cy + 18} x2={cx - 2} y2={cy - 16} />
          <line x1={cx + 24} y1={cy + 18} x2={cx + 2} y2={cy - 16} />
          <line x1={cx - 14} y1={cy + 8} x2={cx + 12} y2={cy + 8} />
          <line x1={cx - 8} y1={cy - 2} x2={cx + 8} y2={cy - 2} />
        </g>
      );
  }
}

/** A single interactive world zone (icon + name + progress dot). */
function WorldZone({
  world,
  x,
  y,
  progressed,
  locked,
  hovered,
  navigating,
  count,
  onHover,
  onSelect,
}: {
  world: World;
  x: number;
  y: number;
  progressed: boolean;
  locked: boolean;
  hovered: boolean;
  navigating: boolean;
  /** Completed / available stories, or null until hydrated (avoids SSR text mismatch). */
  count: Count | null;
  onHover: (id: number | null) => void;
  onSelect: (id: number) => void;
}) {
  const stroke = locked ? '#555' : hovered ? world.accent : WHITE;

  return (
    <g
      role={locked ? 'img' : 'button'}
      tabIndex={locked ? undefined : 0}
      aria-label={
        locked ? `${world.worldName} — coming soon` : `${world.worldName} — ${world.title}`
      }
      onClick={locked ? undefined : () => onSelect(world.id)}
      onKeyDown={
        locked
          ? undefined
          : (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(world.id);
              }
            }
      }
      onMouseEnter={locked ? undefined : () => onHover(world.id)}
      onMouseLeave={locked ? undefined : () => onHover(null)}
      onFocus={locked ? undefined : () => onHover(world.id)}
      onBlur={locked ? undefined : () => onHover(null)}
      style={{
        cursor: locked ? 'default' : 'pointer',
        opacity: locked ? 0.35 : navigating ? 0.6 : 1,
        filter: hovered && !locked ? `drop-shadow(0 0 8px ${world.accent})` : 'none',
        transition: 'filter 150ms ease, opacity 150ms ease',
        animation: navigating ? 'zone-pulse 0.6s ease-in-out infinite' : 'none',
      }}
    >
      {/* Generous transparent hit area. */}
      <rect x={x - 40} y={y - 48} width={80} height={104} fill="transparent" />

      {/* Progress dot above the icon. */}
      <circle
        cx={x}
        cy={y - 38}
        r={5}
        fill={progressed ? GOLD : WHITE}
        stroke={progressed ? GOLD : WHITE}
      />

      {worldIcon(world.id, x, y, stroke)}

      <text
        x={x}
        y={y + 40}
        textAnchor="middle"
        fontSize={13}
        fontWeight={600}
        fill={hovered ? world.accent : WHITE}
      >
        {world.worldName}
      </text>
      <text
        x={x}
        y={y + 54}
        textAnchor="middle"
        fontSize={11}
        fontWeight={400}
        fill={hovered ? world.accent : '#888'}
        opacity={0.9}
      >
        {world.tagline}
      </text>
      {count && count.total > 0 && (
        <text x={x} y={y + 68} textAnchor="middle" fontSize={10} fill="#888" opacity={0.9}>
          {count.done} of {count.total} stories
        </text>
      )}
    </g>
  );
}

/**
 * The zoomed-out landscape overview of all worlds.
 *
 * Renders a single SVG map (1000×600) on a dark canvas. Each world is a small
 * terrain emblem (lake, houses, peak, …) drawn in white outlines, with its name
 * below and a progress dot above (gold once any mission is done, white
 * otherwise). Dotted trails connect adjacent worlds like landmarks on a map.
 * Every world is always selectable — there are no locks. On hover/focus a world
 * glows in its accent colour. The map scrolls horizontally on small screens.
 */
export function WorldLandscape({ worlds }: WorldLandscapeProps) {
  const router = useRouter();
  const completedChapters = useProgressStore((state) => state.completedChapters);
  const completed = new Set(completedChapters);
  const hydrated = useHydrated();
  const stats = getProgressStats(worlds, completedChapters);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [navigatingId, setNavigatingId] = useState<number | null>(null);

  // Prefetch world pages so navigation is instant on tap
  useEffect(() => {
    worlds.forEach((world) => {
      router.prefetch(`/worlds/${world.id}`);
    });
  }, [worlds, router]);

  const handleSelect = (id: number) => {
    if (navigatingId !== null) return; // prevent double-tap
    setNavigatingId(id);
    router.push(`/worlds/${id}`);
  };

  const placed = worlds.map((world, index) => ({
    world,
    pos: POSITIONS[index] ?? serpentinePosition(index),
  }));

  // Grow the canvas for worlds beyond the curated positions so none is clipped
  // (the last world's name, tagline and count sit up to ~70px below its point).
  const height = Math.max(1300, Math.max(...placed.map(({ pos }) => pos.y)) + 100);

  return (
    <div
      style={{
        maxWidth: '100%',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
      }}
    >
      <style>{`@keyframes zone-pulse { 0%, 100% { opacity: 0.6; } 50% { opacity: 0.3; } }`}</style>
      <svg
        viewBox={`0 0 500 ${height}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ width: '100%', height: 'auto', display: 'block' }}
        role="img"
        aria-label="World map — choose a world to explore"
      >
        <rect x={0} y={0} width={500} height={height} fill="#16140f" rx={16} />

        {/* Squiggly trails between adjacent worlds. */}
        {placed.slice(0, -1).map(({ pos }, i) => {
          const next = placed[i + 1].pos;
          const midY = (pos.y + next.y) / 2;
          // Control points create a nice S-curve between worlds
          const cp1x = pos.x + (next.x - pos.x) * 0.8;
          const cp1y = pos.y + (midY - pos.y) * 0.6;
          const cp2x = next.x - (next.x - pos.x) * 0.8;
          const cp2y = next.y - (next.y - midY) * 0.6;
          return (
            <path
              key={`trail-${i}`}
              d={`M ${pos.x} ${pos.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${next.x} ${next.y}`}
              stroke="#5a554c"
              strokeWidth={2}
              strokeDasharray="4 8"
              strokeLinecap="round"
              fill="none"
            />
          );
        })}

        {placed.map(({ world, pos }) => (
          <WorldZone
            key={world.id}
            world={world}
            x={pos.x}
            y={pos.y}
            progressed={hasProgress(world, completed)}
            locked={!missionIds(world).some((id) => availableChapterIds.has(id))}
            hovered={hoveredId === world.id}
            navigating={navigatingId === world.id}
            count={hydrated ? stats.worlds[world.id] : null}
            onHover={setHoveredId}
            onSelect={handleSelect}
          />
        ))}
      </svg>

      <p
        className="md:hidden"
        style={{
          textAlign: 'center',
          fontSize: '0.75rem',
          color: 'var(--color-text-dim)',
          marginTop: 'var(--spacing-sm)',
        }}
      >
        Scroll to explore
      </p>
    </div>
  );
}

export default WorldLandscape;
