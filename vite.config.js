import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkMedia, retiredMediaPlugin } from './scripts/retired-media.mjs'

// base: './' keeps the build portable — works both at a domain root and
// under a project sub-path (same rule the HumanPlus-1000 site was built on).

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC_DIR = path.resolve(__dirname, 'public')

// Files under public/ that must NOT be shipped in the production build.
// - robotics-laundry.mp4.bak : 32MB stale backup, referenced nowhere (safe-delete
//   driver on this machine refuses to delete large files, so we simply stop
//   copying it into dist instead of fighting the OS lock).
const EXCLUDE = new Set(['videos/robotics/robotics-laundry.mp4.bak',
  // Superseded silent footage and earlier garment mockups.
  'videos/motion-0/weave-preview.mp4',
  'videos/motion-0/weave-film.mp4',
  'videos/motion-0/weave-light-en.mp4',
  'images/motion-0/weave-spec-battery.webp',
  'images/motion-0/weave-spec-set.webp',
  'images/motion-0/weave-stride-studio.webp',
  'images/motion-0/weave-lunge.webp',
  'images/motion-0/weave-lunge-soft.webp',
  'images/motion-0/weave-sprint.webp',
  'images/motion-0/weave-stride-vi.webp',
  'images/motion-0/weave-set-brand.webp',
  'media/research-20261013/lip-2024.mp4',
  'media/research-20261013/tic-2025.mp4',
  'media/research-20261013/fip-2025.mp4',
  'media/research-20261013/clotho-2026.mp4',
  'media/research-20261013/label-smoothing-2026.mp4',
])

// Keep old direct links and video fallbacks working without shipping the large masters.
const playbackCopies = new Map([
  ['videos/motion-0/stability-test-20261022.mp4', 'media/optimized-current/stability-test-20261022.desktop.mp4'],
  ['images/products/pulse-demo.mp4', 'media/optimized-current/pulse-demo.desktop.mp4'],
])

function copyPublicExcept(outDir) {
  if (!fs.existsSync(PUBLIC_DIR)) return
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const src = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        walk(src)
        continue
      }
      const rel = path.relative(PUBLIC_DIR, src).split(path.sep).join('/')
      if (EXCLUDE.has(rel)) continue
      checkMedia(src)
      const dest = path.join(outDir, rel)
      fs.mkdirSync(path.dirname(dest), { recursive: true })
      fs.copyFileSync(playbackCopies.has(rel) ? path.join(PUBLIC_DIR, playbackCopies.get(rel)) : src, dest)
    }
  }
  walk(PUBLIC_DIR)
}

// Mirror public/ into dist/ on build, skipping EXCLUDE entries. Used instead of
// Vite's automatic publicDir copy (which can't exclude individual files) so the
// stale .bak never reaches the production bundle. Dev mode keeps the default
// publicDir so the dev server still serves static assets normally.
let resolvedOutDir = 'dist'

const copyPublicPlugin = {
  name: 'copy-public-except',
  apply: 'build',
  configResolved(cfg) {
    resolvedOutDir = cfg.build.outDir
  },
  closeBundle() {
    copyPublicExcept(resolvedOutDir || 'dist')
  },
}

export default defineConfig(({ command }) => ({
  plugins: [react(), retiredMediaPlugin(PUBLIC_DIR), copyPublicPlugin],
  // Serve public/ normally in dev; on build we copy it ourselves (selectively).
  publicDir: command === 'build' ? false : 'public',
  base: './',
  server: {
    port: 5174,
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/private/**', '**/.catalog-local.json'] },
    proxy: { '/api/catalog': { target: 'http://127.0.0.1:4199' } },
    host: true,
  },
}))

