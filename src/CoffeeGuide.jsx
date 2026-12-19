import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Coffee,
  Menu,
  X,
  ArrowDown,
  ArrowRight,
  Calculator,
  Search,
  Flame,
  Droplets,
  Thermometer,
  Timer,
  Scale,
  Layers,
  Lightbulb,
  Plus,
  Minus,
  Mountain,
  Leaf,
  MapPin,
  Zap,
  Info,
  Wrench,
  RotateCcw,
  ChevronDown,
  Sparkles,
  SlidersHorizontal,
  Check,
  Wind,
} from 'lucide-react';

/* ============================================================
   1) CONSTANTS & DATA
   ============================================================ */

const FONT_LINK_ID = 'cb-google-fonts';
const FONT_URL =
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap';

const MIN_DOSE = 1;
const MAX_DOSE = 1000;

const NAV_ITEMS = [
  { id: 'hero', label: 'หน้าแรก' },
  { id: 'beans', label: 'เมล็ด & การคั่ว' },
  { id: 'brewing', label: 'วิธีชง' },
  { id: 'calculator', label: 'คำนวณสูตร' },
  { id: 'troubleshoot', label: 'แก้รสชาติ' },
];

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

const METRICS = [
  { key: 'acidity', label: 'Acidity', th: 'ความเปรี้ยว', color: 'var(--cb-accent)' },
  { key: 'body', label: 'Body', th: 'บอดี้', color: 'var(--cb-green)' },
  { key: 'bitterness', label: 'Bitterness', th: 'ความขม', color: 'var(--cb-text)' },
];

const SPECIES = [
  {
    id: 'arabica',
    nameTh: 'อาราบิก้า',
    nameEn: 'Arabica',
    scientific: 'Coffea arabica',
    share: 'ราว 55–60% ของผลผลิตกาแฟโลก',
    flavor:
      'เปรี้ยวสดใส หวานและมีมิติ มีโน้ตผลไม้ ดอกไม้ คาราเมล หรือช็อกโกแลต แล้วแต่แหล่งปลูกและวิธีแปรรูป',
    caffeine: 'ประมาณ 1.2–1.5% ของน้ำหนักเมล็ด',
    altitude: 'ราว 600–2,200 ม. จากระดับน้ำทะเล ชอบอากาศเย็น',
    regions:
      'เอธิโอเปีย เคนยา โคลอมเบีย กัวเตมาลา และภาคเหนือของไทย (เชียงใหม่ เชียงราย น่าน)',
    beanShape: 'ทรงรียาว ร่องกลางโค้งเป็นรูปตัว S',
    bestFor: 'ชงได้ทุกวิธี เด่นเป็นพิเศษกับ Pour-over และ Espresso ที่อยากให้กลิ่นรสชัด',
    note: 'ต้นปลูกยากกว่า ไม่ค่อยทนโรคและแมลง ราคาจึงสูงกว่า',
    profile: { acidity: 4, body: 3, bitterness: 2 },
  },
  {
    id: 'robusta',
    nameTh: 'โรบัสต้า',
    nameEn: 'Robusta',
    scientific: 'Coffea canephora',
    share: 'ราว 40–45% ของผลผลิตกาแฟโลก',
    flavor:
      'ขมเข้ม บอดี้หนา เปรี้ยวน้อย มีโน้ตถั่วคั่ว ดาร์กช็อกโกแลต และธัญพืช บางล็อตมีกลิ่นไม้',
    caffeine: 'ประมาณ 2.2–2.7% สูงเกือบ 2 เท่าของอาราบิก้า',
    altitude: 'ราว 0–800 ม. ทนอากาศร้อนชื้น',
    regions:
      'เวียดนาม บราซิล อินโดนีเซีย ยูกันดา และภาคใต้ของไทย (ชุมพร ระนอง สุราษฎร์ธานี)',
    beanShape: 'ทรงกลมกว่า เมล็ดเล็กกว่า ร่องกลางค่อนข้างตรง',
    bestFor: 'Espresso Blend (ช่วยให้ Crema หนา), Moka Pot, กาแฟใส่นม และกาแฟเย็นสไตล์ไทย',
    note: 'ต้นแข็งแรง ทนโรค ให้ผลผลิตสูง ราคาเข้าถึงง่ายกว่า',
    profile: { acidity: 1, body: 5, bitterness: 5 },
  },
];

const SPECIES_ROWS = [
  { key: 'flavor', label: 'รสชาติ', icon: Coffee },
  { key: 'caffeine', label: 'คาเฟอีน', icon: Zap },
  { key: 'altitude', label: 'ความสูงที่ปลูก', icon: Mountain },
  { key: 'regions', label: 'แหล่งปลูกเด่น', icon: MapPin },
  { key: 'beanShape', label: 'ลักษณะเมล็ด', icon: Leaf },
  { key: 'bestFor', label: 'เหมาะกับการชง', icon: Droplets },
];

const ROAST_FILTERS = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'light', label: 'คั่วอ่อน' },
  { id: 'medium', label: 'คั่วกลาง' },
  { id: 'medium-dark', label: 'คั่วกลางค่อนเข้ม' },
  { id: 'dark', label: 'คั่วเข้ม' },
];

const ROAST_LEVELS = [
  {
    id: 'light',
    nameTh: 'คั่วอ่อน',
    nameEn: 'Light Roast',
    swatch: '#B08158',
    stage: 'หยุดคั่วช่วงปลาย First Crack',
    beanLook: 'สีน้ำตาลอ่อนคล้ายอบเชย ผิวด้าน แห้ง ไม่มีน้ำมันเลย เมล็ดแน่นและแข็ง',
    flavorNotes: ['ดอกไม้ (มะลิ)', 'ซิตรัส / เลมอน', 'เบอร์รี่', 'ชาดำ', 'ผลไม้เมืองร้อน'],
    searchTerms: ['light', 'floral', 'citrus', 'berry', 'tea', 'fruity', 'lemon', 'jasmine', 'ส้ม', 'ผลไม้'],
    scores: { acidity: 5, body: 2, bitterness: 1 },
    recommended: ['Pour-over (V60)', 'AeroPress', 'Cold Brew'],
    brewNote: 'ใช้น้ำ 93–96°C และบดละเอียดขึ้นเล็กน้อย เพราะเมล็ดแน่น สกัดออกยาก',
  },
  {
    id: 'medium',
    nameTh: 'คั่วกลาง',
    nameEn: 'Medium Roast',
    swatch: '#7E4E2C',
    stage: 'หลังจบ First Crack ก่อนถึง Second Crack',
    beanLook: 'สีน้ำตาลกลาง ผิวยังแห้งหรือมีน้ำมันน้อยมาก สีสม่ำเสมอทั้งเมล็ด',
    flavorNotes: ['คาราเมล', 'ช็อกโกแลตนม', 'ถั่วอัลมอนด์', 'แอปเปิ้ลแดง', 'น้ำผึ้ง'],
    searchTerms: ['medium', 'caramel', 'milk chocolate', 'nutty', 'almond', 'apple', 'honey', 'balanced', 'สมดุล'],
    scores: { acidity: 3, body: 3, bitterness: 2 },
    recommended: ['Pour-over', 'French Press', 'Moka Pot', 'Espresso'],
    brewNote: 'น้ำ 90–94°C ปรับใช้ได้กับแทบทุกวิธีชง จึงเป็นจุดเริ่มต้นที่ดีของมือใหม่',
  },
  {
    id: 'medium-dark',
    nameTh: 'คั่วกลางค่อนเข้ม',
    nameEn: 'Medium-Dark Roast',
    swatch: '#583320',
    stage: 'คั่วถึงช่วงต้น Second Crack',
    beanLook: 'สีน้ำตาลเข้ม เริ่มมีจุดน้ำมันบางๆ ขึ้นที่ผิว กลิ่นหอมคั่วชัดขึ้น',
    flavorNotes: ['ดาร์กช็อกโกแลต', 'น้ำตาลทรายแดง', 'เครื่องเทศ', 'ถั่วคั่ว', 'เชอร์รี่ดำ'],
    searchTerms: ['medium dark', 'full city', 'dark chocolate', 'brown sugar', 'spice', 'roasted nut', 'cherry'],
    scores: { acidity: 2, body: 4, bitterness: 3 },
    recommended: ['Espresso', 'Moka Pot', 'French Press', 'กาแฟใส่นม'],
    brewNote: 'น้ำ 88–92°C ช่วยไม่ให้ความขมเด่นจนกลบความหวาน',
  },
  {
    id: 'dark',
    nameTh: 'คั่วเข้ม',
    nameEn: 'Dark Roast',
    swatch: '#2E1B12',
    stage: 'คั่วเลยกลาง Second Crack ไปแล้ว',
    beanLook: 'สีน้ำตาลเข้มเกือบดำ ผิวมันเงา มีน้ำมันออกมาชัดเจน เมล็ดเปราะ',
    flavorNotes: ['โกโก้เข้ม', 'กลิ่นควัน (Smoky)', 'กากน้ำตาล', 'ไม้คั่ว', 'คาราเมลไหม้'],
    searchTerms: ['dark', 'french', 'italian', 'smoky', 'cocoa', 'molasses', 'bold', 'เข้ม', 'ควัน'],
    scores: { acidity: 1, body: 4, bitterness: 5 },
    recommended: ['Espresso + นม (ลาเต้)', 'Moka Pot', 'French Press'],
    brewNote: 'น้ำ 85–90°C และอย่าสกัดนาน เพราะสารที่ให้ความขมละลายออกมาง่าย',
  },
];

