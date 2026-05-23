'use client';

import { useState } from 'react';
import { HistoryEntry, PLATFORM_LABELS } from '@/lib/types';
import PlatformIcon from './PlatformIcon';

interface HistoryPanelProps {
  history: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
}

export default function HistoryPanel({ history, onSelect }: HistoryPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (history.length === 0) return null;

  return (
    <div>
      {/* Toggle */}
      <button
        className="btn btn-ghost"
        onClick={() => setIsOpen((p) => !p)}
        style={{ fontSize: '12px', padding: '5px 10px', gap: '6px' }}
        id="history-toggle"
        type="button"
      >
        <HistoryIcon />
        History ({history.length})
        <ChevronIcon open={isOpen} />
      </button>

      {/* Panel */}
      {isOpen && (
        <div
          className="animate-fade-in-up"
          style={{
            marginTop: '10px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
          }}
        >
          {history.map((entry, i) => (
            <button
              key={entry.id}
              onClick={() => {
                onSelect(entry);
                setIsOpen(false);
              }}
              id={`history-item-${i}`}
              style={{
                width: '100%',
                textAlign: 'left',
                background: 'transparent',
                border: 'none',
                borderBottom: i < history.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                padding: '12px 16px',
                cursor: 'pointer',
                transition: 'background 0.15s',
                display: 'block',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-card-hover)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
              }}
            >
              {/* Excerpt */}
              <p
                style={{
                  fontSize: '13px',
                  color: 'var(--text-primary)',
                  marginBottom: '6px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {entry.content.slice(0, 80)}…
              </p>
              {/* Meta row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {formatTime(entry.timestamp)}
                </span>
                {/* Platform icons */}
                <div style={{ display: 'flex', gap: '4px', marginLeft: 'auto' }}>
                  {entry.results
                    .filter((r) => r.status === 'success')
                    .map((r) => (
                      <span
                        key={r.platform}
                        title={PLATFORM_LABELS[r.platform]}
                        style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}
                      >
                        <PlatformIcon platform={r.platform} size={13} />
                      </span>
                    ))}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function formatTime(ts: number) {
  const d = new Date(ts);
  const now = Date.now();
  const diff = now - ts;
  if (diff < 60_000) return 'Just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return d.toLocaleDateString();
}

function HistoryIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
