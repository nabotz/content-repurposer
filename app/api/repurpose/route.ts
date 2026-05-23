import { NextRequest } from 'next/server';
import mimo, { MIMO_MODEL } from '@/lib/mimo';
import { PLATFORM_PROMPTS, buildUserPrompt } from '@/lib/prompts';
import { Platform, RepurposeRequest } from '@/lib/types';

const VALID_PLATFORMS: Platform[] = [
  'twitter',
  'linkedin',
  'instagram',
  'email',
  'tiktok',
];

async function generateContent(
  request: RepurposeRequest,
  attempt = 1
): Promise<string> {
  const { platform, content, tone, audience } = request;
  const { system } = PLATFORM_PROMPTS[platform];
  const userPrompt = buildUserPrompt(platform, content, tone, audience);

  try {
    const completion = await mimo.chat.completions.create({
      model: MIMO_MODEL,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2048,
    });

    return completion.choices[0]?.message?.content ?? '';
  } catch (error: unknown) {
    // Auto-retry once on rate limit or server errors
    if (attempt < 2) {
      const isRetryable =
        error instanceof Error &&
        (error.message.includes('rate_limit') ||
          error.message.includes('429') ||
          error.message.includes('500') ||
          error.message.includes('503'));

      if (isRetryable) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        return generateContent(request, attempt + 1);
      }
    }
    throw error;
  }
}

export async function POST(req: NextRequest) {
  // Check for API key
  if (
    !process.env.MIMO_API_KEY ||
    process.env.MIMO_API_KEY === 'placeholder_key'
  ) {
    return Response.json(
      {
        error: 'API key not configured',
        message:
          'Please set MIMO_API_KEY in your .env.local file. Get your key at https://api.xiaomimimo.com',
        setup: true,
      },
      { status: 500 }
    );
  }

  let body: RepurposeRequest;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { content, tone, audience, platform } = body;

  if (!content || content.trim().length === 0) {
    return Response.json({ error: 'Content is required' }, { status: 400 });
  }

  if (!platform || !VALID_PLATFORMS.includes(platform)) {
    return Response.json(
      {
        error: `Invalid platform. Must be one of: ${VALID_PLATFORMS.join(', ')}`,
      },
      { status: 400 }
    );
  }

  try {
    const output = await generateContent({ content, tone, audience, platform });
    return Response.json({ platform, output });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unknown error occurred';

    return Response.json(
      {
        platform,
        error: 'Generation failed',
        message,
      },
      { status: 500 }
    );
  }
}
