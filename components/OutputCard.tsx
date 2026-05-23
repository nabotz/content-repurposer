'use client';

import { useState } from 'react';
import { Platform, PLATFORM_LABELS, PLATFORM_CONSTRAINTS, RepurposeResult } from '@/lib/types';
import PlatformIcon from './PlatformIcon';
import CopyButton from './CopyButton';

interface OutputCardProps {
  result: RepurposeResult;
  onRegenerate: (platform: Platform) => void;
  animationDelay?: number;
}

const PLATFORM_COLORS: Record<Platform, { bg: string; border: string; text: string }> = {
  twitter: {
    bg: 'rgba(29,161,242,0.08)',
    border: 'rgba(29,161,242,0.25)',
    text: '#1da1f2',
  },
  linkedin: {
    bg: 'rgba(10,102,194,0.08)',
    border: 'rgba(10,102,194,0.25)',
    text: '#0a66c2',
  },
  instagram: {
    bg: 'rgba(225,48,108,0.08)',
    border: 'rgba(225,48,108,0.25)',
    text: '#e1306c',
  },
  email: {
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(245,158,11,0.25)',
    text: '#f59e0b',
  },
  tiktok: {
    bg: 'rgba(254,44,85,0.08)',
    border: 'rgba(254,44,85,0.25)',
    text: '#fe2c55',
  },
};

export default function OutputCard({
  result,
  onRegenerate,
  animationDelay = 0,
}: OutputCardProps) {
  const [editedText, setEditedText] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const { platform, status, output, error } = result;
  const colors = PLATFORM_COLORS[platform];
  const displayText = editedText ?? output;

  const handleEditToggle = () => {
    if (!isEditing) {
      setEditedText(output);
    }
    setIsEditing((prev) => !prev);
  };

  const handleEditSave = () => {
    setIsEditing(false);
  };

  const handleEditDiscard = () => {
    setEditedText(null);
    setIsEditing(false);
  };

  // ── Skeleton loading state ───────────────────────────────────────
  if (status === 'loading') {
    return (
      <div className="card" style={{ padding: '20px' }}>
        {/* Header skeleton */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <div className="skeleton" style={{ width: 32, height: 32, borderRadius: '8px', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div className="skeleton" style={{ height: 14, width: '55%', marginBottom: '6px' }} />
            <div className="skeleton" style={{ height: 11, width: '40%' }} />
          </div>
        </div>
        {/* Content skeleton */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[100, 85, 90, 70, 80, 55].map((w, i) => (
            <div key={i} className="skeleton" style={{ height: 13, width: `${w}%` }} />
          ))}
        </div>
        {/* Footer skeleton */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)' }}>
          <div className="skeleton" style={{ height: 32, width: 80, borderRadius: '8px' }} />
          <div className="skeleton" style={{ height: 32, width: 100, borderRadius: '8px' }} />
        </div>
      </div>
    );
  }

  // ── Error state ──────────────────────────────────────────────────
  if (status === 'error') {
    return (
      <div
        className="card animate-fade-in-up"
        style={{
          padding: '20px',
          animationDelay: `${animationDelay}ms`,
          borderColor: 'rgba(239,68,68,0.3)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '8px',
              background: colors.bg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: colors.text,
            }}
          >
            <PlatformIcon platform={platform} size={16} />
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {PLATFORM_LABELS[platform]}
            </div>
            <span className="badge badge-error" style={{ marginTop: '2px' }}>Error</span>
          </div>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px', lineHeight: 1.5 }}>
          {error ?? 'Generation failed. Please try again.'}
        </p>
        <button className="btn btn-ghost" onClick={() => onRegenerate(platform)} style={{ fontSize: '13px' }}>
          <RefreshIcon /> Retry
        </button>
      </div>
    );
  }

  // ── Idle (empty) state ───────────────────────────────────────────
  if (status === 'idle') {
    return (
      <div className="card" style={{ padding: '20px', opacity: 0.45 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '8px',
              background: colors.bg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: colors.text,
            }}
          >
            <PlatformIcon platform={platform} size={16} />
          </div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
            {PLATFORM_LABELS[platform]}
          </div>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Waiting for content…
        </p>
      </div>
    );
  }

  // ── Success state ────────────────────────────────────────────────
  return (
    <div
      className="card animate-fade-in-up"
      style={{
        padding: '0',
        animationDelay: `${animationDelay}ms`,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Card header */}
      <div
        style={{
          padding: '16px 20px 14px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: '9px',
            background: colors.bg,
            border: `1px solid ${colors.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: colors.text,
            flexShrink: 0,
          }}
        >
          <PlatformIcon platform={platform} size={16} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
            {PLATFORM_LABELS[platform]}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '1px' }}>
            {PLATFORM_CONSTRAINTS[platform]}
          </div>
        </div>
        {editedText !== null && editedText !== output && (
          <span className="badge badge-blue">Edited</span>
        )}
      </div>

      {/* Content area */}
      <div style={{ padding: '16px 20px', flex: 1 }}>
        {isEditing ? (
          <textarea
            className="textarea"
            value={editedText ?? ''}
            onChange={(e) => setEditedText(e.target.value)}
            style={{ minHeight: '200px', fontSize: '13px', lineHeight: 1.7 }}
            autoFocus
            id={`edit-${platform}`}
          />
        ) : (
          <pre
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '13px',
              lineHeight: 1.75,
              color: 'var(--text-secondary)',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              margin: 0,
            }}
          >
            {displayText}
          </pre>
        )}
      </div>

      {/* Card footer */}
      <div
        style={{
          padding: '12px 20px 16px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          flexWrap: 'wrap',
        }}
      >
        <CopyButton text={displayText} />

        {isEditing ? (
          <>
            <button
              className="btn btn-ghost"
              onClick={handleEditSave}
              style={{ color: 'var(--success)', borderColor: 'rgba(34,197,94,0.3)' }}
              id={`save-${platform}`}
            >
              <CheckSmallIcon /> Save
            </button>
            <button className="btn btn-ghost" onClick={handleEditDiscard} id={`discard-${platform}`}>
              Discard
            </button>
          </>
        ) : (
          <button className="btn btn-ghost" onClick={handleEditToggle} id={`edit-${platform}-btn`}>
            <EditIcon /> Edit
          </button>
        )}

        <div style={{ marginLeft: 'auto' }}>
          <button
            className="btn btn-ghost"
            onClick={() => onRegenerate(platform)}
            title="Regenerate this platform only"
            id={`regen-${platform}`}
          >
            <RefreshIcon /> Regenerate
          </button>
        </div>
      </div>
    </div>
  );
}

function EditIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </svg>
  );
}

function CheckSmallIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
