// Trong vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // THÊM PHẦN optimizeDeps
  optimizeDeps: {
    // Đảm bảo qrcode.react được xử lý như một dependency chuẩn
    include: ['qrcode.react'],
  }
});