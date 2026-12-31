// The three one-page guides. Every picture is a moment of the animation, and
// the words come from the same steps and rows as the player's guide column.
const fs=require('node:fs')
const dist='docs/'
const stub={},document={querySelector:q=>(stub[q]??={})}
let follow=-1
const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const inline=x=>escape(x).replaceAll('&lt;br&gt;','<br>')
const prefix=(s,p)=>s.replace(/id="([\w-]+)"/g,'id="'+p+'$1"').replaceAll('url(#','url(#'+p).replaceAll('href="#','href="#'+p)
const sheetFiles=['lily','moogle','tuufless']
const sheetSources=['https://jp.finalfantasyxiv.com/lodestone/character/34120564/blog/5178834/','https://docs.qq.com/doc/DUnhlTUhLSG9qU2h1','https://ffxiv.tuufless.com/elemental/dsr/']
// [mechanic, steps it covers, heading, [caption, second, pattern]...]. The
// second is one of the phase's clock, just before the hit it shows.
const sheetRows=[
 ['open',[0,1],'月環與連線',['兩王集中場中',9.8],['月環內接線',23.1]],
 ['open',[2],'七人分攤',['聖光劍舞',25.2],['蒼天熾焰分攤',28.1]],
 ['slash',[0,1],'兩批點名',['第一批點名',44.7],['第二批點名',51.8]],
 ['dash',[0,1],'擊退與衝刺',['第一次衝刺',63.3],['換到安全半邊',65.9]],
 ['dash',[2,3],'處刑與打斷',['坦克離開人群',69],['第一次打斷',70.6]],
 ['symbols',[0,1,2],'圖形八方',['照圖形圍王',85.2],['大圈落地',88.1]],
 ['finish',[0,1,2],'進出與打斷',['無維空間・進',104.1],['全維空間・出',104.1,1]],
 ['wings',[0,1],'引導光翼閃',['第一組引導',147.8],['第二組引導',152.8]],
 ['wings',[2,3,4],'後兩組與地雷',['第三組引導',157.8],['坦克最後引導',162.8]],
 ['mercy',[0,1,2],'隱秘與三連斬',['在王背後引導',4.4],['往旁邊走',6]],
 ['lance',[0,1],'安全區與震波',['西北、東南安全',32.6],['南、北安全',32.6,1]],
 ['lance',[2,3],'連線與分攤',['三件事同時結算',48],['穿天與分攤',49.2]],
 ['lance',[4],'六座塔',['往塔移動',51.4],['每人一座',52.7]],
 ['heel',[0,1,2],'天踵與三連斬',['天踵',71.1],['三連斬',74.2]],
 ['staff',[0,1],'分組與繞行',['先分成兩組',94.6],['照刀數就位',97.2]],
 ['staff',[2,3],'石化眼與光球',['背對兩顆眼睛',102.1],['光球炸完再往前',103.4]],
 ['comet',[0,1],'兩人一組與彗星',['基本站位',113.4],['彗星換到對面',119.6]],
 ['comet',[2,3],'第一次踩塔',['八座塔',121.8],['彗星順時針跑',125.5]],
 ['comet',[4],'擊退與第二次踩塔',['準備擊退',130.2],['八方踩塔',135.1]],
 ['finale',[0,1,2,3],'站背後看第一刀',['先砍右側',169.1],['先砍左側',169.1,1]],
 ['dive',[0,1],'照順序站好',['1 號三人',22.4],['第一輪放塔',30.3]],
 ['dive',[2,3],'分攤與第一輪塔',['1 號放塔，其他人分攤',30.3],['3 號踩塔',36.8]],
 ['dive',[4,5,6],'後兩輪',['2 號放塔，1 號踩',46.8],['最後三座塔',57.7]],
 ['fourtower',[0,1,2],'四塔補位',['補隔壁',76.9],['補對角',76.9,1]],
 ['soul',[0,1,2,3],'追魂砲',['引導',81.5],['死刑結算',83.8]],
 ['eyes',[0,1],'加護與換色',['起手',10],['換成固定分工',18.6]],
 ['eyes',[2,3],'撞球',['黃球',26.3],['藍球',32.3]],
 ['mirage',[0,1,2],'前兩次換線',['第一次幻象衝',45.4],['第二次',50.4]],
 ['mirage',[3,4],'後兩次',['第三次',55.4],['第四次',60.4]],
 ['rescue',[0,1,2,3,4],'引導光翼閃',['第一組引導',115.8],['第二組引導',120.8]],
 ['wrath',[0,1],'以白龍為北',['戰士在白龍側',40.7],['法師在白龍側',40.7,1]],
 ['wrath',[2,3,4],'散開與雷翼',['八方散開',46.1],['月環與雷點',54.2]],
 ['heel5',[0,1,2],'天踵與三連斬',['天踵',71.7],['三連斬',74.8]],
 ['death',[0,1],'列隊與散開',['面向戰士排成一列',95.8],['八個位置',106.2]],
 ['death',[2,3,4],'震波與圖形',['跟著震波進場',109.4],['照圖形圍好',119]],
 ['death',[5],'擊退與白圈',['擊退前',119.4],['踩白圈',121.3]],
 ['meteors',[0,1,2,3],'清魔紋與收尾',['分頭打魔紋',133],['天踵',159.2]],
 ['breath1',[0,1,2,3],'冰火線',['兩隻都發光',35.7],['只有邪龍發光',35.7,1]],
 ['akhafah',[0,1,2],'誓言與分攤',['第一棒結算',42.9],['四人分攤',54.4]],
 ['wings1',[0,1,2],'看聖龍的頭',['抬頭・坦克遠',68.1],['低頭・坦克近',68.1,1]],
 ['wroth',[0,1,2],'沿場邊分攤',['起跑',93.1],['烈焰十字爆',96.5]],
 ['wroth',[3,4,5],'邪念之炎',['燃燒之翼・中間安全',107],['燃燒之尾・兩側安全',107,1]],
 ['wings2',[0,1,2,3],'橫帶與遠近',['抬頭＋燃燒之翼',136.2],['低頭＋燃燒之尾',136.2,1]],
 ['breath2',[0,1,2],'固定位置',['兩隻都發光',155.8],['只有聖龍發光',155.8,1]],
 ['cauterize',[0,1],'雙龍俯衝',['邪龍在西',168.3],['邪龍在東',168.3,1]],
 ['cauterize',[2,3,4],'空降與最後傳毒',['集合躲空降',175.3],['最後一次傳毒',179]],
 ['alt',[0,1],'兩段全體攻擊',['開場拉到中央',9],['異史終結',15.6]],
 ['exa7',[0],'看劍色',['紅劍・圈外',35.9],['藍劍・圈內',35.9,1]],
 ['exa7',[1,2,3],'地火走位',['進後方中心',37.8],['再退一步',39.7]],
 ['akh7',[0,1,2],'3-3-2 踩塔',['紅劍・圈外',57],['藍劍・圈內',57,1]],
 ['giga',[0,1,2,3],'三發火光',['第一發的對面',83.8],['第二發的對面',87.8]],
 ['round2',[0,1,2],'同樣三招',['死亡輪迴劍六下',135.5],['十億火光劍',163.5]],
 ['round3',[0,1,2,3],'最後一輪',['第一組犧牲',246.2],['第二組犧牲',248.9]]
]
// Status icons under a sheet's pictures.
const sheetStatus={slash:[2661],comet:[562],dive:[3004,3005,3006,2755,2756,2757],eyes:[2775,2777,2776],mirage:[2775,2776],death:[2976],wroth:[2758,2759],breath1:[2898,2899],breath2:[2898,2899],akhafah:[2896],cauterize:[2898,2899]}
const placesAt=(id,k,v,time)=>teamAt(sceneOf(id,k,v),time).map(p=>p.map(n=>n.toFixed(1))).join()
// A row of the concise guide that only repeats the steps is left out. The
// measure is the share of its pairs of neighbouring characters found there.
const pairs=text=>{const c=[...unmarked(text).replace(/<br>|[\s，。、：；｜（）＞→・　]/g,'')];return c.slice(1).map((x,n)=>c[n]+x)}
const repeats=(row,notes)=>{const own=pairs(row),told=new Set(pairs(notes));return own.filter(x=>told.has(x)).length>=.55*own.length}
const sheetLines=(id,steps,k,first)=>{
 const it=data.find(a=>a.id===id),note=(o,g)=>Array.isArray(o)?o[g]:o
 const told=g=>steps.map(n=>note(it.steps[n][0],g)+note(it.steps[n][1],g)).join('')
 const notes=steps.map(n=>'<b>'+oneLine(note(it.steps[n][0],k))+'</b>　'+note(it.steps[n][1],k))
 const rows=brief[id].filter(([at,,value])=>(at?steps.includes(at[0]):first)&&!guides.every((_,g)=>repeats(briefText(value,g),told(g)))).map(([,label,value])=>'<b>'+label+'</b>　'+briefText(value,k))
 return [...notes,...rows]
}
function build(k){
 const title=guides[k],accent=['#67e8f3','#ffba90','#b4b3ff'][k],key=sheetFiles[k]
 const floorsUsed=new Map(),blocks=[],started=new Set()
 // Each arena is drawn once and reused by all of its pictures.
 const floorAt=id=>{
  const name=floorOf(id)
  if(!floorsUsed.has(name)){
   currentFloor=''
   makeField(id,k)
   floorsUsed.set(name,prefix(stub['#defs'].innerHTML+'<g id="floor">'+stub['#floor'].innerHTML+'</g>',name))
  }
  return name
 }
 const link=(g,id,time,v)=>{
  const pose=timeMap(id,time,true),step=Math.floor(pose)
  return './#m='+id+'&g='+g+'&v='+v+'&mode=0&step='+(step+1)+'&at='+Number((pose-step).toFixed(7))
 }
 sheetRows.forEach(([id,steps,heading,...frames],n)=>{
  const it=data.find(a=>a.id===id),name=floorAt(id),first=!started.has(id)
  started.add(id)
  const said=guides.map((_,g)=>sheetLines(id,steps,g,first).join('|')+frames.map(([,at,v=0])=>placesAt(id,g,v,at)).join('|'))
  blocks.push({p:it.p,id,ix:n+1,name:it.title+(heading?'　'+heading:''),common:new Set(said).size===1,lines:sheetLines(id,steps,k,first),effects:first?sheetStatus[id]||[]:[],
   frames:frames.map(([cap,at,v=0])=>({cap,url:link(k,id,at,v),svg:prefix('<use href="#floor"/>'+positionDiagram(id,at,k,v),name)}))})
 })
 web({key,title,k,defs:()=>[...floorsUsed.values()].join(''),blocks,accent,positions:positionsEdition(k,link,floorAt)})
}
// A second, position-only view uses the pictures of the comparison table.
function positionsEdition(k,link,floorAt){
 return phases.map((_,p)=>{
  const shots=data.filter(it=>it.p===p+1).flatMap(({id})=>positionShots(id).map(([label,time,v,captions],n)=>{
   const keys=shotKeys(id,captions)
   const frame=g=>'<a class="toFrame" data-guide="'+g+'" href="'+escape(link(g,id,time,v))+'" aria-label="開啟動畫　'+guides[g]+'　'+label+'"><b>'+guides[g]+'</b><svg viewBox="-245 -245 490 490" aria-label="'+label+'" role="img">'+
    prefix('<use href="#floor"/>'+positionDiagram(id,time,g,v),floorAt(id))+'</svg><strong>'+inline(captions[g])+'</strong></a>'
   const peers=captions.map((_,g)=>keys[g]===keys[k]?'':'<template data-peer="'+g+'">'+frame(g)+'</template>').join('')
   return '<section id="pos-'+id+'-'+n+'" class="positionShot" hidden><h3>'+label+'</h3>'+frame(k)+peers+'</section>'
  }))
  return shots.length?'<div class="positionGrid">'+shots.join('')+'</div>':''
 })
}
function web({key,title,k,defs,blocks,accent,positions}){
 const switcher='<nav class="switcher" aria-label="切換攻略">'+sheetFiles.map((file,n)=>'<a href="'+file+'.html"'+(n===k?' aria-current="page"':'')+'>'+guides[n]+'</a>').join('')+'</nav>'
 const flow=blocks.map(({p,id,ix,name,common,frames,lines,effects},i)=>{
  const cross=common?'':'<nav class="otherGuides" aria-label="同一站位的攻略比較">'+sheetFiles.map((file,n)=>n===k?'':'<a href="'+file+'.html#'+id+'-'+ix+'">'+guides[n]+'</a>').join('')+'</nav>'
  const header=blocks[i-1]?.p===p?'':`<h2 id="p${p}"><span>P${p}</span> ${phases[p-1]}</h2>${positions[p-1]}`
  const shown=name+(common?' ・ 共通':'')
  return header+`<article id="${id}-${ix}"${common?' class="common"':''}><div class="sheetHeading"><h3><span>${pad(ix)}</span>${shown}</h3>${cross}</div><p class="castNames">${data.find(d=>d.id===id).en}</p><div class="frames">${frames.map(({svg,url,cap})=>`<a href="${escape(url)}" aria-label="開啟動畫　${name} ${cap}"><strong>${cap}</strong><svg viewBox="-245 -245 490 490" role="img" aria-label="${cap}">${svg}</svg></a>`).join('')}</div>${effects.length?`<div class="effectStrip" aria-label="相關狀態對照">${effects.map(n=>`<span title="${statuses[n][0]}　#${n}">${statusIcon(n)}${statuses[n][0]}</span>`).join('')}</div>`:''}<ul>${lines.map(x=>'<li>'+x+'</li>').join('')}</ul></article>`
 }).join('')
 const html=`<!doctype html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex"><title>${title} 一圖流｜幻想龍詩絕境戰</title>
<link rel="stylesheet" href="posters.css"><link rel="icon" href="data:,"></head>
<body style="--ac:${accent}"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs()}</defs></svg>
<div class="top"><div class="wrap"><div class="links"><b>${title}　／　一圖流</b><a id="back" href="./#m=open&amp;g=${k}">← 動畫攻略</a><div class="skillSwitch" data-skill-switch role="group" aria-label="招式名稱語言"><span>招式</span><button type="button" lang="zh-Hant" data-skills="zh" title="繁體中文" aria-label="招式名稱・繁體中文" aria-pressed="true">中</button><button type="button" lang="en" data-skills="en" title="English" aria-label="招式名稱・English" aria-pressed="false">EN</button><button type="button" lang="ja" data-skills="ja" title="日本語" aria-label="招式名稱・日本語" aria-pressed="false">日</button></div><button type="button" id="foldShared" aria-pressed="false" aria-controls="comparison">比較差別</button><button type="button" id="foldTop" aria-expanded="true" aria-label="收合頂部選單" title="收合頂部選單"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg></button></div><nav class="tabs" aria-label="階段">${phaseShort.map((x,i)=>`<a href="#p${i+1}">P${i+1}<span> ${x}</span></a>`).join('')}</nav>
<div id="comparison" hidden>
 <label>主攻略<select id="primaryGuide" aria-label="主攻略"></select></label>
 <button type="button" id="swapGuides" aria-label="互換主攻略與對照攻略" title="互換主攻略與對照攻略">⇄</button>
 <label>對照攻略<select id="secondGuide" aria-label="對照攻略"></select></label>
 <span id="pairCount" role="status"></span>
</div></div></div>
<script src="topbar.js"></script>
<main class="wrap"><header><small>最終幻想 XIV　/　絕境戰</small><h1>幻想龍詩絕境戰</h1>${switcher}<p>${groups[1]}</p><p>灰底為共通步驟。選「比較差別」可並排查看兩套攻略的不同站位。點站位圖可回到動畫。</p><button id="zoom" aria-pressed="false">放大站位圖</button><a href="${sheetSources[k]}" target="_blank" rel="noreferrer">${k===0?'Lily Doll 巨集':'攻略原文'} ↗</a></header>${flow}<p class="credit">P1 與拯救奧爾什方的地板取自莫古力影片，其他場地取自 Tuufless 攻略圖。分攤、擊退及距離衰減使用 RaidPlan 圖示，倒錐採用 Tabler。<a href="credits.txt" target="_blank" rel="noopener">素材來源及授權</a>。場標、職能與狀態圖示取自遊戲資料。FINAL FANTASY XIV © SQUARE ENIX。</p><footer>${title}　/　非官方繁中圖解　<a href="#top">回頁首 ↑</a></footer></main>
<script>
const zoom=document.getElementById('zoom')
zoom.onclick=()=>{const big=document.body.classList.toggle('big');zoom.setAttribute('aria-pressed',big);zoom.textContent=big?'恢復雙欄':'放大站位圖'}
const heads=[...document.querySelectorAll('h2')],links=[...document.querySelectorAll('.tabs a')]
function track(){
 let current=0
 heads.forEach((h,i)=>{if(h.getBoundingClientRect().top<topBar.min+26)current=i})
 links.forEach((a,i)=>a.classList.toggle('here',i===current))
}
addEventListener('scroll',track,{passive:true});track()
</script><script src="compare.js"></script><script src="names.js"></script></body></html>`
 fs.writeFileSync(dist+key+'.html',html)
}
const pad=n=>String(n).padStart(2,'0')
build(0)
build(1)
build(2)
