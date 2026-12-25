import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface SessionWordInput {
  word: string;
  thai: string;
}

interface ClueResult {
  word: string;
  definitionEn: string;
  definitionTh: string;
  partOfSpeech: string;
  phonetic: string;
  exampleEn: string;
  exampleTh: string;
  clozeSentence: string;
}

interface RawShape {
  kind: 'rect' | 'circle' | 'ellipse' | 'line' | 'path' | 'polygon';
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rx?: number;
  ry?: number;
  cx?: number;
  cy?: number;
  r?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  d?: string;
  points?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  strokeLinecap?: string;
  strokeLinejoin?: string;
  opacity?: number;
  transform?: string;
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        const delay = 400 * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
  throw lastError;
}

function getApiErrorStatus(err: unknown): { status: number; message: string } {
  const errorObj = err as { status?: number; code?: number; message?: string };
  const rawMessage = errorObj?.message || 'Unexpected Gemini API error.';
  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      message: 'GEMINI_API_KEY is not configured. Please check Settings > Secrets.',
    };
  }
  if (rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'API key error. Please check your Gemini API key in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || errorObj?.status === 429) {
    return {
      status: 429,
      message: 'Rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: errorObj?.status && errorObj.status >= 400 && errorObj.status < 600 ? errorObj.status : 502,
    message: rawMessage,
  };
}

function isSafeColor(val: unknown): val is string {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  if (trimmed === 'none' || trimmed === 'transparent') return true;
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed);
}

function isSafeNumber(val: unknown, min = -400, max = 600): val is number {
  return typeof val === 'number' && Number.isFinite(val) && val >= min && val <= max;
}

function isSafePathD(val: unknown): val is string {
  if (typeof val !== 'string' || val.length > 600) return false;
  return /^[MmLlHhVvCcSsQqTtAaZz0-9.,\-\s]+$/.test(val.trim());
}

function isSafePoints(val: unknown): val is string {
  if (typeof val !== 'string' || val.length > 300) return false;
  return /^[0-9.,\-\s]+$/.test(val.trim());
}

function isSafeTransform(val: unknown): val is string {
  if (typeof val !== 'string' || val.length > 80) return false;
  return /^(rotate|translate|scale)\([0-9.,\-\s]+\)$/.test(val.trim());
}

function sanitizeShapes(rawShapes: unknown): RawShape[] {
  if (!Array.isArray(rawShapes)) return [];
  const safe: RawShape[] = [];

  for (const item of rawShapes.slice(0, 36)) {
    if (!item || typeof item !== 'object') continue;
    const s = item as Record<string, unknown>;
    const common: Partial<RawShape> = {};
    if (isSafeColor(s.fill)) common.fill = s.fill.trim();
    if (isSafeColor(s.stroke)) common.stroke = s.stroke.trim();
    if (isSafeNumber(s.strokeWidth, 0, 20)) common.strokeWidth = s.strokeWidth;
    if (isSafeNumber(s.opacity, 0, 1)) common.opacity = s.opacity;
    if (s.strokeLinecap === 'round' || s.strokeLinecap === 'butt' || s.strokeLinecap === 'square') {
      common.strokeLinecap = s.strokeLinecap;
    }
    if (s.strokeLinejoin === 'round' || s.strokeLinejoin === 'miter' || s.strokeLinejoin === 'bevel') {
      common.strokeLinejoin = s.strokeLinejoin;
    }
    if (isSafeTransform(s.transform)) common.transform = s.transform.trim();

    switch (s.kind) {
      case 'rect':
        if (isSafeNumber(s.x) && isSafeNumber(s.y) && isSafeNumber(s.width, 0, 400) && isSafeNumber(s.height, 0, 400)) {
          safe.push({
            kind: 'rect',
            x: s.x,
            y: s.y,
            width: s.width,
            height: s.height,
            rx: isSafeNumber(s.rx, 0, 100) ? s.rx : undefined,
            ...common,
          });
        }
        break;
      case 'circle':
        if (isSafeNumber(s.cx) && isSafeNumber(s.cy) && isSafeNumber(s.r, 0, 200)) {
          safe.push({
            kind: 'circle',
            cx: s.cx,
            cy: s.cy,
            r: s.r,
            ...common,
          });
        }
        break;
      case 'ellipse':
        if (isSafeNumber(s.cx) && isSafeNumber(s.cy) && isSafeNumber(s.rx, 0, 240) && isSafeNumber(s.ry, 0, 240)) {
          safe.push({
            kind: 'ellipse',
            cx: s.cx,
            cy: s.cy,
            rx: s.rx,
            ry: s.ry,
            ...common,
          });
        }
        break;
      case 'line':
        if (
          isSafeNumber(s.x1) &&
          isSafeNumber(s.y1) &&
          isSafeNumber(s.x2) &&
          isSafeNumber(s.y2) &&
          isSafeColor(s.stroke)
        ) {
          safe.push({
            kind: 'line',
            x1: s.x1,
            y1: s.y1,
            x2: s.x2,
            y2: s.y2,
            stroke: s.stroke.trim(),
            strokeWidth: common.strokeWidth ?? 2,
            strokeLinecap: common.strokeLinecap ?? 'round',
            opacity: common.opacity,
          });
        }
        break;
      case 'path':
        if (isSafePathD(s.d)) {
          safe.push({
            kind: 'path',
            d: s.d.trim(),
            ...common,
          });
        }
        break;
      case 'polygon':
        if (isSafePoints(s.points)) {
          safe.push({
            kind: 'polygon',
            points: s.points.trim(),
            ...common,
          });
        }
        break;
    }
  }
  return safe;
}

