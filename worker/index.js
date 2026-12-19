// Cloudflare Worker entry point.
// Static files (the Vite build in ./dist) are served by the ASSETS binding; only /api/* runs here
// (see "run_worker_first" in wrangler.jsonc).

import { calculateBrew } from './calculator.js';
import { validateCalculateInput } from './validate.js';
import { MAX_BODY_BYTES, RETRY_AFTER_SECONDS } from './config.js';

// Only `export default` here: named exports of the main module must be handlers or classes.

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function json(status, payload, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders },
  });
}

function apiError(status, code, message, extraHeaders = {}) {
  return json(status, { ok: false, error: { code, message } }, extraHeaders);
}

// Read the body as text but stop as soon as it passes `limit` bytes, so a huge or
// chunked body (no Content-Length) cannot make the Worker buffer it all.
async function readBodyWithLimit(request, limit) {
  if (!request.body) return { text: '', tooLarge: false };
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let received = 0;
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > limit) {
      await reader.cancel();
      return { text: '', tooLarge: true };
    }
    text += decoder.decode(value, { stream: true });
  }
  text += decoder.decode();
  return { text, tooLarge: false };
}

async function handleCalculate(request, env) {
  // 3) Rate limit before reading or parsing anything: a flood of requests should cost as little CPU as possible.
  const key = request.headers.get('cf-connecting-ip') || 'local';
  const { success } = await env.API_RATE_LIMITER.limit({ key });
  if (!success) {
    return apiError(429, 'RATE_LIMITED', 'คำขอถี่เกินกำหนด กรุณารอสักครู่แล้วลองใหม่', {
      'Retry-After': String(RETRY_AFTER_SECONDS),
    });
  }

  // 4) Content-Type and body size guards: refuse anything that is not small JSON.
  const contentType = request.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return apiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'ต้องส่งข้อมูลเป็น JSON (Content-Type: application/json)');
  }
  const declaredLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return apiError(413, 'PAYLOAD_TOO_LARGE', `ข้อมูลที่ส่งมาใหญ่เกิน ${MAX_BODY_BYTES} bytes`);
  }
  const { text, tooLarge } = await readBodyWithLimit(request, MAX_BODY_BYTES);
  if (tooLarge) {
    return apiError(413, 'PAYLOAD_TOO_LARGE', `ข้อมูลที่ส่งมาใหญ่เกิน ${MAX_BODY_BYTES} bytes`);
  }

  // 5) Parse, then validate strictly. The validator only passes allowlisted fields on.
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return apiError(400, 'INVALID_JSON', 'รูปแบบ JSON ไม่ถูกต้อง ตรวจเครื่องหมายปีกกา จุลภาค และเครื่องหมายคำพูด');
  }
  const validated = validateCalculateInput(body);
  if (!validated.ok) {
    return json(400, { ok: false, error: validated.error });
  }

  // 6) Calculate from validated data only.
  return json(200, { ok: true, data: calculateBrew(validated.data) });
}

export default {
  async fetch(request, env) {
    // 7) Error boundary: anything unexpected becomes a generic 500, never a stack trace.
    try {
      const url = new URL(request.url);

      // 1) Route check: everything outside /api/ is a static file or the SPA shell.
      if (!url.pathname.startsWith('/api/')) {
        return env.ASSETS.fetch(request);
      }

      // 2) Endpoint matching.
      if (url.pathname === '/api/health') {
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          return apiError(405, 'METHOD_NOT_ALLOWED', 'ใช้ได้เฉพาะ GET', { Allow: 'GET, HEAD' });
        }
        // Not rate-limited on purpose: it is cheap and uptime monitors poll it.
        return json(200, { ok: true, status: 'healthy', timestamp: new Date().toISOString() });
      }

      if (url.pathname === '/api/calculate') {
        if (request.method !== 'POST') {
          return apiError(405, 'METHOD_NOT_ALLOWED', 'ใช้ได้เฉพาะ POST', { Allow: 'POST' });
        }
        return await handleCalculate(request, env);
      }

      return apiError(404, 'NOT_FOUND', 'ไม่พบ API ที่เรียก (มี /api/health และ /api/calculate)');
    } catch (error) {
      console.error('Unhandled error in worker:', error);
      return apiError(500, 'INTERNAL_ERROR', 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์ กรุณาลองใหม่อีกครั้ง');
    }
  },
};