const BREW_METHODS = [
  {
    id: 'espresso',
    nameTh: 'เครื่องชงแรงดัน',
    nameEn: 'Espresso',
    icon: Zap,
    description:
      'ใช้แรงดันราว 9 บาร์ดันน้ำร้อนผ่านผงกาแฟที่อัดแน่น ได้ช็อตเข้มข้น บอดี้หนา มี Crema ปิดหน้า เป็นฐานของเมนูนมทั้งหมด',
    params: {
      grind: 'ละเอียดมาก (เนื้อคล้ายแป้งหยาบ)',
      ratio: '1:2 (เช่น ผง 18 ก. → ช็อต 36 ก.)',
      temp: '90–95°C',
      time: '25–30 วินาที',
    },
    steps: [
      'เปิดเครื่องวอร์มให้ร้อนทั่วถึง (ส่วนใหญ่ 15–20 นาที) ใส่ด้ามชง (Portafilter) ทิ้งไว้ในหัวชง และอุ่นแก้วไว้ด้วย',
      'ชั่งผงกาแฟบดสด 18 กรัมลงตะกร้าดับเบิล แล้วเกลี่ยผงให้กระจายเท่ากันทั่วตะกร้า',
      'แทมป์ (Tamp) ให้หน้าผงเรียบและได้ระดับ ใช้แรงกดเท่ากันทุกครั้ง',
      'เช็ดผงที่ติดขอบด้ามชง ล็อกเข้าหัวชง แล้วกดชงทันทีพร้อมเริ่มจับเวลา',
      'หยุดเมื่อช็อตหนักราว 36 กรัม (ชั่งในแก้ว) ภายใน 25–30 วินาที จากนั้นชิมแล้วปรับขนาดบด',
    ],
    proTip:
      'ปรับทีละตัวแปร ล็อกน้ำหนักผงกับน้ำหนักช็อตไว้ แล้วปรับแค่ขนาดบด ถ้าไหลเร็วเกินให้บดละเอียดขึ้น ถ้าไหลช้าเกินให้บดหยาบลง คนส่วนใหญ่สับสนเพราะเปลี่ยนหลายอย่างพร้อมกัน',
  },
  {
    id: 'moka',
    nameTh: 'หม้อต้มกาแฟ',
    nameEn: 'Moka Pot',
    icon: Flame,
    description:
      'ไอน้ำในกระเปาะล่างดันน้ำร้อนขึ้นผ่านผงกาแฟ ได้กาแฟเข้มข้นใกล้เคียง Espresso (แรงดันต่ำกว่ามาก) บอดี้หนา เหมาะทำกาแฟนมที่บ้าน',
    params: {
      grind: 'ละเอียดปานกลาง (ละเอียดกว่าดริปเล็กน้อย)',
      ratio: 'ประมาณ 1:8–1:10',
      temp: 'เติมน้ำร้อนจัด (~90°C ขึ้นไป) ลงกระเปาะล่าง',
      time: '4–5 นาทีบนไฟกลางค่อนอ่อน',
    },
    steps: [
      'ต้มน้ำให้ร้อนจัด แล้วเติมลงกระเปาะล่างให้ระดับน้ำต่ำกว่าวาล์วนิรภัย',
      'ใส่ผงกาแฟให้เต็มกรวยพอดี เกลี่ยหน้าให้เรียบ ห้ามกดอัดเหมือน Espresso',
      'ใช้ผ้าจับกระเปาะล่างที่ร้อน ขันประกอบให้แน่น วางบนไฟกลางค่อนอ่อนโดยเปิดฝาบนไว้',
      'เมื่อกาแฟสีน้ำตาลเข้มเริ่มไหลขึ้นมา ให้คุมไฟให้ไหลช้าและต่อเนื่อง',
      'พอสีกาแฟเริ่มจางเป็นสีเหลืองอ่อนและมีเสียงฟู่ ยกลงทันที แล้วรองก้นด้วยผ้าชุบน้ำเย็นเพื่อหยุดการสกัด',
    ],
    proTip:
      'เริ่มจากน้ำร้อนเสมอ ถ้าเติมน้ำเย็นแล้วตั้งไฟนาน ผงกาแฟจะโดนความร้อนจากตัวหม้อจนขมไหม้และมีรสโลหะ',
  },
  {
    id: 'pourover',
    nameTh: 'ดริปมือ',
    nameEn: 'Pour-over (V60 / Drip)',
    icon: Droplets,
    description:
      'ค่อยๆ เทน้ำร้อนผ่านผงกาแฟบนกระดาษกรอง ได้กาแฟใส สะอาด เห็นโน้ตกลิ่นรสชัด เหมาะกับเมล็ดคั่วอ่อนถึงคั่วกลาง',
    params: {
      grind: 'กลางค่อนละเอียด (คล้ายเกลือป่น)',
      ratio: '1:15–1:17 (ผง 15 ก. : น้ำ 240 ก. ที่ 1:16)',
      temp: '90–96°C',
      time: '2:30–3:30 นาที',
    },
    steps: [
      'พับกระดาษกรอง วางบน Dripper แล้วราดน้ำร้อนให้ทั่วเพื่อล้างกลิ่นกระดาษและวอร์มโถรอง จากนั้นเทน้ำทิ้ง',
      'ใส่ผงกาแฟ 15 กรัม เขย่าเบาๆ ให้หน้าผงเรียบ วางทั้งชุดบนตาชั่งแล้วกดตั้งศูนย์',
      'Bloom: เทน้ำประมาณ 2–3 เท่าของน้ำหนักผง (30–45 กรัม) ให้เปียกทั่ว แล้วรอ 30–45 วินาทีให้ก๊าซออก',
      'เทน้ำวนเป็นก้นหอยช้าๆ จากกลางออกด้านนอก แบ่งเท 2–3 รอบจนครบ 240 กรัม เลี่ยงการเทโดนผนังกระดาษตรงๆ',
      'รอให้น้ำไหลจนหมด รวมเวลาราว 2:30–3:30 นาที แกว่งโถให้กาแฟเข้ากันแล้วเสิร์ฟ',
    ],
    proTip:
      'อย่าข้ามขั้นตอน Bloom เมล็ดคั่วใหม่ยังมีก๊าซ CO₂ อยู่มาก ถ้าไม่ไล่ออกก่อน น้ำจะไหลผ่านผงได้ไม่ทั่ว ทำให้สกัดไม่สม่ำเสมอ แก้วเดียวกันจะมีทั้งรสเปรี้ยวและขมปนกัน',
  },
  {
    id: 'frenchpress',
    nameTh: 'เฟรนช์เพรส',
    nameEn: 'French Press',
    icon: Coffee,
    description:
      'แช่ผงกาแฟในน้ำร้อนแล้วกดแยกกากด้วยตะแกรงโลหะ ได้กาแฟบอดี้หนา ยังมีน้ำมันกาแฟอยู่ ใช้งานง่าย ให้ผลสม่ำเสมอ',
    params: {
      grind: 'หยาบ (คล้ายเกล็ดเกลือทะเล)',
      ratio: '1:15 (ผง 20 ก. : น้ำ 300 ก.)',
      temp: '93–96°C',
      time: 'แช่ 4 นาที',
    },
    steps: [
      'ลวกเหยือกด้วยน้ำร้อนเพื่อวอร์ม แล้วเทน้ำทิ้ง',
      'ใส่ผงกาแฟบดหยาบ 20 กรัม แล้วเทน้ำร้อน 300 กรัมให้ผงเปียกทั่ว',
      'ปิดฝาโดยยังไม่กดก้าน แล้วแช่ทิ้งไว้ 4 นาที',
      'คนชั้นผงที่ลอยหน้า (Crust) ให้จมลง ช้อนฟองออก แล้วกดก้านลงช้าๆ',
      'รินกาแฟออกจากเหยือกให้หมดทันที เพราะถ้าแช่ทิ้งไว้ กาแฟจะสกัดต่อจนขม',
    ],
    proTip:
      'อยากได้แก้วสะอาด ตะกอนน้อย: ครบ 4 นาทีแล้วคน Crust และช้อนฟองออก จากนั้นรอต่ออีก 5 นาทีให้ตะกอนจมก้น แล้วกดก้านลงแค่ผิวน้ำพอ ไม่ต้องกดจนสุด',
  },
];

const PARAM_FIELDS = [
  { key: 'grind', label: 'ขนาดบด (Grind Size)', icon: Layers },
  { key: 'ratio', label: 'อัตราส่วน (Ratio)', icon: Scale },
  { key: 'temp', label: 'อุณหภูมิน้ำ', icon: Thermometer },
  { key: 'time', label: 'เวลาสกัดโดยประมาณ', icon: Timer },
];

const CALC_PRESETS = {
  espresso: {
    id: 'espresso',
    label: 'Espresso',
    defaultRatio: 2,
    minRatio: 1,
    maxRatio: 3.5,
    step: 0.1,
    defaultDose: 18,
    ratioMode: 'yield',
    hint: 'Ratio ของ Espresso นับจากน้ำหนักช็อตที่ได้ในแก้ว ไม่ได้นับน้ำที่เติม · Ristretto ~1:1–1:1.5 · Normale ~1:2 · Lungo ~1:2.5–1:3 ขึ้นไป',
    yieldNote: '',
  },
  moka: {
    id: 'moka',
    label: 'Moka Pot',
    defaultRatio: 10,
    minRatio: 7,
    maxRatio: 12,
    step: 0.5,
    defaultDose: 15,
    ratioMode: 'water',
    hint: 'Ratio คือน้ำในกระเปาะล่างเทียบกับผงในกรวย ขนาดกรวยมักกำหนดปริมาณผงไว้แล้ว และต้องเติมน้ำให้ต่ำกว่าวาล์วนิรภัยเสมอ',
    yieldNote: 'มีน้ำบางส่วนค้างอยู่ใต้กรวย ปริมาณที่ได้จริงอาจน้อยกว่านี้เล็กน้อย',
  },
  pourover: {
    id: 'pourover',
    label: 'Pour-over',
    defaultRatio: 16,
    minRatio: 12,
    maxRatio: 18,
    step: 0.5,
    defaultDose: 15,
    ratioMode: 'water',
    hint: 'จุดเริ่มต้นยอดนิยมคือ 1:15–1:17 · ลด Ratio ถ้าอยากได้บอดี้หนาขึ้น · เพิ่ม Ratio ถ้าอยากได้รสใสขึ้น',
    yieldNote: 'ผงกาแฟจะอุ้มน้ำไว้ราว 2 เท่าของน้ำหนักตัวเอง',
  },
  frenchpress: {
    id: 'frenchpress',
    label: 'French Press',
    defaultRatio: 15,
    minRatio: 12,
    maxRatio: 18,
    step: 0.5,
    defaultDose: 20,
    ratioMode: 'water',
    hint: 'แช่ 4 นาทีด้วยผงบดหยาบ · 1:12–1:14 บอดี้หนัก เหมาะใส่นม · 1:15–1:16 ดื่มดำได้สบาย',
    yieldNote: 'ผงกาแฟจะอุ้มน้ำไว้ราว 2 เท่าของน้ำหนักตัวเอง',
  },
  coldbrew: {
    id: 'coldbrew',
    label: 'Cold Brew',
    defaultRatio: 15,
    minRatio: 6,
    maxRatio: 18,
    step: 0.5,
    defaultDose: 50,
    ratioMode: 'water',
    hint: 'ค่าเริ่มต้น 1:15 คือแบบพร้อมดื่ม ถ้าชอบแบบหัวเชื้อ (Concentrate) ลด Ratio ลงไปแถว 1:8 แล้วเจือจางด้วยน้ำหรือนมก่อนดื่ม · ใช้ผงบดหยาบ แช่ในตู้เย็น 12–18 ชั่วโมง',
    yieldNote: 'ผงกาแฟอุ้มน้ำไว้ราว 2 เท่า กรองด้วยผ้าขาวบางหรือกระดาษกรอง',
  },
};

const CALC_METHOD_ORDER = ['espresso', 'moka', 'pourover', 'frenchpress', 'coldbrew'];

