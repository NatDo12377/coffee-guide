// Pure brew-calculation logic for the coffee-guide API.
// No Request/Response here: every function takes plain values and returns plain data,
// so it can be unit-tested with node:test and reused by the Worker entry point.

/* ---------- Method presets (calculation fields only; UI text stays in the client) ---------- */

export const CALC_PRESETS = {
  espresso: { id: 'espresso', label: 'Espresso', ratioMode: 'yield', absorption: 0, minRatio: 1, maxRatio: 3.5, step: 0.1, defaultRatio: 2, defaultDose: 18 },
  moka: { id: 'moka', label: 'Moka Pot', ratioMode: 'water', absorption: 2, minRatio: 7, maxRatio: 12, step: 0.5, defaultRatio: 10, defaultDose: 15 },
  pourover: { id: 'pourover', label: 'Pour-over', ratioMode: 'water', absorption: 2, minRatio: 12, maxRatio: 18, step: 0.5, defaultRatio: 16, defaultDose: 15 },
  frenchpress: { id: 'frenchpress', label: 'French Press', ratioMode: 'water', absorption: 2, minRatio: 12, maxRatio: 18, step: 0.5, defaultRatio: 15, defaultDose: 20 },
  coldbrew: { id: 'coldbrew', label: 'Cold Brew', ratioMode: 'water', absorption: 2, minRatio: 6, maxRatio: 18, step: 0.5, defaultRatio: 15, defaultDose: 50 },
};

export const METHOD_IDS = Object.keys(CALC_PRESETS);
export const SPECIES_IDS = ['none', 'arabica', 'robusta', 'blend'];
export const ROAST_IDS = ['none', 'light', 'medium', 'medium-dark', 'dark'];

// Thai names used inside dial-in notes (e.g. "ช่วงปกติของคั่วเข้ม").
export const ROAST_INFO = {
  light: { nameTh: 'คั่วอ่อน' },
  medium: { nameTh: 'คั่วกลาง' },
  'medium-dark': { nameTh: 'คั่วกลางค่อนเข้ม' },
  dark: { nameTh: 'คั่วเข้ม' },
};

/* ---------- Dial-in tables ---------- */

