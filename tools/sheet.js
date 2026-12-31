// The frame of a one-page guide, shared by all fights: the bar on top, the
// comparison of two guides, and one article per position.
const stub={},document={querySelector:q=>(stub[q]??={})}
const follow=-1
const sheetAccents=['#67e8f3','#ffba90','#b4b3ff','#9be8a8']
const pad=n=>String(n).padStart(2,'0')
const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const prefix=(s,p)=>s.replace(/id="([\w-]+)"/g,'id="'+p+'$1"').replaceAll('url(#','url(#'+p).replaceAll('href="#','href="#'+p)
// `attributes` and `extra` are for what only one fight has, such as a menu on
// the pictures. `lines` are the notes as they go on the page.
function sheetArticle({id,ix,name,common,frames,effects=[],lines,k,anchor='',attributes='',before='',extra=''}){
 const cross=common?'':'<nav class="otherGuides" aria-label="同一站位的攻略比較">'+guideFiles.map((file,n)=>n===k?'':'<a href="'+file+'.html#'+id+'-'+ix+'">'+guides[n]+'</a>').join('')+'</nav>'
 return `<article id="${id}-${ix}${anchor}"${attributes}${common?' class="common"':''}><div class="sheetHeading"><h3><span>${pad(ix)}</span>${name}</h3>${cross}</div><p class="castNames">${data.find(d=>d.id===id).en}</p>${before}<div class="frames">${frames.map(({svg,url,cap})=>`<a href="${url.replaceAll('&','&amp;')}" aria-label="開啟動畫　${name} ${cap}"><strong>${cap}</strong><svg viewBox="-245 -245 490 490" role="img" aria-label="${cap}">${svg}</svg></a>`).join('')}${extra}</div>${effects.length?`<div class="effectStrip" aria-label="相關狀態對照">${effects.map(({id,name,label,count})=>`<span title="${name}　#${id}">${statusIcon(id,count)}${label}</span>`).join('')}</div>`:''}<ul>${lines.map(x=>'<li>'+x+'</li>').join('')}</ul></article>`
}
const sheetPhase=(p,quick)=>`<h2 id="p${p}"><span>P${p}</span> ${phases[p-1]}</h2>${quick}`
// `sources` is the HTML of the links to the original guides, `script` what this
// fight adds to the page.
function sheetPage({k,defs,order,sources,flow,credit,script=''}){
 const title=guides[k],attributes=Object.entries({store:site.store,keep:site.keep?.join(' ')}).map(([key,value])=>value?' data-'+key+'="'+value+'"':'').join('')
 const html=`<!doctype html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex"><title>${title} 一圖流｜${site.name}</title>
<link rel="stylesheet" href="../shared/posters.css"><link rel="icon" href="data:,"></head>
<body style="--ac:${sheetAccents[k]}"${attributes}><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>
<div class="top"><div class="wrap"><div class="links"><a class="toHome" href="../" title="回首頁" aria-label="回首頁"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 9-8 9 8M5.5 9v11h4.8v-6h3.4v6h4.8V9"/></svg><span>首頁</span></a><b>${title}　／　一圖流</b><a id="back" href="./#m=${data[0].id}&amp;g=${k}">← 動畫攻略</a><div class="skillSwitch" data-skill-switch role="group" aria-label="招式名稱語言"><span>招式</span><button type="button" lang="zh-Hant" data-skills="zh" title="繁體中文" aria-label="招式名稱・繁體中文" aria-pressed="true">中</button><button type="button" lang="en" data-skills="en" title="English" aria-label="招式名稱・English" aria-pressed="false">EN</button><button type="button" lang="ja" data-skills="ja" title="日本語" aria-label="招式名稱・日本語" aria-pressed="false">日</button></div><button type="button" id="foldShared" aria-pressed="false" aria-controls="comparison">比較差別</button><button type="button" id="foldTop" aria-expanded="true" aria-label="收合頂部選單" title="收合頂部選單"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg></button></div><nav class="tabs" aria-label="階段">${phaseShort.map((x,i)=>`<a href="#p${i+1}">P${i+1}<span> ${x}</span></a>`).join('')}</nav>
<div id="comparison" hidden>
 <label>主攻略<select id="primaryGuide" aria-label="主攻略"></select></label>
 <button type="button" id="swapGuides" aria-label="互換主攻略與對照攻略" title="互換主攻略與對照攻略">⇄</button>
 <label>對照攻略<select id="secondGuide" aria-label="對照攻略"></select></label>
 <span id="pairCount" role="status"></span>
</div></div></div>
<script src="../shared/topbar.js"></script>
<main class="wrap"><header><small>最終幻想 XIV　/　${site.series}</small><h1>${site.name}${site.state?`<small class="siteState">${site.state}</small>`:''}</h1><nav class="switcher" aria-label="切換攻略">${guideFiles.map((file,n)=>'<a href="'+file+'.html" '+(n===k?'aria-current="page"':'')+'>'+guides[n]+'</a>').join('')}</nav><p>${order}</p><p>灰底為共通步驟。選「比較差別」可並排查看兩套攻略的不同站位。點站位圖可回到動畫。</p><button id="zoom" aria-pressed="false">放大站位圖</button>${sources}</header>${flow}<p class="credit">${credit}</p><footer>${title}　/　非官方繁中圖解　<a href="#top">回頁首 ↑</a></footer></main>
<script>
${script}const zoom=document.getElementById('zoom')
zoom.onclick=()=>{const big=document.body.classList.toggle('big');zoom.setAttribute('aria-pressed',big);zoom.textContent=big?'恢復雙欄':'放大站位圖'}
const heads=[...document.querySelectorAll('h2')],links=[...document.querySelectorAll('.tabs a')]
function track(){
 let current=0
 heads.forEach((h,i)=>{if(h.getBoundingClientRect().top<topBar.min+26)current=i})
 links.forEach((a,i)=>a.classList.toggle('here',i===current))
}
addEventListener('scroll',track,{passive:true});track()
</script>${[...(site.sheetScripts||[]),'../shared/compare','skills','../shared/names'].map(name=>'<script src="'+name+'.js"></script>').join('')}</body></html>`
 save(guideFiles[k]+'.html',html)
}
