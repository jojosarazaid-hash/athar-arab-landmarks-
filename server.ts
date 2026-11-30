import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';
import { COUNTRIES } from './src/data/countries.ts';
import { MONUMENT_STATIONS } from './src/data/monuments.ts';
import type { CountryId, MonumentStation } from './src/types/monument.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-4-hydrogen';

const VALID_COUNTRY_IDS = new Set<CountryId>(COUNTRIES.map((c) => c.id));
const VALID_TRIP_TYPES = new Set<string>([
  'عائلية',
  'تعليمية',
  'تاريخية',
  'معمارية',
  'مناسبة لذوي الهمم',
  'سياحة مستدامة',
]);

const INSUFFICIENT_DATA_REPLY =
  'لا توجد معلومات كافية في بيانات هذه المحطة للإجابة عن السؤال.';
const PLAN_DISCLAIMER =
  'هذه الخطة مقترحة بواسطة الذكاء الاصطناعي، ويجب التحقق من المعلومات قبل اعتمادها.';
const GUIDE_DISCLAIMER =
  'إجابة مولدة آلياً استناداً إلى بيانات المحطة داخل التطبيق فقط، وتخضع للمراجعة والتحقق.';

// Simple in-memory sliding-window rate limiter per IP for /api/ai/*
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const rateLimitMap = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(ip) ?? [];
  const recent = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitMap.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateLimitMap.set(ip, recent);
  return false;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapGeminiErrorResponse(err: unknown, fallbackMessage: string): {
  status: number;
  message: string;
} {
  const errorObj = err as { status?: number; message?: string };
  const status = typeof errorObj?.status === 'number' ? errorObj.status : 502;
  const msg = typeof errorObj?.message === 'string' ? errorObj.message : '';

  if (
    status === 400 && msg.includes('API_KEY') ||
    status === 403 ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('API_KEY_INVALID')
  ) {
    return {
      status: 503,
      message:
        'مفتاح GEMINI_API_KEY غير صالح أو غير مفعل حالياً. يرجى التحقق من المفتاح في لوحة الإعدادات (Settings > Secrets).',
    };
  }

  if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'تم الوصول إلى الحد الأقصى المؤقت لحصة طلبات الذكاء الاصطناعي. يرجى الانتظار قليلاً ثم إعادة المحاولة.',
    };
  }

  if (status === 404 || msg.includes('NOT_FOUND')) {
    return {
      status: 502,
      message:
        'تعذر الوصول إلى نموذج الذكاء الاصطناعي المحدد حالياً. يرجى المحاولة لاحقاً.',
    };
  }

  return { status: 502, message: fallbackMessage };
}

async function callGeminiWithRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    const errorObj = err as { status?: number; message?: string };
    const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
    const msg = typeof errorObj?.message === 'string' ? errorObj.message : '';
    const isClientAuthOrConfigError =
      status === 400 ||
      status === 403 ||
      status === 404 ||
      msg.includes('API_KEY') ||
      msg.includes('PERMISSION_DENIED');

    if (isClientAuthOrConfigError) {
      throw err;
    }

    await new Promise((resolve) => setTimeout(resolve, 750));
    return await fn();
  }
}

function normalizeText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim();
}

function cleanMultilineText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n/g, '\n')
    .replace(/\*\*/g, '')
    .replace(/^\s*\*\s+/gm, '• ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractJsonObject(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
}

function serializeStationForPlanner(station: MonumentStation) {
  return {
    id: station.id,
    name: station.name,
    subtitle: station.subtitle,
    country: station.country,
    city: station.city,
    era: station.era,
    civilization: station.civilization,
    unescoYear: station.unescoYear,
    summary: station.summary,
    historicalSignificance: station.archaeologicalInfo.historicalSignificance,
    materials: station.architecturalInfo.materials,
    structuralSystem: station.architecturalInfo.structuralSystem,
  };
}

