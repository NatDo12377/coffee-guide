// Strict server-side validation for POST /api/calculate.
// Never trust the client: even though the UI clamps values, anyone can call the API directly.

import { CALC_PRESETS, METHOD_IDS, SPECIES_IDS, ROAST_IDS, roundTo } from './calculator.js';

export const MIN_DOSE = 1;
export const MAX_DOSE = 1000;

// Only these fields are read from the request body. Anything else is ignored and never
// reaches the calculator (allowlist instead of copying the whole body).
export const ALLOWED_FIELDS = ['method', 'dose', 'ratio', 'species', 'roast'];

const fail = (field, message) => ({
  ok: false,
  error: { code: 'VALIDATION_ERROR', field, message },
});

// Check the real prototype, not Object.prototype.toString: a class instance or an object with
// Symbol.toStringTag = 'Object' would otherwise pass as "plain".
const isPlainObject = (value) => {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);

const readField = (body, field) => (Object.prototype.hasOwnProperty.call(body, field) ? body[field] : undefined);

export function validateCalculateInput(body) {
  if (!isPlainObject(body)) {
    return fail('body', 'ข้อมูลที่ส่งมาต้องเป็น JSON object เช่น { "method": "pourover", "dose": 15, "ratio": 16 }');
  }

  const method = readField(body, 'method');
  if (typeof method !== 'string' || !METHOD_IDS.includes(method)) {
    return fail('method', `วิธีชงไม่ถูกต้อง ต้องเป็นหนึ่งใน: ${METHOD_IDS.join(', ')}`);
  }
  const preset = CALC_PRESETS[method];

  const dose = readField(body, 'dose');
  if (!isFiniteNumber(dose)) {
    return fail('dose', 'น้ำหนักผงกาแฟต้องเป็นตัวเลข (ไม่ใช่ข้อความ) เช่น 15 หรือ 15.5');
  }
  if (dose < MIN_DOSE || dose > MAX_DOSE) {
    return fail('dose', `น้ำหนักผงกาแฟต้องอยู่ระหว่าง ${MIN_DOSE}–${MAX_DOSE} กรัม`);
  }

  const ratio = readField(body, 'ratio');
  if (!isFiniteNumber(ratio)) {
    return fail('ratio', 'Ratio ต้องเป็นตัวเลข เช่น 16 หรือ 16.5');
  }
  if (ratio < preset.minRatio || ratio > preset.maxRatio) {
    return fail('ratio', `Ratio ของ ${preset.label} ต้องอยู่ระหว่าง 1:${preset.minRatio} ถึง 1:${preset.maxRatio}`);
  }

  // Missing field = 'none'. An explicit null (or any non-string) is rejected.
  const rawSpecies = readField(body, 'species');
  const species = rawSpecies === undefined ? 'none' : rawSpecies;
  if (typeof species !== 'string' || !SPECIES_IDS.includes(species)) {
    return fail('species', `สายพันธุ์ไม่ถูกต้อง ต้องเป็นหนึ่งใน: ${SPECIES_IDS.join(', ')}`);
  }

  const rawRoast = readField(body, 'roast');
  const roast = rawRoast === undefined ? 'none' : rawRoast;
  if (typeof roast !== 'string' || !ROAST_IDS.includes(roast)) {
    return fail('roast', `ระดับการคั่วไม่ถูกต้อง ต้องเป็นหนึ่งใน: ${ROAST_IDS.join(', ')}`);
  }

  return {
    ok: true,
    data: { method, dose: roundTo(dose, 1), ratio, species, roast },
  };
}
