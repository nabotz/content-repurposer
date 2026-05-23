import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RepostAI — Multi-Platform Content Repurposer',
  description:
    'Transform any article, blog post, or text into platform-ready content for Twitter/X, LinkedIn, Instagram, Email, and TikTok — powered by Xiaomi MiMo AI.',
  keywords: [
    'content repurposer',
    'AI writing',
    'Twitter thread generator',
    'LinkedIn post generator',
    'social media AI',
  ],
  authors: [{ name: 'RepostAI' }],
  openGraph: {
    title: 'RepostAI — Multi-Platform Content Repurposer',
    description:
      'Transform any content into platform-ready formats with AI. Twitter threads, LinkedIn posts, Instagram captions, Email newsletters, and TikTok scripts.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