const TROUBLESHOOTING = [
  {
    id: 'under',
    category: 'taste',
    tag: 'Under-extracted',
    title: 'กาแฟเปรี้ยวแหลม จืด บอดี้บาง',
    symptoms: 'เปรี้ยวจี๊ดแบบไม่หวาน รสจบสั้น เนื้อกาแฟบางเหมือนน้ำ บางครั้งมีรสเค็มนิดๆ ปลายลิ้น',
    causes: [
      'บดหยาบเกินไป น้ำไหลผ่านเร็วจนสกัดสารรสชาติออกมาไม่พอ',
      'น้ำไม่ร้อนพอ เห็นผลชัดกับเมล็ดคั่วอ่อนที่สกัดยาก',
      'เวลาสกัดสั้นเกินไป เช่น เทเร็ว หรือแช่ไม่ครบเวลา',
      'น้ำไหลผ่านผงไม่ทั่ว (Channeling) เพราะเกลี่ยผงไม่ดีหรือข้าม Bloom',
    ],
    fixes: [
      'บดละเอียดขึ้นทีละ 1–2 สเต็ป แล้วชิมเทียบ',
      'เพิ่มอุณหภูมิน้ำ 2–3°C (คั่วอ่อนลองใช้ 94–96°C)',
      'ยืดเวลาสกัด เช่น เทน้ำช้าลง หรือแช่ให้ครบเวลา',
      'ทำ Bloom ทุกครั้ง เทน้ำให้ทั่วหน้าผง และเกลี่ยผงก่อนแทมป์',
    ],
  },
  {
    id: 'over',
    category: 'taste',
    tag: 'Over-extracted',
    title: 'กาแฟขมไหม้ ฝาดคอ',
    symptoms: 'ขมค้างลิ้นนาน ฝาดแห้งในปากคล้ายดื่มชาที่แช่นานเกินไป ความหวานและกลิ่นผลไม้หายไป',
    causes: [
      'บดละเอียดเกินไป ผงสัมผัสน้ำนานและสกัดสารขมออกมามากเกิน',
      'น้ำร้อนเกินไป เห็นผลชัดกับเมล็ดคั่วเข้มที่สกัดง่าย',
      'สกัดนานเกินไป หรือแช่กาแฟทิ้งไว้ใน French Press',
      'อุปกรณ์มีคราบน้ำมันกาแฟเก่าสะสม ทำให้มีรสขมหืน',
    ],
    fixes: [
      'บดหยาบขึ้นทีละ 1–2 สเต็ป',
      'ลดอุณหภูมิน้ำ คั่วเข้มลองใช้ 85–90°C',
      'ลดเวลาสกัด และรินกาแฟออกจากเหยือกทันทีเมื่อครบเวลา',
      'ล้างอุปกรณ์ให้สะอาดสม่ำเสมอ เครื่อง Espresso ควร Backflush ตามคู่มือ',
    ],
  },
  {
    id: 'uneven',
    category: 'taste',
    tag: 'Uneven Extraction',
    title: 'เปรี้ยวและขมฝาดปนกันในแก้วเดียว',
    symptoms:
      'จิบแรกเปรี้ยวแหลม แต่ปลายลิ้นขมฝาด รสไม่กลมกล่อม เหมือนมีทั้งส่วนที่สกัดน้อยไปและสกัดมากไปอยู่ในแก้วเดียวกัน',
    causes: [
      'ผงบดไม่สม่ำเสมอ เช่น ใช้เครื่องบดแบบใบมีด (Blade) หรือเฟืองบดสึก จนได้ทั้งผงฝุ่น (Fines) และเม็ดหยาบปนกัน',
      'Channeling: น้ำหาทางไหลผ่านจุดที่ผงบางหรือมีรอยแยก ส่วนอื่นแทบไม่ถูกสกัด',
      'ดริปแล้วเทน้ำไม่ทั่ว ผงติดผนังกระดาษแห้งอยู่ หรือเทแรงจนหน้าผงเป็นหลุม',
      'ข้าม Bloom ทำให้ก๊าซดันน้ำออกจากผงบางจุด',
    ],
    fixes: [
      'ใช้เครื่องบดแบบเฟือง (Burr) และเช็กว่าเฟืองยังคม',
      'Espresso: เกลี่ยผงด้วยเข็ม (WDT) ก่อนแทมป์ให้ได้ระดับ',
      'Pour-over: ทำ Bloom ทุกครั้ง เทวนให้ทั่ว แล้วแกว่ง Dripper เบาๆ ให้หน้าผงเรียบหลังเทจบ',
      'ถ้ามีตะแกรงร่อนผง ร่อนผงฝุ่นที่ละเอียดเกินออกก่อนชง',
    ],
    note: 'อาการนี้แก้ด้วยการเปลี่ยนเบอร์บดอย่างเดียวไม่หาย เพราะต้นเหตุคือความไม่สม่ำเสมอ ไม่ใช่ขนาดเฉลี่ยของผง',
  },
  {
    id: 'strength',
    category: 'taste',
    tag: 'Strength vs Extraction',
    title: 'จืดเกินไป หรือเข้มเกินไป แต่ไม่ได้เปรี้ยวหรือขมผิดปกติ',
    symptoms:
      'รสสมดุลดี หวานพอ ไม่เปรี้ยวแหลม ไม่ขมค้าง แต่รู้สึกเหมือนดื่มน้ำ หรือเข้มหนักจนดื่มยาก',
    causes: [
      'ความเข้มข้น (Strength) กับการสกัด (Extraction) เป็นคนละเรื่องกัน รสที่สมดุลแปลว่าการสกัดโอเคแล้ว',
      'ใช้น้ำมากเกินไปเมื่อเทียบกับผง รสจึงจาง (เช่น ดริปที่ 1:18 ขึ้นไป)',
      'ใช้น้ำน้อยเกินไปเมื่อเทียบกับผง รสจึงหนัก (เช่น ดริปที่ 1:12)',
      'ตักผงด้วยช้อนแทนการชั่ง ปริมาณผงจึงคลาดเคลื่อนได้มาก',
    ],
    fixes: [
      'แก้ที่ Ratio ไม่ใช่เบอร์บด: จืดไปให้ลด Ratio (เพิ่มผงหรือลดน้ำ) เข้มไปให้เพิ่ม Ratio',
      'ปรับครั้งละ 1 สเต็ป เช่น 1:16 → 1:15 แล้วชิมเทียบ',
      'ชั่งทั้งผงและน้ำด้วยตาชั่งทุกครั้ง',
      'ถ้าเข้มไป เติมน้ำร้อนลงในแก้วภายหลัง (Bypass) ได้เลยโดยไม่ต้องชงใหม่',
    ],
    note: 'ถ้าเปลี่ยนเบอร์บดแทน จะไปกระทบการสกัดที่ดีอยู่แล้ว รสอาจกลายเป็นเปรี้ยวหรือขมขึ้นแทน',
  },
  {
    id: 'aroma',
    category: 'aroma',
    tag: 'Freshness & Water',
    title: 'รสแบน ไร้กลิ่นหอม หรือมีกลิ่นกระดาษ / หืน / น้ำแปลก',
    symptoms:
      'ตอนบดแทบไม่มีกลิ่นหอม รสแบนไม่มีมิติ บางครั้งมีกลิ่นกระดาษ กลิ่นน้ำมันหืน หรือกลิ่นคลอรีนติดมา',
    causes: [
      'เมล็ดเก่า หรือบดทิ้งไว้นาน กลิ่นหอมระเหยไปเกือบหมด เพราะผงบดเสื่อมเร็วกว่าเมล็ดทั้งเม็ดมาก',
      'ไม่ได้ราดน้ำร้อนล้างกระดาษกรองก่อนชง จึงมีกลิ่นกระดาษติดมา',
      'น้ำประปามีคลอรีน หรือใช้น้ำกลั่นล้วนที่ไม่มีแร่ธาตุ ทำให้รสแบน',
      'คราบน้ำมันกาแฟเก่าในเครื่องบด เหยือก หรือหัวชง ทำให้มีกลิ่นหืน',
      'เก็บเมล็ดในที่ร้อน โดนแดด หรือภาชนะปิดไม่สนิท',
    ],
    fixes: [
      'ใช้เมล็ดคั่วใหม่ (ราว 1–6 สัปดาห์หลังวันคั่ว ขึ้นกับวิธีชง) และบดก่อนชงทุกครั้ง',
      'ราดน้ำร้อนล้างกระดาษกรองทุกครั้งก่อนใส่ผง',
      'ใช้น้ำกรองหรือน้ำดื่มที่มีแร่ธาตุพอเหมาะ เลี่ยงน้ำกลั่นล้วน',
      'ทำความสะอาดเครื่องบดและอุปกรณ์อย่างสม่ำเสมอ',
      'เก็บเมล็ดในภาชนะทึบแสง ปิดสนิท ไว้ในที่แห้งและเย็น',
    ],
  },
  {
    id: 'crema',
    category: 'flow',
    tag: 'Espresso',
    title: 'ชง Espresso แล้วไม่มี Crema / ไหลเร็วเกินไป',
    symptoms: 'ช็อตไหลเป็นสายน้ำใสภายในไม่ถึง 15–20 วินาที Crema บาง สีซีด หรือหายไปเร็ว รสจางและเปรี้ยว',
    causes: [
      'เมล็ดเก่าเกินไป ก๊าซ CO₂ ที่ทำให้เกิด Crema หมดแล้ว หรือใช้ผงที่บดทิ้งไว้นาน',
      'บดหยาบเกินไปสำหรับ Espresso',
      'ใส่ผงน้อยเกินไปเมื่อเทียบกับขนาดตะกร้า',
      'เกลี่ยผงหรือแทมป์ไม่เรียบ น้ำจึงหาทางไหลผ่านจุดที่ผงบาง (Channeling)',
      'เครื่องยังวอร์มไม่ร้อนพอ',
    ],
    fixes: [
      'ใช้เมล็ดที่คั่วมาแล้วราว 1–4 สัปดาห์ และบดสดก่อนชงทุกครั้ง',
      'บดละเอียดขึ้นจนช็อตไหลครบน้ำหนักในราว 25–30 วินาที',
      'ชั่งผงให้ตรงกับขนาดตะกร้า เช่น 18 กรัมสำหรับตะกร้าดับเบิลทั่วไป',
      'เกลี่ยผงให้ทั่ว (เช่น ใช้เข็ม WDT) แล้วแทมป์ให้ได้ระดับ',
      'วอร์มเครื่องให้ครบเวลา ปล่อยน้ำล้างหัวชงก่อนชง',
    ],
    note: 'อาราบิก้าคั่วอ่อนมี Crema บางกว่าตามธรรมชาติ ส่วน Blend ที่ผสมโรบัสต้ามักให้ Crema หนากว่า',
  },
  {
    id: 'choke',
    category: 'flow',
    tag: 'Choked / Stalled',
    title: 'น้ำไหลช้ามากจนตัน หรือหม้อ Moka Pot พุ่งกระเด็น',
    symptoms:
      'Espresso หยดช้าเกิน 40 วินาทีหรือไม่ไหลเลย ดริปแล้วน้ำค้างในกรวยนาน หรือ Moka Pot พ่นกาแฟพุ่งแรงพร้อมเสียงดัง',
    causes: [
      'บดละเอียดเกินไป หรือมีผงฝุ่น (Fines) มากจนอุดทางไหลของน้ำ',
      'Espresso: ใส่ผงมากเกินขนาดตะกร้า จนหน้าผงชิดฝักบัวหัวชง',
      'Pour-over: เทน้ำแรงหรือคนผงแรง ผงละเอียดจึงไปอุดรูกระดาษกรองที่ก้นกรวย',
      'Moka Pot: ไฟแรงเกินไป บดละเอียดเกิน หรือกดอัดผงในกรวย ทำให้แรงดันพุ่งเร็ว',
      'ตะแกรง ฝักบัวหัวชง หรือแผ่นกรองของ Moka Pot อุดตันจากคราบสะสม',
    ],
    fixes: [
      'บดหยาบขึ้นทีละสเต็ป แล้วจับเวลาเทียบ',
      'Espresso: ชั่งผงให้พอดีขนาดตะกร้า ให้เหลือที่ว่างเหนือหน้าผงเล็กน้อย',
      'Pour-over: เทเบาลง และอย่าคนผงแรงจนผงละเอียดไปกองที่ก้นกรวย',
      'Moka Pot: ใช้ไฟกลางค่อนอ่อน ห้ามกดอัดผง เปิดฝาสังเกตการไหล และยกลงทันทีถ้าเริ่มพุ่ง',
      'ล้างตะแกรง ฝักบัวหัวชง และแผ่นกรอง Moka Pot ให้สะอาด',
    ],
    note: 'ความปลอดภัย: ถ้าวาล์วนิรภัยของ Moka Pot มีไอน้ำพ่นออกมา ให้ยกลงจากเตาทันที และอย่าเปิดหม้อขณะที่ยังร้อนจัด',
  },
];

const TROUBLE_FILTERS = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'taste', label: 'รสชาติ' },
  { id: 'aroma', label: 'กลิ่นแปลก' },
  { id: 'flow', label: 'การไหล & อุปกรณ์' },
];

const TROUBLE_CATEGORY_META = {
  taste: { label: 'รสชาติ', icon: Coffee },
  aroma: { label: 'กลิ่นแปลก', icon: Wind },
  flow: { label: 'การไหล & อุปกรณ์', icon: Wrench },
};

const TROUBLE_COUNTS = TROUBLE_FILTERS.reduce((counts, filter) => {
  counts[filter.id] =
    filter.id === 'all'
      ? TROUBLESHOOTING.length
      : TROUBLESHOOTING.filter((item) => item.category === filter.id).length;
  return counts;
}, {});

const ANALYSIS_AXES = [
  {
    id: 'extraction',
    title: 'แกนการสกัด',
    scale: 'เปรี้ยว ↔ ขม',
    fix: 'ขนาดบด · อุณหภูมิน้ำ · เวลาสกัด',
    desc: 'เปรี้ยวแหลมแปลว่าสกัดน้อยไป ขมฝาดแปลว่าสกัดมากไป ให้ปรับไปทางตรงข้ามกับอาการ',
    icon: Flame,
  },
  {
    id: 'strength',
    title: 'แกนความเข้มข้น',
    scale: 'จืด ↔ เข้ม',
    fix: 'อัตราส่วน (Ratio ผง : น้ำ)',
    desc: 'รสสมดุลแต่จางหรือหนักเกินไป ให้แก้ที่ Ratio โดยไม่ต้องแตะเบอร์บด',
    icon: Scale,
  },
  {
    id: 'basics',
    title: 'แกนปัจจัยพื้นฐาน',
    scale: 'รสแบน / กลิ่นแปลก',
    fix: 'ความสดเมล็ด · คุณภาพน้ำ · ความสะอาดอุปกรณ์',
    desc: 'ถ้าปรับสูตรแล้วไม่ดีขึ้น ปัญหามักอยู่ที่วัตถุดิบหรืออุปกรณ์ ไม่ใช่ที่สูตร',
    icon: Leaf,
  },
];

const BEAN_SPECIES_OPTIONS = [
  { id: 'none', label: 'ไม่ระบุ' },
  { id: 'arabica', label: 'Arabica' },
  { id: 'robusta', label: 'Robusta' },
  { id: 'blend', label: 'Blend' },
];

const BEAN_ROAST_OPTIONS = [
  { id: 'none', label: 'ไม่ระบุ' },
  ...ROAST_LEVELS.map((roast) => ({ id: roast.id, label: roast.nameTh })),
];

/* ============================================================
   2) HELPERS
   ============================================================ */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const roundTo = (value, decimals = 0) => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

const formatNumber = (value, decimals = 0) =>
  Number(value).toLocaleString('en-US', { maximumFractionDigits: decimals });

const formatRatio = (ratio) => `1:${roundTo(ratio, 1)}`;

const normalizeText = (text) => String(text).toLowerCase().trim();

// Thai transliterated words the browser's line breaker may split mid-word (e.g. "บางล็อ|ต").
// Longest first so the regex alternation prefers "ดาร์กช็อกโกแลต" over "ช็อกโกแลต".
const NO_BREAK_WORDS = [
  'ดาร์กช็อกโกแลต',
  'ช็อกโกแลตนม',
  'ช็อกโกแลต',
  'บางล็อต',
  'ล็อต',
  'อาราบิก้า',
  'โรบัสต้า',
  'อัลมอนด์',
  'แอปเปิ้ล',
  'คาราเมล',
  'คาเฟอีน',
  'เบอร์รี่',
  'ซิตรัส',
  'เชอร์รี่',
];

const NO_BREAK_PATTERN = new RegExp(`(${NO_BREAK_WORDS.join('|')})`);

