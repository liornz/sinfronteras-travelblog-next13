'use client';

import * as React from 'react';
import EpisodeCard from '@/components/destinations/episode-card';

export type FeaturedItem = {
  key: string;
  country: string;
  href: string;
  title: string;
  subtitle?: string;
  eyebrow: string;
  image: string;
  blurDataURL?: string;
};

type Props = {
  episodes: FeaturedItem[];
  /** Server-rendered pick (the `isFeatured` episodes) shown until the client reshuffles. */
  initial: FeaturedItem[];
  count?: number;
};

/** Random episodes, one per country where possible, so each visit features different ones. */
function pick(episodes: FeaturedItem[], count: number) {
  const shuffled = [...episodes];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const seen = new Set<string>();
  const unique = shuffled.filter((e) => !seen.has(e.country) && seen.add(e.country));
  const rest = shuffled.filter((e) => !unique.includes(e));
  return [...unique, ...rest].slice(0, count);
}

const noopSubscribe = () => () => {};
// One pick per page load, cached so every render returns the same (stable) snapshot.
let clientPick: { source: FeaturedItem[]; items: FeaturedItem[] } | undefined;

export default function FeaturedEpisodes({ episodes, initial, count = 3 }: Props) {
  // Server + hydration render `initial`; the client then swaps in a random pick.
  // The section sits below the fold, so the swap happens before it's seen.
  const items = React.useSyncExternalStore(
    noopSubscribe,
    () => {
      if (clientPick?.source !== episodes) clientPick = { source: episodes, items: pick(episodes, count) };
      return clientPick.items;
    },
    () => initial
  );

  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((e) => (
        <li key={e.key}>
          <EpisodeCard
            href={e.href}
            title={e.title}
            subtitle={e.subtitle}
            eyebrow={e.eyebrow}
            image={e.image}
            blurDataURL={e.blurDataURL}
          />
        </li>
      ))}
    </ul>
  );
}
