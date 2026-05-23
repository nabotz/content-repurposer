'use client';

import { useReducer, useCallback } from 'react';
import {
  Platform,
  RepurposeResult,
  HistoryEntry,
  ALL_PLATFORMS,
} from '@/lib/types';
import InputSection from '@/components/InputSection';
import OutputGrid from '@/components/OutputGrid';
import HistoryPanel from '@/components/HistoryPanel';

// ─── State ───────────────────────────────────────────────────────────────────

interface AppState {
  results: RepurposeResult[];
  history: HistoryEntry[];
  hasGenerated: boolean;
  isAnyLoading: boolean;
}

type AppAction =
  | { type: 'START_ALL'; platforms: Platform[] }
  | { type: 'START_ONE'; platform: Platform }
  | { type: 'SUCCESS'; platform: Platform; output: string }
  | { type: 'ERROR'; platform: Platform; error: string }
  | { type: 'LOAD_HISTORY'; entry: HistoryEntry }
  | { type: 'ADD_HISTORY'; entry: HistoryEntry };

function makeIdleResults(): RepurposeResult[] {
  return ALL_PLATFORMS.map((p) => ({
    platform: p,
    output: '',
    status: 'idle',
  }));
}

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'START_ALL': {
      const results = ALL_PLATFORMS.map((p) => ({
        platform: p,
        output: '',
        status: action.platforms.includes(p)
          ? ('loading' as const)
          : ('idle' as const),
      }));
      return { ...state, results, hasGenerated: true, isAnyLoading: true };
    }
    case 'START_ONE': {
      const results = state.results.map((r) =>
        r.platform === action.platform
          ? { ...r, status: 'loading' as const, error: undefined }
          : r
      );
      return { ...state, results, isAnyLoading: true };
    }
    case 'SUCCESS': {
      const results = state.results.map((r) =>
        r.platform === action.platform
          ? { ...r, status: 'success' as const, output: action.output }
          : r
      );
      const isAnyLoading = results.some((r) => r.status === 'loading');
      return { ...state, results, isAnyLoading };
    }
    case 'ERROR': {
      const results = state.results.map((r) =>
        r.platform === action.platform
          ? { ...r, status: 'error' as const, error: action.error }
          : r
      );
      const isAnyLoading = results.some((r) => r.status === 'loading');
      return { ...state, results, isAnyLoading };
    }
    case 'ADD_HISTORY': {
      const history = [action.entry, ...state.history].slice(0, 5);
      return { ...state, history };
    }
    case 'LOAD_HISTORY': {
      return {
        ...state,
        results: action.entry.results,
        hasGenerated: true,
        isAnyLoading: false,
      };
    }
    default:
      return state;
  }
}

const initialState: AppState = {
  results: makeIdleResults(),
  history: [],
  hasGenerated: false,
  isAnyLoading: false,
};

// ─── Fetch helper ─────────────────────────────────────────────────────────────