function formatThaiText(text) {
  return String(text)
    .split(NO_BREAK_PATTERN)
    .map((part, index) =>
      index % 2 === 1 ? (
        <span key={index} className="whitespace-nowrap">
          {part}
        </span>
      ) : (
        part
      )
    );
}

const NUMERIC_PATTERN = /^[-+]?(\d+\.?\d*|\.\d+)$/;
const THOUSANDS_PATTERN = /^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/;

function parseDose(raw) {
  const rawTrimmed = String(raw).trim();
  const text = THOUSANDS_PATTERN.test(rawTrimmed)
    ? rawTrimmed.replace(/,/g, '')
    : rawTrimmed.replace(',', '.');
  if (text === '') {
    return { value: MIN_DOSE, warning: 'ยังไม่ได้กรอกน้ำหนัก ตอนนี้คำนวณด้วยค่าต่ำสุด 1 กรัมไปก่อน' };
  }
  if (!NUMERIC_PATTERN.test(text)) {
    return { value: MIN_DOSE, warning: 'กรอกได้เฉพาะตัวเลข เช่น 15 หรือ 15.5' };
  }
  const numeric = Number(text);
  if (numeric <= 0) {
    return { value: MIN_DOSE, warning: 'น้ำหนักต้องมากกว่า 0 ระบบจึงล็อกไว้ที่ค่าต่ำสุด 1 กรัม' };
  }
  if (numeric < MIN_DOSE) {
    return { value: MIN_DOSE, warning: 'ใส่ได้ต่ำสุด 1 กรัม ระบบปรับเป็น 1 กรัมให้แล้ว' };
  }
  if (numeric > MAX_DOSE) {
    return {
      value: MAX_DOSE,
      warning: `ใส่ได้สูงสุด ${formatNumber(MAX_DOSE)} กรัม ระบบล็อกไว้ที่ค่าสูงสุด`,
    };
  }
  return { value: roundTo(numeric, 1), warning: '' };
}

/* ---------- Brew calculation API (formulas live in worker/calculator.js) ---------- */

const API_CALCULATE_URL = '/api/calculate';
const API_DEBOUNCE_MS = 250;
const DEFAULT_RETRY_AFTER_SECONDS = 10;

function parseRetryAfter(headerValue) {
  if (!headerValue) return DEFAULT_RETRY_AFTER_SECONDS;
  const seconds = Number(headerValue);
  if (Number.isFinite(seconds) && seconds >= 0) return Math.max(1, Math.ceil(seconds));
  const retryDate = Date.parse(headerValue);
  if (Number.isFinite(retryDate)) return Math.max(1, Math.ceil((retryDate - Date.now()) / 1000));
  return DEFAULT_RETRY_AFTER_SECONDS;
}

// Sends the current inputs to POST /api/calculate: debounced, and an older request is
// aborted whenever the inputs change, so only the latest answer is shown.
function useBrewCalculation({ method, dose, ratio, species, roast }) {
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error' | 'rate_limited'
  const [errorMessage, setErrorMessage] = useState('');
  const [retryWait, setRetryWait] = useState(0);
  const [retryAfter, setRetryAfter] = useState(0);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(API_CALCULATE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ method, dose, ratio, species, roast }),
          signal: controller.signal,
        });
        const payload = await response.json().catch(() => null);
        if (controller.signal.aborted) return;

        if (response.status === 429) {
          const wait = parseRetryAfter(response.headers.get('Retry-After'));
          setRetryWait(wait);
          setRetryAfter(wait);
          setErrorMessage(payload?.error?.message || 'คำขอถี่เกินกำหนด กรุณารอสักครู่แล้วลองใหม่');
          setStatus('rate_limited');
          return;
        }
        if (!response.ok || !payload || payload.ok !== true) {
          setErrorMessage(payload?.error?.message || `เซิร์ฟเวอร์ตอบกลับผิดพลาด (HTTP ${response.status})`);
          setStatus('error');
          return;
        }
        setResult(payload.data);
        setErrorMessage('');
        setStatus('success');
      } catch (error) {
        if (controller.signal.aborted || error?.name === 'AbortError') return;
        setErrorMessage('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่');
        setStatus('error');
      }
    }, API_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [method, dose, ratio, species, roast, attempt]);

  // Count down the Retry-After seconds after a 429.
  useEffect(() => {
    if (status !== 'rate_limited' || retryAfter <= 0) return undefined;
    const timer = setTimeout(() => setRetryAfter((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => clearTimeout(timer);
  }, [status, retryAfter]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  return { result, status, errorMessage, retryWait, retryAfter, retry };
}

function scrollToSection(id) {
  if (typeof document === 'undefined') return;
  const element = document.getElementById(id);
  if (!element) return;
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
}

/* ============================================================
   3) GLOBAL STYLES & FONT LOADER
   ============================================================ */

const GLOBAL_CSS = `
.cb-root {
  --cb-bg: #FAF7F2;
  --cb-surface: #FFFFFF;
  --cb-border: #EAE2D7;
  --cb-border-strong: #D9CBB9;
  --cb-text: #2C1E18;
  --cb-muted: #6E5D53;
  --cb-accent: #C08261;
  --cb-accent-strong: #985C3D;
  --cb-accent-soft: #F6ECE4;
  --cb-green: #2F4F4F;
  --cb-green-hover: #223A3A;
  --cb-green-soft: #E8EFEE;
  --cb-danger: #A84A32;
  --cb-danger-soft: #FBEDE8;
  background: var(--cb-bg);
  color: var(--cb-text);
  font-family: 'IBM Plex Sans Thai', system-ui, -apple-system, 'Segoe UI', sans-serif;
  min-height: 100vh;
  -webkit-font-smoothing: antialiased;
  line-height: 1.65;
}
.cb-root *, .cb-root *::before, .cb-root *::after { box-sizing: border-box; }
.cb-serif { font-family: 'Playfair Display', Georgia, 'Times New Roman', serif; }
.cb-display { line-height: 1.3; letter-spacing: -0.01em; }
.cb-muted { color: var(--cb-muted); }
.cb-accent { color: var(--cb-accent-strong); }
.cb-green { color: var(--cb-green); }
.cb-section { scroll-margin-top: 76px; }
.cb-hero-ratio-unit { font-size: 11px; line-height: 1.4; }
@media (min-width: 640px) {
  .cb-hero-ratio-unit { font-size: 12px; }
}
@media (max-width: 359px) {
  .cb-hero-ratios { grid-template-columns: 1fr; }
  .cb-hero-ratios .cb-hero-ratio {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'label num'
      'unit num';
    column-gap: 12px;
    align-items: center;
    padding: 10px 12px;
  }
  .cb-hero-ratios .cb-hero-ratio > dt { grid-area: label; }
  .cb-hero-ratios .cb-hero-ratio-unit { grid-area: unit; }
  .cb-hero-ratios .cb-hero-ratio-num {
    grid-area: num;
    align-self: center;
    margin-top: 0;
  }
}
.cb-divider { border-top: 1px solid var(--cb-border); }

.cb-nav {
  background: rgba(250, 247, 242, 0.9);
  backdrop-filter: saturate(140%) blur(10px);
  -webkit-backdrop-filter: saturate(140%) blur(10px);
  border-bottom: 1px solid var(--cb-border);
}
.cb-nav-link {
  position: relative;
  color: var(--cb-muted);
  transition: color .2s ease;
  text-decoration: none;
}
.cb-nav-link:hover { color: var(--cb-text); }
.cb-nav-link.is-active { color: var(--cb-text); font-weight: 500; }
.cb-nav-link.is-active::after {
  content: '';
  position: absolute;
  left: 0; right: 0; bottom: -6px;
  height: 2px;
  border-radius: 2px;
  background: var(--cb-accent);
}
.cb-mobile-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: 12px;
  color: var(--cb-text);
  text-decoration: none;
  transition: background-color .2s ease;
}
.cb-mobile-link:hover { background: var(--cb-accent-soft); }
.cb-mobile-link.is-active { background: var(--cb-accent-soft); font-weight: 500; }
.cb-mobile-panel { animation: cbSlideDown .22s ease; }

.cb-card {
  background: var(--cb-surface);
  border: 1px solid var(--cb-border);
  border-radius: 20px;
  transition: transform .28s ease, box-shadow .28s ease, border-color .28s ease;
}
.cb-card-hover:hover {
  transform: translateY(-3px);
  border-color: var(--cb-border-strong);
  box-shadow: 0 18px 36px -22px rgba(44, 30, 24, 0.35);
}

.cb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .5rem;
  border-radius: 999px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color .2s ease, color .2s ease, border-color .2s ease, transform .15s ease;
}
.cb-btn:active { transform: scale(0.98); }
.cb-btn-primary { background: var(--cb-green); color: #FFFFFF; border: 1px solid var(--cb-green); }
.cb-btn-primary:hover { background: var(--cb-green-hover); border-color: var(--cb-green-hover); }
.cb-btn-outline { background: transparent; color: var(--cb-text); border: 1px solid var(--cb-text); }
.cb-btn-outline:hover { background: var(--cb-text); color: var(--cb-bg); }
.cb-btn-soft { background: var(--cb-accent-soft); color: var(--cb-accent-strong); border: 1px solid transparent; }
.cb-btn-soft:hover { background: #EFDCCD; }
.cb-btn-ghost { background: transparent; color: var(--cb-green); border: 1px solid transparent; }
.cb-btn-ghost:hover { background: var(--cb-green-soft); }
.cb-btn-light { background: #FFFFFF; color: var(--cb-green); border: 1px solid #FFFFFF; }
.cb-btn-light:hover { background: var(--cb-accent-soft); border-color: var(--cb-accent-soft); }

.cb-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  border: 1px solid var(--cb-border);
  background: var(--cb-surface);
  color: var(--cb-text);
  cursor: pointer;
  transition: background-color .2s ease, border-color .2s ease, color .2s ease;
}
.cb-icon-btn:hover:not(:disabled) { border-color: var(--cb-accent); color: var(--cb-accent-strong); }
.cb-icon-btn:disabled { opacity: .4; cursor: not-allowed; }

.cb-chip {
  border: 1px solid var(--cb-border);
  background: var(--cb-surface);
  color: var(--cb-muted);
  border-radius: 999px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color .2s ease, color .2s ease, border-color .2s ease;
}
.cb-chip:hover { border-color: var(--cb-accent); color: var(--cb-text); }
.cb-chip.is-active { background: var(--cb-text); border-color: var(--cb-text); color: var(--cb-bg); }
.cb-chip-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  margin-left: 6px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--cb-bg);
  color: var(--cb-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.cb-chip.is-active .cb-chip-count { background: rgba(250, 247, 242, 0.18); color: var(--cb-bg); }

.cb-tab {
  border: 1px solid var(--cb-border);
  background: var(--cb-surface);
  color: var(--cb-muted);
  border-radius: 14px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color .2s ease, color .2s ease, border-color .2s ease;
}
.cb-tab:hover { border-color: var(--cb-green); color: var(--cb-text); }
.cb-tab.is-active { background: var(--cb-green); border-color: var(--cb-green); color: #FFFFFF; }

.cb-method {
  border: 1px solid var(--cb-border);
  background: var(--cb-surface);
  border-radius: 14px;
  text-align: left;
  cursor: pointer;
  transition: border-color .2s ease, background-color .2s ease, box-shadow .2s ease;
}
.cb-method:hover { border-color: var(--cb-accent); }
.cb-method.is-active {
  border-color: var(--cb-green);
  background: var(--cb-green-soft);
  box-shadow: inset 0 0 0 1px var(--cb-green);
}

.cb-badge {
  display: inline-flex;
  align-items: center;
  gap: .3rem;
  border-radius: 999px;
  font-size: 12px;
  line-height: 1.4;
  padding: 3px 10px;
  font-weight: 500;
}
.cb-badge-accent { background: var(--cb-accent-soft); color: var(--cb-accent-strong); }
.cb-badge-green { background: var(--cb-green-soft); color: var(--cb-green); }
.cb-badge-neutral { background: var(--cb-bg); color: var(--cb-muted); border: 1px solid var(--cb-border); }
.cb-badge-match { background: var(--cb-accent); color: #FFFFFF; }

.cb-input {
  background: var(--cb-surface);
  border: 1px solid var(--cb-border);
  color: var(--cb-text);
  transition: border-color .2s ease, box-shadow .2s ease;
}
.cb-input::placeholder { color: #A3958B; }
.cb-input[type="search"]::-webkit-search-cancel-button,
.cb-input[type="search"]::-webkit-search-decoration {
  -webkit-appearance: none;
  appearance: none;
  display: none;
}
.cb-num {
  font-family: 'IBM Plex Sans Thai', system-ui, -apple-system, 'Segoe UI', sans-serif;
  font-variant-numeric: tabular-nums lining-nums;
  letter-spacing: -0.01em;
}
.cb-input:focus { outline: none; border-color: var(--cb-accent); box-shadow: 0 0 0 3px rgba(192, 130, 97, 0.2); }
.cb-input.is-invalid { border-color: var(--cb-danger); }
.cb-input.is-invalid:focus { box-shadow: 0 0 0 3px rgba(168, 74, 50, 0.18); }

.cb-root button:focus-visible,
.cb-root a:focus-visible,
.cb-root input:focus-visible {
  outline: 2px solid var(--cb-accent);
  outline-offset: 2px;
}

.cb-bar-seg { height: 8px; border-radius: 999px; background: var(--cb-border); transition: background-color .3s ease; }

.cb-range {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 6px;
  border-radius: 999px;
  outline: none;
  cursor: pointer;
  background: linear-gradient(to right, var(--cb-accent) 0%, var(--cb-accent) var(--fill, 50%), var(--cb-border) var(--fill, 50%), var(--cb-border) 100%);
}
.cb-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  box-sizing: border-box;
  width: 24px; height: 24px;
  border-radius: 50%;
  background: var(--cb-surface);
  border: 3px solid var(--cb-green);
  box-shadow: 0 2px 8px rgba(44, 30, 24, 0.22);
  transition: transform .15s ease;
}
.cb-range::-webkit-slider-thumb:hover { transform: scale(1.1); }
.cb-range::-moz-range-thumb {
  box-sizing: border-box;
  width: 24px; height: 24px;
  border-radius: 50%;
  background: var(--cb-surface);
  border: 3px solid var(--cb-green);
  box-shadow: 0 2px 8px rgba(44, 30, 24, 0.22);
}
.cb-range::-moz-range-track { background: transparent; }

.cb-result-panel { background: var(--cb-green); color: #FFFFFF; border-radius: 24px; }
.cb-result-item { background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 16px; }
.cb-result-muted { color: rgba(255, 255, 255, 0.72); }
.cb-result-item { transition: opacity .2s ease; }
.cb-results-loading .cb-result-item, .cb-dimmed { opacity: 0.6; }
.cb-status-line { min-height: 1.25rem; line-height: 1.25rem; margin: 0; }
.cb-api-alert { background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.28); border-radius: 16px; }
.cb-btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }
.cb-strength-seg { height: 6px; border-radius: 999px; background: rgba(255, 255, 255, 0.18); transition: background-color .3s ease; }
.cb-strength-seg.is-on { background: #E3B597; }

.cb-warning { background: var(--cb-danger-soft); color: var(--cb-danger); border-radius: 12px; }

.cb-step-num {
  background: var(--cb-accent-soft);
  color: var(--cb-accent-strong);
  border-radius: 999px;
  flex-shrink: 0;
}
.cb-tip { background: var(--cb-accent-soft); border-radius: 16px; border: 1px dashed #E2C4AF; }

.cb-accordion-panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .32s ease; }
.cb-accordion-panel.is-open { grid-template-rows: 1fr; }
.cb-accordion-inner { overflow: hidden; min-height: 0; }
.cb-chevron { transition: transform .3s ease; }
.cb-chevron.is-open { transform: rotate(180deg); }
.cb-accordion-trigger { cursor: pointer; background: transparent; border: none; text-align: left; width: 100%; color: inherit; }

.cb-roast-strip { height: 10px; border-radius: 999px; background: linear-gradient(to right, #B08158, #7E4E2C, #583320, #2E1B12); }
.cb-scroll-x { scrollbar-width: none; -ms-overflow-style: none; }
.cb-scroll-x::-webkit-scrollbar { display: none; }

.cb-fade { animation: cbFade .35s ease; }
@keyframes cbFade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@keyframes cbSlideDown { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }

@media (prefers-reduced-motion: reduce) {
  .cb-root *, .cb-root *::before, .cb-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`;

function GlobalStyles() {
  return <style>{GLOBAL_CSS}</style>;
}

function FontLoader() {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const preconnects = [
      { href: 'https://fonts.googleapis.com', crossOrigin: false },
      { href: 'https://fonts.gstatic.com', crossOrigin: true },
    ];
    preconnects.forEach(({ href, crossOrigin }) => {
      if (document.querySelector(`link[rel="preconnect"][href="${href}"]`)) return;
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = href;
      if (crossOrigin) link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    });

    const alreadyLoaded =
      document.getElementById(FONT_LINK_ID) ||
      document.querySelector('link[rel="stylesheet"][href*="IBM+Plex+Sans+Thai"]');
    if (alreadyLoaded) return;

    const stylesheet = document.createElement('link');
    stylesheet.id = FONT_LINK_ID;
    stylesheet.rel = 'stylesheet';
    stylesheet.href = FONT_URL;
    document.head.appendChild(stylesheet);
  }, []);

  return null;
}

/* ============================================================
   4) HOOKS
   ============================================================ */

function useActiveSection(sectionIds) {
  const [activeSection, setActiveSection] = useState(sectionIds[0]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    let observer;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActiveSection(entry.target.id);
          });
        },
        { rootMargin: '-20% 0px -60% 0px', threshold: 0 }
      );
      sectionIds.forEach((id) => {
        const element = document.getElementById(id);
        if (element) observer.observe(element);
      });
    }

    const handleScroll = () => {
      const scrolledToBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (scrolledToBottom) setActiveSection(sectionIds[sectionIds.length - 1]);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [sectionIds]);

  return [activeSection, setActiveSection];
}

