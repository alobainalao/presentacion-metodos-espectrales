import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Single self-contained HTML (data bundled) so dist/index.html opens by double click.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: './',
})
