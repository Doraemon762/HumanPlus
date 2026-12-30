import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

// Retired WEAVE photo. Keep fingerprints only, never a reference thumbnail.
const fingerprints = new Map([
  [100270, 'ad82b994c6b682342da1b37819163e16da4273557a3029b76c021ac25a1b2057'],
  [1584072, '6c31800219cc2c9629aabb7aad6d82d7ea8a43e709bb96f16b9ffbcc208c9154'],
  [93099, '61cf87dd9e2bd3f6c66ec374e6a1693ca86aafed5ffc3a97f7ae6cf3d58b8459'],
  [1818142, '19e37677626e4e97f753d8000e0c57e55242809da4716185174c089d7f346ea3'],
])

export function isRetiredMedia(file) {
  if (/^(?:weave-reach|workbench|reach-check|reach)\.(?:webp|png|avif|jpe?g)$/i.test(path.basename(file))) return true
  const stat = fs.statSync(file, { throwIfNoEntry: false })
  if (!stat?.isFile()) return false
  const fingerprint = fingerprints.get(stat.size)
  return Boolean(fingerprint && createHash('sha256').update(fs.readFileSync(file)).digest('hex') === fingerprint)
}

export function checkMedia(file) {
  if (isRetiredMedia(file)) throw new Error('Retired HumanPlus asset blocked: ' + file)
}

export function retiredMediaPlugin(publicDir) {
  return {
    name: 'block-retired-media',
    enforce: 'pre',
    load(id) {
      const file = id.split('?')[0]
      if (path.isAbsolute(file) && /\.(?:webp|png|avif|jpe?g)$/i.test(file)) checkMedia(file)
      return null
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        let url
        try { url = decodeURIComponent(req.url.split('?')[0]) } catch { return next() }
        if (!/\.(?:webp|png|avif|jpe?g)$/i.test(url)) return next()
        for (const root of [publicDir, server.config.root]) {
          const file = path.resolve(root, '.' + url)
          if (file.startsWith(root + path.sep) && isRetiredMedia(file)) {
            res.writeHead(404, { 'Cache-Control': 'no-store' })
            return res.end()
          }
        }
        return next()
      })
    },
  }
}
