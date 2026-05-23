import OpenAI from 'openai';

if (!process.env.MIMO_API_KEY) {
  console.warn(
    '[RepostAI] MIMO_API_KEY is not set. Please add it to your .env.local file.'
  );
}

const mimo = new OpenAI({
  apiKey: process.env.MIMO_API_KEY ?? 'placeholder',
  baseURL: process.env.MIMO_BASE_URL ?? 'https://api.xiaomimimo.com/v1',
});

export const MIMO_MODEL = process.env.MIMO_MODEL ?? 'MiMo-Reasoning-V2.5';

export default mimo;
