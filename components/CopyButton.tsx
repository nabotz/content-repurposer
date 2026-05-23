'use client';

import { useState, useCallback } from 'react';

interface CopyButtonProps {
  text: string;
  className?: string;
}

export default function CopyButton({ text, className = '' }: CopyButtonProps) {
  const [state, setState] = useState<'idle' | 'copied' | 'error'>('idle');

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
      setTimeout(() => setState('idle'), 2000);
    } catch {
      setState('error');
      setTimeout(() => setState('idle'), 2000);
    }
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      className={`btn btn-ghost ${className}`}
      title={state === 'copied' ? 'Copied!' : 'Copy to clipboard'}
      id="copy-btn"
      style={{
        color:
          state === 'copied'
            ? 'var(--success)'
            : state === 'error'
              ? 'var(--error)'
              : undefined,
        borderColor:
          state === 'copied'
            ? 'rgba(34,197,94,0.3)'
            : state === 'error'
              ? 'rgba(239,68,68,0.3)'
              : undefined,
        transition: 'all 0.2s ease',
      }}
    >
      {state === 'copied' ? (
        <>
          <CheckIcon />
          <span>Copied!</span>
        </>
      ) : state === 'error' ? (
        <>
          <ErrorIcon />
          <span>Failed</span>
        </>
      ) : (
        <>
          <CopyIcon />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

function CopyIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ animation: 'fadeInUp 0.2s ease' }}
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
