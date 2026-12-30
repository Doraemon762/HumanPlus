import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'

// Render the actual route components, not a second copy of the translation logic.
// SSR ignores animation effects; the element structure must remain identical.
const weaveOnly=process.argv.includes('--weave-only')
const writeHtml=!weaveOnly && !process.argv.includes('--no-write')
const location=new URL('https://humanplusai.cn/')
globalThis.document={documentElement:{lang:'en'},baseURI:location.href}
globalThis.matchMedia=()=>({matches:false})
globalThis.window={location,matchMedia:globalThis.matchMedia}
globalThis.HTMLVideoElement=class {}
const server=await createServer({
 server:{middlewareMode:true},appType:'custom',
 // Render the production form and its email link without a real key or a submission.
 define:{'import.meta.env.VITE_WEB3FORMS_ACCESS_KEY':JSON.stringify('localization-only')},
})
const weaveRoutes=[['ProductDetailPage',{id:'weave'}],['StudioPage']]
const routes=weaveOnly?weaveRoutes:[
 ...weaveRoutes,['HomePage'],['ProductsPage'],
 ['ProductDetailPage',{id:'pulse'}],['GlovePage'],['CapPage'],
 ['DatasetPage'],['ResearchPage'],['NewsPage'],['ContactPage'],['RecruitmentPage'],['NotFoundPage'],
]
// The English dataset switch has separate long and short label spans.
const strip=html=>html.replace(/<span class="hp-mode-(full|short)">[^<]*<\/span>/g,'')
 .replace(/<br\s*\/?\s*>/g,'').replace(/>[^<>]*</g,'><').replace(/(?:alt|title|placeholder|aria-label|aria-description|aria-roledescription)="[^"]*"/g,'')