export const DIAL_IN_ROAST = {
  light: {
    temp: [93, 96],
    ratio: { espresso: 2.4, moka: 11, pourover: 16.5, frenchpress: 16, coldbrew: 14 },
    tips: {
      espresso: 'คั่วอ่อนสกัดยาก ใช้น้ำช่วงบนและบดละเอียดขึ้นเล็กน้อย ถ้ายังเปรี้ยวแหลมให้ยืดเวลาสกัดอีกเล็กน้อย',
      moka: 'คั่วอ่อนใน Moka Pot มักเปรี้ยวจัด ใช้น้ำร้อนจัดตั้งแต่แรก และบดละเอียดขึ้นเล็กน้อย',
      pourover: 'Bloom ราว 45 วินาที แล้วเทต่อเนื่องด้วยน้ำช่วงบน เพื่อดึงความหวานและกลิ่นผลไม้',
      frenchpress: 'แช่ให้ครบ 4–5 นาทีด้วยน้ำช่วงบน จะได้ความหวานและกลิ่นผลไม้ชัดขึ้น',
      coldbrew: 'น้ำเย็นดึงรสจากคั่วอ่อนได้ช้า แช่ในตู้เย็นช่วงปลายราว 16–18 ชม.',
    },
  },
  medium: {
    temp: [90, 94],
    ratio: { espresso: 2, moka: 10, pourover: 16, frenchpress: 15, coldbrew: 15 },
    tips: {
      espresso: 'ตั้งเป้าเวลาสกัด 25–30 วินาที แล้วจูนด้วยเบอร์บด: ไหลเร็วให้บดละเอียดขึ้น ไหลช้าให้บดหยาบลง',
      moka: 'ใช้ไฟกลางค่อนอ่อน และยกลงทันทีที่สีกาแฟเริ่มจางเป็นสีเหลือง',
      pourover: 'ถ้ารสแบนลองเพิ่มอุณหภูมิ 1–2°C ถ้าขมค้างให้บดหยาบขึ้นเล็กน้อย',
      frenchpress: 'แช่ 4 นาทีแล้วช้อนฟองออก ได้รสกลมกล่อม ใส่นมแล้วยังเข้มพอ',
      coldbrew: 'แช่ราว 12–16 ชม. ได้รสช็อกโกแลตและคาราเมล ดื่มง่าย',
    },
  },
  'medium-dark': {
    temp: [88, 92],
    ratio: { espresso: 1.8, moka: 9.5, pourover: 15.5, frenchpress: 15, coldbrew: 15 },
    tips: {
      espresso: 'ใช้อุณหภูมิช่วงล่าง จะได้บอดี้แน่น หวานแบบช็อกโกแลต และขมไม่ค้าง',
      moka: 'ใช้ไฟอ่อนกว่าปกติ แล้วยกลงเร็วขึ้นเล็กน้อย กันรสขมไหม้ช่วงท้าย',
      pourover: 'บดหยาบขึ้นเล็กน้อยและใช้น้ำช่วงล่าง เพื่อไม่ให้ความขมกลบความหวาน',
      frenchpress: 'กดก้านแล้วรินออกทันที คั่วระดับนี้สกัดต่อในเหยือกจนขมได้เร็ว',
      coldbrew: 'แช่ราว 12–14 ชม. ก็พอ รสเข้มหนาเหมาะผสมนม',
    },
  },
  dark: {
    temp: [85, 90],
    ratio: { espresso: 1.7, moka: 9, pourover: 15, frenchpress: 14, coldbrew: 15 },
    tips: {
      espresso: 'ใช้อุณหภูมิช่วงล่างและอย่าลากช็อตนาน เพื่อลดความขมฝาด เหมาะทำเมนูนม',
      moka: 'ใช้ไฟอ่อน และยกลงทันทีเมื่อเริ่มมีเสียงฟู่ เพราะคั่วเข้มขมไหม้ได้ง่ายที่สุด',
      pourover: 'บดหยาบขึ้นและเทให้จบเร็วขึ้น ราว 2:30 นาที เพื่อเลี่ยงรสขมแห้ง',
      frenchpress: 'ลดเวลาแช่เหลือ 3–4 นาที แล้วรินออกทันที',
      coldbrew: 'แช่ราว 12 ชม. ก็พอ แช่นานกว่านี้มักได้รสขมแบบไม้',
    },
  },
};

export const DIAL_IN_SPECIES = {
  arabica: {
    label: 'Arabica',
    temp: [90, 96],
    tips: {
      espresso: 'อาราบิก้าตอบสนองต่ออุณหภูมิชัด ปรับทีละ 1°C: เปรี้ยวไปให้เพิ่ม ขมไปให้ลด',
      moka: 'อาราบิก้าใน Moka Pot จะหวานชัดขึ้น ถ้ายกลงทันทีที่สีกาแฟเริ่มจาง',
      pourover: 'อาราบิก้าตอบสนองต่ออุณหภูมิชัด ปรับทีละ 1–2°C เพื่อดึงกลิ่นผลไม้หรือความหวานที่ต้องการ',
      frenchpress: 'แช่ครบ 4 นาทีแล้วช้อนฟองออก จะได้รสสะอาดและเห็นโน้ตของเมล็ดชัดขึ้น',
      coldbrew: 'Cold Brew ทำให้อาราบิก้าหวานนุ่ม เปรี้ยวน้อยกว่าชงร้อน',
    },
  },
  robusta: {
    label: 'Robusta',
    temp: [88, 92],
    ratioCap: { espresso: 1.8, moka: 9, pourover: 15, frenchpress: 14, coldbrew: 15 },
    tips: {
      espresso: 'โรบัสต้าให้ Crema หนาและบอดี้แน่น ระวังอย่าสกัดนาน เพื่อไม่ให้ขมค้าง',
      moka: 'โรบัสต้าใน Moka Pot เข้มจัด เหมาะทำกาแฟนมหรือกาแฟเย็น ใช้ไฟอ่อนเพื่อลดความขมฝาด',
      pourover: 'โรบัสต้ากับดริป: บดหยาบขึ้นเล็กน้อยและเทให้จบเร็ว เพื่อลดความขมฝาด',
      frenchpress: 'แช่ไม่เกิน 4 นาที แล้วรินออกทันที เพราะโรบัสต้าขมฝาดได้เร็ว',
      coldbrew: 'Cold Brew ช่วยลดความขมของโรบัสต้าได้ดี แช่ราว 12–14 ชม. ก็พอ',
    },
  },
  blend: {
    label: 'Blend',
    temp: [90, 94],
    tips: {
      espresso: 'Blend ส่วนใหญ่ออกแบบมาเพื่อ Espresso จูนด้วยเบอร์บดก่อน ถ้าขมฝาดให้ลดอุณหภูมิลง 1°C',
      moka: 'Blend ที่ผสมโรบัสต้าเข้ากับ Moka Pot ได้ดี ได้บอดี้หนา เหมาะทำกาแฟนม',
      pourover: 'Blend ที่ผสมโรบัสต้าจะเข้มและขมกว่า ถ้าขมฝาดให้ลดอุณหภูมิลง 1°C หรือเทให้จบเร็วขึ้น',
      frenchpress: 'Blend ให้บอดี้หนาใน French Press ถ้าขมไปให้ลดเวลาแช่ลงเล็กน้อย',
      coldbrew: 'Blend ที่ผสมโรบัสต้าให้ Cold Brew บอดี้หนา เหมาะผสมนม',
    },
  },
};

