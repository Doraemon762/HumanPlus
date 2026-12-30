import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { runInNewContext } from 'node:vm'
const manifest=JSON.parse(fs.readFileSync('src/data/media-manifest.json','utf8'))
test('only a homepage reload clears a section link, keeping language and other routes', () => {
 const script = fs.readFileSync('index.html', 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]
 function load(path, type = 'reload') {
  const location = new URL(path, 'https://humanplusai.cn/')
  const history = { replaceState(_, title, hash) { location.hash = hash } }
  const performance = { getEntriesByType: () => [{ type }] }
  const document = { createElement: () => ({}), head: { append() {} } }
  runInNewContext(script, { location, history, performance, document })
  return { path: location.pathname + location.search + location.hash, scroll: history.scrollRestoration }
 }
 assert.deepEqual(load('/?lang=zh#/#contact'), { path: '/?lang=zh#/', scroll: 'manual' })
 assert.equal(load('/').scroll, 'manual')
 for (const type of ['navigate', 'back_forward']) {
  assert.equal(load('/#/#contact', type).path, '/#/#contact')
 }
 for (const path of ['/?lang=en#/hardware/weave#specs-battery', '/#/contact', '/catalog/#/#contact']) {
  assert.equal(load(path).path, path)
 }
})
test('CAP has small responsive assets and an eager first image',()=>{
 const image=manifest.images['images/products/cap.png']
 assert.ok(image.variants.find(v=>v.width===960).bytes<100000)
 const source=fs.readFileSync('src/pages/CapPage.jsx','utf8')
 assert.match(source,/<OptimizedImage[^>]+fetchPriority="high"/)
 assert.doesNotMatch(source,/<img src="images\/products\/cap.png"/)
})
test('entry does not block rendering on Google Fonts or preload the unrelated home poster',()=>{
 const html=fs.readFileSync('index.html','utf8')
 assert.doesNotMatch(html,/fonts\.googleapis\.com|fonts\.gstatic\.com|hero-laundry-poster/)
 assert.match(fs.readFileSync('src/styles/index.css','utf8'),/inter-latin-variable\.woff2/)
 const hero=fs.readFileSync('src/pages/HomePage.jsx','utf8').match(/const athlete = '([^']+)'/)[1]
 assert.ok(html.includes(`poster.href = './${hero}'`))
 assert.ok(fs.existsSync(`public/${hero}`))
})
test('WEAVE preview clips are fast-start and small enough to loop without fetching the full films',()=>{
 for(const lang of ['zh','en']){
  const clip=fs.readFileSync(`public/media/optimized-current/weave-light-preview-${lang}.mp4`)
  assert.ok(clip.length<1000000)
  assert.ok(clip.indexOf('moov')>0 && clip.indexOf('moov')<clip.indexOf('mdat'))
 }
})
test('slow-network hero is fast-start and smaller than the regular version',()=>{
 for(const name of ['videos/home/hero-laundry.mp4','videos/robotics/robotics-laundry.mp4','videos/demo/human-demo-1-1080.mp4']){
  const entry=manifest.videos[name]
  assert.ok(entry.slow.bytes<entry.desktop.bytes)
  const bytes=fs.readFileSync(`public/${entry.slow.src}`)
  assert.equal(bytes.length,entry.slow.bytes)
  assert.ok(bytes.indexOf(Buffer.from('moov'))<bytes.indexOf(Buffer.from('mdat')))
 }
})