/* ============================================================
   5) SHARED UI PIECES
   ============================================================ */

function SectionHeader({ index, eyebrow, title, description }) {
  return (
    <div className="mb-10 max-w-3xl">
      <div className="mb-3 flex items-center gap-3">
        <span className="cb-serif cb-accent text-lg italic">{index}</span>
        <span className="h-px w-10" style={{ background: 'var(--cb-accent)' }} />
        <span className="cb-muted text-xs font-medium uppercase tracking-widest">{eyebrow}</span>
      </div>
      <h2 className="cb-display text-3xl font-semibold sm:text-4xl">{title}</h2>
      {description && <p className="cb-muted mt-4 text-base sm:text-lg">{description}</p>}
    </div>
  );
}

function FlavorBar({ label, sublabel, value, max = 5, color }) {
  return (
    <div
      className="flex items-center gap-3"
      role="meter"
      aria-label={`${sublabel} (${label})`}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <div className="w-24 shrink-0 leading-tight">
        <div className="text-sm font-medium">{label}</div>
        <div className="cb-muted text-xs">{sublabel}</div>
      </div>
      <div className="flex flex-1 gap-1">
        {Array.from({ length: max }, (_, i) => (
          <span
            key={i}
            className="cb-bar-seg flex-1"
            style={i < value ? { background: color } : undefined}
          />
        ))}
      </div>
      <span className="cb-serif w-8 text-right text-sm">
        {value}/{max}
      </span>
    </div>
  );
}

function FlavorProfile({ scores }) {
  return (
    <div className="space-y-3">
      {METRICS.map((metric) => (
        <FlavorBar
          key={metric.key}
          label={metric.label}
          sublabel={metric.th}
          value={scores[metric.key]}
          color={metric.color}
        />
      ))}
    </div>
  );
}

/* ============================================================
   6) NAVBAR
   ============================================================ */