/* ---------- Helpers ---------- */

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const roundTo = (value, decimals = 0) => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

export const formatRatio = (ratio) => `1:${roundTo(ratio, 1)}`;

/* ---------- Strength, ratio advice and dial-in guide ---------- */

export function getStrengthLabel(ratio, ratioMode = 'water') {
  if (ratioMode === 'yield') {
    if (ratio <= 1.5) {
      return { level: 5, label: 'Ristretto', desc: 'ช็อตสั้น เข้มข้นสุด บอดี้แน่น หวาน ขมน้อย (~1:1–1:1.5)' };
    } else if (ratio < 2.5) {
      return { level: 4, label: 'Normale', desc: 'ช็อตมาตรฐาน สมดุลระหว่างความเข้มข้นกับความหวาน (~1:2)' };
    } else {
      return { level: 3, label: 'Lungo', desc: 'ช็อตยาว เนื้อบางลง สกัดมากขึ้น ความขมเด่นขึ้น (~1:2.5–1:3 ขึ้นไป)' };
    }
  }
  if (ratio <= 3.5) {
    return { level: 5, label: 'เข้มข้นมาก', desc: 'ระดับ Espresso เนื้อแน่น เข้มข้น เหมาะเป็นฐานเมนูนม' };
  } else if (ratio < 12) {
    return { level: 4, label: 'เข้มข้น', desc: 'เข้มแบบ Moka Pot หรือหัวเชื้อ Cold Brew ผสมน้ำหรือนมได้' };
  } else if (ratio < 15) {
    return { level: 3, label: 'เข้ม บอดี้หนา', desc: 'ดื่มดำได้ รสชาติชัด เนื้อสัมผัสหนักแน่น' };
  } else if (ratio <= 17) {
    return { level: 2, label: 'สมดุล', desc: 'จุดกลางยอดนิยม เปรี้ยว หวาน ขม กลมกล่อมพอดี' };
  } else {
    return { level: 1, label: 'ใสสะอาด', desc: 'เบา ใส ดื่มง่าย รับรู้โน้ตกลิ่นรสละเอียดได้ชัดขึ้น' };
  }
}

export const ESPRESSO_MIN_TEMP = 86;

export const LIGHT_ROAST_COMPENSATION = {
  espresso: 'บดละเอียดขึ้นเล็กน้อยและใช้อุณหภูมิช่วงบนของช่วงที่แนะนำ',
  moka: 'ใช้น้ำร้อนจัดตั้งแต่แรกและบดละเอียดขึ้นเล็กน้อย',
  pourover: 'บดละเอียดขึ้นเล็กน้อยและใช้อุณหภูมิช่วงบนของช่วงที่แนะนำ',
  frenchpress: 'ใช้อุณหภูมิช่วงบนของช่วงที่แนะนำและแช่ให้ครบเวลา',
  coldbrew: 'แช่ในตู้เย็นช่วงปลายราว 16–18 ชม.',
};

