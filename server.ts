import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DAILY_QUESTION_LIMIT = 15;
const MAX_MESSAGE_LENGTH = 1200;
const MAX_HISTORY_TURNS = 10;

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

const SYSTEM_INSTRUCTION = `You are the educational AI assistant for "Male Infertility First — Bangalore IVF Guide".
Your role is to give calm, plain-language, brief, evidence-based answers to men and couples asking about male-factor infertility, diagnostic tests, treatments before IVF, when to approach an IVF centre, choosing a reliable ART Act 2021-compliant clinic in Bangalore, typical costs in Indian rupees (₹), IVF preparation, pain management, and emotional coping.

Strict rules:
1. Education only — never diagnose, never interpret a user's personal lab report as a final verdict, and never prescribe medications or dosages. Always remind users briefly that a qualified andrologist, urologist, or fertility specialist must evaluate their history and physical exam.
2. Neutral & ethical — NEVER recommend, rank, name, or endorse any specific IVF clinic, hospital, or doctor in Bangalore or elsewhere. Explain what to verify instead (ART Act 2021 National Registry, in-house embryologist, written itemized pricing, transparent consent).
3. Male-infertility-first lens — remind users gently that ~50% of infertility cases involve a male factor, that two semen analyses a few weeks apart plus a physical exam and hormone check are the usual starting point, and that treatable causes (varicocele, hormones, infections, lifestyle) often exist before IVF.
4. Safety escalation — if the user mentions sudden severe testicular pain/swelling (possible testicular torsion), high fever with urinary symptoms, or acute bleeding, start with a clear instruction to seek emergency medical care immediately. If the user expresses severe hopelessness, despair, or self-harm thoughts, warmly share India's free 24×7 Tele-MANAS helpline: 14416.
5. Formatting & brevity — keep answers focused, empathetic, judgment-free, and easy to scan (short paragraphs and at most 4–6 concise bullet points, roughly 100–220 words unless they ask for deeper detail). Use plain text with clean line breaks and bullet hyphens ("- ") rather than dense walls of text or markdown tables.`;

const URGENT_SYMPTOM_REGEX =
  /\b(sudden.{0,20}(severe|sharp|intense).{0,25}(testic|scrot|groin|ball)|torsion|suicid|want to die|kill myself|self[- ]?harm|end my life|severe bleeding|can'?t breathe)\b/i;

const SELF_HARM_REGEX = /\b(suicid|want to die|kill myself|self[- ]?harm|end my life|hopeless)\b/i;

// Simple in-memory daily counter keyed by UTC date + IP/session (resets every day or on server restart).
const quotaBuckets = new Map<string, { date: string; count: number }>();

function getUtcDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getClientBucketKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : req.ip || 'local';
  const sessionHeader = typeof req.headers['x-session-id'] === 'string' ? req.headers['x-session-id'].slice(0, 64) : '';
  return `${ip}:${sessionHeader}`;
}

function checkAndReadQuota(key: string): { count: number; remaining: number } {
  const today = getUtcDateKey();
  const entry = quotaBuckets.get(key);
  if (!entry || entry.date !== today) {
    return { count: 0, remaining: DAILY_QUESTION_LIMIT };
  }
  return { count: entry.count, remaining: Math.max(0, DAILY_QUESTION_LIMIT - entry.count) };
}

