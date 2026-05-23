export type Platform = 'twitter' | 'linkedin' | 'instagram' | 'email' | 'tiktok';

export interface RepurposeRequest {
  content: string;
  tone?: string;
  audience?: string;
  platform: Platform;
}

export interface RepurposeResult {
  platform: Platform;
  output: string;
  status: 'idle' | 'loading' | 'success' | 'error';
  error?: string;
}

export interface HistoryEntry {
  id: string;
  timestamp: number;
  content: string;
  tone?: string;
  audience?: string;
  results: RepurposeResult[];
}

export const PLATFORM_LABELS: Record<Platform, string> = {
  twitter: 'Twitter / X Thread',
  linkedin: 'LinkedIn Post',
  instagram: 'Instagram Caption',
  email: 'Email Newsletter',
  tiktok: 'TikTok Script',
};

export const PLATFORM_CONSTRAINTS: Record<Platform, string> = {
  twitter: 'Max 280 chars/tweet · 10 tweets max',
  linkedin: 'Max 3,000 chars · Hook + CTA',
  instagram: 'Max 2,200 chars · Emoji + Hashtags',
  email: 'Subject line + scannable body',
  tiktok: '60-second speaking script',
};

export const ALL_PLATFORMS: Platform[] = [
  'twitter',
  'linkedin',
  'instagram',
  'email',
  'tiktok',
];
