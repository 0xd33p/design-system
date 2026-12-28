import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const externalPackages = ['react', 'react-dom', '@base-ui/react']

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'tdb-styles-entry',
      apply: 'build',
      transform(code, id) {
        if (id.endsWith('/src/index.ts')) {
          return {
            code: `import './styles/index.css'\n${code}`,
            map: null,
          }
        }
        return null
      },
    },
  ],
  build: {
    lib: {
      entry: [
        resolve(import.meta.dirname, 'src/index.ts'),
        resolve(import.meta.dirname, 'src/components/Button/index.ts'),
        resolve(import.meta.dirname, 'src/components/Input/index.ts'),
        resolve(import.meta.dirname, 'src/components/Textarea/index.ts'),
        resolve(import.meta.dirname, 'src/components/Checkbox/index.ts'),
        resolve(import.meta.dirname, 'src/components/Field/index.ts'),
        resolve(import.meta.dirname, 'src/components/Dialog/index.ts'),
      ],
      formats: ['es'],
      fileName: 'index',
      cssFileName: 'styles',
    },
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    sourcemap: true,
    rollupOptions: {
      external: (id) =>
        externalPackages.some(
          (name) => id === name || id.startsWith(`${name}/`),
        ),
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
})
