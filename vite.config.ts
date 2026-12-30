import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

// 默认部署在域名根路径；GitHub Pages 项目站点等子路径场景通过 BASE_PATH 指定。
const base = process.env.BASE_PATH || '/'

export default defineConfig({
  base,
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5178,
  },
  preview: {
    port: 4178,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) return 'vendor'
          if (id.includes('/src/lib/searchIndex')) return 'content-search'
          if (id.includes('/src/data/quizzes')) return 'content-quiz'
          if (id.includes('/src/data/topics')) return 'content-topics'
          if (id.includes('/src/data/opsHandbook')) return 'content-ops'
          if (id.includes('/src/data/commands')) return 'content-commands'
          if (id.includes('/src/data/')) return 'content'
          return undefined
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.spec.ts'],
  },
})
