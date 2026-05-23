# RepostAI — Multi-Platform Content Repurposer

> Transform any article, blog post, or text into platform-ready content for **5 channels simultaneously** — powered by Xiaomi MiMo AI.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)

---

## What it does

Paste a piece of content — an article, essay, newsletter, or any long-form text — and RepostAI instantly generates:

| Platform | Format |
|---|---|
| **Twitter / X** | Numbered thread with hook tweet and CTA |
| **LinkedIn** | Professional post with hook, takeaways, and CTA |
| **Instagram** | Engaging caption with emoji and hashtags |
| **Email Newsletter** | Subject line + scannable body copy |
| **TikTok Script** | 60-second speaking script with hook, body, and CTA |

All 5 formats are generated **in parallel**. Each output card supports:
- ✅ **Copy** to clipboard with animated feedback
- ✏️ **Inline edit** before copying
- 🔄 **Regenerate** a single platform without re-running all 5
- 📋 **History** — last 5 sessions stored in memory

---

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + custom CSS design system
- **LLM**: Xiaomi MiMo API (`MiMo-Reasoning-V2.5`) via OpenAI-compatible SDK
- **State**: React `useReducer`
- **Fonts**: Instrument Serif (headings) · DM Sans (body)

---

## Powered by Xiaomi MiMo API

This project uses the **Xiaomi MiMo API** — an OpenAI-compatible LLM API powering the `MiMo-Reasoning-V2.5` model.

Get your API key at [api.xiaomimimo.com](https://api.xiaomimimo.com)

---

## Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd content-repurposer
npm install
```

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in your credentials:

```env
MIMO_API_KEY=your_actual_api_key
MIMO_BASE_URL=https://api.xiaomimimo.com/v1
MIMO_MODEL=MiMo-Reasoning-V2.5
```

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```
content-repurposer/
├── app/
│   ├── layout.tsx              # Root layout + SEO metadata
│   ├── page.tsx                # Main page with state management
│   ├── globals.css             # Design system & custom CSS
│   └── api/
│       └── repurpose/
│           └── route.ts        # POST /api/repurpose handler
├── components/
│   ├── InputSection.tsx        # Content input with options
│   ├── OutputCard.tsx          # Per-platform output card
│   ├── OutputGrid.tsx          # 5-card responsive grid
│   ├── CopyButton.tsx          # Animated copy button
│   ├── HistoryPanel.tsx        # Session history panel
│   └── PlatformIcon.tsx        # SVG icons per platform
├── lib/
│   ├── mimo.ts                 # MiMo API client
│   ├── prompts.ts              # System prompts per platform
│   └── types.ts                # TypeScript types
└── .env.local.example
```

---

## Error Handling

- **Missing API key** → Setup instruction displayed in card
- **Rate limit / server error** → Auto-retry once, then shows error per card
- **Empty input** → Repurpose button disabled
- **Partial failure** → Only failed cards show error; others remain intact

---

## License

MIT
