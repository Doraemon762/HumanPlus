import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
test('reader keeps floating controls over a full stage and ignores incidental pointer movement',()=>{
 const css=fs.readFileSync('src/catalog/catalog.css','utf8')
 const reader=fs.readFileSync('src/catalog/CatalogReader.jsx','utf8')
 assert.match(css,/\.catalog-main\s*\{\s*position:absolute;inset:0;height:auto/)
 assert.match(css,/\.catalog-header,\.catalog-footer\s*\{[^}]*backdrop-filter:blur/)
 assert.match(css,/--catalog-top:56px;--catalog-bottom:58px/)
 assert.match(reader,/el.addEventListener\('pointerleave',leave\)/)
 assert.doesNotMatch(reader,/el.addEventListener\('pointermove',reveal\)/)
})
test('catalogue uses small static previews and unchanged full-resolution zoom assets',()=>{
 const manifest=JSON.parse(fs.readFileSync('public/media/catalog/manifest.json','utf8'))
 assert.deepEqual(Object.keys(manifest.languages).sort(),['en','zh'])
 for(const edition of Object.values(manifest.languages)){
  let previews=0,originals=0
  assert.equal(edition.pages.length,10)
  for(const p of edition.pages){
   const original=fs.readFileSync(`private/catalog/${edition.sourceDir}/${p.file}`)
   const full=fs.readFileSync(`public${p.full}`)
   assert.deepEqual(full,original)
   originals+=original.length;previews+=fs.statSync(`public${p.preview}`).size
  }
  assert.ok(previews<originals*.2)
 }
 const reader=fs.readFileSync('src/catalog/CatalogReader.jsx','utf8')
 assert.doesNotMatch(reader,/fetch\('\/api\/catalog/)
 assert.match(reader,/Math.abs\(i-page\)<=3/)
 assert.match(reader,/<ZoomPage [^>]*page=\{manifest\.pages\[zoomPage\]\}/)
 assert.match(fs.readFileSync('src/catalog/ZoomPage.jsx','utf8'),/loaded\?page\.full:page\.preview/)
})
