import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import worker from '../worker/index.js';
import { MAX_BODY_BYTES, RETRY_AFTER_SECONDS } from '../worker/config.js';
import { validateCalculateInput } from '../worker/validate.js';
import { calculateBrew, CALC_PRESETS, METHOD_IDS } from '../worker/calculator.js';

/* ---------- helpers ---------- */

function makeEnv({ rateLimitOk = true } = {}) {
  const env = {
    limiterCalls: [],
    assetCalls: [],
    API_RATE_LIMITER: {
      async limit({ key }) {
        env.limiterCalls.push(key);
        return { success: rateLimitOk };
      },
    },
    ASSETS: {
      async fetch(request) {
        env.assetCalls.push(new URL(request.url).pathname);
        return new Response('asset', { status: 200 });
      },
    },
  };
  return env;
}

const BASE = 'https://coffee.example';

function postCalculate(body, { contentType = 'application/json', headers = {} } = {}) {
  return new Request(`${BASE}/api/calculate`, {
    method: 'POST',
    headers: { 'Content-Type': contentType, 'cf-connecting-ip': '203.0.113.7', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

const validBody = { method: 'pourover', dose: 15, ratio: 16 };

/* ---------- validate.js ---------- */

describe('validateCalculateInput', () => {
  test('accepts a null-prototype object (still a plain dictionary)', () => {
    const body = Object.assign(Object.create(null), validBody);
    assert.equal(validateCalculateInput(body).ok, true);
  });

  test('accepts every method at its default ratio, species/roast default to "none"', () => {
    for (const method of METHOD_IDS) {
      const { defaultDose, defaultRatio } = CALC_PRESETS[method];
      const result = validateCalculateInput({ method, dose: defaultDose, ratio: defaultRatio });
      assert.equal(result.ok, true, method);
      assert.deepEqual(result.data, { method, dose: defaultDose, ratio: defaultRatio, species: 'none', roast: 'none' });
    }
  });

  test('rounds dose to 1 decimal and keeps only allowlisted fields', () => {
    const result = validateCalculateInput({ ...validBody, dose: 15.26, species: 'arabica', roast: 'light', admin: true, absorption: 99 });
    assert.equal(result.ok, true);
    assert.deepEqual(result.data, { method: 'pourover', dose: 15.3, ratio: 16, species: 'arabica', roast: 'light' });
  });

  const rejects = [
    ['unknown method', { ...validBody, method: 'aeropress' }, 'method'],
    ['dose = 0', { ...validBody, dose: 0 }, 'dose'],
    ['dose = -5', { ...validBody, dose: -5 }, 'dose'],
    ['dose = 1000.1', { ...validBody, dose: 1000.1 }, 'dose'],
    ['dose as string "15"', { ...validBody, dose: '15' }, 'dose'],
    ['dose = NaN', { ...validBody, dose: NaN }, 'dose'],
    ['ratio below method range', { ...validBody, ratio: 11.5 }, 'ratio'],
    ['ratio above method range', { ...validBody, ratio: 18.5 }, 'ratio'],
    ['espresso ratio above 3.5', { method: 'espresso', dose: 18, ratio: 4 }, 'ratio'],
    ['ratio as string', { ...validBody, ratio: '16' }, 'ratio'],
    ['unknown species', { ...validBody, species: 'liberica' }, 'species'],
    ['unknown roast', { ...validBody, roast: 'burnt' }, 'roast'],
    ['body is an array', [validBody], 'body'],
    ['body is null', null, 'body'],
    ['body is a class instance', new (class Brew { constructor() { Object.assign(this, validBody); } })(), 'body'],
    ['body fakes Symbol.toStringTag "Object"', Object.assign(Object.create({ [Symbol.toStringTag]: 'Object' }), validBody), 'body'],
    ['species is null', { ...validBody, species: null }, 'species'],
    ['roast is null', { ...validBody, roast: null }, 'roast'],
  ];
  for (const [name, body, field] of rejects) {
    test(`rejects ${name}`, () => {
      const result = validateCalculateInput(body);
      assert.equal(result.ok, false);
      assert.equal(result.error.code, 'VALIDATION_ERROR');
      assert.equal(result.error.field, field);
      assert.match(result.error.message, /[\u0E00-\u0E7F]/, 'message should be in Thai');
    });
  }
});

/* ---------- calculator.js ---------- */

describe('calculateBrew', () => {
  test('Pour-over 15 g @ 1:16 → water 240, yield 210', () => {
    const r = calculateBrew({ method: 'pourover', dose: 15, ratio: 16, species: 'none', roast: 'none' });
    assert.equal(r.water, 240);
    assert.equal(r.brewYield, 210);
    assert.equal(r.dialIn, null);
    assert.deepEqual(r.meta, { method: 'pourover', dose: 15, ratio: 16, species: 'none', roast: 'none' });
  });

  test('Espresso 18 g @ 1:2 → target yield 36 g, no water, Normale', () => {
    const r = calculateBrew({ method: 'espresso', dose: 18, ratio: 2, species: 'none', roast: 'none' });
    assert.equal(r.water, null);
    assert.equal(r.brewYield, 36);
    assert.equal(r.strength.label, 'Normale');
  });

  test('Espresso + Robusta + dark → 85–89°C and the note matches the 85°C floor', () => {
    const { dialIn } = calculateBrew({ method: 'espresso', dose: 18, ratio: 2, species: 'robusta', roast: 'dark' });
    assert.equal(dialIn.temperature.value, '85–89°C');
    assert.match(dialIn.temperature.note, /ขอบล่างคงไว้ที่ 85°C/);
    assert.match(dialIn.temperature.note, /85–90°C/);
  });

  test('Espresso + Robusta + light → exactly one balanced tip', () => {
    const { dialIn } = calculateBrew({ method: 'espresso', dose: 18, ratio: 2, species: 'robusta', roast: 'light' });
    assert.equal(dialIn.tips.length, 1);
    assert.match(dialIn.tips[0], /จุดสมดุล/);
    assert.ok(dialIn.tips[0].includes(`1:${dialIn.recommendedRatio}`));
  });

  test('Cold Brew + light → cold / room-temperature water, never hot', () => {
    const { dialIn } = calculateBrew({ method: 'coldbrew', dose: 50, ratio: 15, species: 'none', roast: 'light' });
    assert.match(dialIn.temperature.value, /น้ำเย็น \/ อุณหภูมิห้อง/);
    assert.doesNotMatch(dialIn.temperature.value, /\d+–\d+°C/);
  });

  test('Moka Pot gives heat-control guidance instead of a roast temperature range', () => {
    const { dialIn } = calculateBrew({ method: 'moka', dose: 15, ratio: 10, species: 'none', roast: 'dark' });
    assert.match(dialIn.temperature.note, /คุมที่ไฟ/);
    assert.doesNotMatch(dialIn.temperature.value, /\d+–\d+°C/);
  });
});

/* ---------- worker/index.js ---------- */

describe('worker fetch handler', () => {
  test('main module has only a default export (Workers runtime requirement)', async () => {
    const mod = await import('../worker/index.js');
    assert.deepEqual(Object.keys(mod), ['default']);
    assert.equal(typeof mod.default.fetch, 'function');
  });

  test('GET /api/health → 200 healthy (not rate limited)', async () => {
    const env = makeEnv();
    const res = await worker.fetch(new Request(`${BASE}/api/health`), env);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.status, 'healthy');
    assert.ok(!Number.isNaN(Date.parse(body.timestamp)));
    assert.equal(env.limiterCalls.length, 0);
  });

  test('POST /api/calculate (valid) → 200 with no-store and JSON content type', async () => {
    const env = makeEnv();
    const res = await worker.fetch(postCalculate(validBody), env);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('Cache-Control'), 'no-store');
    assert.match(res.headers.get('Content-Type'), /application\/json/);
    const body = await res.json();
    assert.equal(body.ok, true);
    assert.equal(body.data.water, 240);
    assert.equal(body.data.brewYield, 210);
    assert.deepEqual(env.limiterCalls, ['203.0.113.7']);
  });

  test('rate-limit key falls back to "local" without cf-connecting-ip', async () => {
    const env = makeEnv();
    const req = new Request(`${BASE}/api/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validBody),
    });
    await worker.fetch(req, env);
    assert.deepEqual(env.limiterCalls, ['local']);
  });

  test('POST /api/calculate (invalid JSON) → 400 INVALID_JSON', async () => {
    const res = await worker.fetch(postCalculate('{"method": "pourover",'), makeEnv());
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error.code, 'INVALID_JSON');
  });

  test('POST /api/calculate (validation fail) → 400 VALIDATION_ERROR with field', async () => {
    const res = await worker.fetch(postCalculate({ ...validBody, dose: '15' }), makeEnv());
    assert.equal(res.status, 400);
    const { error } = await res.json();
    assert.equal(error.code, 'VALIDATION_ERROR');
    assert.equal(error.field, 'dose');
  });

  test('GET /api/calculate → 405 with Allow: POST', async () => {
    const res = await worker.fetch(new Request(`${BASE}/api/calculate`), makeEnv());
    assert.equal(res.status, 405);
    assert.equal(res.headers.get('Allow'), 'POST');
  });

  test('POST /api/calculate with text/plain → 415', async () => {
    const res = await worker.fetch(postCalculate(validBody, { contentType: 'text/plain' }), makeEnv());
    assert.equal(res.status, 415);
    assert.equal((await res.json()).error.code, 'UNSUPPORTED_MEDIA_TYPE');
  });

  test(`POST /api/calculate with a body over ${MAX_BODY_BYTES} bytes → 413 (streamed, no Content-Length)`, async () => {
    const big = JSON.stringify({ ...validBody, padding: 'x'.repeat(MAX_BODY_BYTES) });
    const res = await worker.fetch(postCalculate(big), makeEnv());
    assert.equal(res.status, 413);
    assert.equal((await res.json()).error.code, 'PAYLOAD_TOO_LARGE');
  });

  test('POST /api/calculate with a large declared Content-Length → 413 before reading', async () => {
    const res = await worker.fetch(postCalculate(validBody, { headers: { 'Content-Length': '999999' } }), makeEnv());
    assert.equal(res.status, 413);
  });

  // UTF-8: Thai letters are 3 bytes each, so str.length under-counts the real size.
  const byteLength = (text) => new TextEncoder().encode(text).byteLength;

  test('Thai body with chars ≤ 4096 but bytes > 4096 → 413 (counts real bytes, not str.length)', async () => {
    const body = JSON.stringify({ ...validBody, note: 'ก'.repeat(1400) });
    assert.ok(body.length <= MAX_BODY_BYTES, `precondition: ${body.length} chars`);
    assert.ok(byteLength(body) > MAX_BODY_BYTES, `precondition: ${byteLength(body)} bytes`);
    const res = await worker.fetch(postCalculate(body), makeEnv());
    assert.equal(res.status, 413);
    assert.equal((await res.json()).error.code, 'PAYLOAD_TOO_LARGE');
  });

  test('Thai body of exactly 4096 bytes → 200', async () => {
    const empty = JSON.stringify({ ...validBody, note: '' });
    const remaining = MAX_BODY_BYTES - byteLength(empty);
    const note = 'ก'.repeat(Math.floor(remaining / 3)) + 'x'.repeat(remaining % 3);
    const body = JSON.stringify({ ...validBody, note });
    assert.equal(byteLength(body), MAX_BODY_BYTES, 'precondition: exactly 4096 bytes');
    const res = await worker.fetch(postCalculate(body), makeEnv());
    assert.equal(res.status, 200);
    assert.equal((await res.json()).ok, true);
  });

  test('fake small Content-Length (10) with a real body over 4096 bytes → 413', async () => {
    const body = JSON.stringify({ ...validBody, note: 'ข'.repeat(2000) });
    assert.ok(byteLength(body) > MAX_BODY_BYTES, 'precondition: real body is too large');
    const req = postCalculate(body, { headers: { 'Content-Length': '10' } });
    assert.equal(req.headers.get('content-length'), '10', 'precondition: the Worker sees the fake header');
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 413);
  });

  test('rate limit exceeded → 429 with Retry-After: 10, checked before parsing', async () => {
    const env = makeEnv({ rateLimitOk: false });
    const res = await worker.fetch(postCalculate('this is not json'), env);
    assert.equal(res.status, 429);
    assert.equal(res.headers.get('Retry-After'), String(RETRY_AFTER_SECONDS));
    assert.equal((await res.json()).error.code, 'RATE_LIMITED');
  });

  test('GET /api/unknown → 404 NOT_FOUND', async () => {
    const res = await worker.fetch(new Request(`${BASE}/api/unknown`), makeEnv());
    assert.equal(res.status, 404);
    assert.equal((await res.json()).error.code, 'NOT_FOUND');
  });

  test('non-API paths are passed to env.ASSETS.fetch', async () => {
    const env = makeEnv();
    for (const path of ['/', '/assets/app.js']) {
      const res = await worker.fetch(new Request(`${BASE}${path}`), env);
      assert.equal(res.status, 200);
    }
    assert.deepEqual(env.assetCalls, ['/', '/assets/app.js']);
    assert.equal(env.limiterCalls.length, 0);
  });

  test('unexpected errors → 500 without leaking details', async () => {
    const env = makeEnv();
    env.API_RATE_LIMITER = { async limit() { throw new Error('secret internal detail'); } };
    const originalError = console.error;
    console.error = () => {};
    try {
      const res = await worker.fetch(postCalculate(validBody), env);
      assert.equal(res.status, 500);
      const text = await res.text();
      assert.doesNotMatch(text, /secret internal detail|at .*\.js/);
      assert.equal(JSON.parse(text).error.code, 'INTERNAL_ERROR');
    } finally {
      console.error = originalError;
    }
  });
});
