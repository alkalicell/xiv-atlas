// Measures the room the labels above the map need and writes a site's room.css.
// Run it after changing those labels or their styles. It needs Playwright and
// Chromium, so it is not part of the build:  node tools/room.cjs top
// For each mechanic it takes the tallest moment over every guide, case and
// language. A label at the side may reach down beside the round map.
// A site without damage numbers has no switch, so only its plain labels count.
const fs=require('fs'),path=require('path'),http=require('http')
const {chromium}=require('playwright')
const site=process.argv[2],root=path.join(__dirname,'../docs')
if(!fs.existsSync(path.join(root,site||'?','index.html'))){console.error('Which site? For example: node tools/room.cjs top');process.exit(1)}
const bands=[[345,[320,344,360]],[410,[361,375,393,412,425]],[610,[430,480,560,620]],[Infinity,[700,820,1000,1280,1600]]]
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml'}
const server=http.createServer((q,r)=>{
 const file=path.join(root,decodeURIComponent(q.url.split('?')[0]))
 if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){r.writeHead(404);r.end();return}
 r.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});r.end(fs.readFileSync(file))
})
// Every different set of labels, by mechanic. A guide may offer several methods
// for one mechanic, and each can have labels of its own.
async function collect(guide){
 setPlaying(false);method=guide;preferredGuide=guide
 const found={},turns=Math.max(1,...data.map(it=>{item=it;return site.guideStyle?.()?.[1]==='way'?site.guideStyle()[2].length:1}))
 for(let way=0;way<turns;way++)for(let v=0;v<6;v++){
  if(v&&!data.some(it=>it.variants?.[v]!==undefined))break
  for(const it of data)if(v<(it.variants?.length||0))setVariant(it.id,v)
  if(turns>1)for(const it of data){item=it;const own=site.guideStyle?.();if(own&&way<own[2].length)site.configure({way})}
  marathon=true;enter(allParts[0]);t=0;rebuild()
  for(const seg of wholeTimeline.segments){
   if(v&&!(v<(seg.it.variants?.length||0)))continue
   for(let s=seg.at-seg.prep;s<seg.end;s+=.25){
    positionAt(s);await null
    const key=section().id,html=$('#title').innerHTML+'\u0001'+$('#hud').innerHTML.replace(/(class="words") style="[^"]*"/g,'$1').replaceAll('cut break','cut')+'\u0001'+$('#autoTarget').innerHTML.replace(/ (style|data-hit|data-end)="[^"]*"/g,'')+'\u0001'+($('#art [data-eye]')?1:'')+'\u0001'+(typeof reachOf==='function'?(([,half,reach,round])=>(round?reach:half)*unit+(round?'':'s'))(reachOf(item.id)):'')
    ;(found[key]??=new Set()).add(html)
   }
  }
 }
 return Object.fromEntries(Object.entries(found).map(([k,v])=>[k,[...v]]))
}
// One copy of the labels for each set, so a width needs a single layout.
function layOut([found,damage]){
 const top=$('.stageTop')
 document.querySelectorAll('[data-copy]').forEach(e=>e.remove())
 $('#board').classList.toggle('withDamage',damage)
 for(const [key,list] of Object.entries(found))for(const html of list){
  const [a,b,c,eye,size]=(damage?html:html.replace(/<small>.*?<\/small>/g,'')).split('\u0001'),copy=top.cloneNode(true)
  copy.querySelector('#title').innerHTML=a;copy.querySelector('#hud').innerHTML=b;copy.querySelector('#autoTarget').innerHTML=c
  copy.dataset.copy=key;copy.dataset.eyed=eye;copy.dataset.size=size;copy.style.cssText='position:absolute;top:0;left:0;right:0;visibility:hidden;contain:layout style'
  top.after(copy)
 }
}
// The least height that keeps every label clear of the map's rim, and of the
// eye where it hangs above it, 232 of the 245 units up and 23 wide each way. A
// square arena has no room beside it below its upper edge.
function measure(){
 // A label wraps alike in every copy, so fit one of each and repeat it.
 const alike=new Map()
 for(const label of document.querySelectorAll('[data-copy] #hud>*')){
  label.dataset.raw??=label.innerHTML
  const key=label.className+label.dataset.raw
  if(alike.has(key))alike.get(key).push(label);else alike.set(key,[label])
 }
 for(const same of alike.values())for(const label of same)label.innerHTML=label.dataset.raw
 for(const [first] of alike.values())fitLabels([first])
 for(const [first,...rest] of alike.values())for(const label of rest)label.innerHTML=first.innerHTML
 // Fights with several arenas say how large each is. They share one middle.
 const disc=$('#ground').getBoundingClientRect(),field=$('#field').getScreenCTM(),many=typeof reachOf==='function'
 const mid=many?field.e:disc.left+disc.width/2,down=(many?field.f:disc.top+disc.width/2)-$('.stageTop').getBoundingClientRect().bottom
 const out={},range=document.createRange()
 for(const copy of document.querySelectorAll('[data-copy]')){
  const from=copy.getBoundingClientRect().top,square=copy.dataset.size.endsWith('s')
  const R=many?parseFloat(copy.dataset.size)*field.a:disc.width/2,rim=R+5
  const boxes=[...copy.querySelectorAll('#hud>*,#autoTarget>*')].map(e=>e.getBoundingClientRect())
  for(const e of copy.querySelectorAll('#title,#hud')){range.selectNodeContents(e);boxes.push(range.getBoundingClientRect())}
  const ball=23/245*R+3,up=232/245*R
  let need=0
  for(const q of boxes){
   if(!q.height)continue
   const off=Math.max(0,q.left-mid,mid-q.right),low=q.bottom-from-down
   need=Math.max(need,low+(off<rim?square?rim:Math.sqrt(rim*rim-off*off):0))
   if(copy.dataset.eyed&&off<ball)need=Math.max(need,low+up+Math.sqrt(ball*ball-off*off))
  }
  out[copy.dataset.copy]=Math.max(out[copy.dataset.copy]||0,Math.ceil(need))
 }
 return {out,width:document.querySelector('#board').clientWidth}
}
;(async()=>{
 await new Promise(done=>server.listen(0,done))
 const url='http://localhost:'+server.address().port+'/'+site+'/index.html',browser=await chromium.launch()
 const jobs=[],first=await browser.newPage()
 await first.goto(url)
 const [count,hasDamage]=await first.evaluate(()=>[guides.length,!!damageDefaults])
 await first.close()
 for(const lang of ['zh','en','ja'])for(let guide=0;guide<count;guide++)jobs.push([lang,guide])
 const most={}
 const work=async()=>{
  for(let job;job=jobs.shift();){
   const [lang,guide]=job,page=await browser.newPage({viewport:{width:393,height:1300}})
   await page.goto(url)
   await page.evaluate(lang=>{document.querySelector(`button[data-skills="${lang}"]`).click();if(damageDefaults){damageOptions.enabled=true;damageControls()}},lang)
   const found=await page.evaluate(collect,guide)
   for(const damage of hasDamage?[true,false]:[false]){
   await page.evaluate(layOut,[found,damage])
   for(const width of bands.flatMap(b=>b[1])){
    await page.setViewportSize({width,height:1300})
    const {out,width:board}=await page.evaluate(measure)
    const band=bands.findIndex(b=>board<=b[0])
    for(const [key,need] of Object.entries(out)){
     const id=band+(damage?'d':'')+(lang==='zh'?'z':'');(most[id]??={})[key]=Math.max(most[id][key]||0,need)
    }
   }
   }
   await page.close()
  }
 }
 await Promise.all([1,2,3,4].map(work));await browser.close();server.close()
 const rules=id=>{
  const rows=Object.entries(most[id]);rows.push(['all',Math.max(...rows.map(r=>r[1]))])
  return rows.map(([key,h])=>` ${id.includes('z')?'html[data-skills=zh] ':''}#board${id.includes('d')?'.withDamage':''} #stage[data-group="${key}"]{--room:${h}px}`).join('\n')
 }
 let css='/* Room for the labels above the map, by mechanic and board width.\n   Chinese is shorter than English and Japanese and has its own.\n   Written by tools/room.cjs. Do not edit by hand. */\n'
 for(let n=bands.length-1;n>=0;n--){
  const body=(hasDamage?['','z','d','dz']:['','z']).map(k=>rules(n+k)).join('\n')
  css+=bands[n][0]===Infinity?body.replace(/^ /gm,'')+'\n':`@container(max-width:${bands[n][0]}px){\n${body}\n}\n`
 }
 fs.writeFileSync(path.join(root,site,'room.css'),css)
})()