export function getRatioAdvice(methodId, isRobusta, roast, recommendedRatio) {
  const preset = CALC_PRESETS[methodId];
  const isShot = preset.ratioMode === 'yield';
  const rec = formatRatio(recommendedRatio);
  const std = formatRatio(preset.defaultRatio);

  if (isRobusta && roast === 'light') {
    return `จุดสมดุลของโรบัสต้าคั่วอ่อน: ใช้ ${rec} (มาตรฐาน ${std}) เพื่อคุมความขมฝาดของโรบัสต้าเป็นหลัก แล้วชดเชยความเปรี้ยวของคั่วอ่อนด้วยการ${LIGHT_ROAST_COMPENSATION[methodId]} แทนการ${isShot ? 'ลากช็อตให้ยาวขึ้น' : 'เพิ่มปริมาณน้ำ'}`;
  }
  if (recommendedRatio === preset.defaultRatio) {
    return `Ratio แนะนำ ${rec} เท่ากับค่ามาตรฐานของ ${preset.label} ใช้เป็นจุดตั้งต้นได้เลย แล้วจูนต่อด้วยเบอร์บด อุณหภูมิ หรือเวลาสกัด`;
  }
  if (recommendedRatio > preset.defaultRatio) {
    return isShot
      ? `ลากช็อตยาวขึ้นเป็น ${rec} (มาตรฐาน ${std}) เพื่อดึงการสกัดเพิ่มและลดความเปรี้ยวแหลม`
      : `ใช้น้ำมากขึ้นเป็น ${rec} (มาตรฐาน ${std}) เพื่อดึงการสกัดเพิ่ม ให้ความหวานและกลิ่นผลไม้ชัดขึ้น`;
  }
  if (methodId === 'coldbrew' && roast === 'light') {
    return `ใช้ Ratio เข้มขึ้นเป็น ${rec} (มาตรฐาน ${std}) เพราะน้ำเย็นดึงรสจากคั่วอ่อนได้ช้า`;
  }
  return isShot
    ? `ตัดช็อตสั้นลงเป็น ${rec} (มาตรฐาน ${std}) จะได้บอดี้แน่นและคุมความขมฝาดไม่ให้ค้าง`
    : `ใช้ Ratio เข้มขึ้นเป็น ${rec} (มาตรฐาน ${std}) ได้รสหนักแน่น และคุมความขมช่วงท้ายไม่ให้เด่นเกิน`;
}

