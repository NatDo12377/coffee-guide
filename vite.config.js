import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// ชื่อ repo บน GitHub: แก้ตรงนี้ให้ตรงกับชื่อ repo ของคุณ (เช่น 'my-coffee-site')
// ตอน deploy ผ่าน GitHub Actions ไม่ต้องแก้ก็ได้ เพราะ workflow ส่งชื่อ repo จริงมาให้ทาง VITE_BASE อัตโนมัติ
const REPO_NAME = 'coffee-guide';

export default defineConfig(({ command, mode, isPreview }) => ({
  plugins: [react(), tailwindcss()],
  // mode 'worker' (npm run build:worker) ใช้ '/' เพราะ Cloudflare Worker เสิร์ฟเว็บที่ root
  // dev ใช้ '/' ส่วน build และ preview ปกติใช้ '/<ชื่อ repo>/' ให้ตรงกับ https://<user>.github.io/<ชื่อ repo>/
  base:
    mode === 'worker'
      ? '/'
      : command === 'build' || isPreview === true
        ? process.env.VITE_BASE || `/${REPO_NAME}/`
        : '/',
}));
