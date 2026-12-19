# ☕ Home Brew Notes

เว็บความรู้กาแฟสำหรับสาย Home Brewer รวมเรื่องสายพันธุ์เมล็ด ระดับการคั่ว วิธีชง เครื่องคำนวณสูตร และวิธีแก้รสชาติเพี้ยนไว้ในหน้าเดียว อ่านจบแล้วไปชงที่บ้านได้เลย

**Live Demo:** [natdo12377.github.io/coffee-guide](https://natdo12377.github.io/coffee-guide/)

<!--
  ภาพหน้าจอ: วางไฟล์ภาพไว้ที่ docs/screenshot.png แล้วเอาเครื่องหมายคอมเมนต์ออกจากบรรทัดด้านล่าง
  ![Screenshot](docs/screenshot.png)
-->

## ฟีเจอร์หลัก

- **คลังข้อมูลเมล็ด:** เทียบ Arabica กับ Robusta และดูการ์ดระดับการคั่ว 4 ระดับ พร้อมแถบ Acidity / Body / Bitterness
  - กรองได้ครบทั้ง 4 ระดับ
  - ค้นหาได้จากชื่อไทย/อังกฤษ ระยะ Crack ลักษณะเมล็ด Flavor Notes คำใกล้เคียง และวิธีชงที่แนะนำ
  - ป้ายที่ตรงกับคำค้นจะถูกไฮไลต์
- **คู่มือวิธีชง:** Espresso, Moka Pot, Pour-over (V60 / Drip) และ French Press แต่ละวิธีมีค่ามาตรฐาน ขั้นตอนการชง และ Pro Tip (เช่น Pour-over ผง 15 ก. : น้ำ 240 ก. ที่ 1:16)
- **เครื่องคำนวณสัดส่วน:** รองรับ 5 วิธีชง รวม Cold Brew (ค่าเริ่มต้น 1:15 แบบพร้อมดื่ม พร้อมโน้ตแบบหัวเชื้อ 1:8)
  - Espresso คำนวณเป็นน้ำหนักช็อตที่ได้ (Target Yield) และบอกช่วง Ristretto / Normale / Lungo
  - เลือกสายพันธุ์และระดับคั่วเพิ่มได้ เพื่อดู Dial-in Guide (อุณหภูมิ คำแนะนำ และ Ratio แนะนำ) โดยไม่แอบเปลี่ยนค่า Slider ให้เอง
  - ช่องน้ำหนักผงรองรับเลขมีลูกน้ำคั่นหลักพัน (`1,000`, `+1,000`) และทศนิยมแบบจุลภาค (`15,5`) ปัดเป็นทศนิยม 1 ตำแหน่ง
  - ช่องว่าง ตัวอักษร ค่าติดลบ 0 ค่าน้อยกว่า 1 กรัม และค่าเกิน 1,000 กรัม จะขึ้นคำเตือนและล็อกค่าให้อยู่ในช่วงที่ใช้ได้
- **คู่มือแก้รสชาติ:** 7 อาการ แบ่งเป็น 3 หมวด คือ "รสชาติ" (4), "กลิ่นแปลก" (1) และ "การไหล & อุปกรณ์" (2) พร้อมหลักวิเคราะห์ด้วยตัวเอง 3 แกน และกฎทองการปรับรส
- **Responsive:** ใช้งานได้ตั้งแต่จอมือถือ 320px จนถึงเดสก์ท็อป รองรับคีย์บอร์ดและ Screen Reader

## จุดเด่นทางเทคนิค

- **การคำนวณแยกตามโหมด:**
  - Espresso คำนวณจากน้ำหนักช็อตที่ได้ (Target Yield)
  - วิธีชงอื่นคำนวณ Yield โดยหักน้ำที่ผงกาแฟอุ้มไว้ (~2 เท่าของน้ำหนักผง)
  - `parseDose` ดัก Edge Case ของช่องกรอกครบ
  - Dial-in Guide แยกเคส Cold Brew (น้ำเย็น) และ Moka Pot (คุมไฟ) ไม่แนะนำช่วงอุณหภูมิที่ใช้ไม่ได้จริง
- **รองรับจอแคบถึง 320px:** การ์ด Ratio ใน Hero สลับเป็นแถวแนวนอนเมื่อจอแคบกว่า 360px และตัวเลขใช้ `tabular-nums` กันตัวเลขกระโดด
- **Accessibility:**
  - Tab วิธีชงเลื่อนด้วย Arrow / Home / End ได้
  - เมนูมือถือปิดด้วย Escape หรือคลิกนอกเมนู
  - เครื่องคำนวณใช้ `aria-live="polite"` จุดเดียวที่กล่องผลลัพธ์ (คำเตือนช่องกรอกใช้ `role="alert"`)
  - Accordion ที่ปิดอยู่ใช้ `aria-hidden`
  - รองรับ `prefers-reduced-motion`
- **ข้อมูลแยกจาก UI:** ข้อมูลกาแฟทั้งหมดเป็นค่าคงที่ช่วงต้นไฟล์ `src/CoffeeGuide.jsx` แก้หรือเพิ่มข้อมูลได้โดยไม่ต้องแตะโค้ด UI

## Tech Stack

- [React](https://react.dev/) + [Vite](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/) ผ่านปลั๊กอิน `@tailwindcss/vite`
- [lucide-react](https://lucide.dev/) สำหรับไอคอน
- Google Fonts: IBM Plex Sans Thai และ Playfair Display
- GitHub Actions + GitHub Pages สำหรับ deploy อัตโนมัติ

## รันในเครื่อง

ต้องใช้ Node.js เวอร์ชัน 20.19 ขึ้นไป

```bash
git clone https://github.com/NatDo12377/coffee-guide.git
cd coffee-guide
npm install
npm run dev       # เปิด http://localhost:5173
```

คำสั่งอื่นๆ:

```bash
npm run build     # build ไฟล์สำหรับ production ไว้ที่ dist/
npm run preview   # เปิดดูผลลัพธ์จาก dist/ ที่ http://localhost:4173/coffee-guide/
```

> `vite.config.js` ตั้ง base ตอน build เป็น `/coffee-guide/` ตามชื่อ repo ถ้าจะ build ไปวางที่ root path (`/`) ให้ใช้ `VITE_BASE=/ npm run build` หรือแก้ค่า `REPO_NAME`

## โครงสร้างโปรเจกต์

```
.
├── .github/workflows/deploy.yml   # deploy ขึ้น GitHub Pages
├── docs/                          # ที่วางภาพหน้าจอสำหรับ README
├── public/favicon.svg
├── src/
│   ├── CoffeeGuide.jsx            # คอมโพเนนต์หลักของเว็บ (ข้อมูล + UI ทั้งหมด)
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css                  # โหลด Tailwind
├── index.html
├── vite.config.js
└── package.json
```

## ข้อจำกัด & แผนพัฒนาต่อ

- ค่าสูตรและอุณหภูมิทั้งหมดเป็นจุดตั้งต้น ควรชิมแล้วปรับทีละตัวแปรตามเมล็ดแต่ละล็อต
- ตอนนี้ข้อมูลและ UI ทั้งหมดอยู่ในไฟล์เดียว (`src/CoffeeGuide.jsx`) และยังไม่มี Automated Unit Tests
- แผนถัดไป:
  - แยกข้อมูลเป็นไฟล์ JSON หรือ Data module
  - แยกคอมโพเนนต์ย่อยเป็นโฟลเดอร์
  - เพิ่ม Unit Test ให้ `parseDose` / `getDialInGuide`
  - เพิ่มการบันทึกสูตรส่วนตัวผ่าน `localStorage`
