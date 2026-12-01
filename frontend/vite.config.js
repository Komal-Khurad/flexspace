import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
    react()
  ],
  server: {
    allowedHosts: true
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: (id) => id.includes('@react-three') ? 'vendor-three-fiber' : 'vendor-three',
              debugName: 'three vendor modules',
              test: (id) => id.includes('node_modules') && (id.includes('three') || id.includes('@react-three')),
              maxSize: 440 * 1024,
            },
            {
              name: 'vendor-ui-core',
              test: (id) => id.includes('node_modules') && (id.includes('react-router-dom') || id.includes('framer-motion')),
            },
            {
              name: 'vendor-utils',
              test: (id) => id.includes('node_modules'),
            },
          ],
        },
      }
    }
  }
})