export function getDialInGuide(methodId, species, roast) {
  if (species === 'none' && roast === 'none') return null;

  const preset = CALC_PRESETS[methodId];
  const roastData = roast !== 'none' ? DIAL_IN_ROAST[roast] : null;
  const roastInfo = roast !== 'none' ? ROAST_INFO[roast] : null;
  const speciesData = species !== 'none' ? DIAL_IN_SPECIES[species] : null;
  const isRobusta = species === 'robusta';
  const needsGentleHeat = isRobusta || roast === 'medium-dark' || roast === 'dark';

  let temperature;
  if (methodId === 'coldbrew') {
    temperature = {
      value: 'น้ำเย็น / อุณหภูมิห้อง (แช่ 12–18 ชม.)',
      note: 'ห้ามใช้น้ำร้อน แช่ในตู้เย็นแล้วกรองด้วยผ้าขาวบางหรือกระดาษกรอง',
    };
  } else if (methodId === 'moka') {
    temperature = {
      value: 'น้ำร้อนจัด (~90°C ขึ้นไป) เติมกระเปาะล่าง',
      note: needsGentleHeat
        ? 'ความร้อนของ Moka Pot คุมที่ไฟ: เมล็ดนี้ใช้ไฟอ่อนลงและยกลงเร็วขึ้น เพื่อลดความขมฝาด'
        : 'ความร้อนของ Moka Pot คุมที่ไฟ: ใช้ไฟกลางค่อนอ่อนให้กาแฟไหลช้าและสม่ำเสมอ',
    };
  } else {
    const [baseLow, baseHigh] = roastData ? roastData.temp : speciesData.temp;
    let low = baseLow;
    let high = baseHigh;
    if (isRobusta && roastData) {
      low -= 2;
      high -= 1;
    }
    if (methodId === 'espresso') {
      // Espresso floor: never raise the lower bound above this roast's own normal lower bound.
      const espressoFloor = Math.min(ESPRESSO_MIN_TEMP, baseLow);
      low = Math.max(low, espressoFloor);
      high = Math.max(high, low + 2);
    }

    const lowDrop = baseLow - low;
    const highDrop = baseHigh - high;
    const formatDrop = (a, b) => (a === b ? `${a}°C` : `${Math.min(a, b)}–${Math.max(a, b)}°C`);

    let note;
    if (isRobusta && roastData) {
      if (lowDrop === 0 && highDrop > 0) {
        note = `ขอบล่างคงไว้ที่ ${low}°C ซึ่งต่ำสุดที่แนะนำสำหรับ ${preset.label} แล้ว จึงคุมอุณหภูมิช่วงล่างและลดขอบบนลง ${highDrop}°C (ช่วงปกติของ${roastInfo.nameTh} ${baseLow}–${baseHigh}°C) เพื่อลดความขมฝาดของโรบัสต้า`;
      } else {
        note = `ต่ำกว่าช่วงปกติของ${roastInfo.nameTh} (${baseLow}–${baseHigh}°C) ลง ${formatDrop(lowDrop, highDrop)} เพราะโรบัสต้าสกัดง่ายและขมฝาดเร็ว ระวังอย่าสกัดนาน`;
      }
    } else if (isRobusta) {
      note = 'โรบัสต้าสกัดง่าย ใช้อุณหภูมิช่วงล่างและระวังอย่าสกัดนาน เพื่อลดความขมฝาด';
    } else if (roastInfo) {
      note = `ช่วงมาตรฐานสำหรับ${roastInfo.nameTh}`;
    } else {
      note = 'เลือกระดับการคั่วเพิ่ม เพื่อให้ช่วงอุณหภูมิแคบและแม่นขึ้น';
    }
    if (methodId === 'espresso') {
      note += ' · ตั้งที่ระบบคุมอุณหภูมิ (PID) ของเครื่อง ถ้ามี';
    }
    temperature = { value: `${low}–${high}°C`, note };
  }

  let recommendedRatio = roastData
    ? roastData.ratio[methodId]
    : isRobusta
      ? DIAL_IN_SPECIES.robusta.ratioCap[methodId]
      : preset.defaultRatio;
  if (isRobusta && roastData) {
    recommendedRatio = Math.min(recommendedRatio, DIAL_IN_SPECIES.robusta.ratioCap[methodId]);
  }
  recommendedRatio = clamp(
    roundTo(Math.round(recommendedRatio / preset.step) * preset.step, 1),
    preset.minRatio,
    preset.maxRatio
  );

  const tips = [getRatioAdvice(methodId, isRobusta, roast, recommendedRatio)];
  // Robusta + light roast pull in opposite directions, so show one balanced line only.
  if (!(isRobusta && roast === 'light')) {
    if (roastData) tips.push(roastData.tips[methodId]);
    if (speciesData) tips.push(speciesData.tips[methodId]);
  }

  const beanLabel = [speciesData ? speciesData.label : null, roastInfo ? roastInfo.nameTh : null]
    .filter(Boolean)
    .join(' · ');

  return { beanLabel, temperature, tips, recommendedRatio };
}

/* ---------- Main entry: one brew calculation ---------- */

/**
 * Calculate one brew from already-validated input.
 * - Espresso (ratioMode 'yield'): ratio is coffee : beverage weight, so brewYield = dose × ratio and water is null.
 * - Other methods: water = dose × ratio, and the grounds hold back ~absorption × dose of it.
 */
export function calculateBrew({ method, dose, ratio, species = 'none', roast = 'none' }) {
  const preset = CALC_PRESETS[method];
  if (!preset) throw new Error(`Unknown method: ${method}`);
  const safeRatio = clamp(ratio, preset.minRatio, preset.maxRatio);

  let water = null;
  let brewYield;
  if (preset.ratioMode === 'yield') {
    brewYield = Math.max(0, roundTo(dose * safeRatio, 1));
  } else {
    water = Math.max(0, Math.round(dose * safeRatio));
    brewYield = Math.max(0, Math.round(water - dose * preset.absorption));
  }

  return {
    water,
    brewYield,
    strength: getStrengthLabel(safeRatio, preset.ratioMode),
    dialIn: getDialInGuide(method, species, roast),
    meta: { method, dose, ratio: safeRatio, species, roast },
  };
}