function Navbar({ activeSection, onNavigate }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const headerRef = useRef(null);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };
    const handleOutsidePress = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleOutsidePress);
    document.addEventListener('touchstart', handleOutsidePress, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleOutsidePress);
      document.removeEventListener('touchstart', handleOutsidePress);
    };
  }, [isMenuOpen]);

  const handleClick = (event, id) => {
    event.preventDefault();
    if (isMenuOpen) {
      setIsMenuOpen(false);
      // The open mobile panel pushes content down; wait until it has unmounted
      // so the scroll target is measured with the final header height.
      requestAnimationFrame(() => requestAnimationFrame(() => onNavigate(id)));
    } else {
      onNavigate(id);
    }
  };

  return (
    <header ref={headerRef} className="cb-nav sticky top-0 z-50">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6" aria-label="เมนูหลัก">
        <a
          href="#hero"
          onClick={(event) => handleClick(event, 'hero')}
          className="flex items-center gap-2"
          style={{ color: 'var(--cb-text)', textDecoration: 'none' }}
        >
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full"
            style={{ background: 'var(--cb-text)', color: 'var(--cb-bg)' }}
          >
            <Coffee size={18} aria-hidden="true" />
          </span>
          <span className="cb-serif text-lg font-semibold">Home Brew Notes</span>
        </a>

        <ul className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(event) => handleClick(event, item.id)}
                className={`cb-nav-link text-sm ${activeSection === item.id ? 'is-active' : ''}`}
                aria-current={activeSection === item.id ? 'location' : undefined}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="md:hidden">
          <button
            type="button"
            className="cb-icon-btn h-11 w-11"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="cb-mobile-menu"
            aria-label={isMenuOpen ? 'ปิดเมนู' : 'เปิดเมนู'}
          >
            {isMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {isMenuOpen && (
        <div id="cb-mobile-menu" className="cb-mobile-panel cb-divider px-4 pb-4 pt-2 md:hidden">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(event) => handleClick(event, item.id)}
                  className={`cb-mobile-link px-4 py-3 text-base ${activeSection === item.id ? 'is-active' : ''}`}
                  aria-current={activeSection === item.id ? 'location' : undefined}
                >
                  {item.label}
                  <ArrowRight size={16} className="cb-muted" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}

/* ============================================================
   7) SECTION 1: HERO
   ============================================================ */

const HERO_STATS = [
  { value: ROAST_LEVELS.length, label: 'ระดับการคั่ว' },
  { value: BREW_METHODS.length, label: 'วิธีชงพร้อมขั้นตอน' },
  { value: CALC_METHOD_ORDER.length, label: 'สูตรในเครื่องคำนวณ' },
  { value: TROUBLESHOOTING.length, label: 'อาการยอดฮิตพร้อมวิธีแก้' },
];

const HERO_RATIOS = [
  { id: 'espresso', label: 'Espresso', ratio: CALC_PRESETS.espresso.defaultRatio, unit: 'น้ำหนักช็อต' },
  { id: 'moka', label: 'Moka Pot', ratio: CALC_PRESETS.moka.defaultRatio, unit: 'น้ำในหม้อ' },
  { id: 'pourover', label: 'Pour-over', ratio: CALC_PRESETS.pourover.defaultRatio, unit: 'น้ำที่เท' },
];

const HERO_FACTS = [
  { icon: Thermometer, text: 'น้ำ 85–96°C ตามระดับคั่ว (ไม่ใช่น้ำเดือดพล่าน)' },
  { icon: Layers, text: 'บดสดก่อนชง กลิ่นหอมต่างกันชัด' },
  { icon: Scale, text: 'ชั่งด้วยตาชั่ง แทนการตักด้วยช้อน' },
];

function HeroSection({ onNavigate }) {
  return (
    <section id="hero" className="cb-section">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 md:pt-20 lg:grid-cols-12 lg:pb-24">
        <div className="lg:col-span-7">
          <p className="cb-serif cb-accent mb-5 text-lg italic">The Home Brewer&apos;s Field Guide</p>
          <h1 className="cb-display text-4xl font-semibold sm:text-5xl lg:text-6xl">
            ชงกาแฟที่บ้านให้อร่อย
            <br />
            เริ่มจาก<span className="cb-accent">เข้าใจ</span>เมล็ด
          </h1>
          <p className="cb-muted mt-6 max-w-xl text-base sm:text-lg">
            รวมเรื่องสายพันธุ์ ระดับการคั่ว สูตรชง และวิธีแก้รสชาติเพี้ยนไว้ในที่เดียว
            <br className="hidden sm:block" />
            อ่านจบแล้วไปชงได้เลย ไม่ต้องเดาอีกต่อไป
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              className="cb-btn cb-btn-primary px-6 py-3 text-base"
              onClick={() => onNavigate('beans')}
            >
              เริ่มเรียนรู้เรื่องเมล็ด
              <ArrowDown size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="cb-btn cb-btn-outline px-6 py-3 text-base"
              onClick={() => onNavigate('calculator')}
            >
              <Calculator size={18} aria-hidden="true" />
              คำนวณสูตรชง
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="cb-card p-5 sm:p-8">
            <div className="flex items-center justify-between">
              <span className="cb-muted text-xs uppercase tracking-widest">No. 01 · Brew Basics</span>
              <Sparkles size={18} className="cb-accent" aria-hidden="true" />
            </div>
            <div className="mt-5">
              <p className="text-sm font-semibold">ช่วง Ratio ตั้งต้นของ 3 สายหลัก</p>
              <dl className="cb-hero-ratios mt-3 grid grid-cols-3 gap-2">
                {HERO_RATIOS.map((item) => (
                  <div
                    key={item.id}
                    className="cb-hero-ratio min-w-0 rounded-xl px-2.5 py-2.5 sm:px-3 sm:py-3"
                    style={{ background: 'var(--cb-bg)', border: '1px solid var(--cb-border)' }}
                  >
                    <dt className="cb-hero-ratio-label whitespace-nowrap text-xs font-medium">{item.label}</dt>
                    <dd className="cb-hero-ratio-num cb-num mt-1 whitespace-nowrap text-xl font-semibold sm:text-2xl lg:text-3xl">
                      {formatRatio(item.ratio)}
                    </dd>
                    <dd className="cb-hero-ratio-unit cb-muted mt-0.5 whitespace-nowrap">{item.unit}</dd>
                  </div>
                ))}
              </dl>
              <p className="cb-muted mt-3 text-xs">
                ตัวเลขคือสัดส่วนผงกาแฟเทียบกับน้ำ/น้ำหนักช็อต ใช้เป็นจุดตั้งต้น แล้วค่อยปรับตามเมล็ดและรสที่ชอบในเครื่องคำนวณด้านล่าง
              </p>
            </div>
            <ul className="mt-6 space-y-3">
              {HERO_FACTS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3 text-sm">
                  <span
                    className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                    style={{ background: 'var(--cb-green-soft)', color: 'var(--cb-green)' }}
                  >
                    <Icon size={14} aria-hidden="true" />
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <div className="cb-roast-strip" aria-hidden="true" />
              <div className="cb-muted mt-2 flex justify-between text-xs">
                <span>Light</span>
                <span>Medium</span>
                <span>Medium-Dark</span>
                <span>Dark</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="cb-divider">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4">
          {HERO_STATS.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse">
              <dt className="cb-muted text-sm">{stat.label}</dt>
              <dd className="cb-num text-3xl font-semibold">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ============================================================
   8) SECTION 2: BEANS & ROAST GUIDE
   ============================================================ */

function SpeciesCard({ species }) {
  return (
    <article className="cb-card cb-card-hover flex h-full flex-col p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="cb-serif text-2xl font-semibold sm:text-3xl">{species.nameEn}</h4>
          <p className="cb-muted text-sm">
            {species.nameTh} · <span className="italic">{species.scientific}</span>
          </p>
        </div>
        <span className="cb-badge cb-badge-green">{species.share}</span>
      </div>

      <dl className="mt-6 space-y-4">
        {SPECIES_ROWS.map(({ key, label, icon: Icon }) => (
          <div key={key} className="flex gap-3">
            <span
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
              style={{ background: 'var(--cb-accent-soft)', color: 'var(--cb-accent-strong)' }}
            >
              <Icon size={15} aria-hidden="true" />
            </span>
            <div>
              <dt className="cb-muted text-xs font-medium">{label}</dt>
              <dd className="text-sm">{formatThaiText(species[key])}</dd>
            </div>
          </div>
        ))}
      </dl>

      <div className="cb-divider mt-6 pt-5">
        <FlavorProfile scores={species.profile} />
      </div>
      <p className="cb-muted mt-5 flex items-start gap-2 text-xs">
        <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
        {species.note}
      </p>
    </article>
  );
}

function RoastCard({ roast, queryTokens }) {
  const isMatch = (note) => {
    if (queryTokens.length === 0) return false;
    const text = normalizeText(note);
    return queryTokens.some((token) => text.includes(token));
  };

  return (
    <article className="cb-card cb-card-hover cb-fade flex h-full flex-col overflow-hidden">
      <div className="h-2 w-full" style={{ background: roast.swatch }} aria-hidden="true" />
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h4 className="text-xl font-semibold">{roast.nameTh}</h4>
            <p className="cb-serif cb-muted text-sm italic">{roast.nameEn}</p>
          </div>
          <span
            className="h-10 w-10 shrink-0 rounded-full"
            style={{ background: roast.swatch, boxShadow: 'inset 0 -4px 8px rgba(0,0,0,0.25)' }}
            aria-hidden="true"
          />
        </div>

        <span className="cb-badge cb-badge-neutral mt-4 self-start">
          <Flame size={12} aria-hidden="true" />
          {roast.stage}
        </span>

        <div className="mt-5">
          <h5 className="cb-muted mb-1 text-xs font-medium">ลักษณะเมล็ด</h5>
          <p className="text-sm">{formatThaiText(roast.beanLook)}</p>
        </div>

        <div className="mt-5">
          <h5 className="cb-muted mb-2 text-xs font-medium">Flavor Notes</h5>
          <ul className="flex flex-wrap gap-2">
            {roast.flavorNotes.map((note) => (
              <li key={note} className={`cb-badge ${isMatch(note) ? 'cb-badge-match' : 'cb-badge-accent'}`}>
                {note}
              </li>
            ))}
          </ul>
        </div>

        <div className="cb-divider mt-5 pt-5">
          <FlavorProfile scores={roast.scores} />
        </div>

        <div className="mt-5">
          <h5 className="cb-muted mb-2 text-xs font-medium">วิธีชงที่แนะนำ</h5>
          <ul className="flex flex-wrap gap-2">
            {roast.recommended.map((method) => (
              <li key={method} className={`cb-badge ${isMatch(method) ? 'cb-badge-match' : 'cb-badge-green'}`}>
                {method}
              </li>
            ))}
          </ul>
        </div>

        <p className="cb-muted mt-auto flex items-start gap-2 pt-5 text-xs">
          <Thermometer size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{formatThaiText(roast.brewNote)}</span>
        </p>
      </div>
    </article>
  );
}

function EmptyState({ query, onClear }) {
  return (
    <div className="cb-card flex flex-col items-center px-6 py-14 text-center">
      <span
        className="flex h-14 w-14 items-center justify-center rounded-full"
        style={{ background: 'var(--cb-accent-soft)', color: 'var(--cb-accent-strong)' }}
      >
        <Search size={24} aria-hidden="true" />
      </span>
      <h4 className="mt-5 text-lg font-semibold">ไม่พบระดับการคั่วที่ตรงกับตัวกรอง</h4>
      <p className="cb-muted mt-2 max-w-md text-sm">
        {query.trim()
          ? `ลองเปลี่ยนคำค้น “${query.trim()}” หรือเลือกระดับการคั่วอื่น เช่น ค้นหาด้วย “ช็อกโกแลต” หรือ “citrus”`
          : 'ลองเลือกระดับการคั่วอื่น หรือล้างตัวกรองเพื่อดูทั้งหมด'}
      </p>
      <button type="button" className="cb-btn cb-btn-primary mt-6 px-5 py-2.5 text-sm" onClick={onClear}>
        <RotateCcw size={16} aria-hidden="true" />
        ล้างตัวกรอง
      </button>
    </div>
  );
}

function BeansSection() {
  const [roastFilter, setRoastFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const queryTokens = useMemo(
    () => normalizeText(searchQuery).split(/\s+/).filter(Boolean),
    [searchQuery]
  );

  const filteredRoasts = useMemo(() => {
    return ROAST_LEVELS.filter((roast) => {
      const matchesFilter = roastFilter === 'all' || roast.id === roastFilter;
      if (!matchesFilter) return false;
      if (queryTokens.length === 0) return true;
      const fields = [
        roast.nameTh,
        roast.nameEn,
        roast.stage,
        roast.beanLook,
        ...roast.flavorNotes,
        ...roast.searchTerms,
        ...roast.recommended,
      ].map(normalizeText);
      return queryTokens.every((token) => fields.some((field) => field.includes(token)));
    });
  }, [roastFilter, queryTokens]);

  const hasActiveFilters = roastFilter !== 'all' || searchQuery.trim() !== '';

  const clearFilters = useCallback(() => {
    setRoastFilter('all');
    setSearchQuery('');
  }, []);

  return (
    <section id="beans" className="cb-section py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader
          index="01"
          eyebrow="Coffee Beans & Roast Guide"
          title="คลังข้อมูลเมล็ดกาแฟ"
          description="รสชาติในแก้วเริ่มจากสองอย่าง คือสายพันธุ์ของเมล็ดและระดับการคั่ว รู้สองเรื่องนี้แล้วจะเลือกเมล็ดให้ตรงกับรสที่ชอบได้ง่ายขึ้นมาก"
        />

        <h3 className="mb-5 text-xl font-semibold">Arabica vs Robusta</h3>
        <div className="grid gap-6 md:grid-cols-2">
          {SPECIES.map((species) => (
            <SpeciesCard key={species.id} species={species} />
          ))}
        </div>

        <div className="mt-20">
          <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <h3 className="text-xl font-semibold">ระดับการคั่ว (Roast Levels)</h3>
              <p className="cb-muted mt-1 text-sm">
                ยิ่งคั่วเข้ม ความเปรี้ยวยิ่งลดลง ส่วนบอดี้และความขมจะเพิ่มขึ้น
              </p>
            </div>
            <p className="cb-muted flex items-start gap-2 text-xs md:max-w-xs">
              <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
              ถ้าชั่งน้ำหนักเท่ากัน ปริมาณคาเฟอีนแทบไม่ต่างกัน คั่วเข้มไม่ได้แปลว่าคาเฟอีนสูงกว่า
            </p>
          </div>

          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="cb-scroll-x -mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
              <div className="flex gap-2" role="group" aria-label="กรองตามระดับการคั่ว">
                {ROAST_FILTERS.map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    className={`cb-chip px-4 py-2 text-sm ${roastFilter === filter.id ? 'is-active' : ''}`}
                    aria-pressed={roastFilter === filter.id}
                    onClick={() => setRoastFilter(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative w-full lg:w-80">
              <Search
                size={18}
                className="cb-muted pointer-events-none absolute left-4 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="ค้นหาชื่อหรือโน้ต เช่น ช็อกโกแลต, citrus"
                className="cb-input w-full rounded-full py-2.5 pl-11 pr-11 text-sm"
                aria-label="ค้นหาระดับการคั่วหรือ Flavor Notes"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="cb-muted absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full"
                  style={{ background: 'var(--cb-bg)' }}
                  onClick={() => setSearchQuery('')}
                  aria-label="ล้างคำค้นหา"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="mb-4 flex items-center justify-between">
            <p className="cb-muted text-sm" aria-live="polite">
              แสดง {filteredRoasts.length} จาก {ROAST_LEVELS.length} ระดับ
            </p>
            {hasActiveFilters && filteredRoasts.length > 0 && (
              <button type="button" className="cb-btn cb-btn-ghost px-3 py-1.5 text-sm" onClick={clearFilters}>
                <RotateCcw size={14} aria-hidden="true" />
                ล้างตัวกรอง
              </button>
            )}
          </div>

          {filteredRoasts.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {filteredRoasts.map((roast) => (
                <RoastCard key={roast.id} roast={roast} queryTokens={queryTokens} />
              ))}
            </div>
          ) : (
            <EmptyState query={searchQuery} onClear={clearFilters} />
          )}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   9) SECTION 3: BREWING METHODS
   ============================================================ */

function BrewingSection() {
  const [activeMethod, setActiveMethod] = useState(BREW_METHODS[0].id);
  const tabRefs = useRef([]);

  const method = BREW_METHODS.find((item) => item.id === activeMethod) || BREW_METHODS[0];
  const MethodIcon = method.icon;

  const handleTabKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % BREW_METHODS.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + BREW_METHODS.length) % BREW_METHODS.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = BREW_METHODS.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    setActiveMethod(BREW_METHODS[nextIndex].id);
    if (tabRefs.current[nextIndex]) tabRefs.current[nextIndex].focus();
  };

  return (
    <section id="brewing" className="cb-section py-20" style={{ background: 'var(--cb-surface)' }}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader
          index="02"
          eyebrow="Brewing Methods"
          title="คู่มืออุปกรณ์และวิธีชง"
          description="แต่ละอุปกรณ์มีค่ามาตรฐานของตัวเอง ใช้ค่าเหล่านี้เป็นจุดตั้งต้น แล้วค่อยปรับทีละนิดตามเมล็ดและรสที่ชอบ"
        />

        <div className="cb-scroll-x -mx-4 mb-8 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <div className="flex gap-2" role="tablist" aria-label="เลือกวิธีชง">
            {BREW_METHODS.map((item, index) => {
              const Icon = item.icon;
              const isActive = item.id === activeMethod;
              return (
                <button
                  key={item.id}
                  ref={(element) => {
                    tabRefs.current[index] = element;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${item.id}`}
                  aria-selected={isActive}
                  aria-controls={`panel-${item.id}`}
                  tabIndex={isActive ? 0 : -1}
                  className={`cb-tab flex items-center gap-2 px-4 py-3 text-sm ${isActive ? 'is-active' : ''}`}
                  onClick={() => setActiveMethod(item.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                >
                  <Icon size={16} aria-hidden="true" />
                  {item.nameEn}
                </button>
              );
            })}
          </div>
        </div>

        <div
          key={method.id}
          id={`panel-${method.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${method.id}`}
          className="cb-fade grid gap-8 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-full"
                style={{ background: 'var(--cb-green)', color: '#FFFFFF' }}
              >
                <MethodIcon size={22} aria-hidden="true" />
              </span>
              <div>
                <h3 className="cb-serif text-2xl font-semibold">{method.nameEn}</h3>
                <p className="cb-muted text-sm">{method.nameTh}</p>
              </div>
            </div>
            <p className="cb-muted mt-5 text-sm sm:text-base">{method.description}</p>

            <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PARAM_FIELDS.map(({ key, label, icon: Icon }) => (
                <div key={key} className="cb-card p-4" style={{ background: 'var(--cb-bg)' }}>
                  <dt className="cb-muted flex items-center gap-2 text-xs font-medium">
                    <Icon size={14} className="cb-accent" aria-hidden="true" />
                    {label}
                  </dt>
                  <dd className="mt-1.5 text-sm font-medium">{method.params[key]}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-7">
            <h4 className="mb-4 text-lg font-semibold">ขั้นตอนการชง</h4>
            <ol className="space-y-4">
              {method.steps.map((step, index) => (
                <li key={step} className="flex gap-4">
                  <span className="cb-step-num cb-serif flex h-9 w-9 items-center justify-center text-sm font-semibold">
                    {index + 1}
                  </span>
                  <p className="pt-1.5 text-sm sm:text-base">{step}</p>
                </li>
              ))}
            </ol>

            <div className="cb-tip mt-8 flex gap-4 p-5">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                style={{ background: 'var(--cb-surface)', color: 'var(--cb-accent-strong)' }}
              >
                <Lightbulb size={18} aria-hidden="true" />
              </span>
              <div>
                <p className="cb-accent text-sm font-semibold">Pro Tip</p>
                <p className="mt-1 text-sm">{method.proTip}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   10) SECTION 4: BREW RATIO CALCULATOR
   ============================================================ */

function ResultItem({ label, value, unit, note }) {
  return (
    <div className="cb-result-item p-5">
      <p className="cb-result-muted text-xs font-medium">{label}</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="cb-num text-4xl font-semibold">{value}</span>
        {unit && <span className="cb-result-muted text-sm">{unit}</span>}
      </p>
      {note && <p className="cb-result-muted mt-2 text-xs">{note}</p>}
    </div>
  );
}

function CalculatorSection() {
  const [method, setMethod] = useState('pourover');
  const [ratio, setRatio] = useState(CALC_PRESETS.pourover.defaultRatio);
  const [doseInput, setDoseInput] = useState(String(CALC_PRESETS.pourover.defaultDose));
  const [beanSpecies, setBeanSpecies] = useState('none');
  const [beanRoast, setBeanRoast] = useState('none');

  const preset = CALC_PRESETS[method];

  const { value: dose, warning: doseWarning } = useMemo(() => parseDose(doseInput), [doseInput]);

  const safeRatio = clamp(ratio, preset.minRatio, preset.maxRatio);
  const sliderFill = ((safeRatio - preset.minRatio) / (preset.maxRatio - preset.minRatio)) * 100;
  const isYieldMode = preset.ratioMode === 'yield';

  const { result, status, errorMessage, retryWait, retryAfter, retry } = useBrewCalculation({
    method,
    dose,
    ratio: safeRatio,
    species: beanSpecies,
    roast: beanRoast,
  });

  // Render the last answer from its own meta, so an older answer shown while the next
  // request is loading never mixes with the newly selected method.
  const shownMethod = result ? result.meta.method : method;
  const shownPreset = CALC_PRESETS[shownMethod];
  const shownIsYield = shownPreset.ratioMode === 'yield';
  const strength = result ? result.strength : { level: 0, label: '—', desc: 'กำลังคำนวณจากเซิร์ฟเวอร์…' };
  const isLoading = status === 'loading';
  const isRateLimited = status === 'rate_limited';
  const hasError = status === 'error' || isRateLimited;

  const showResetDose = dose !== preset.defaultDose || Boolean(doseWarning);
  const showResetRatio = roundTo(safeRatio, 1) !== preset.defaultRatio;

  const dialIn = result ? result.dialIn : null;
  const dialInMatchesMethod = Boolean(dialIn) && result.meta.method === method;
  const hasBeanSelection = beanSpecies !== 'none' || beanRoast !== 'none';
  const showApplyDialInRatio = dialInMatchesMethod && roundTo(safeRatio, 1) !== dialIn.recommendedRatio;

  const clearBeanSelection = () => {
    setBeanSpecies('none');
    setBeanRoast('none');
  };

  const applyDialInRatio = () => {
    if (!dialInMatchesMethod) return;
    setRatio(clamp(dialIn.recommendedRatio, preset.minRatio, preset.maxRatio));
  };

  const handleMethodChange = (methodId) => {
    setMethod(methodId);
    setRatio(CALC_PRESETS[methodId].defaultRatio);
  };

  const adjustDose = (delta) => {
    const next = clamp(roundTo(dose + delta, 1), MIN_DOSE, MAX_DOSE);
    setDoseInput(String(next));
  };

  const handleDoseBlur = () => {
    setDoseInput(String(dose));
  };

  const handleDoseKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      event.currentTarget.blur();
    }
  };

  const handleRatioChange = (event) => {
    const next = Number(event.target.value);
    if (Number.isFinite(next)) setRatio(clamp(next, preset.minRatio, preset.maxRatio));
  };

  return (
    <section id="calculator" className="cb-section py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader
          index="03"
          eyebrow="Interactive Brew Ratio Calculator"
          title="เครื่องมือคำนวณสัดส่วนกาแฟ"
          description="เลือกวิธีชง ใส่น้ำหนักผงกาแฟ แล้วปรับ Ratio ตามชอบ ระบบจะคำนวณปริมาณน้ำและน้ำกาแฟที่ได้ให้ทันที"
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="cb-card p-6 sm:p-8 lg:col-span-7">
            <fieldset>
              <legend className="mb-3 text-sm font-semibold">1. เลือกวิธีชง</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                {CALC_METHOD_ORDER.map((id) => {
                  const item = CALC_PRESETS[id];
                  const isActive = id === method;
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`cb-method px-3 py-3 ${isActive ? 'is-active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => handleMethodChange(id)}
                    >
                      <span className="block text-sm font-medium">{item.label}</span>
                      <span className="cb-muted block text-xs">เริ่มที่ {formatRatio(item.defaultRatio)}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="cb-divider mt-8 pt-8">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="cb-dose" className="text-sm font-semibold">
                  2. น้ำหนักผงกาแฟ (กรัม)
                </label>
                {showResetDose && (
                  <button
                    type="button"
                    className="cb-btn cb-btn-soft px-3 py-1.5 text-xs"
                    onClick={() => setDoseInput(String(preset.defaultDose))}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    รีเซ็ตเป็นปริมาณผงแนะนำ ({preset.defaultDose} ก.)
                  </button>
                )}
              </div>
              <div className="flex items-stretch gap-2">
                <button
                  type="button"
                  className="cb-icon-btn h-14 w-14 shrink-0"
                  onClick={() => adjustDose(-1)}
                  disabled={dose <= MIN_DOSE}
                  aria-label="ลดน้ำหนักผงกาแฟ 1 กรัม"
                >
                  <Minus size={20} aria-hidden="true" />
                </button>
                <div className="relative flex-1">
                  <input
                    id="cb-dose"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={doseInput}
                    onChange={(event) => setDoseInput(event.target.value)}
                    onBlur={handleDoseBlur}
                    onKeyDown={handleDoseKeyDown}
                    enterKeyHint="done"
                    className={`cb-input cb-num h-14 w-full rounded-xl px-14 text-center text-2xl font-semibold ${doseWarning ? 'is-invalid' : ''}`}
                    aria-invalid={doseWarning ? 'true' : 'false'}
                    aria-describedby={doseWarning ? 'cb-dose-hint cb-dose-warning' : 'cb-dose-hint'}
                  />
                  <span className="cb-muted pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm">
                    กรัม
                  </span>
                </div>
                <button
                  type="button"
                  className="cb-icon-btn h-14 w-14 shrink-0"
                  onClick={() => adjustDose(1)}
                  disabled={dose >= MAX_DOSE}
                  aria-label="เพิ่มน้ำหนักผงกาแฟ 1 กรัม"
                >
                  <Plus size={20} aria-hidden="true" />
                </button>
              </div>
              <p id="cb-dose-hint" className="cb-muted mt-2 text-xs">
                รองรับทศนิยม 1 ตำแหน่ง · กด Enter เพื่อยืนยันค่า
              </p>
              {doseWarning && (
                <p id="cb-dose-warning" role="alert" className="cb-warning mt-3 flex items-start gap-2 px-3 py-2 text-xs">
                  <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {doseWarning}
                </p>
              )}
            </div>

            <div className="cb-divider mt-8 pt-8">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <label htmlFor="cb-ratio" className="text-sm font-semibold">
                  3. อัตราส่วน (Ratio){isYieldMode ? ' · ผง : น้ำหนักช็อต' : ' · ผง : น้ำ'}
                </label>
                <div className="flex items-center gap-2">
                  {showResetRatio && (
                    <button
                      type="button"
                      className="cb-btn cb-btn-ghost px-2.5 py-1 text-xs"
                      onClick={() => setRatio(preset.defaultRatio)}
                    >
                      <RotateCcw size={12} aria-hidden="true" />
                      ค่าแนะนำ {formatRatio(preset.defaultRatio)}
                    </button>
                  )}
                  <span className="cb-num text-3xl font-semibold">
                    {formatRatio(safeRatio)}
                  </span>
                </div>
              </div>
              <input
                id="cb-ratio"
                type="range"
                min={preset.minRatio}
                max={preset.maxRatio}
                step={preset.step}
                value={safeRatio}
                onChange={handleRatioChange}
                className="cb-range"
                style={{ '--fill': `${sliderFill}%` }}
                aria-valuetext={formatRatio(safeRatio)}
              />
              <div className="cb-muted mt-2 flex justify-between text-xs">
                <span>{formatRatio(preset.minRatio)} · เข้มขึ้น</span>
                <span>ใสขึ้น · {formatRatio(preset.maxRatio)}</span>
              </div>
              <p className="cb-muted mt-5 flex items-start gap-2 rounded-xl p-3 text-xs" style={{ background: 'var(--cb-bg)' }}>
                <Lightbulb size={14} className="cb-accent mt-0.5 shrink-0" aria-hidden="true" />
                {preset.hint}
              </p>
            </div>

            <div className="cb-divider mt-8 pt-8">
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">
                  4. เมล็ดที่ใช้ <span className="cb-muted font-normal">(ไม่บังคับ)</span>
                </p>
                {hasBeanSelection && (
                  <button type="button" className="cb-btn cb-btn-ghost px-2.5 py-1 text-xs" onClick={clearBeanSelection}>
                    <RotateCcw size={12} aria-hidden="true" />
                    ล้างตัวเลือกเมล็ด
                  </button>
                )}
              </div>
              <p className="cb-muted mb-5 text-xs">
                เลือกเพื่อดูคำแนะนำการจูน ตัวเลขผลลัพธ์ยังคำนวณจาก Ratio ที่คุณตั้งไว้เหมือนเดิม
              </p>

              <div role="group" aria-labelledby="cb-species-label">
                <p id="cb-species-label" className="cb-muted mb-2 text-xs font-medium">
                  สายพันธุ์
                </p>
                <div className="flex flex-wrap gap-2">
                  {BEAN_SPECIES_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`cb-chip px-3.5 py-1.5 text-sm ${beanSpecies === option.id ? 'is-active' : ''}`}
                      aria-pressed={beanSpecies === option.id}
                      onClick={() => setBeanSpecies(option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div role="group" aria-labelledby="cb-roast-label" className="mt-4">
                <p id="cb-roast-label" className="cb-muted mb-2 text-xs font-medium">
                  ระดับการคั่ว
                </p>
                <div className="flex flex-wrap gap-2">
                  {BEAN_ROAST_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`cb-chip px-3.5 py-1.5 text-sm ${beanRoast === option.id ? 'is-active' : ''}`}
                      aria-pressed={beanRoast === option.id}
                      onClick={() => setBeanRoast(option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className={`cb-result-panel p-6 sm:p-8 ${dialIn ? '' : 'lg:sticky lg:top-24'}`}>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">ผลลัพธ์ · {shownPreset.label}</p>
                <span className="cb-result-muted text-xs">
                  ผง {formatNumber(result ? result.meta.dose : dose, 1)} ก. ·{' '}
                  {formatRatio(result ? result.meta.ratio : safeRatio)}
                </span>
              </div>

              <div
                className={`mt-4 space-y-3 ${isLoading ? 'cb-results-loading' : ''}`}
                aria-live="polite"
                aria-busy={isLoading}
              >
                <p className="cb-status-line cb-result-muted text-xs" aria-hidden="true">
                  {isLoading ? 'กำลังคำนวณ…' : ''}
                </p>

                {hasError && (
                  <div className="cb-api-alert p-4" role="group" aria-label="สถานะการคำนวณ">
                    <p className="flex items-start gap-2 text-sm">
                      <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                      <span>
                        {errorMessage}
                        {isRateLimited && ` (รอประมาณ ${retryWait} วินาที)`}
                      </span>
                    </p>
                    <button
                      type="button"
                      className="cb-btn cb-btn-light mt-3 px-4 py-2 text-sm"
                      onClick={retry}
                      disabled={isRateLimited && retryAfter > 0}
                      aria-label="ลองคำนวณใหม่"
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      <span aria-hidden="true">
                        {isRateLimited && retryAfter > 0 ? `ลองใหม่ได้ใน ${retryAfter} วิ` : 'ลองใหม่'}
                      </span>
                    </button>
                  </div>
                )}

                {shownIsYield ? (
                  <>
                    <ResultItem
                      label="น้ำหนักช็อตที่ได้ (Target Yield)"
                      value={result ? formatNumber(result.brewYield, 1) : '—'}
                      unit="กรัม"
                      note="ชั่งน้ำหนักกาแฟในแก้วระหว่างชง ตัวเลขนี้ไม่ใช่ปริมาณน้ำที่เติม"
                    />
                    <ResultItem
                      label="เวลาสกัดเป้าหมาย"
                      value="25–30"
                      unit="วินาที"
                      note="ไหลเร็วกว่านี้ให้บดละเอียดขึ้น ไหลช้ากว่านี้ให้บดหยาบลง"
                    />
                  </>
                ) : (
                  <>
                    <ResultItem
                      label="ปริมาณน้ำที่ต้องใช้"
                      value={result ? formatNumber(result.water) : '—'}
                      unit="มล. / กรัม"
                      note="น้ำ 1 มล. หนักประมาณ 1 กรัม ชั่งบนตาชั่งได้เลย"
                    />
                    <ResultItem
                      label="น้ำกาแฟที่ได้โดยประมาณ (Yield)"
                      value={result ? formatNumber(result.brewYield) : '—'}
                      unit="มล."
                      note={
                        result && result.brewYield === 0
                          ? 'ปริมาณน้ำน้อยเกินกว่าที่ผงจะอุ้มไว้ ลองเพิ่ม Ratio'
                          : shownPreset.yieldNote
                      }
                    />
                  </>
                )}

                <div className="cb-result-item p-5">
                  <p className="cb-result-muted text-xs font-medium">ความเข้มข้นที่ได้</p>
                  <p className="mt-1 text-2xl font-semibold">{strength.label}</p>
                  <div className="mt-3 flex gap-1.5" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((segment) => (
                      <span
                        key={segment}
                        className={`cb-strength-seg flex-1 ${segment <= strength.level ? 'is-on' : ''}`}
                      />
                    ))}
                  </div>
                  <p className="cb-result-muted mt-3 text-xs">{strength.desc}</p>
                </div>
              </div>

              {dialIn && (
                <div
                  className={`cb-result-item cb-fade mt-3 p-5 ${isLoading ? 'cb-dimmed' : ''}`}
                  aria-label="คำแนะนำการจูน (Dial-in Guide)"
                  role="region"
                >
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal size={16} aria-hidden="true" />
                    <p className="text-sm font-semibold">คำแนะนำการจูน (Dial-in Guide)</p>
                  </div>
                  <p className="cb-result-muted mt-1 text-xs">
                    {dialIn.beanLabel} · {shownPreset.label}
                  </p>

                  <dl className="mt-4 space-y-4">
                    <div>
                      <dt className="cb-result-muted flex items-center gap-1.5 text-xs font-medium">
                        <Thermometer size={13} aria-hidden="true" />
                        อุณหภูมิน้ำที่แนะนำ
                      </dt>
                      <dd className="cb-num mt-1 text-lg font-semibold">{dialIn.temperature.value}</dd>
                      <dd className="cb-result-muted mt-1 text-xs">{dialIn.temperature.note}</dd>
                    </div>
                    <div>
                      <dt className="cb-result-muted flex items-center gap-1.5 text-xs font-medium">
                        <Lightbulb size={13} aria-hidden="true" />
                        คำแนะนำสำหรับเมล็ดนี้
                      </dt>
                      <dd className="mt-2">
                        <ul className="space-y-2">
                          {dialIn.tips.map((tip) => (
                            <li key={tip} className="flex gap-2 text-sm">
                              <ArrowRight size={14} className="mt-1 shrink-0" aria-hidden="true" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  </dl>

                  {showApplyDialInRatio ? (
                    <button
                      type="button"
                      className="cb-btn cb-btn-light mt-5 w-full px-4 py-2.5 text-sm"
                      onClick={applyDialInRatio}
                    >
                      <Scale size={15} aria-hidden="true" />
                      ใช้ Ratio แนะนำสำหรับเมล็ดนี้ ({formatRatio(dialIn.recommendedRatio)})
                    </button>
                  ) : (
                    <p className="cb-result-muted mt-5 flex items-center gap-1.5 text-xs">
                      <Check size={14} aria-hidden="true" />
                      Ratio ตอนนี้ตรงกับค่าแนะนำสำหรับเมล็ดนี้แล้ว ({formatRatio(dialIn.recommendedRatio)})
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   11) SECTION 5: TASTE TROUBLESHOOTING
   ============================================================ */

function AccordionItem({ item, isOpen, onToggle }) {
  const panelId = `trouble-panel-${item.id}`;
  const buttonId = `trouble-button-${item.id}`;
  const categoryMeta = TROUBLE_CATEGORY_META[item.category];
  const CategoryIcon = categoryMeta.icon;

  return (
    <div className={`cb-card ${isOpen ? '' : 'cb-card-hover'}`}>
      <h3>
        <button
          id={buttonId}
          type="button"
          className="cb-accordion-trigger flex items-start gap-4 p-5 sm:p-6"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            style={{ background: 'var(--cb-accent-soft)', color: 'var(--cb-accent-strong)' }}
          >
            <CategoryIcon size={18} aria-hidden="true" />
          </span>
          <span className="flex-1">
            <span className="flex flex-wrap gap-1.5">
              <span className="cb-badge cb-badge-green">{item.tag}</span>
              <span className="cb-badge cb-badge-neutral">{categoryMeta.label}</span>
            </span>
            <span className="mt-2 block text-base font-semibold sm:text-lg">{item.title}</span>
            <span className="cb-muted mt-1 block text-sm font-normal">{item.symptoms}</span>
          </span>
          <ChevronDown
            size={22}
            className={`cb-chevron cb-muted mt-2 shrink-0 ${isOpen ? 'is-open' : ''}`}
            aria-hidden="true"
          />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        aria-hidden={!isOpen}
        className={`cb-accordion-panel ${isOpen ? 'is-open' : ''}`}
      >
        <div className="cb-accordion-inner">
          <div className="cb-divider mx-5 grid gap-6 pb-6 pt-5 sm:mx-6 md:grid-cols-2">
            <div>
              <h4 className="cb-muted mb-3 text-xs font-semibold uppercase tracking-wider">สาเหตุที่พบบ่อย</h4>
              <ul className="space-y-2.5">
                {item.causes.map((cause) => (
                  <li key={cause} className="flex gap-2.5 text-sm">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: 'var(--cb-accent)' }} />
                    {cause}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="cb-green mb-3 text-xs font-semibold uppercase tracking-wider">วิธีแก้</h4>
              <ul className="space-y-2.5">
                {item.fixes.map((fix) => (
                  <li key={fix} className="flex gap-2.5 text-sm">
                    <ArrowRight size={14} className="cb-green mt-1 shrink-0" aria-hidden="true" />
                    {fix}
                  </li>
                ))}
              </ul>
            </div>
            {item.note && (
              <p className="cb-muted flex items-start gap-2 text-xs md:col-span-2">
                <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                {item.note}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TroubleshootSection() {
  const [openId, setOpenId] = useState(null);
  const [troubleCategory, setTroubleCategory] = useState('all');

  const visibleItems = useMemo(
    () =>
      troubleCategory === 'all'
        ? TROUBLESHOOTING
        : TROUBLESHOOTING.filter((item) => item.category === troubleCategory),
    [troubleCategory]
  );

  const toggleItem = (id) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section id="troubleshoot" className="cb-section py-20" style={{ background: 'var(--cb-surface)' }}>
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <SectionHeader
          index="04"
          eyebrow="Taste Troubleshooting"
          title="คู่มือแก้ปัญหารสชาติ"
          description="ปัญหารสชาติส่วนใหญ่มาจากการสกัด (Extraction) ที่น้อยหรือมากเกินไป กดดูอาการที่เจอ แล้วปรับทีละตัวแปรตามคำแนะนำ"
        />
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="cb-scroll-x -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <div className="flex gap-2" role="group" aria-label="กรองตามประเภทอาการ">
              {TROUBLE_FILTERS.map((filter) => {
                const isActive = troubleCategory === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    className={`cb-chip inline-flex items-center px-4 py-2 text-sm ${isActive ? 'is-active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => setTroubleCategory(filter.id)}
                  >
                    {filter.label}
                    <span className="cb-chip-count">{TROUBLE_COUNTS[filter.id]}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <p className="cb-muted shrink-0 text-sm" aria-live="polite">
            พบ {visibleItems.length} จาก {TROUBLESHOOTING.length} อาการ
          </p>
        </div>

        <div className="space-y-4">
          {visibleItems.map((item) => (
            <AccordionItem
              key={item.id}
              item={item}
              isOpen={openId === item.id}
              onToggle={() => toggleItem(item.id)}
            />
          ))}
        </div>

        <div className="mt-12">
          <h3 className="text-lg font-semibold">
            หลักวิเคราะห์ด้วยตัวเอง 3 แกน <span className="cb-muted text-sm font-normal">(ถ้าเจออาการอื่น)</span>
          </h3>
          <p className="cb-muted mt-1 text-sm">ระบุก่อนว่าอาการอยู่ที่แกนไหน แล้วแก้ที่ตัวแปรของแกนนั้น</p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {ANALYSIS_AXES.map(({ id, title, scale, fix, desc, icon: AxisIcon }) => (
              <div key={id} className="cb-card flex flex-col p-5" style={{ background: 'var(--cb-bg)' }}>
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-full"
                  style={{ background: 'var(--cb-green)', color: '#FFFFFF' }}
                >
                  <AxisIcon size={18} aria-hidden="true" />
                </span>
                <h4 className="mt-4 text-base font-semibold">{title}</h4>
                <span className="cb-badge cb-badge-accent mt-2 self-start">{scale}</span>
                <p className="cb-muted mt-4 text-xs font-medium">แก้ที่</p>
                <p className="text-sm font-medium">{fix}</p>
                <p className="cb-muted mt-3 text-xs">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="cb-tip mt-6 flex gap-4 p-5">
          <Lightbulb size={20} className="cb-accent mt-0.5 shrink-0" aria-hidden="true" />
          <p className="text-sm">
            <span className="font-semibold">กฎทองของการปรับรส:</span> เปลี่ยนแค่ครั้งละหนึ่งตัวแปร (ขนาดบด อุณหภูมิ
            เวลา หรือ Ratio) แล้วจดผลไว้ทุกครั้ง จะรู้เร็วขึ้นมากว่าตัวไหนทำให้รสเปลี่ยน
          </p>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   12) FOOTER & APP
   ============================================================ */

function Footer({ onNavigate }) {
  return (
    <footer className="cb-divider">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="cb-serif text-lg font-semibold">Home Brew Notes</p>
          <p className="cb-muted mt-1 text-xs">
            {formatThaiText(
              'ค่าทั้งหมดเป็นจุดตั้งต้น เมล็ดแต่ละล็อตและรสนิยมแต่ละคนต่างกัน ชิมแล้วปรับเป็นทางที่ดีที่สุด'
            )}
          </p>
        </div>
        <button type="button" className="cb-btn cb-btn-outline self-start px-4 py-2 text-sm" onClick={() => onNavigate('hero')}>
          กลับขึ้นด้านบน
        </button>
      </div>
    </footer>
  );
}

export default function CoffeeGuide() {
  const [activeSection, setActiveSection] = useActiveSection(SECTION_IDS);

  const handleNavigate = useCallback(
    (id) => {
      setActiveSection(id);
      scrollToSection(id);
    },
    [setActiveSection]
  );

  return (
    <div className="cb-root">
      <FontLoader />
      <GlobalStyles />
      <Navbar activeSection={activeSection} onNavigate={handleNavigate} />
      <main>
        <HeroSection onNavigate={handleNavigate} />
        <BeansSection />
        <BrewingSection />
        <CalculatorSection />
        <TroubleshootSection />
      </main>
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