function serializeStationForGuide(station: MonumentStation) {
  return {
    id: station.id,
    name: station.name,
    subtitle: station.subtitle,
    country: station.country,
    city: station.city,
    era: station.era,
    civilization: station.civilization,
    unescoYear: station.unescoYear,
    coordinates: station.coordinates,
    summary: station.summary,
    archaeologicalInfo: station.archaeologicalInfo,
    architecturalInfo: station.architecturalInfo,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '16kb' }));

  const allowedOrigins = new Set<string>([
    'https://localhost',
    'capacitor://localhost',
    'http://localhost',
  ]);
  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && appUrl !== 'MY_APP_URL') {
    try {
      allowedOrigins.add(new URL(appUrl).origin);
    } catch {
      // Ignore malformed APP_URL
    }
  }

  app.use('/api', (req: Request, res: Response, next) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    res.json({
      ok: true,
      aiConfigured: Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/ai/plan-trip', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'تم تجاوز الحد المسموح من الطلبات مؤقتاً. يرجى الانتظار دقيقة ثم المحاولة مجدداً.',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'خدمة الذكاء الاصطناعي غير مفعّلة حالياً لأن مفتاح GEMINI_API_KEY غير مضبوط على الخادم. يرجى إعداده في متغيرات البيئة السرية لتشغيل المخطط الذكي.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const rawCountries = Array.isArray(body?.countries) ? body.countries : [];
    const selectedCountryIds = Array.from(
      new Set(
        rawCountries.filter(
          (c): c is CountryId =>
            typeof c === 'string' && VALID_COUNTRY_IDS.has(c as CountryId)
        )
      )
    );

    if (selectedCountryIds.length === 0) {
      res.status(400).json({
        error: 'يرجى اختيار دولة واحدة على الأقل من الدول المتاحة في التطبيق.',
      });
      return;
    }

    const durationDays = Number(body?.durationDays);
    if (!Number.isInteger(durationDays) || durationDays < 1 || durationDays > 7) {
      res.status(400).json({
        error: 'يجب أن تكون مدة الرحلة بين يوم واحد و7 أيام.',
      });
      return;
    }

    const audience = normalizeText(body?.audience);
    if (audience.length < 2 || audience.length > 60) {
      res.status(400).json({
        error: 'يرجى تحديد عمر الزائر أو الفئة المستهدفة بشكل واضح (حتى 60 حرفاً).',
      });
      return;
    }

    const tripType = normalizeText(body?.tripType);
    if (!VALID_TRIP_TYPES.has(tripType)) {
      res.status(400).json({
        error: 'يرجى اختيار نوع رحلة صالح من القائمة المعتمدة.',
      });
      return;
    }

    const preferences = normalizeText(body?.preferences);
    if (preferences.length > 250) {
      res.status(400).json({
        error: 'يجب ألا يتجاوز حقل المعالم أو الموضوعات المفضلة 250 حرفاً.',
      });
      return;
    }

    const allowedStations = MONUMENT_STATIONS.filter((s) =>
      selectedCountryIds.includes(s.countryId)
    );
    const allowedStationMap = new Map<string, MonumentStation>(
      allowedStations.map((s) => [s.id, s])
    );

    const selectedCountryNames = COUNTRIES.filter((c) =>
      selectedCountryIds.includes(c.id)
    ).map((c) => c.name);

    const needsSpecialAudienceNote =
      tripType === 'مناسبة لذوي الهمم' ||
      tripType === 'عائلية' ||
      audience.includes('أطفال') ||
      audience.includes('ذوي الهمم') ||
      audience.includes('عائل');

    const stationsCatalog = allowedStations.map(serializeStationForPlanner);

    const systemInstruction = `أنت مخطط رحلات تراثية وتعليمية عربي لتطبيق «مسار الآثار — جولة في معالم الوطن العربي».
التزامات صارمة:
1. استخدم اللغة العربية الفصحى الواضحة فقط.
2. اختر المعالم حصراً من قائمة المعالم المزوّدة في سياق الطلب (استخدم حقل id الدقيق لكل معلم). يُمنع تماماً اختراع أي معلم أو مدينة أو دولة أو حقيقة تاريخية غير موجودة في البيانات المزوّدة.
3. التزم بعدد الأيام المطلوب (${durationDays} أيام) والدول المختارة فقط (${selectedCountryNames.join('، ')}).
4. اجعل كل محطة تحتوي على مدة مقترحة واقعية للزيارة، وسبب اقتراح المعلم بناءً على طلب المستخدم، والفائدة التعليمية أو السياحية، ونصيحة عملية للحفاظ على التراث والسياحة المسؤولة.
5. ${
      needsSpecialAudienceNote
        ? 'بما أن الرحلة موجهة للعائلات/الأطفال أو لذوي الهمم، أضف ملاحظة مخصصة واضحة ومفيدة في audienceGuidanceNote وفي accessibilityOrKidsNote لكل محطة تراعي احتياجات هذه الفئة بأسلوب توعوي عملي دون ادعاء تجهيزات غير مذكورة في البيانات.'
        : 'أضف إرشاداً مناسباً للفئة المستهدفة في audienceGuidanceNote.'
    }
6. لا تطلب ولا تذكر أي أسماء شخصية أو بيانات خاصة.`;

    const userPrompt = JSON.stringify(
      {
        request: {
          selectedCountries: selectedCountryNames,
          durationDays,
          audience,
          tripType,
          preferences: preferences || 'لا توجد تفضيلات إضافية محددة',
        },
        availableStationsCatalog: stationsCatalog,
      },
      null,
      2
    );

    try {
      const response = await callGeminiWithRetry(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: userPrompt,
          config: {
            systemInstruction:
              systemInstruction +
              '\n7. أخرج النتيجة بصيغة JSON مطابقة للمخطط فقط دون أي نص إضافي أو علامات Markdown.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                tripTitle: { type: Type.STRING },
                audienceGuidanceNote: { type: Type.STRING },
                sustainabilitySummary: { type: Type.STRING },
                days: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      dayNumber: { type: Type.NUMBER },
                      dayTitle: { type: Type.STRING },
                      stops: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            stationId: { type: Type.STRING },
                            suggestedDuration: { type: Type.STRING },
                            reason: { type: Type.STRING },
                            educationalOrTourismBenefit: { type: Type.STRING },
                            heritagePreservationTip: { type: Type.STRING },
                            accessibilityOrKidsNote: { type: Type.STRING },
                          },
                          required: [
                            'stationId',
                            'suggestedDuration',
                            'reason',
                            'educationalOrTourismBenefit',
                            'heritagePreservationTip',
                            'accessibilityOrKidsNote',
                          ],
                        },
                      },
                    },
                    required: ['dayNumber', 'dayTitle', 'stops'],
                  },
                },
              },
              required: [
                'tripTitle',
                'audienceGuidanceNote',
                'sustainabilitySummary',
                'days',
              ],
            },
          },
        })
      );

      const rawText = response.text;
      if (!rawText) {
        res.status(502).json({
          error: 'لم يتم استلام خطة صالحة من خدمة الذكاء الاصطناعي. يرجى المحاولة مرة أخرى.',
        });
        return;
      }

      const parsed = JSON.parse(extractJsonObject(rawText)) as {
        tripTitle?: string;
        audienceGuidanceNote?: string;
        sustainabilitySummary?: string;
        days?: Array<{
          dayNumber?: number;
          dayTitle?: string;
          stops?: Array<{
            stationId?: string;
            suggestedDuration?: string;
            reason?: string;
            educationalOrTourismBenefit?: string;
            heritagePreservationTip?: string;
            accessibilityOrKidsNote?: string;
          }>;
        }>;
      };

      const sanitizedDays = (Array.isArray(parsed.days) ? parsed.days : [])
        .slice(0, durationDays)
        .map((day, idx) => {
          const validStops = (Array.isArray(day.stops) ? day.stops : [])
            .map((stop) => {
              const station = stop.stationId
                ? allowedStationMap.get(stop.stationId)
                : undefined;
              if (!station) return null;
              return {
                stationId: station.id,
                stationName: station.name,
                countryName: station.country,
                city: station.city,
                suggestedDuration:
                  cleanMultilineText(stop.suggestedDuration) || 'ساعة ونصف إلى ساعتين',
                reason:
                  cleanMultilineText(stop.reason) ||
                  `معلم بارز من معالم ${station.country} يرتبط بمحور الرحلة.`,
                educationalOrTourismBenefit:
                  cleanMultilineText(stop.educationalOrTourismBenefit) ||
                  station.summary,
                heritagePreservationTip:
                  cleanMultilineText(stop.heritagePreservationTip) ||
                  'الالتزام بمسارات الزيارة المعتمدة وعدم لمس النقوش أو الأحجار الأثرية.',
                accessibilityOrKidsNote:
                  cleanMultilineText(stop.accessibilityOrKidsNote) || undefined,
              };
            })
            .filter((s): s is NonNullable<typeof s> => s !== null);

          return {
            dayNumber: idx + 1,
            dayTitle:
              cleanMultilineText(day.dayTitle) || `اليوم ${idx + 1} في مسار التراث`,
            stops: validStops,
          };
        })
        .filter((day) => day.stops.length > 0);

      if (sanitizedDays.length === 0) {
        res.status(502).json({
          error:
            'تعذر مطابقة المحطات المقترحة مع قاعدة بيانات التطبيق. يرجى إعادة المحاولة.',
        });
        return;
      }

      res.json({
        tripTitle:
          cleanMultilineText(parsed.tripTitle) ||
          `مسار ${tripType} في ${selectedCountryNames.join(' و')}`,
        selectedCountries: selectedCountryNames,
        tripType,
        audience,
        durationDays,
        days: sanitizedDays,
        audienceGuidanceNote:
          cleanMultilineText(parsed.audienceGuidanceNote) || undefined,
        sustainabilitySummary:
          cleanMultilineText(parsed.sustainabilitySummary) ||
          'احرص على دعم السياحة المسؤولة واحترام المواقع الأثرية والبيئة المحلية طوال الرحلة.',
        disclaimer: PLAN_DISCLAIMER,
      });
    } catch (err) {
      console.error('Gemini trip planner error:', err);
      const mapped = mapGeminiErrorResponse(
        err,
        'حدث خطأ أثناء الاتصال بخدمة الذكاء الاصطناعي لتوليد الخطة. يرجى المحاولة مجدداً.'
      );
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/ai/ask-guide', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'تم تجاوز الحد المسموح من الأسئلة مؤقتاً. يرجى الانتظار دقيقة ثم المحاولة مجدداً.',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'خدمة المرشد الأثري الذكي غير مفعّلة حالياً لأن مفتاح GEMINI_API_KEY غير مضبوط على الخادم.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const stationId = normalizeText(body?.stationId);
    const question = normalizeText(body?.question);

    const station = MONUMENT_STATIONS.find((s) => s.id === stationId);
    if (!station) {
      res.status(400).json({
        error: 'لم يتم العثور على بيانات المحطة الأثرية المطلوبة.',
      });
      return;
    }

    if (question.length < 3) {
      res.status(400).json({
        error: 'يرجى كتابة سؤال واضح لا يقل عن 3 أحرف قبل الإرسال.',
      });
      return;
    }

    if (question.length > 300) {
      res.status(400).json({
        error: 'يجب ألا يتجاوز طول السؤال 300 حرف.',
      });
      return;
    }

    const stationPayload = serializeStationForGuide(station);

    const systemInstruction = `أنت «المرشد الأثري الذكي» في تطبيق «مسار الآثار — جولة في معالم الوطن العربي».
قواعد صارمة لا يجوز مخالفتها أبداً:
1. أجب باللغة العربية فقط، وبأسلوب تعليمي واضح ومنظم وموجز، ودون استخدام رموز تنسيق Markdown مثل ** أو #.
2. اعتمد حصراً على بيانات هذه المحطة الواحدة المزوّدة لك بصيغة JSON.
3. يُمنع تماماً اختراع أي تواريخ أو أرقام أو مواد بناء أو تجهيزات زيارة أو حقائق تاريخية غير موجودة صراحة في بيانات هذه المحطة.
4. إذا لم تكن الإجابة موجودة بوضوح في بيانات هذه المحطة (بما في ذلك تفاصيل الحفظ أو التجهيزات الخاصة بذوي الهمم أو أي سؤال خارج نطاق بيانات المعلم)، يجب أن تجيب بهذه العبارة الحرفية فقط دون أي زيادة:
${INSUFFICIENT_DATA_REPLY}`;

    try {
      const response = await callGeminiWithRetry(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: JSON.stringify(
            {
              monumentData: stationPayload,
              userQuestion: question,
            },
            null,
            2
          ),
          config: {
            systemInstruction,
          },
        })
      );

      const rawAnswer = cleanMultilineText(response.text);
      const finalAnswer = rawAnswer || INSUFFICIENT_DATA_REPLY;
      const isInsufficient = finalAnswer.includes(
        'لا توجد معلومات كافية في بيانات هذه المحطة للإجابة عن السؤال'
      );

      res.json({
        stationId: station.id,
        stationName: station.name,
        answer: isInsufficient ? INSUFFICIENT_DATA_REPLY : finalAnswer,
        insufficientData: isInsufficient,
        disclaimer: GUIDE_DISCLAIMER,
      });
    } catch (err) {
      console.error('Gemini guide error:', err);
      const mapped = mapGeminiErrorResponse(
        err,
        'تعذر الحصول على إجابة من المرشد الأثري حالياً. تحقق من الاتصال ثم أعد المحاولة.'
      );
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Return JSON 404 for unknown /api/* endpoints before Vite/SPA fallback
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'نقطة النهاية المطلوبة غير موجودة.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