async function fetchPlatform(
  platform: Platform,
  content: string,
  tone: string,
  audience: string
): Promise<{ output: string } | { error: string }> {
  const res = await fetch('/api/repurpose', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, tone, audience, platform }),
  });
  const data = await res.json();
  if (!res.ok || data.error) {
    return { error: data.message ?? data.error ?? 'Generation failed' };
  }
  return { output: data.output };
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const repurposeAll = useCallback(
    async (content: string, tone: string, audience: string) => {
      dispatch({ type: 'START_ALL', platforms: ALL_PLATFORMS });

      const promises = ALL_PLATFORMS.map(async (platform) => {
        const result = await fetchPlatform(platform, content, tone, audience);
        if ('output' in result) {
          dispatch({ type: 'SUCCESS', platform, output: result.output });
        } else {
          dispatch({ type: 'ERROR', platform, error: result.error });
        }
        return { platform, result };
      });

      const settled = await Promise.allSettled(promises);

      // Build history entry from whatever succeeded
      const finalResults: RepurposeResult[] = settled.map((s) => {
        if (s.status === 'fulfilled') {
          const { platform, result } = s.value;
          if ('output' in result) {
            return { platform, output: result.output, status: 'success' };
          }
          return { platform, output: '', status: 'error', error: (result as { error: string }).error };
        }
        return { platform: 'twitter', output: '', status: 'error', error: 'Unknown error' };
      });

      const entry: HistoryEntry = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        content,
        tone: tone || undefined,
        audience: audience || undefined,
        results: finalResults,
      };
      dispatch({ type: 'ADD_HISTORY', entry });
    },
    []
  );

  const regeneratePlatform = useCallback(
    async (platform: Platform) => {
      // Find the current content from the last history entry
      const lastEntry = state.history[0];
      if (!lastEntry) return;

      dispatch({ type: 'START_ONE', platform });

      const result = await fetchPlatform(
        platform,
        lastEntry.content,
        lastEntry.tone ?? '',
        lastEntry.audience ?? ''
      );

      if ('output' in result) {
        dispatch({ type: 'SUCCESS', platform, output: result.output });
      } else {
        dispatch({ type: 'ERROR', platform, error: result.error });
      }
    },
    [state.history]
  );

  const loadHistoryEntry = useCallback((entry: HistoryEntry) => {
    dispatch({ type: 'LOAD_HISTORY', entry });
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* ── Header ─────────────────────────────────────────────── */}
      <header
        style={{
          borderBottom: '1px solid var(--border)',
          background: 'rgba(8,12,20,0.85)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        <div className="container" style={{ display: 'flex', alignItems: 'center', height: '58px', gap: '12px' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #3b82f6, #818cf8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
              }}
            >
              ✦
            </div>
            <span
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '18px',
                color: 'var(--text-primary)',
                fontStyle: 'italic',
              }}
            >
              RepostAI
            </span>
          </div>

          <div style={{ flex: 1 }} />

          {/* Powered by badge */}
          <a
            href="https://api.xiaomimimo.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none' }}
          >
            <span className="badge badge-blue" style={{ fontSize: '10px' }}>
              Powered by MiMo AI
            </span>
          </a>
        </div>
      </header>

      {/* ── Main ───────────────────────────────────────────────── */}
      <main className="container" style={{ paddingTop: '40px', paddingBottom: '80px' }}>
        {/* Hero heading */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(32px, 5vw, 56px)',
              fontWeight: 400,
              lineHeight: 1.15,
              marginBottom: '16px',
              fontStyle: 'italic',
            }}
            className="gradient-text"
          >
            One article.<br />Five platforms.
          </h1>
          <p
            style={{
              fontSize: '15px',
              color: 'var(--text-secondary)',
              maxWidth: '480px',
              margin: '0 auto',
              lineHeight: 1.65,
            }}
          >
            Paste your content and let MiMo AI instantly craft Twitter threads, LinkedIn posts, Instagram captions, email newsletters, and TikTok scripts — all at once.
          </p>
        </div>

        {/* Desktop: two-column layout. Mobile: stacked */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 420px) minmax(0, 1fr)',
            gap: '32px',
            alignItems: 'start',
          }}
          className="layout-grid"
        >
          {/* Left: Input */}
          <div>
            <div className="card" style={{ padding: '20px 20px 18px' }}>
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  marginBottom: '12px',
                }}
              >
                Your Content
              </div>
              <InputSection
                onRepurpose={repurposeAll}
                isLoading={state.isAnyLoading}
              />
            </div>

            {/* History */}
            <div style={{ marginTop: '12px' }}>
              <HistoryPanel
                history={state.history}
                onSelect={loadHistoryEntry}
              />
            </div>
          </div>

          {/* Right: Output grid */}
          <div>
            {!state.hasGenerated ? (
              <EmptyState />
            ) : (
              <OutputGrid
                results={state.results}
                onRegenerate={regeneratePlatform}
              />
            )}
          </div>
        </div>
      </main>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <footer
        style={{
          borderTop: '1px solid var(--border)',
          padding: '20px 0',
          textAlign: 'center',
        }}
      >
        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          Built with{' '}
          <span style={{ color: 'var(--accent-bright)' }}>RepostAI</span>
          {' · '}Powered by{' '}
          <a
            href="https://api.xiaomimimo.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--accent-bright)', textDecoration: 'none' }}
          >
            Xiaomi MiMo API
          </a>
        </p>
      </footer>

      {/* Responsive style override */}
      <style>{`
        @media (max-width: 900px) {
          .layout-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

function EmptyState() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '320px',
        gap: '16px',
        opacity: 0.5,
        userSelect: 'none',
      }}
    >
      <div style={{ fontSize: '48px' }}>✦</div>
      <div style={{ textAlign: 'center' }}>
        <p
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '20px',
            fontStyle: 'italic',
            color: 'var(--text-secondary)',
            marginBottom: '6px',
          }}
        >
          Your repurposed content will appear here
        </p>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Paste your content on the left and hit Repurpose
        </p>
      </div>
    </div>
  );
}