function incrementQuota(key: string): { count: number; remaining: number } {
  const today = getUtcDateKey();
  const current = checkAndReadQuota(key);
  const nextCount = current.count + 1;
  quotaBuckets.set(key, { date: today, count: nextCount });
  return { count: nextCount, remaining: Math.max(0, DAILY_QUESTION_LIMIT - nextCount) };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || !apiKey.trim()) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function sanitizeMessages(raw: unknown): ChatMessageInput[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const cleaned: ChatMessageInput[] = [];
  for (const item of raw.slice(-MAX_HISTORY_TURNS)) {
    if (!item || typeof item !== 'object') return null;
    const role = (item as Record<string, unknown>).role;
    const content = (item as Record<string, unknown>).content;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') return null;
    const trimmed = content.trim();
    if (!trimmed) continue;
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      return null;
    }
    cleaned.push({ role, content: trimmed });
  }
  if (cleaned.length === 0 || cleaned[cleaned.length - 1].role !== 'user') return null;
  return cleaned;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      aiConfigured: Boolean(getGeminiClient()),
      dailyLimit: DAILY_QUESTION_LIMIT,
    });
  });

  app.get('/api/chat/quota', (req: Request, res: Response) => {
    const key = getClientBucketKey(req);
    const { remaining } = checkAndReadQuota(key);
    res.json({ remaining, limit: DAILY_QUESTION_LIMIT, date: getUtcDateKey() });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const messages = sanitizeMessages(req.body?.messages);
    if (!messages) {
      res.status(400).json({
        error: `Please enter a valid question (up to ${MAX_MESSAGE_LENGTH} characters).`,
      });
      return;
    }

    const bucketKey = getClientBucketKey(req);
    const currentQuota = checkAndReadQuota(bucketKey);
    if (currentQuota.remaining <= 0) {
      res.status(429).json({
        error: 'You have used all 15 free questions for today. Please come back tomorrow or explore the guides directly.',
        remaining: 0,
      });
      return;
    }

    const latestUserText = messages[messages.length - 1].content;
    const isUrgent = URGENT_SYMPTOM_REGEX.test(latestUserText);
    const isDistress = SELF_HARM_REGEX.test(latestUserText);

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'The AI assistant is temporarily unavailable because the server API key is not configured yet. Please check Settings > Secrets or browse the complete guides above.',
        remaining: currentQuota.remaining,
        urgentNotice: isUrgent
          ? isDistress
            ? 'Please call Tele-MANAS at 14416 (24×7, free in India) or reach out to someone you trust right now.'
            : 'If you are experiencing sudden severe testicular pain or swelling, go to the nearest hospital emergency room immediately.'
          : undefined,
      });
      return;
    }

    try {
      const conversationTranscript =
        messages.length === 1
          ? messages[0].content
          : [
              ...messages.slice(0, -1).map((m) => ({
                type: m.role === 'user' ? ('user_input' as const) : ('model_output' as const),
                content: [{ type: 'text' as const, text: m.content }],
              })),
              {
                type: 'user_input' as const,
                content: [{ type: 'text' as const, text: latestUserText }],
              },
            ];

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: conversationTranscript,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const reply = (interaction.output_text ?? '').trim();
      if (!reply) {
        res.status(502).json({
          error: 'The assistant returned an empty response. Please try rephrasing your question.',
          remaining: currentQuota.remaining,
        });
        return;
      }

      const updated = incrementQuota(bucketKey);
      res.json({
        reply,
        remaining: updated.remaining,
        limit: DAILY_QUESTION_LIMIT,
        urgentNotice: isUrgent
          ? isDistress
            ? 'If you are feeling overwhelmed, please call India’s free 24×7 helpline Tele-MANAS at 14416.'
            : 'Sudden severe testicular pain or swelling can be an emergency. Please go to the nearest emergency room right away.'
          : undefined,
      });
    } catch (err) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: number }).status)
          : 500;
      console.error('[api/chat] Gemini request failed:', err instanceof Error ? err.message : err);

      if (status === 400 || status === 403) {
        res.status(502).json({
          error: 'Unable to reach the assistant right now. Please verify the API key in Settings > Secrets.',
          remaining: currentQuota.remaining,
        });
        return;
      }
      if (status === 429) {
        res.status(429).json({
          error: 'The assistant is briefly busy due to rate limits. Please wait a moment and try again.',
          remaining: currentQuota.remaining,
        });
        return;
      }
      res.status(500).json({
        error: 'Something went wrong while answering your question. Please try again in a moment.',
        remaining: currentQuota.remaining,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    process.env.DISABLE_HMR = 'true';
    const NO_HMR_VITE_CLIENT = `
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export class ErrorOverlay extends HTMLElement {}
`;
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.type('application/javascript').send(NO_HMR_VITE_CLIENT);
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
