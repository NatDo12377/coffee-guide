# ☕ Home Brew Notes

เว็บความรู้กาแฟสำหรับสาย Home Brewer รวมเรื่องสายพันธุ์เมล็ด ระดับการคั่ว วิธีชง เครื่องคำนวณสูตร และวิธีแก้รสชาติเพี้ยนไว้ในหน้าเดียว อ่านจบแล้วไปชงที่บ้านได้เลย

**Live Demo:** [natdo12377.github.io/coffee-guide](https://natdo12377.github.io/coffee-guide/)

<!--
  ภาพหน้าจอ: วางไฟล์ภาพไว้ที่ docs/screenshot.png แล้วเอาเครื่องหมายคอมเมนต์ออกจากบรรทัดด้านล่าง
  ![Screenshot](docs/screenshot.png)
-->

## ฟีเจอร์หลัก

- **คลังข้อมูลเมล็ด:** เทียบ Arabica กับ Robusta และดูการ์ดระดับการคั่ว 4 ระดับ พร้อมแถบ Acidity / Body / Bitterness กรองตามระดับคั่วหรือค้นหาจาก Flavor Notes ได้
- **คู่มือวิธีชง:** สลับแท็บดู Espresso, Moka Pot, Pour-over และ French Press แต่ละวิธีมีค่ามาตรฐาน ขั้นตอนการชง และ Pro Tip
- **เครื่องคำนวณสัดส่วน:** เลือกวิธีชง ใส่น้ำหนักผงกาแฟ แล้วปรับ Ratio ระบบจะคำนวณปริมาณน้ำ น้ำกาแฟที่ได้ และความเข้มข้นให้ทันที
  - เลือกสายพันธุ์และระดับคั่วเพิ่มได้ เพื่อดูคำแนะนำการจูน (Dial-in Guide)
  - กันค่าผิดพลาด เช่น ค่าติดลบ 0 หรือ `1,000`
- **คู่มือแก้รสชาติ:** มี 7 อาการยอดฮิต แบ่งเป็นหมวดรสชาติ / กลิ่นแปลก / การไหล พร้อมหลักวิเคราะห์ด้วยตัวเอง 3 แกน
- **Responsive:** ใช้งานได้ตั้งแต่จอมือถือ 320px จนถึงเดสก์ท็อป รองรับคีย์บอร์ดและ Screen Reader

## Tech Stack

- [React](https://react.dev/) + [Vite](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/) ผ่านปลั๊กอิน `@tailwindcss/vite`
- [lucide-react](https://lucide.dev/) สำหรับไอคอน
- ฟอนต์ IBM Plex Sans Thai และ Playfair Display จาก Google Fonts
- GitHub Actions + GitHub Pages สำหรับ deploy อัตโนมัติ

## รันในเครื่อง

ต้องใช้ Node.js เวอร์ชัน 20.19 ขึ้นไป

```bash
npm install
npm run dev
```

แล้วเปิด `http://localhost:5173`

คำสั่งอื่นๆ:

```bash
npm run build     # build ไฟล์สำหรับ production ไว้ที่ dist/
npm run preview   # เปิดดูผลลัพธ์จาก dist/ ที่ http://localhost:4173/coffee-guide/
```

## Deploy ขึ้น GitHub Pages

1. Push โค้ดขึ้น branch `main`
2. ที่หน้า repo ไปที่ **Settings → Pages** ตรง **Source** เลือก **GitHub Actions**
3. ทุกครั้งที่ push ขึ้น `main` workflow `.github/workflows/deploy.yml` จะ build และ deploy ให้อัตโนมัติ (สั่งรันเองได้จากแท็บ **Actions** ด้วย)

ตอน deploy, workflow จะตั้ง base path ตามชื่อ repo ให้เองอัตโนมัติ ถ้าจะ build เองในเครื่องแล้วเอาไปวางที่อื่น ให้แก้ `REPO_NAME` ใน `vite.config.js`

## โครงสร้างโปรเจกต์

```
.
├── .github/workflows/deploy.yml   # deploy ขึ้น GitHub Pages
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

ข้อมูลกาแฟทั้งหมด (เมล็ด วิธีชง สูตรคำนวณ อาการ) อยู่เป็นค่าคงที่ช่วงต้นไฟล์ `src/CoffeeGuide.jsx` จะแก้หรือเพิ่มข้อมูลก็ทำที่นั่นได้เลย