const app = express();
app.use(express.json({ limit: '1mb' }));

// Batched bilingual definitions generator for a 10-word session
app.post('/api/gemini/session-clues', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Please check Settings > Secrets.',
      });
      return;
    }

    const { words } = req.body as { words?: unknown };
    if (!Array.isArray(words) || words.length === 0 || words.length > 10) {
      res.status(400).json({ error: 'Please provide between 1 and 10 words.' });
      return;
    }

    const cleaned: SessionWordInput[] = [];
    for (const item of words) {
      if (
        item &&
        typeof item === 'object' &&
        typeof (item as SessionWordInput).word === 'string' &&
        typeof (item as SessionWordInput).thai === 'string'
      ) {
        const w = (item as SessionWordInput).word.trim().slice(0, 40);
        const t = (item as SessionWordInput).thai.trim().slice(0, 120);
        if (w) cleaned.push({ word: w, thai: t });
      }
    }

    if (cleaned.length === 0) {
      res.status(400).json({ error: 'No valid vocabulary words supplied.' });
      return;
    }

    const wordListPrompt = cleaned
      .map((item, idx) => `${idx + 1}. "${item.word}" (reference Thai meaning: ${item.thai})`)
      .join('\n');

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are an expert English-Thai lexicographer writing clues for "The Gemini Word Challenge" fill-in-the-blank vocabulary game. ' +
          'For every word, write: ' +
          '(1) definitionEn: a crisp, accurate English definition (1 sentence, under 18 words) that explains the concept clearly WITHOUT containing the target word itself or any obvious derivative of it. ' +
          '(2) definitionTh: a natural Thai descriptive explanation of the meaning (1 sentence) — DO NOT just copy the short Thai translation; explain what it means or when it is used, without writing the English target word inside it. ' +
          '(3) partOfSpeech: concise label such as "verb", "noun", "adjective", "adverb", "preposition", "pronoun", or "noun / verb". ' +
          '(4) phonetic: clean IPA pronunciation wrapped in slashes, e.g. "/ˈænsər/". ' +
          '(5) exampleEn: one natural short English example sentence using the word. ' +
          '(6) exampleTh: natural Thai translation of that example sentence. ' +
          '(7) clozeSentence: the same exampleEn sentence with the exact target word replaced by "_____" (five underscores) for fill-in-the-blank play. ' +
          'Return every requested word in the exact same order and spelling.',
        input: `Generate bilingual definitions and examples for these ${cleaned.length} vocabulary words:\n${wordListPrompt}`,
        generation_config: {
          thinking_level: 'minimal',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                word: { type: 'string' },
                definitionEn: { type: 'string' },
                definitionTh: { type: 'string' },
                partOfSpeech: { type: 'string' },
                phonetic: { type: 'string' },
                exampleEn: { type: 'string' },
                exampleTh: { type: 'string' },
                clozeSentence: { type: 'string' },
              },
              required: [
                'word',
                'definitionEn',
                'definitionTh',
                'partOfSpeech',
                'phonetic',
                'exampleEn',
                'exampleTh',
                'clozeSentence',
              ],
            },
          },
        },
      }),
    );

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Empty response received from Gemini.' });
      return;
    }

    const parsed = JSON.parse(rawText) as ClueResult[];
    res.json({ clues: parsed });
  } catch (err) {
    console.error('Error in /api/gemini/session-clues:', err);
    const { status, message } = getApiErrorStatus(err);
    res.status(status).json({ error: message });
  }
});

