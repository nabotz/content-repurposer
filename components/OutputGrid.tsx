'use client';

import { Platform, RepurposeResult, ALL_PLATFORMS } from '@/lib/types';
import OutputCard from './OutputCard';

interface OutputGridProps {
  results: RepurposeResult[];
  onRegenerate: (platform: Platform) => void;
}

export default function OutputGrid({ results, onRegenerate }: OutputGridProps) {
  const resultMap = new Map(results.map((r) => [r.platform, r]));

  const cards = ALL_PLATFORMS.map((platform, i) => {
    const result = resultMap.get(platform) ?? {
      platform,
      output: '',
      status: 'idle' as const,
    };
    return { result, delay: i * 60 };
  });

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
        gap: '16px',
      }}
    >
      {cards.map(({ result, delay }) => (
        <OutputCard
          key={result.platform}
          result={result}
          onRegenerate={onRegenerate}
          animationDelay={delay}
        />
      ))}
    </div>
  );
}
