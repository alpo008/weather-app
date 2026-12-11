import { fileURLToPath, URL } from 'node:url';

import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools';

let appVersion = '1.0.0';
const configPath = path.resolve(__dirname, 'config.xml');
if (fs.existsSync(configPath)) {
  const configXml = fs.readFileSync(configPath, 'utf-8');
  const match = configXml.match(/<widget[^>]*\bversion="([^"]+)"/);
  if (match) appVersion = match[1];
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(appVersion)
  },
  build: {
    outDir: 'www',
    emptyOutDir: true
  },
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
