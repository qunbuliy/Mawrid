import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const DEPRECATED_MODELS = new Set([
  'gemini-2.5-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-pro',
  'gemini-2.0-flash',
  'gemini-2.0-pro',
  'gemini-2.0-flash-thinking',
]);

export const PRIMARY_GEMINI_MODEL = 'gemini-4-hydrogen';
export const FALLBACK_GEMINI_MODEL = 'gemini-3.1-flash-lite';

export function resolveGeminiModel(): string {
  const configured = process.env.GEMINI_MODEL?.trim();
  if (configured && !DEPRECATED_MODELS.has(configured)) {
    return configured;
  }
  return PRIMARY_GEMINI_MODEL;
}

export function getGeminiClient(): GoogleGenAI | null {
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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function extractGeminiErrorInfo(err: unknown): {
  statusCode: number;
  message: string;
  isTransient: boolean;
  isKeyError: boolean;
  isQuotaError: boolean;
} {
  const rawMessage = err instanceof Error ? err.message : String(err || 'Unknown AI error');
  const lower = rawMessage.toLowerCase();

  let statusCode = 500;
  const codeMatch = rawMessage.match(/"code"\s*:\s*(\d{3})/);
  if (codeMatch) {
    statusCode = Number(codeMatch[1]);
  } else if (typeof (err as any)?.status === 'number') {
    statusCode = (err as any).status;
  } else if (lower.includes('unavailable') || lower.includes('high demand')) {
    statusCode = 503;
  } else if (lower.includes('resource_exhausted') || lower.includes('429')) {
    statusCode = 429;
  } else if (lower.includes('permission_denied') || lower.includes('403')) {
    statusCode = 403;
  } else if (lower.includes('api_key_invalid') || lower.includes('api key not valid')) {
    statusCode = 400;
  }

  const isKeyError =
    statusCode === 401 ||
    statusCode === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('permission_denied');

  const isQuotaError =
    statusCode === 429 || lower.includes('resource_exhausted') || lower.includes('quota');

  const isTransient =
    !isKeyError &&
    (statusCode === 503 ||
      statusCode === 502 ||
      statusCode === 504 ||
      statusCode === 500 ||
      statusCode === 429 ||
      lower.includes('unavailable') ||
      lower.includes('high demand') ||
      lower.includes('overloaded') ||
      lower.includes('timeout') ||
      lower.includes('econnreset') ||
      lower.includes('fetch failed'));

  return { statusCode, message: rawMessage, isTransient, isKeyError, isQuotaError };
}

export function formatClientGeminiError(err: unknown, defaultMessage: string): {
  httpStatus: number;
  error: string;
} {
  const info = extractGeminiErrorInfo(err);
  if (info.isKeyError) {
    return {
      httpStatus: info.statusCode === 400 ? 400 : 403,
      error:
        'The configured Gemini API key could not be authorized. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (info.isQuotaError) {
    return {
      httpStatus: 429,
      error:
        'AI usage limit reached right now. Please wait a moment or check your key quota in Settings > Secrets.',
    };
  }
  if (info.statusCode === 503 || info.isTransient) {
    return {
      httpStatus: 503,
      error: `${defaultMessage} The AI model is experiencing high demand—please try again in a few seconds.`,
    };
  }
  return {
    httpStatus: 500,
    error: defaultMessage,
  };
}

function withAttemptTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Gemini request timed out after ${timeoutMs}ms (504)`));
    }, timeoutMs);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

let primaryCooldownUntil = 0;

export async function generateContentWithResilience(
  ai: GoogleGenAI,
  params: {
    contents: any;
    config?: Record<string, any>;
    thinkingLevel?: ThinkingLevel;
    primaryModel?: string;
    timeoutMs?: number;
  }
) {
  const configuredPrimary = params.primaryModel || resolveGeminiModel();
  const level = params.thinkingLevel ?? ThinkingLevel.LOW;
  const attemptTimeoutMs = params.timeoutMs ?? 12_000;

  const skipPrimary =
    configuredPrimary === PRIMARY_GEMINI_MODEL && Date.now() < primaryCooldownUntil;

  const modelChain = skipPrimary
    ? [FALLBACK_GEMINI_MODEL]
    : configuredPrimary === FALLBACK_GEMINI_MODEL
    ? [FALLBACK_GEMINI_MODEL, PRIMARY_GEMINI_MODEL]
    : [configuredPrimary, FALLBACK_GEMINI_MODEL];

  let lastError: unknown;

  for (let i = 0; i < modelChain.length; i++) {
    const model = modelChain[i];
    const maxAttempts = 2;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const mergedConfig: Record<string, any> = {
          ...(params.config || {}),
          thinkingConfig: {
            ...(params.config?.thinkingConfig || {}),
            thinkingLevel: level,
          },
        };

        return await withAttemptTimeout(
          ai.models.generateContent({
            model,
            contents: params.contents,
            config: mergedConfig,
          }),
          attemptTimeoutMs
        );
      } catch (err) {
        lastError = err;
        const info = extractGeminiErrorInfo(err);
        if (!info.isTransient) {
          throw err;
        }
        // If quota exhausted (429), immediately fall over to the next model instead of retrying the exhausted model
        if (info.isQuotaError) {
          if (model === PRIMARY_GEMINI_MODEL && info.message.includes('PerDay')) {
            primaryCooldownUntil = Date.now() + 10 * 60_000;
          }
          break;
        }
        if (attempt < maxAttempts) {
          await sleep(350 * attempt);
        }
      }
    }
  }

  throw lastError;
}
