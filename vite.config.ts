import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    target: 'es2019',
    lib: {
      entry: 'src/index.ts',
      name: 'EduAgentKit',
      formats: ['iife'],
      fileName: () => 'edu-agent.js',
    },
    minify: 'esbuild',
    cssCodeSplit: false,
    emptyOutDir: true,
  },
})