const text=html=>html.replace(/<[^>]*>/g,'\n').replace(/&amp;/g,'&').replace(/&#x27;/g,"'").replace(/&quot;/g,'"').split('\n').map(s=>s.trim()).filter(Boolean)

// Independent expectations catch mistakes shared by both translations. Check the
// label/value pairs so switching sensor sampling and device output fails as well.
function checkWeave(html,zh) {
 const specs=html.split('<section id="m0-specs"')[1]
 assert(specs,'WEAVE specifications not rendered')
 const rows=new Map(Array.from(specs.matchAll(/<dt>([^<]+)<\/dt><dd>([^<]+)<\/dd>/g),m=>[m[1],m[2]]))
 const expected=[
  ['Sensors','传感器','10 × 9-axis MEMS IMUs','10 个九轴 MEMS 惯性传感器'],
  ['Max. output rate','最高数据输出频率','60 Hz'],
  ['Max. internal sampling rate','最高内部采样频率','400 Hz'],
  ['Studio file export','Studio 文件导出','HPS (.hpmrec) / BVH / FBX / CSV'],
  ['Connection','通信方式','2.4 GHz BLE / USB-C (wired)','2.4 GHz BLE 无线 / USB-C 有线'],
  ['Wireless receiver','无线接收器','Dedicated USB receiver','专用 USB 接收器'],
  ['Wireless range','无线距离','10 m'],
  ['Battery life per charge','单次充电续航','8–10 h','8–10 小时'],
  ['Capacity per battery','单块电池容量','1,500 mAh'],
  ['Composition','面料成分','90% nylon, 10% spandex','90% 锦纶，10% 氨纶'],
  ['Care','保养','Do not wash','不可水洗'],
 ]
 for(const [enLabel,zhLabel,enValue,zhValue=enValue] of expected){
  const label=zh?zhLabel:enLabel
  assert.equal(rows.get(label),zh?zhValue:enValue,'WEAVE '+label)
 }
 const overview=html.split('<section id="m0-specs"')[0]
 const panels=specs.split('<dl class="mzs-grid"').slice(1,3).map(part=>part.split('</dl>')[0])
 assert.equal(panels.length,2)
 for(const section of [overview,...panels]){
  for(const [label,value] of [[zh?'静态精度':'Static accuracy','2.0°'],[zh?'动态精度':'Dynamic accuracy','3.5°']]){
   assert(section.includes(`<dt>${label}</dt><dd>${value}</dd>`),`WEAVE: missing or reversed ${label}`)
  }
 }
 const intro=text(overview).join(' ')
 for(const term of [
  '60 Hz','2.4 GHz BLE',zh?'专用 USB 接收器':'dedicated USB receiver','USB-C','HPS (.hpmrec)','BVH / FBX / CSV',
  zh?'静态精度 2.0°，动态精度 3.5°':'2.0° static accuracy and 3.5° dynamic accuracy',
  zh?'90% 锦纶，10% 氨纶':'90% nylon, 10% spandex',
  zh?'熟练后 30 秒穿戴':'Suit up in 30 seconds with practice.',
  zh?'以实际穿戴时间为准。':'Actual suit-up time may vary.',
  zh?'10秒快速标定':'Calibrate in 10 seconds',
 ]){
  assert(intro.includes(term),'Missing WEAVE overview detail: '+term)
 }
 assert.doesNotMatch(intro,/\b(?:30|66\.7)\s*Hz|Wi-Fi|四元数|quaternions?/i)
}
try{
 const i18n=await server.ssrLoadModule('/src/i18n/index.js')
 const modules=Object.fromEntries(await Promise.all([...new Set(routes.map(([name])=>name))].map(async name=>[name,await server.ssrLoadModule(`/src/pages/${name}.jsx`)])))
 assert.equal(i18n.translate('Home'),'Home','Initial language must be English')
 const unknown=new Set()
 if(writeHtml)fs.mkdirSync('.codex_tmp/i18n-render',{recursive:true})
 for(const [name,props={}] of routes){
  const {default:Page}=modules[name]
  i18n.setSiteLanguage('en')
  const en=renderToStaticMarkup(React.createElement(Page,props))
  i18n.setSiteLanguage('zh')
  const zh=renderToStaticMarkup(React.createElement(Page,props))
  if(props.id==='weave' || name==='StudioPage') {
   for(const html of [en,zh]){
    assert(html.includes('HPS (.hpmrec)'),name+' recording export')
    assert(html.includes('BVH / FBX / CSV'),name+' motion data export')
   }
   if(props.id==='weave'){
    checkWeave(en,false)
    checkWeave(zh,true)
   }
  }
  if(name==='GlovePage') assert(zh.includes('45 Hz') && zh.includes('30 Hz') && zh.includes('≥ 2.5 小时'),'Glove model-specific values must be preserved')
  if(name==='NewsPage') assert(zh.includes('厦大HumanPlus、CMU、MIT推出CLOTHO，把全身动捕做进宽松衣服，可连续追踪 8 小时') && zh.includes('超越Meta! 厦大Humanplus联合CMU、清华浙大发布最大规模WBI人类数据集'),'Use the user-confirmed original headlines')

  assert.equal(strip(en),strip(zh),`${name}: language changed element structure or layout attributes`)
  for(const value of text(zh))if(/[a-zA-Z]{3}/.test(value)&&!/[\u3400-\u9fff]/.test(value))unknown.add(value)
  if(writeHtml)fs.writeFileSync(`.codex_tmp/i18n-render/${name}${props.id||''}.html`,zh)
  console.log(`${name} ${props.id||''}: same markup; ${text(zh).length} text nodes checked`)
 }
 if(!weaveOnly)await checkSite(i18n,modules,unknown)
}finally{await server.close()}

async function checkSite(i18n,modules,unknown){
 const nav=await server.ssrLoadModule('/src/components/layout/Nav.jsx')
 const footer=await server.ssrLoadModule('/src/components/layout/Footer.jsx')
 if(writeHtml)fs.writeFileSync('.codex_tmp/i18n-render/Footer.html',renderToStaticMarkup(React.createElement(footer.default)))
 assert(renderToStaticMarkup(React.createElement(nav.default,{path:'/'})).includes('class="hp-language"'))
 i18n.setSiteLanguage('en');assert.equal(i18n.translate('Home'),'Home')
 i18n.setSiteLanguage('zh');assert.equal(i18n.translate('Home'),'首页')
 const {site}=await server.ssrLoadModule('/src/data/site.js')
 assert.equal(site.email,'info@humanplusai.cn')
 for(const language of ['en','zh']){
  i18n.setSiteLanguage(language)
  for(const Component of [footer.default,modules.RecruitmentPage.default,modules.ContactPage.default]){
   assert(renderToStaticMarkup(React.createElement(Component)).includes(site.email),language+' company email')
  }
 }
 assert.equal(i18n.translate('IMU'),'IMU')
 console.log('Remaining Latin-only labels (brand names, units and conference names allowed):\n'+[...unknown].sort().join('\n'))
 console.log('English default, reversible language switch, unchanged DOM structure verified.')
}