// Generative editorial spot illustration (safe declarative SVG shapes via Gemini Helium)
app.post('/api/gemini/illustration', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Please check Settings > Secrets.',
      });
      return;
    }

    const { word, definitionEn, thai } = req.body as {
      word?: unknown;
      definitionEn?: unknown;
      thai?: unknown;
    };

    if (typeof word !== 'string' || !word.trim()) {
      res.status(400).json({ error: 'Missing word for illustration.' });
      return;
    }

    const cleanWord = word.trim().slice(0, 40);
    const cleanDef = typeof definitionEn === 'string' ? definitionEn.trim().slice(0, 220) : '';
    const cleanThai = typeof thai === 'string' ? thai.trim().slice(0, 120) : '';

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are a minimalist editorial vector illustrator designing charming flat geometric spot illustrations for an academic dictionary card. ' +
          'Canvas size is strictly viewBox="0 0 240 180". Center the subject cleanly with generous margins (keep shapes mostly inside x: 30..210, y: 20..160). ' +
          'Use a refined literary color palette (muted cream, warm ivory, deep emerald #0F5132, sage #6B9080, brass gold #C59B27, amber #D97706, terracotta #C05640, dusty slate #334155, sky #7BA7BC, soft charcoal #1E293B). ' +
          'Build a recognizable, thoughtful visual scene using 10 to 26 layered SVG primitive shapes (rect, circle, ellipse, line, path, polygon). Do NOT include any text or letters in the shapes. Always include background hex color and a brief poetic English caption (3-6 words).',
        input: `Illustrate the English vocabulary word "${cleanWord}" (meaning: ${cleanDef || cleanThai}). Create a clear, iconic visual metaphor or object scene so a learner instantly connects the concept.`,
        generation_config: {
          thinking_level: 'minimal',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              background: {
                type: 'string',
                description: 'Soft light hex background color like #F2EFE9 or #EDF3F0',
              },
              caption: {
                type: 'string',
                description: 'Short 3-6 word caption describing the visual scene',
              },
              shapes: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    kind: {
                      type: 'string',
                      enum: ['rect', 'circle', 'ellipse', 'line', 'path', 'polygon'],
                    },
                    x: { type: 'number' },
                    y: { type: 'number' },
                    width: { type: 'number' },
                    height: { type: 'number' },
                    rx: { type: 'number' },
                    ry: { type: 'number' },
                    cx: { type: 'number' },
                    cy: { type: 'number' },
                    r: { type: 'number' },
                    x1: { type: 'number' },
                    y1: { type: 'number' },
                    x2: { type: 'number' },
                    y2: { type: 'number' },
                    d: { type: 'string' },
                    points: { type: 'string' },
                    fill: { type: 'string' },
                    stroke: { type: 'string' },
                    strokeWidth: { type: 'number' },
                    strokeLinecap: { type: 'string', enum: ['round', 'butt', 'square'] },
                    strokeLinejoin: { type: 'string', enum: ['round', 'miter', 'bevel'] },
                    opacity: { type: 'number' },
                    transform: { type: 'string' },
                  },
                  required: ['kind'],
                },
              },
            },
            required: ['background', 'caption', 'shapes'],
          },
        },
      }),
    );

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Empty illustration response.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      background?: string;
      caption?: string;
      shapes?: unknown;
    };

    const shapes = sanitizeShapes(parsed.shapes);
    if (shapes.length === 0) {
      res.status(502).json({ error: 'Could not construct valid illustration shapes.' });
      return;
    }

    res.json({
      illustration: {
        background: isSafeColor(parsed.background) ? parsed.background.trim() : '#F3F1EC',
        caption: typeof parsed.caption === 'string' ? parsed.caption.slice(0, 80) : cleanWord,
        shapes,
      },
    });
  } catch (err) {
    console.error('Error in /api/gemini/illustration:', err);
    const { status, message } = getApiErrorStatus(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`The Gemini Word Challenge server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
