'use client';

import { useState } from 'react';

interface InputSectionProps {
  onRepurpose: (content: string, tone: string, audience: string) => void;
  isLoading: boolean;
}

const MAX_CHARS = 20000;

export default function InputSection({ onRepurpose, isLoading }: InputSectionProps) {
  const [content, setContent] = useState('');
  const [tone, setTone] = useState('');
  const [audience, setAudience] = useState('');
  const [showOptions, setShowOptions] = useState(false);

  const charCount = content.length;
  const isEmpty = content.trim().length === 0;
  const isOverLimit = charCount > MAX_CHARS;

  const handleSubmit = () => {
    if (isEmpty || isLoading || isOverLimit) return;
    onRepurpose(content, tone, audience);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div>
      {/* Textarea */}
      <div style={{ position: 'relative' }}>
        <textarea
          id="content-input"
          className="textarea"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Paste your article, blog post, or any text here…&#10;&#10;Press ⌘Enter or Ctrl+Enter to repurpose"
          style={{
            minHeight: '220px',
            fontSize: '14px',
            borderColor: isOverLimit ? 'var(--error)' : undefined,
            boxShadow: isOverLimit ? '0 0 0 3px rgba(239,68,68,0.15)' : undefined,
          }}
          disabled={isLoading}
        />
        {/* Character counter */}
        <div
          style={{
            position: 'absolute',
            bottom: '10px',
            right: '12px',
            fontSize: '11px',
            color: isOverLimit ? 'var(--error)' : 'var(--text-muted)',
            pointerEvents: 'none',
            transition: 'color 0.2s',
          }}
        >
          {charCount.toLocaleString('en-US')} / {MAX_CHARS.toLocaleString('en-US')}
        </div>
      </div>

      {/* Optional fields toggle */}
      <button
        className="btn btn-ghost"
        onClick={() => setShowOptions((p) => !p)}
        style={{ marginTop: '10px', fontSize: '12px', padding: '5px 10px' }}
        id="toggle-options"
        type="button"
      >
        <ChevronIcon open={showOptions} />
        {showOptions ? 'Hide' : 'Show'} options (tone & audience)
      </button>

      {/* Optional fields */}
      {showOptions && (
        <div
          className="animate-fade-in-up"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '10px',
            marginTop: '10px',
          }}
        >
          <div>
            <label
              htmlFor="tone-input"
              style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.06em' }}
            >
              Tone / Brand Voice
            </label>
            <input
              id="tone-input"
              className="input"
              type="text"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              placeholder="e.g. casual, professional, witty"
              disabled={isLoading}
            />
          </div>
          <div>
            <label
              htmlFor="audience-input"
              style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.06em' }}
            >
              Target Audience
            </label>
            <input
              id="audience-input"
              className="input"
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="e.g. startup founders, developers"
              disabled={isLoading}
            />
          </div>
        </div>
      )}

      {/* Submit button */}
      <button
        id="repurpose-btn"
        className="btn btn-primary pulse-glow"
        onClick={handleSubmit}
        disabled={isEmpty || isLoading || isOverLimit}
        style={{
          marginTop: '14px',
          width: '100%',
          height: '46px',
          fontSize: '14px',
          fontWeight: 600,
          letterSpacing: '0.01em',
        }}
      >
        {isLoading ? (
          <>
            <SpinnerIcon />
            Generating…
          </>
        ) : (
          <>
            <SparkleIcon />
            Repurpose for 5 Platforms
          </>
        )}
      </button>

      {/* Hint */}
      {!isEmpty && !isLoading && (
        <p style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>
          Press <kbd style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '4px', padding: '1px 5px', fontSize: '10px' }}>⌘</kbd>+<kbd style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '4px', padding: '1px 5px', fontSize: '10px' }}>Enter</kbd> to generate
        </p>
      )}
    </div>
  );
}

function SparkleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      style={{ animation: 'spin 1s linear infinite' }}
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="12"
      height="12"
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
