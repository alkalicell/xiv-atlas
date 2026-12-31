const shapes={
 help:'<circle cx="12" cy="12" r="9.2"/><path d="M9.3 9a2.8 2.8 0 1 1 4.4 2.4c-1.2.8-1.7 1.1-1.7 2.6M12 17h.01"/>',
 book:'<path d="M12 5.8C9 4 5 3.7 2 4.6v14c3-1 7-.8 10 1 3-1.8 7-2 10-1v-14c-3-.9-7-.6-10 1.2v13.7"/>',
 zap:'<path d="M13 2 4 14h7l-1 8 10-13h-8Z"/>',
 layers:'<path d="m2 7 10-5 10 5-10 5-10-5zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
 queue:'<path d="M3 5h15M3 11h7M3 17h7"/><path fill="currentColor" d="M14 10.5v10l7.5-5Z"/>',
 burst:'<path d="m12 2 2 5.2 5-2.3-2.3 5L22 12l-5.3 2 2.3 5-5-2.2L12 22l-2-5.2L5 19l2.3-5L2 12l5.3-2.1L5 4.9l5 2.3Z"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',
 zoom:'<path d="M4 9V4h5M15 4h5v5m0 6v5h-5m-6 0H4v-5"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 play:'<path fill="currentColor" d="m6.8 4 12.5 8L6.8 20Z"/>',
 pause:'<path stroke-width="4" d="M8 6v12M16 6v12"/>',
 prev:'<path fill="currentColor" d="M5 5v14M18 5 8 12l10 7Z"/>',
 next:'<path fill="currentColor" d="M19 5v14M6 5l10 7-10 7Z"/>',
 replay:'<path d="M4 4v6h6M4.6 10A8 8 0 1 1 4 13.5"/>',
 repeat:'<path d="M4 11V9a4 4 0 0 1 4-4h12m-3-3 3 3-3 3m3 5v2a4 4 0 0 1-4 4H4m3 3-3-3 3-3"/>',
 target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
 route:'<path d="M8 5h9a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h9"/><circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/>',
 table:'<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M3 10h18m-12 0v10m6-10v10"/>',
}
const icon=n=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[n]}</svg>`
const pad=n=>String(n).padStart(2,'0'),stamp=n=>pad(Math.floor(n/60))+':'+pad(Math.floor(n%60))
const init=new URLSearchParams(location.hash.slice(1))
const guideKey='dragonsong-default-guide'
const guideIndex=v=>/^[012]$/.test(v)?Number(v):null
let preferredGuide=null
try{preferredGuide=guideIndex(localStorage.getItem(guideKey))}catch{}
const initialGuide=guideIndex(init.get('g'))??preferredGuide??0
// The section on screen is known from the part being played. A walkthrough can
// be shared by two sections, so its ID alone does not tell.
const linked=init.get('m'),linkStep=Math.max(1,+init.get('step')||1)-1
let part=(init.has('step')?null:blocksOfFight.find(b=>b.id===linked)?.parts[0])||partAt(linked,linkStep)||allParts[0]
let item=part.it,mode=Number(init.get('mode'))===1?1:0,method=initialGuide
const validVariant=(it,v)=>/^[0-9]$/.test(v)&&it.variants?.[+v]!=null
let variant=validVariant(item,init.get('v'))?+init.get('v'):0,step=0,t=0,playing=false,speed=1.5,repeat=false,last=0,raf,full=false
const gameTime=()=>localTime(item.id,t/frame)
const timestamp=sec=>{const ds=Math.round(sec*10);return stamp(ds/10)+'.'+(ds%10)}
const frame=6, pick=o=>Array.isArray(o)?o[method]:o,modal=$('#modal')
let follow=roles.indexOf(init.get('role'))
t=Math.max(part.from,Math.min(part.to-1,linkStep))*frame
t+=frame*Math.min(.999,Math.max(0,Number(init.get('at'))||0))
function sync(){
 if(scrubbing)return
 const presets=data.filter(it=>it.variants&&branch(it)).map(it=>it.id)
 const query=[
  'm='+item.id,'g='+method,'v='+variant,'mode='+mode,'step='+(step+1),
  marathon?'play=all':autoNext?'play=next':'',
  t<0?'pre='+(-t).toFixed(4):'',
  t-step*frame>.001&&t-step*frame<frame?'at='+Number((t/frame-step).toFixed(7)):'',
  presets.length?'cases='+presets.join('.'):'',
  follow>=0?'role='+roles[follow]:''
 ]
 const hash='#'+query.filter(Boolean).join('&')
 if(location.hash!==hash)try{history.replaceState(null,'',hash)}catch{}
}
function initUI(){

 $$('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
 $('#phases').innerHTML=phases.map((p,i)=>`<button class="phase" aria-label="P${i+1} ${p}" data-p="${i+1}"><b>P${i+1}</b><span>${phaseShort[i]}</span></button>`).join('')
 $('#phaseMenu').innerHTML=$('#phases').innerHTML.replaceAll('class="phase"','')
 rebuild()
}
function revealMech(button){
 const nav=$('#mechs')
 if(!button||nav.scrollWidth<=nav.clientWidth)return
 const outer=nav.getBoundingClientRect(),inner=button.getBoundingClientRect()
 if(inner.left<outer.left||inner.right>outer.right)nav.scrollLeft+=inner.left-outer.left-4
}
const mechRow=$('#mechs')
mechRow.addEventListener('focusin',event=>revealMech(event.target))
// A long label breaks between clauses when that takes no extra line, and its
// box closes up around the lines.
function fitLabels(all=[$('#hud')]){
 for(const hud of all)for(const words of hud.querySelectorAll('.words')){
  const cuts=[...words.querySelectorAll('.cut')],range=document.createRange()
  const breakAt=cut=>cuts.forEach(c=>c.classList.toggle('break',c===cut))
  const size=()=>{range.selectNodeContents(words);return range.getBoundingClientRect().width}
  words.style.width='';breakAt()
  const height=words.offsetHeight
  if(height<parseFloat(getComputedStyle(words).lineHeight)*1.5)continue
  let best=null,least=Infinity
  for(const cut of cuts){
   breakAt(cut)
   if(words.offsetHeight<=height&&size()<least-.5){best=cut;least=size()}
  }
  breakAt(best)
  words.style.width=Math.ceil(size()+.5)+'px'
 }
}
if(typeof MutationObserver==='function')new MutationObserver(()=>fitLabels()).observe($('#hud'),{subtree:true,childList:true,characterData:true})
if(typeof ResizeObserver==='function'){
 new ResizeObserver(()=>fitLabels()).observe($('#stage'))
 const navSize=new ResizeObserver(()=>revealMech(mechRow.querySelector(':focus')||mechRow.querySelector('.active')))
 navSize.observe(mechRow)
}
// Folded, the header shows only the current phase and mechanic.
function quickHeader(){
 $('#mechMenu').innerHTML=$('#mechs').innerHTML
 const no=$('#mechs .active span').textContent,name=section().title
 $('#quickPhase b').textContent='P'+item.p
 $('#quickPhase').setAttribute('aria-label','目前 P'+item.p+' '+phases[item.p-1]+'，切換階段')
 $('#quickMech b').textContent=no
 $('#quickMech span').textContent=name
 $('#quickMech').setAttribute('aria-label','目前 '+no+' '+name+'，切換機制')
}
// The maps of the other phases load ahead of time, the next one first, so
// changing phase never shows a half loaded one. The images are kept, which
// keeps them decoded in memory as well.
const mapsReady=new Set(),mapLoads=new Map()
function loadMap(key){
 if(!mapLoads.has(key)){
  const img=new Image()
  img.src=fileAt(floorFile(key))
  mapLoads.set(key,img.decode().then(()=>{mapsReady.add(key);return img},()=>{mapLoads.delete(key)}))
 }
 return mapLoads.get(key)
}
// A map that is not here yet fades in once it is whole.
function showField(id){
 const before=currentFloor
 makeField(id,method)
 const key=floorOf(id)
 if(currentFloor===before||mapsReady.has(key))return
 const plate=$('#ground').firstElementChild
 plate.classList.add('mapWait')
 loadMap(key).then(()=>plate.classList.remove('mapWait'))
}
async function loadMapsAhead(){
 const at=floorKeys.indexOf(floorOf(item.id))
 for(const n of seq(floorKeys.length))await loadMap(floorKeys[(at+n)%floorKeys.length])
}
function rebuild(){
 const keepMechFocus=mechRow.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')
 showField(item.id)
 $$('[data-p]').forEach(b=>{b.classList.toggle('active',+b.dataset.p===item.p);b.setAttribute('aria-pressed',+b.dataset.p===item.p)})
 $('#mechs').innerHTML=blocksOfFight.filter(a=>a.p===item.p).map((a,i)=>`<button class="${a===section()?'active':''}" aria-pressed="${a===section()}" data-m="${a.id}"><span>${pad(i+1)}</span>${a.title}</button>`).join('')
 quickHeader()
 const m=$('#mechs .active')
 if(keepMechFocus)m.focus({preventScroll:true})
 revealMech(m)
 $('#mechs').setAttribute('aria-label','P'+item.p+' '+phases[item.p-1]+' 機制流程')
 const ix=blocksOfFight.indexOf(section())
 $('#browse').innerHTML=[-1,1].map(d=>{const a=blocksOfFight[ix+d];return a?`<button data-neighbor="${a.id}"><small>${d<0?'← 上一機制':'下一機制 →'}</small><span>P${a.p}　${a.title}</span></button>`:'<span></span>'}).join('')
 runHeader()
 $('#time').max=lengthSec();$('#total').textContent=timestamp(lengthSec())
 refresh()
}
const stepTitle=(it,i)=>it.steps[i][0]
const stepNote=i=>pick(item.steps[i][1])
// Follow the selected navigation tab. Its controls stay mounted as the
// playhead crosses substeps, including the joined PT and Sigma runs.
// What the two patterns of a mechanic are about.
const caseNames={finish:'第一次讀條',lance:'安全區',staff:'騎士方向',comet:'彗星點名',finale:'第一刀',dive:'連旋',fourtower:'塔的位置',wrath:'白龍側',death:'戰士位置',breath1:'發光',wings1:'聖龍的頭',wroth:'邪龍部位',wings2:'組合',breath2:'發光',cauterize:'俯衝位置',exa7:'劍與地火',akh7:'劍色',giga:'爆炸順序'}
function arrangeCases(){
 const panel=$('#casePanel'),slot=$('#caseRows'),block=section()
 const list=block.parts.map(p=>p.it).filter(it=>it.variants)
 const key=[block.id,...list.map(branch)].join('/')
 if(slot.dataset.settings===key)return
 const html=list.map(it=>{
  const name=caseNames[it.id]||'情境'
  return '<div data-case="'+it.id+'"><div class="caseRow"><div class="caseLead">'+name+'</div><div class="caseBtns" role="group" aria-label="'+name+'">'+
   it.variants.map((label,i)=>'<button type="button" data-v="'+i+'" aria-pressed="'+(i===branch(it))+'">'+label+'</button>').join('')+'</div></div></div>'
 }).join('')
 panel.hidden=!html
 if(slot.dataset.block!==block.id)panel.open=false
 slot.dataset.block=block.id
 slot.innerHTML=html
 slot.dataset.settings=key
}
const setVariant=(id,value)=>branches.set(id,value)
// Setting a later pattern must not seek to it or start playback.
function configureCase(b){
 const x=b.dataset,id=b.closest('[data-case]')?.dataset.case
 if(x.v==null)return
 setVariant(id,+x.v)
 const index=$$('#caseRows button').indexOf(b)
 variant=branch(item)
 refresh()
 $$('#caseRows button')[index]?.focus({preventScroll:true})
}
const guideParts=()=>section().parts
function writeExample(){
 $('#p2panel').innerHTML=lineUp()
 arrangeCases()
}
// The full guide opens with who goes first and everyone's own place. The texts
// come from the concise guide.
function lineUp(){
 if(mode)return ''
 return (leadRows[item.id]||[]).map(label=>{
  let text=briefText(brief[item.id].find(row=>unmarked(row[1])===unmarked(label))[2],method)
  if(follow>=0)text=text.replaceAll(roles[follow],'<span class="tracked">$&</span>')
  return '<div class="lineUp"><b>'+label+'</b><p>'+text+'</p></div>'
 }).join('')
}

const briefRows=({it,from,to})=>brief[it.id].filter(([steps])=>!steps||steps.some(n=>n>=from&&n<to))
// Priority and positions only. A row that belongs to a step jumps to it.
function briefPanel(){
 const listed=[]
 let first=0
 for(const p of guideParts()){
  for(const [steps,label,value] of briefRows(p)){
   const written=briefText(value,method,branch(p.it)).replaceAll('→','&gt;')
   const text=written
   const at=steps?.filter(n=>n>=p.from&&n<p.to).map(n=>n-p.from+first)
   // A rule that holds in both halves of a section is listed once.
   const same=listed.find(row=>unmarked(row.label+row.text)===unmarked(label+text))
   if(same)same.at=at&&same.at?.concat(at)
   else listed.push({label,text,at})
  }
  first+=p.to-p.from
 }
 const rows=listed.map(({label,text,at})=>{
  const tag=at?'button':'div'
  return '<'+tag+(at?' data-step="'+at[0]+'" data-steps="'+at.join(' ')+'"':'')+'><b>'+label+'</b><span>'+text+'</span></'+tag+'>'
 }).join('')
 return (rows?'<div class="briefList">'+rows+'</div>':'')
}
function markBrief(step){
 for(const row of $$('#copy [data-steps]')){
  if(row.dataset.steps.split(' ').includes(String(step)))row.setAttribute('aria-current','step')
  else row.removeAttribute('aria-current')
 }
}
// One tab per guide that differs anywhere in the mechanic. A difference stays in
// sight in the patterns and steps where the guides agree.
// Keep the source preference for the next mechanic and for recording links.
function methodGroups(){
 const said=guides.map((_,k)=>JSON.stringify(section().parts.map(({it})=>it.rows.map(r=>r[k+1]??r[1]))))
 return groupSame(said).map(g=>g.ids)
}
const methodName=ids=>ids.length===3?'三套共通':ids.map(i=>guides[i]).join(' · ')
const activeGroup=()=>methodGroups().find(ids=>ids.includes(method))
function renderMethods(){
 const groups=methodGroups()
 const el=$('#methods')
 el.innerHTML=groups.length===1?'<span class="sharedMethod">三套共通</span>':groups.map(ids=>{
  const selected=ids.includes(method),i=selected?method:ids[0]
  return '<button data-g="'+i+'" aria-pressed="'+selected+'">'+methodName(ids)+'</button>'
 }).join('')
}
function revealField(){
 // A choice below the player can otherwise restart the animation off screen.
 if(!full&&$('#field').getBoundingClientRect().top<topBar.min)$('#workspace').scrollIntoView({block:'start'})
}
function changeMethod(k,force=false){
 if(method===k||!force&&activeGroup().includes(k))return
 setPlaying(false)
 method=k
 if(part!==guideParts()[0]){preserveBranch();enter(guideParts()[0])}
 t=startOf(part)
 rebuild()
 setPlaying(true)
}
function refresh(){
 renderMethods()
 $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===mode))
 $('#copy').className=mode?'brief':''
 $('#strategyCard').classList.toggle('concise',!!mode)
 $('#copy').innerHTML=mode?`<h3>${icon('zap')}優先級與站位</h3>${briefPanel()}`:`<h3>${icon('target')}機制說明</h3><p>${section().intro}</p><h3 class="how">${icon('route')}處理步驟</h3><div id="steps"></div>`
 // Comparison pictures are keyed to the choice being made, not to each
 // playback step. A changing playhead must not replace the selected view.
 if(scrubbing)comparisonPending=true
 else sideviews()
 step=-1;paint(false)
}
let comparisonPending=false
// The table lists a whole phase, one fold per mechanic. The mechanic on
// screen starts open and the others start folded, each naming its contents.
let foldsFor='',shownDifferences=''
const openFolds=new Set()
// A mechanic with pictures needs no words, except for a rule that no single
// picture can show, such as a timing or what changes with the pattern.
const wordsBeside={
 open:['坦克分工','連線'],symbols:['○ 的左右'],wings:['引導順序','引導左右','放地雷'],
 dive:['箭頭'],soul:['處理'],lance:['安全區','散開','坦克連線','藍點'],staff:['跳斬分組','人數調整','移動方向'],comet:['換位','外塔優先','內塔優先'],
 mirage:['第一次','第二次'],rescue:['沙里貝爾'],wrath:['藍點','連線','火圈'],death:['×','△ □'],meteors:['LB','分工'],
 breath1:['負責交換'],wroth:['分攤（白＋無）','分散（紫）','順位'],breath2:['坦克單吃'],cauterize:['傳毒'],akh7:['TLB3','輪迴後接刀'],exa7:['地火後接刀'],giga:['火光後接刀'],round2:['接刀順序','TLB3'],round3:['接刀順序']}
function wordedDifferences(part){
 const {it}=part
 const plain=text=>unmarked(text).replace(/（.*?）/g,'')
 const differ=values=>new Set(values.map(plain)).size>1
 let rows=briefRows(part)
  .map(([,label,value])=>[label,guides.map((_,k)=>briefText(value,k,branch(it)).replaceAll('→','&gt;'))]).filter(([,values])=>differ(values))
 if(!rows.length&&part.to-part.from===it.steps.length)rows=it.rows.filter(row=>row.length>2&&differ(row.slice(1))).map(([label,...values])=>[label,values])
 return positionShots(it.id).length?rows.filter(([label])=>wordsBeside[it.id]?.includes(label)):rows
}
// One table for the whole section, then its pictures.
const differences=block=>({rows:block.parts.flatMap(wordedDifferences),shots:block.parts.flatMap(({it})=>positionShots(it.id).map(shot=>[it.id,shot]))})
function shotPanels(id,[label,time,v,captions]){
 const groups=groupSame(shotKeys(id,captions))
 // Identical instructions share a panel. Where the sample pull assigned
 // different people, show the active guide's example.
 const panels=groups.map(({ids})=>{
  const value=captions[ids[0]]
  const k=ids.includes(method)?method:ids[0],name=methodName(ids)
  return '<button class="formation" data-side="'+k+'" data-frame-id="'+id+'" data-second="'+time+'" data-pattern="'+v+'" aria-label="查看 '+name+'　'+label+'">'+
   '<div class="formationInfo"><strong>'+name+'</strong><span>'+value+'</span></div>'+
   '<svg viewBox="-245 -245 490 490" role="img" aria-label="'+oneLine(value)+'"><use href="#floor"/>'+positionDiagram(id,time,k,v)+'</svg></button>'
 }).join('')
 return '<div class="formationBar"><h4>'+label+'</h4></div><div class="formations" style="--columns:'+groups.length+'">'+panels+'</div>'
}
function differenceBody(block){
 const head='<div class="diffRow diffHead"><b></b>'+guides.map(name=>'<strong>'+name+'</strong>').join('')+'</div>'
 const {rows,shots}=differences(block)
 return (rows.length?'<div class="diffTable">'+head+rows.map(([label,values])=>'<div class="diffRow"><b>'+label+'</b>'+
   values.map((value,k)=>'<span data-guide="'+guides[k]+'">'+value+'</span>').join('')+'</div>').join('')+'</div>':'')+
  shots.map(([id,shot])=>shotPanels(id,shot)).join('')
}
function sideviews(){
 const here=section(),blocks=blocksOfFight.filter(b=>b.p===here.p)
 if(foldsFor!==here.id){foldsFor=here.id;openFolds.clear();openFolds.add(here.id)}
 const list=blocks.map(block=>{
  const title='<b>'+pad(blocks.indexOf(block)+1)+'</b><span class="diffTitle">'+block.title+'</span>'
  const {rows,shots}=differences(block)
  if(!rows.length&&!shots.length)return '<div class="diffFold sameNotice'+(block===here?' current':'')+'">'+title+'<small>三者攻略一樣</small></div>'
  const names=[...rows.map(([label])=>label),...shots.map(([,[label]])=>label)]
  const open=openFolds.has(block.id)
  return '<details class="diffFold'+(block===here?' current':'')+'" data-fold="'+block.id+'"'+(open?' open':'')+'><summary>'+title+
   '<small>'+[...new Set(names)].join('、')+'</small></summary><div class="diffBody">'+(open?differenceBody(block):'')+'</div></details>'
 }).join('')
 const html='<div class="ctop"><h2>'+icon('table')+'攻略比較表</h2><span>P'+here.p+'　/　'+phases[here.p-1]+'</span></div>'+list
 const el=$('#compare')
 if(shownDifferences===html)return
 shownDifferences=html
 el.innerHTML=html
}
// Diagrams are drawn when their fold first opens.
$('#compare').addEventListener('toggle',e=>{
 const id=e.target.dataset.fold
 if(!id)return
 if(e.target.open)openFolds.add(id)
 else openFolds.delete(id)
 const body=e.target.querySelector('.diffBody')
 if(e.target.open&&!body.innerHTML)body.innerHTML=differenceBody(blocksOfFight.find(b=>b.id===id))
},true)
function inspectFormation(x){
 setPlaying(false)
 preserveBranch()
 const pose=timeMap(x.frameId,+x.second,true),next=partAt(x.frameId,pose)
 if(next.block!==section())entryTrack=null
 enter(next);method=+x.side;variant=+x.pattern
 preserveBranch()
 t=frame*pose
 rebuild();sync()
 $('#workspace').scrollIntoView({block:'start',behavior:'smooth'})
}
// Everything that happens in a step: casts that begin and hits that land. They
// are read from the script that also draws them.
function moments(id,step,variant){
 const s=sceneOf(id,method,variant),from=timeMap(id,step),to=timeMap(id,step+1)
 const list=[...activeStarts(id,variant),...namesOf(s).filter(({h})=>h.kind!=='auto').map(({h,d})=>[h.t,d[0]])].filter(([at])=>at>=from-1e-6&&at<to-1e-6).sort((a,b)=>a[0]-b[0])
 const once=[]
 for(const [at,label] of list)if(!once.some(e=>e[1]===label&&at-e[0]<.3))once.push([at,label])
 const total=label=>once.filter(e=>e[1]===label).length,count={}
 return once.map(([at,label])=>[Math.max(0,timeMap(id,at+.014,true)-step),total(label)>1?label+' '+(count[label]=(count[label]||0)+1):label])
}
const activeStarts=(id,v)=>enemyWindows[sectionOf.get(id).p].map(([start,,names])=>[start,castName(names,v)+'讀條'])
// Keep one continuous time scale. Chapter names, cue dots, the popup
// and the native range input all use the same game-second offsets.
let landmarks=[],timelineKey='',currentCue,hoverFrame=0
function writeTimeline(){
 const {segments,end}=playTrack()
 const key=[method,marathon,section().id,end,
  ...segments.filter(s=>s.it.variants).map(s=>branch(s.it))].join('/')
 if(timelineKey!==key){
  timelineKey=key
  const marks=[],chapters=[],ticks=[]
  const atPercent=time=>100*time/end+'%'
  const tick=(at,cls)=>ticks.push('<i class="'+cls+'" style="left:'+atPercent(at)+'"></i>')
  // Only the whole fight has names above the bar, one for each phase.
  for(const {it,n,start,at,base,part:{from,to,block}} of segments){
   if(marathon){
    const phaseStart=!n||it.p!==segments[n-1].it.p
    if(phaseStart)chapters.push({at:start,caption:'P'+it.p,p:it.p})
    if(n&&phaseStart)tick(start,'chapterTick')
    else if(n&&block!==segments[n-1].part.block)tick(start,'stepTick')
   }
   if(at>start+.01)marks.push({time:start,label:'準備就位',block,main:true})
   for(let s=from;s<to;s++){
    const time=at+localTime(it.id,s)-base
    marks.push({time,label:oneLine(stepTitle(it,s)),block,main:true})
    if(!marathon&&(n||s>from))tick(time,'stepTick')
    for(const [f,desc] of moments(it.id,s,branch(it))){
     const sec=at+localTime(it.id,s+f)-base
     marks.push({time:sec,label:oneLine(desc),block})
     if(!marathon)tick(sec,'cueTick')
    }
   }
  }
  landmarks=marks.sort((a,b)=>a.time-b.time)
  currentCue=null
  $('#ticks').innerHTML=ticks.join('')
  $('#chapters').innerHTML=chapters.map(({at,p,caption},i)=>{
   const span=(chapters[i+1]?.at??end)-at
   return '<button data-chapter="'+p+'" data-seek="'+at+'" style="flex:'+span+' 1 0" title="'+timestamp(at)+' '+caption+'" aria-label="'+caption+' '+timestamp(at)+'"><span>'+caption+'</span></button>'
  }).join('')
  closeCueList()
 }
 for(const button of $('#chapters').children)button.setAttribute('aria-current',String(+button.dataset.chapter===item.p))
}
function cueAt(seconds){
 let lo=0,hi=landmarks.length
 while(lo<hi){
  const mid=(lo+hi)>>1
  if(landmarks[mid].time<=seconds+.00001)lo=mid+1
  else hi=mid
 }
 return landmarks[Math.max(0,lo-1)]
}
function updateClock(){
 const sec=playSeconds(),label=timestamp(sec),marker=cueAt(sec)
 const input=$('#time')
 if($('#now').textContent!==label)$('#now').textContent=label
 input.value=sec
 input.style.setProperty('--played',100*sec/lengthSec()+'%')
 if(currentCue!==marker){
  currentCue=marker
  $('#cueButton strong').textContent=marker.label
  $('#cueButton').setAttribute('aria-label',marker.label+'，開啟判定時間表')
 }
 input.setAttribute('aria-valuetext',label+' '+marker.label)
}
function closeCueList(){
 $('#cueList').hidden=true
 $('#cueButton').setAttribute('aria-expanded','false')
}
// Zoomed, the header is out of reach, so the list starts with its own pickers.
function cuePickers(){
 const row=(name,html)=>'<div role="group" aria-label="'+name+'">'+html+'</div>'
 return '<div class="cuePick">'+
  row('選擇階段',phases.map((name,i)=>'<button type="button" data-to-phase="'+(i+1)+'" aria-pressed="'+(item.p===i+1)+'" aria-label="P'+(i+1)+' '+name+'">P'+(i+1)+'</button>').join(''))+
  row('選擇機制',blocksOfFight.filter(a=>a.p===item.p).map((a,i)=>'<button type="button" data-to-mech="'+a.id+'" aria-pressed="'+(a===section())+'"><span>'+pad(i+1)+'</span>'+a.title+'</button>').join(''))+'</div>'
}
function toggleCues(){
 if($('#cueList').hidden)openCues()
 else closeCueList()
}
function openCues(focus='[aria-current]'){
 const menu=$('#cueList')
 setPlaying(false)
 let prev
 menu.innerHTML=cuePickers()+landmarks.map(mark=>{
  const {block,time,label,main}=mark
  const head=prev===block?'':'<h4>P'+block.p+'　'+block.title+'</h4>'
  prev=block
  return head+'<button data-seek="'+time+'" class="'+(main?'mainCue':'')+'"'+(mark===currentCue?' aria-current="time"':'')+'><time>'+timestamp(time)+'</time>'+label+'</button>'
 }).join('')
 menu.hidden=false
 $('#cueButton').setAttribute('aria-expanded','true')
 const active=menu.querySelector('[aria-current]')
 menu.scrollTop=active.offsetTop-menu.clientHeight*.5
 const mech=menu.querySelector('[data-to-mech][aria-pressed=true]'),row=mech.parentElement
 row.scrollLeft=mech.offsetLeft-(row.clientWidth-mech.offsetWidth)/2
 menu.querySelector(focus).focus({preventScroll:true})
}
// A phase opens on its first mechanic and leaves the list up to pick the next
// level. A mechanic plays from its start, as it does everywhere else.
$('#cueList').addEventListener('click',e=>{
 const {toPhase,toMech}=e.target.closest('button')?.dataset||{}
 if(toPhase){
  choose(blocksOfFight.find(b=>b.p===+toPhase))
  openCues('[data-to-phase="'+toPhase+'"]')
  sync()
 }else if(toMech){
  closeCueList()
  choose(blocksOfFight.find(b=>b.id===toMech))
  $('#cueButton').focus({preventScroll:true})
 }
})
function jumpOnTrack(sec){
 closeCueList()
 setPlaying(false)
 positionAt(sec)
 sync()
}
function seekPreview(e){
 const input=$('#time'),tip=$('#seekTip'),box=input.getBoundingClientRect()
 const ratio=Math.max(0,Math.min(1,(e.clientX-box.left-8)/(box.width-16)))
 const sec=scrubbing?playSeconds():ratio*lengthSec()
 tip.textContent=timestamp(sec)+'　'+cueAt(sec).label
 tip.hidden=false
 const half=tip.offsetWidth/2
 tip.style.left=Math.max(half,Math.min(box.width-16-half,ratio*(box.width-16)))+'px'
}
function finishScrub(){
 cancelAnimationFrame(hoverFrame)
 $('#seekTip').hidden=true
 if(!scrubbing)return
 scrubbing=false
 if(comparisonPending){comparisonPending=false;sideviews()}
 endCard()
 sync()
}
const slider=$('#time')
slider.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 scrubbing=true
 closeCueList()
 setPlaying(false)
})
slider.addEventListener('input',e=>{
 if(playing)setPlaying(false)
 positionAt(+e.target.value)
 if(!scrubbing)sync()
})
slider.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'&&!scrubbing)return
 cancelAnimationFrame(hoverFrame)
 hoverFrame=requestAnimationFrame(()=>seekPreview(e))
})
slider.addEventListener('pointerleave',()=>{if(!scrubbing)finishScrub()})
for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,finishScrub)
$('#cueButton').addEventListener('click',toggleCues)
document.addEventListener('pointerdown',e=>{
 if(!$('#cueList').hidden&&!e.target.closest('#cueList,#cueButton'))closeCueList()
})
// The case options float over the field. Esc or a click elsewhere puts them away.
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#casePanel'))$('#casePanel').open=false
})
document.addEventListener('keydown',e=>{
 const panel=$('#casePanel')
 if(e.key!=='Escape'||!panel.open||modal.open)return
 e.preventDefault();e.stopImmediatePropagation()
 panel.open=false
 panel.querySelector('summary').focus({preventScroll:true})
})
document.addEventListener('keydown',e=>{
 if($('#cueList').hidden)return
 if(e.key==='Escape'){
  e.preventDefault();e.stopImmediatePropagation()
  closeCueList()
  $('#cueButton').focus({preventScroll:true})
 }else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
  e.preventDefault()
  const rows=$$('#cueList [data-seek]'),idx=rows.indexOf(document.activeElement)
  const to=e.key==='Home'?0:e.key==='End'?rows.length-1:idx+(e.key==='ArrowDown'?1:-1)
  const target=rows[Math.max(0,Math.min(to,rows.length-1))]
  target.focus({preventScroll:true})
  $('#cueList').scrollTop=target.offsetTop-$('#cueList').clientHeight*.42
 }
})
document.addEventListener('focusin',e=>{
 if(!$('#cueList').hidden&&!e.target.closest('#cueList,#cueButton'))closeCueList()
})

// The current mechanic sits top left, what to do now bottom right.
function stageHeading(){
 $('#title').textContent=(marathon?'P'+item.p+'　':'')+oneLine(stepName(item,Math.max(0,step)))
 stageCaption()
}
// The step in words, or what the moment asks for instead. Rounds keep their number.
let shownCaption=''
function stageCaption(){
 let todo=bridgeNote,tail=''
 if(t>=0){
  const words=stepTitle(item,Math.max(0,step)),round=words.match(/^第 \d 輪　/)?.[0]||''
  todo=stageNote.say?round+stageNote.say:words
  tail=stageNote.tail
 }
 const key=item.id+todo+'\n'+tail
 if(key===shownCaption)return
 shownCaption=key
 const line=$('#stageStep')
 // A line that is too long breaks between the two parts first.
 line.innerHTML=[todo,tail].filter(Boolean).map(part=>'<span>'+part+'</span>').join('　')
}
// The steps of a section count on through all of its parts.
const guideSteps=()=>guideParts().flatMap(p=>seq(p.to-p.from).map(n=>[p,p.from+n]))
function writeSteps(){
 stageHeading()
 writeTimeline()
 writeExample()
 const all=guideSteps(),now=Math.max(0,all.findIndex(([p,n])=>p===part&&n===step))
 $('#currentStep').innerHTML=`<b>${now+1} / ${all.length}</b><div><strong>${stepTitle(item,step)}</strong><p>${stepNote(step)}</p></div>`
 if(mode)markBrief(now)
 else $('#steps').innerHTML=all.map(([p,n],i)=>`<button class="step" data-step="${i}" ${i===now?'aria-current="step"':''}><b>${i+1}</b><span>${stepTitle(p.it,n)}${i===now?`<em>${stepNote(step)}</em>`:''}</span></button>`).join('')
 $('#field').setAttribute('aria-label',section().title+'　'+methodName(activeGroup())+'　'+oneLine(stepTitle(item,step)))
 sync()
}
function paint(animate){
 const idx=Math.max(part.from,Math.min(Math.floor(t/frame+1e-9),part.to-1))
 const bridging=t<0
 const change=bridging!==$('#board').classList.contains('bridging')
 if(change)$('#board').classList.toggle('bridging',bridging)
 if(idx!==step||change){step=idx;writeSteps()}
 updateClock()
 $('#transport [data-act=prev]').disabled=!canPrev();$('#transport [data-act=next]').disabled=!canNext()
 if(bridging){drawBridge();endCard();return}
 let f=Math.max(0,(t-step*frame)/frame);
 draw(item.id,step,method,variant,f)
 endCard()
}
document.addEventListener('visibilitychange',()=>{last=performance.now()})
let scrubbing=false
let marathon=init.get('play')==='all'
let autoNext=init.get('play')==='next',entryTrack=null
// A continuation retains the current chapter's own time scale. Attach
// only its entrance transition, just as in the full-fight timeline.
function withEntrance(group){
 const track=group.track
 const delay=group.parts[0].from?0:prepTime[group.id]||0,extra=delay-track.segments[0].prep
 if(!extra)return null
 const segments=track.segments.map((s,n)=>({...s,start:n?s.start+extra:0,at:s.at+extra,end:s.end+extra,prep:n?s.prep:delay}))
 return {group,segments,end:track.end+extra}
}
const branches=new Map()
for(const id of (init.get('cases')||'').split('.')){
 if(data.some(it=>it.id===id&&it.variants))setVariant(id,1)
}
if(!validVariant(item,init.get('v'))&&item.variants)variant=branches.get(item.id)??variant
function preserveBranch(){setVariant(item.id,variant)}
const branch=it=>branches.get(it.id)??0
shownVariant=branch
const section=()=>part.block
// Callers keep the pattern of the walkthrough they leave, and set the time.
function enter(next){part=next;item=next.it;variant=branch(item)}
// Where a part begins, with the cast that leads into it.
const startOf=({it,from})=>from?from*frame:-leadTime(it)
const playTrack=()=>marathon?wholeTimeline:entryTrack?.group===section()?entryTrack:section().track
const precedingItem=()=>data[data.indexOf(item)-1]
const followingGroup=()=>blocksOfFight[blocksOfFight.indexOf(section())+1]
// One menu holds both ways to play on. The settings row and the zoomed
// playback bar each have a button for it that names the current choice.
function continuationState(){
 const next=followingGroup(),now=marathon?'all':autoNext?'next':'off'
 for(const row of $$('#runMenu button')){
  row.classList.toggle('active',row.dataset.run===now&&now!=='off')
  row.setAttribute('aria-pressed',row.dataset.run===now)
 }
 $('#runMenu [data-run=off]').hidden=now==='off'
 const onward=$('#runMenu [data-run=next]')
 onward.disabled=!next
 onward.title=next?'':'已是最後一個機制'
 const state={off:'關閉',next:'往下播放',all:'P1-P7'}[now]
 $('#autoNext small').textContent=state
 $('#miniRun span').textContent={off:'連播',next:'往下',all:'P1-P7'}[now]
 for(const button of [$('#autoNext'),$('#miniRun')]){
  button.classList.toggle('on',now!=='off')
  button.title='自動連播・'+state
  button.setAttribute('aria-label','自動連播，目前'+state)
 }
}
function continueToNext(){
 return autoNext&&enterNext()
}
// Go on from the final positions, with the walk into the next mechanic.
function enterNext(){
 const next=followingGroup()
 if(!next)return false
 preserveBranch()
 method=preferredGuide??method
 enter(next.parts[0])
 entryTrack=withEntrance(next)
 t=part.from*frame-segment().prep
 if(!followingGroup())autoNext=false
 rebuild()
 return true
}
function playOnward(){
 if(!followingGroup())return
 if(marathon)endRun()
 autoNext=true
 repeat=false
 $('#repeat').setAttribute('aria-pressed','false')
 if(playSeconds()>=lengthSec()-1e-7)continueToNext()
 if(!playing)setPlaying(true)
 continuationState()
 sync()
}
function stopOnward(){
 if(marathon)endRun()
 autoNext=false
 continuationState()
 sync()
}
const segment=()=>playTrack().segments.find(seg=>seg.part===part)
const playSeconds=()=>{const {at,base}=segment();return at+(t<0?t:gameTime()-base)}
const lengthSec=()=>playTrack().end
const canPrev=()=>step>part.from||segment().n>0
const canNext=()=>step+1<part.to||segment().n+1<playTrack().segments.length
function positionAt(sec,animate=false){
 const track=playTrack()
 sec=Math.max(0,Math.min(track.end,sec))
 const seg=track.segments.find(a=>a.end>sec+1e-8)||track.segments.at(-1)
 const moved=seg.part!==part
 if(moved){preserveBranch();enter(seg.part)}
 t=sec<seg.at-1e-7?Math.max(-seg.prep,sec-seg.at):frame*localPose(item.id,Math.max(0,sec-seg.at)+seg.base)
 if(moved)rebuild()
 else paint(animate)
}
function runHeader(){
 const track=playTrack()
 $('#stage').dataset.group=marathon?'all':section().id
 damageControls()
 if(!followingGroup())autoNext=false
 continuationState()
 $('#runMethod').value=preferredGuide??method
 // Zoomed, a button in the playback bar names the guide that is playing.
 const pick=$('#miniGuide')
 pick.title='攻略・'+guides[method]
 pick.setAttribute('aria-label','選擇攻略，目前'+guides[method])
 pick.firstElementChild.innerHTML='<b class="fullName">'+guides[method]+'</b><b class="initial">'+['日','莫','T'][method]+'</b>'
 for(const row of $$('#guideMenu button')){
  const on=+row.dataset.pickGuide===method
  row.classList.toggle('active',on)
  row.setAttribute('aria-pressed',on)
 }
}
function preferGuide(k){
 preferredGuide=k
 try{localStorage.setItem(guideKey,String(k))}catch{}
 changeMethod(k,true)
 runHeader()
}
function beginRun(){
 setPlaying(false);preserveBranch();marathon=true
 autoNext=false;entryTrack=null;repeat=false;$('#repeat').setAttribute('aria-pressed','false')
 method=preferredGuide??method
 enter(allParts[0]);t=0
 rebuild();setPlaying(true)
}
function endRun(){
 const keep=playing
 setPlaying(false);marathon=false;autoNext=false;entryTrack=t<0?withEntrance(section()):null
 t=Math.max(t,-segment().prep)
 rebuild();if(keep)setPlaying(true)
}
// Between two mechanics everyone walks from where the last one left them to
// where the next one begins. What the next one shows is already on the field.
let bridgeNote='準備就位'
function bridgePicture(){
 const prev=precedingItem(),now=timing[item.id][0][1]+t,gone=t+prepTime[item.id]
 const scene=sceneOf(item.id,method,variant),goal=drawnTeam(scene,now)
 // Within a phase the script itself holds the walk from the last mechanic.
 if(prev.p===item.p)return {mechanic:item.id,step:0,k:method,v:variant,now,scene,P:goal}
 const from=drawnTeam(sceneOf(prev.id,method,branch(prev)),timing[prev.id].at(-1)[1]-.001)
 const P=goal.map((q,i)=>{const far=spanOf(from[i],q)/unit;return far<.01?q:between(from[i],q,Math.min(1,gone/Math.min(prepTime[item.id],Math.max(.3,far/runSpeed))))})
 return {mechanic:item.id,step:0,k:method,v:variant,now,scene,P}
}
function drawBridge(){
 const pic=bridgePicture(),prev=precedingItem(),{art,team}=drawPose(pic)
 renderLayer($('#art'),art)
 renderLayer($('#team'),team)
 bridgeNote=(prev.p!==item.p?'轉入 P'+item.p:'準備下一個機制')+'　'+Math.ceil(-t)+' 秒'
 writeHUD(pic.scene,pic.now)
 stageCaption()
 showDamage(item.id,method,variant,pic.now)
}
// Once a mechanic has played out, offer to replay it or go on to the next.
function endCard(){
 const card=$('#endCard'),done=!playing&&!scrubbing&&playSeconds()>=lengthSec()-1e-7
 if(done){
  const next=followingGroup(),button=$('#endNext')
  button.hidden=!next
  if(next)button.querySelector('small').textContent='P'+next.p+' '+pad(blocksOfFight.filter(a=>a.p===next.p).indexOf(next)+1)+'　'+next.title
 }else if(card.contains(document.activeElement))$('#play').focus({preventScroll:true})
 card.hidden=!done
}
function tick(now){
 if(!playing)return
 if(now-last<14){raf=requestAnimationFrame(tick);return}
 const dt=document.hidden?0:Math.max(0,(now-last)/1000)
 const sec=playSeconds()+dt*speed
 last=now
 if(sec>=lengthSec()){
  const overshoot=sec-lengthSec()
  if(repeat)positionAt(overshoot%lengthSec(),true)
  else if(continueToNext())positionAt(overshoot,true)
  else {positionAt(lengthSec(),true);setPlaying(false)}
 }else positionAt(sec,true)
 if(playing)raf=requestAnimationFrame(tick)
}
function setPlaying(b){
 playing=b;cancelAnimationFrame(raf)
 if(!b&&step>=0)sync()
 if(b){if(playSeconds()>=lengthSec()-1e-7&&!continueToNext())positionAt(0);last=performance.now();raf=requestAnimationFrame(tick)}
 $('#play').innerHTML=icon(b?'pause':'play')
 $('#play').setAttribute('aria-label',b?'暫停':'播放')
 endCard()
}
function seekStep(n){
 setPlaying(false)
 const {n:at}=segment(),{segments}=playTrack()
 const before=segments[at-1]?.part,after=segments[at+1]?.part
 if(n<part.from&&before)showStep(before,before.to-1)
 else if(n>=part.to&&after)showStep(after,after.from)
 else showStep(part,Math.max(part.from,Math.min(n,part.to-1)))
}
function showStep(next,n){
 setPlaying(false)
 const moved=next!==part
 if(moved){preserveBranch();enter(next)}
 t=frame*n
 if(moved)rebuild()
 else paint(false)
 sync()
}
function choose(block){
 setPlaying(false);preserveBranch()
 if(block!==section())method=preferredGuide??method
 entryTrack=null;enter(block.parts[0]);t=startOf(part)
 rebuild();setPlaying(true)
}

function selectRole(i){
 follow=i
 writeExample();sideviews();paint(playing);sync()
}
// Where to look things up: [text, url] by phase, for the three guides.
const you='https://youtu.be/',moogleAt=(p,s)=>'https://www.bilibili.com/video/BV1cr4y1j7cN/?p='+p+(s?'&t='+s:'')
const phaseSources=[
 [[['P1 解說（ぬけまる）',you+'0nWgcU9OqGs']],[['P1 影片',moogleAt(1)]]],
 [[['P2 解說（ぬけまる）',you+'Fbb3L-aPJ3A'],['聖杖解說（ハムカツ）',you+'P9LXhhRxbF0'],['聖杖實戰',you+'GK96pk2c1Nc']],[['P2 影片',moogleAt(2)]]],
 [[['P3 解說（ハムカツ）',you+'Xd9DQojqmWA'],['實戰一',you+'JQr73hyralc'],['實戰二',you+'dbN5wpqMuLQ']],[['P3 影片',moogleAt(3)]]],
 [[['P4 解說（ハムカツ）',you+'GU918hNeju8'],['邪眼實戰',you+'jwEHtHYDgp0'],['拯救奧爾什方（ぬけまる）',you+'3M8dUee9b8Q']],[['P4 影片',moogleAt(4)]]],
 [[['P5 解說（ハムカツ）',you+'C_X1gKHM8co'],['風槍實戰',you+'biN5YkjijIs'],['死刻解說（はいじあ）',you+'eCixBQKH6w4']],[['P5 採用的影片','https://www.bilibili.com/video/BV1ML4y1w7S6/']]],
 [[['P6 解說（ハムカツ）',you+'tcUENqWFH4g'],['邪念之炎實戰',you+'wl89c94CE0Y'],['冰火線第一次',you+'ELUNLCyfC1g'],['冰火線第二次・腦死',you+'dWs4ym2njzg']],[['P6 影片',moogleAt(5)]]],
 [[['P7 解說（ハムカツ）',you+'pRkdxw9YOLo']],[['P7 影片',moogleAt(6)],['百京火光劍近戰走位',moogleAt(7)]]]
]
const guideUrl=['https://jp.finalfantasyxiv.com/lodestone/character/34120564/blog/5178834/','https://docs.qq.com/doc/DUnhlTUhLSG9qU2h1','https://ffxiv.tuufless.com/elemental/dsr/']
const links=list=>list.map(([name,url])=>link(url,name+' ↗')).join('')
const cactbotUrl='https://github.com/OverlayPlugin/cactbot/blob/main/ui/raidboss/data/06-ew/ultimate/dragonsongs_reprise_ultimate.txt'
const bossmodUrl='https://github.com/awgil/ffxiv_bossmod/tree/master/BossMod.Ultimate/Endwalker/Ultimate/DSW2'
function sourcesBody(){
 const [lily,moogle]=phaseSources[item.p-1]
 return `<h3>P${item.p}　${item.title}</h3><p>比較依各作者公開的攻略整理。招募可能採混合解，進場前請核對隊伍巨集。</p>
 <h3>日野主流　日本野團</h3>
 ${link(guideUrl[0],'Lily Doll・絕龍詩巨集 ↗')}${links(lily)}
 <p>以巨集標題的「ゼ基ペア、↓DB↑固定、4塔近接、赤鎖D、息吹1△2腦死、アクモーン2TLB」為準。巨集標明與影片不同的地方，採巨集的寫法。</p>
 <h3>莫古力攻略組　中國大陸</h3>
 ${link(guideUrl[1],'攻略文件 ↗')}${link('https://docs.qq.com/doc/DSkpLTVNTT2doT2Rz','巨集、減傷與場標 ↗')}${links(moogle)}
 <p>採文件的圖解與站位巨集。部分招式沿用文件內標明的原作者影片。</p>
 <h3>Tuufless　日服 Elemental 英語圈</h3>
 ${link(doc(item.p),'本階段逐步圖解 ↗')}${link(guideUrl[2],'完整巨集與地標 ↗')}${link('https://ffxiv.tuufless.com/elemental/dsr/mitigation/','減傷範例 ↗')}
 <p>以 Elemental 公開解法為準。Mana 版的處理不同，沒有收錄。</p>
 <h3>核對用的資料</h3>
 ${link('https://fuucdayo.com/battle/3414/','ふうc 圖解 ↗')}${link('https://forum.gamer.com.tw/C.php?bsn=17608&snA=22571','巴哈姆特討論串 ↗')}${link('https://docs.google.com/document/d/1FH0xTnmol0Wy0WSsEBME0BKs2lUShaWKKgcCXAXmS7w/edit','Tuufless 繁中翻譯文件 ↗')}
 <h3>時間軸與判定</h3><p>動畫的秒數採公開戰鬥時間軸。範圍、距離與判定次序參照機制紀錄。各階段以轉階事件重新計時，省略因隊伍輸出而變動的等待。沒有公開數據的走動路線為教學示意。</p>
 ${link(cactbotUrl,'戰鬥時間軸 ↗')}${link(bossmodUrl,'機制紀錄 ↗')}
 <h3>招式名稱</h3><p>頂欄可切換招式名稱。以遊戲的招式編號對照三種語言，中文採繁體中文版用戶端的名稱。攻略內的簡稱、狀態名稱和職位維持原樣。</p>${link('https://github.com/thewakingsands/ffxiv-datamining-tc/blob/master/Action.csv','中文招式資料表 ↗')}${link('https://github.com/xivapi/ffxiv-datamining/blob/master/csv/en/Action.csv','English ↗')}${link('https://github.com/xivapi/ffxiv-datamining/blob/master/csv/ja/Action.csv','日本語 ↗')}
 <h3>場地與圖示</h3><p>P2、P3、P4、P5、P6、P7 的地板取自 Tuufless 攻略圖，P1 與拯救奧爾什方取自莫古力影片，去除圖上的站位後作為底圖。場標、職能方框、狀態與頭標採遊戲圖示。分攤與擊退使用 RaidPlan 圖示，倒錐採 Tabler。</p>${link('credits.txt','素材來源及授權 ↗')}
 <p>FINAL FANTASY XIV © SQUARE ENIX。圖解素材 © 各攻略作者。</p>`
}
function helpBody(){
 return `<h3>怎麼使用這張圖</h3><p>先挑階段和機制。按播放鍵右邊的「機制變化」，選擇會改變走位的情境。點選步驟跳到該次判定，相同的處理方式合併顯示，切換解法時會從頭播放。空白鍵播放或暫停，鍵盤左右鍵逐步切換。手機可在圖上左右滑動換步。點選圖中的隊員，即可在三套攻略中追蹤同一人。再次點選可取消。</p>
 <p>「預設攻略」會儲存在此瀏覽器，開新機制時自動套用。分享連結優先顯示指定攻略。</p><p>「自動連播」有兩種播法。「以當下進度往下播放」會接著目前的進度播到後面的機制，「P1-P7完整播放」從頭播放全戰，可切換攻略或跳到指定階段。選「關閉自動連播」會保留當前進度，播完本機制就停止。拖曳時間軸或點選階段會停在選定位置。點時間旁的判定名稱，可從清單直接跳到各次判定。點名、方向和塔位是範例，距離與時間以遊戲內判定為準。比較表按實際站位合併相同的示例，點選小圖可在主圖檢視。</p>
 <h3>機制標記</h3><div class="symbolNotes">${[['stack','分攤','朝內的金色箭頭。與同組隊員集合。'],['knock','擊退','箭頭從擊退來源向外。'],['area-prox','距離衰減','紅環從爆心擴散，僅表示命中瞬間。離中心越遠傷害越低。']].map(([key,name,hint])=>'<div><svg viewBox="-50 -50 100 100" aria-hidden="true">'+ffSign(key,O,92)+'</svg><div><b>'+name+'</b><small>'+hint+'</small></div></div>').join('')}</div><p>戰術圖右上角列出本步的點名與主要狀態，點選可核對編號與圖示。未列出所有同時存在的增減益。</p>
 <h3>玩家狀態表</h3>${statusTabs(item.p)}
 <h3>戰術圖例</h3><p>圓形代號是敵人，有缺口的外圈是目標圈，缺口為背面，正前方有三角記號。A 北、B 東、C 南、D 西。P3 麻將時左上角的「西1」是一號、負責西側的塔，其他依此類推。數字點的位置三套攻略不同，切換攻略會跟著換，點頁尾的「地標」可檢查空場圖。需要轉向時，示例會標出新的參照方向。</p>
 <p>預設以 1.5× 自動播放。點倍率後拖曳滑桿，1× 為實戰速度。時間軸採用遊戲內的秒數。</p><p>色帶代表作用範圍，金環是塔。五人以上重疊時合併成一格，寫出人數。出局或犧牲的隊員變淡。</p>
 <h3>隊伍用語</h3><p>散開就是各自離開，分攤則要一起承傷。踩塔是在圈裡等它結算。引導是站到指定位置讓攻擊朝你打。死刑是坦克重擊。無職是沒有被點名的人。</p><p>${groups[1]}。</p>`
}
const link=(url,s)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${s}</a>`
function openModal(type,id,phase=item.p){
 setPlaying(false)
 let body='',title=''
 if(type==='floor'){
 title='P'+item.p+'　場地與座標';body=floorDetails()
 }else if(type==='status'){
 title='P'+phase+'　玩家狀態表';body=statusLibrary(id,phase)
 }else if(type==='all'){
 title='切換機制'
 body=phases.map((p,i)=>`<h3>P${i+1}　${p}</h3><div class="jump">${blocksOfFight.filter(a=>a.p===i+1).map(a=>`<button data-m="${a.id}" aria-pressed="${section()===a}">${a.title}</button>`).join('')}</div>`).join('')
 }else if(type==='posters'){
 title='一圖流攻略'
 body=`<p>依 P1～P7 排列。點選小圖可以回到對應的動畫。</p><div class="posterList">
 <a class="posterLink" href="lily.html"><b>日野主流</b><small>ゼロ式基準　／　腦死冰火線</small><i>→</i></a>
 <a class="posterLink" href="moogle.html"><b>莫古力</b><small>中國大陸　／　繁中整理</small><i>→</i></a>
 <a class="posterLink" href="tuufless.html"><b>Tuufless</b><small>Elemental　／　繁中整理</small><i>→</i></a>
 </div>`
 }else if(type==='sources'){
 title='攻略來源'
 body=sourcesBody()
 }else{
 title='圖例與操作說明'
 body=helpBody()
 }
 $('#modaltitle').textContent=title;$('#modalbody').innerHTML=body
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function action(a){
 switch(a){
 case 'back':$('#workspace').scrollIntoView({block:'start'});break
 case 'play':setPlaying(!playing);break
 case 'replay':positionAt(0);setPlaying(true);break
 case 'nextMech':if(enterNext())setPlaying(true);break
 case 'prev':seekStep(step-1);break
 case 'next':seekStep(step+1);break
 case 'repeat':repeat=!repeat;if(repeat&&autoNext){autoNext=false;continuationState();sync()}$('#repeat').setAttribute('aria-pressed',repeat);break
 case 'zoom':full=!full;stageHeading();$('#board').classList.toggle('big',full);document.body.classList.toggle('lock',full);$('#board').scrollTop=0
 $('#fullscreen').innerHTML=icon(full?'close':'zoom');$('#fullscreen').title=full?'收合戰術圖':'放大戰術圖';$('#fullscreen').setAttribute('aria-label',$('#fullscreen').title)
 $$('.wrap.head,#phases,.flow,#info,#compare,#browse,footer').forEach(e=>e.inert=full);break
 case 'close':modal.close();break
 default:openModal(a)
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 let x=b.dataset
 const quick=b.closest('.quickMenu')
 if(quick){quick.hidePopover();menuOpener(quick).focus({preventScroll:true})}

 if(x.pickGuide!=null){preferGuide(+x.pickGuide);return}
 if(x.run){({next:playOnward,all:beginRun,off:stopOnward})[x.run]();return}
 if(b.closest('#caseRows')){configureCase(b);return}
 if(x.seek!=null){
  const menu=!!b.closest('#cueList')
  jumpOnTrack(Number(x.seek))
  if(menu)$('#cueButton').focus({preventScroll:true})
  return
 }
 if(x.p)choose(blocksOfFight.find(b=>b.p===+x.p))
 if(x.m){choose(blocksOfFight.find(b=>b.id===x.m));if(modal.open){modal.close();window.scrollTo(0,0)}}
 if(x.g!=null){changeMethod(+x.g);revealField();return}
 if(x.side!=null){inspectFormation(x);return}
 if(x.mode!=null){mode=+x.mode;refresh()}
 if(x.step!=null)showStep(...guideSteps()[+x.step])
 if(x.neighbor){choose(blocksOfFight.find(b=>b.id===x.neighbor));$('#workspace').scrollIntoView({block:'start'})}
 if(x.effect)openModal('status',Number(x.effect))
 if(x.library)openModal('status',null,Number(x.library))
 if(x.act)action(x.act)
})
modal.addEventListener('click',e=>{if(e.target!==modal)return;const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()})
// The playing menu has two buttons, of which one is on screen.
function menuOpener(menu){
 const all=$$(`[popovertarget="${menu.id}"]`)
 return [...all].find(b=>b.getClientRects().length)||all[0]
}
for(const menu of $$('.quickMenu')){
 const place=()=>{
  const rect=menuOpener(menu).getBoundingClientRect(),room=innerHeight-rect.bottom-14
  const above=rect.top>innerHeight-rect.bottom&&room<menu.scrollHeight
  menu.style.left=Math.max(8,Math.min(innerWidth-menu.offsetWidth-8,rect.left+(rect.width-menu.offsetWidth)/2))+'px'
  menu.style.maxHeight=Math.max(120,above?rect.top-14:room)+'px'
  menu.style.top=(above?rect.top-menu.offsetHeight-6:rect.bottom+6)+'px'
 }
 menu.addEventListener('toggle',()=>{
  const open=menu.matches(':popover-open'),listen=open?'addEventListener':'removeEventListener'
  window[listen]('resize',place)
  window[listen]('scroll',place)
  if(!open)return
  place()
  const first=menu.querySelector('.active')||menu.querySelector('button:enabled')
  first.focus({preventScroll:true})
 })
 menu.addEventListener('keydown',e=>{
  const rows=[...menu.querySelectorAll('button:enabled:not([hidden])')],at=rows.indexOf(document.activeElement)
  const to={ArrowDown:at+1,ArrowUp:at-1,Home:0,End:rows.length-1}[e.key]
  if(to==null)return
  e.preventDefault()
  rows[Math.max(0,Math.min(to,rows.length-1))].focus()
 })
}
const rateMenu=$('#speedMenu'),rateControl=$('#speedRate')
function placeSpeed(){
 const rect=$('#speed').getBoundingClientRect()
 const x=Math.max(8,Math.min(innerWidth-rateMenu.offsetWidth-8,rect.left+(rect.width-rateMenu.offsetWidth)/2))
 rateMenu.style.left=x+'px'
 rateMenu.style.top=(rect.top>rateMenu.offsetHeight+12?rect.top-rateMenu.offsetHeight-8:rect.bottom+6)+'px'
}
rateMenu.addEventListener('toggle',()=>{
 if(rateMenu.matches(':popover-open')){
  placeSpeed()
  rateControl.focus({preventScroll:true})
  window.addEventListener('resize',placeSpeed)
  window.addEventListener('scroll',placeSpeed,true)
 }else{
  window.removeEventListener('resize',placeSpeed)
  window.removeEventListener('scroll',placeSpeed,true)
 }
})
function showSpeed(){
 speed=rateControl.valueAsNumber
 $('#speedValue').value=$('#speed').textContent=speed+'×'
 rateControl.setAttribute('aria-valuetext',speed+' 倍')
 for(const mark of rateMenu.querySelectorAll('[data-speed]'))mark.setAttribute('aria-pressed',+mark.dataset.speed===speed)
}
rateControl.addEventListener('input',showSpeed)
$('#speedMarks').addEventListener('click',e=>{
 const mark=e.target.closest('[data-speed]')
 if(!mark)return
 rateControl.value=mark.dataset.speed
 showSpeed()
 rateMenu.hidePopover()
})
document.addEventListener('keydown',e=>{
 if(modal.open||e.metaKey||e.altKey||e.ctrlKey)return
 if($('[popover]:popover-open'))return
 if(e.key==='Escape'&&full)action('zoom')
 if(e.target.tagName==='SELECT'||e.target.tagName==='INPUT'||e.key===' '&&['BUTTON','SUMMARY'].includes(e.target.tagName))return
 if(['ArrowLeft','ArrowRight',' '].includes(e.key)){
 e.preventDefault();action(e.key===' '?'play':e.key==='ArrowLeft'?'prev':'next')
 }
})
let finger,swipedUntil=0
$('#stage').addEventListener('touchstart',e=>{
 finger=e.touches.length===1&&!e.target.closest('button,select')?e.touches[0]:null
},{passive:true})
$('#stage').addEventListener('touchend',e=>{
 if(!finger)return
 const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY
 finger=null
 if(Math.abs(dx)>52&&Math.abs(dx)>2*Math.abs(dy)){
  swipedUntil=Date.now()+400;seekStep(step+(dx<0?1:-1))
 }
},{passive:true})
$('#team').addEventListener('click',e=>{
 const token=e.target.closest('[data-player],[data-mark-for]')
 if(token&&Date.now()>swipedUntil){const i=+(token.dataset.player??token.dataset.markFor);selectRole(i===follow?-1:i)}
})
preserveBranch()
if(!marathon&&Number(init.get('pre'))>0&&part===section().parts[0])entryTrack=withEntrance(section())
const damageKey='dragonsong-damage-v1'
const pool=$('#pool')
function damageControls(){
 const {enabled,hp,tankHP,shield}=damageOptions
 for(const button of [$('#damageToggle'),$('#miniDamage')])button.setAttribute('aria-pressed',String(enabled))
 $('#board').classList.toggle('withDamage',enabled)
 $('#damagePanel').hidden=!enabled
 if(!enabled)return
 $('#hpSummary').textContent='非坦 '+damageNumber(hp)+' · 坦 '+damageNumber(tankHP)+' · 盾 '+damageNumber(shield)
 const records=[...new Set(section().parts.flatMap(damageOf))]
 $('#damageTable').innerHTML='<div><b>攻擊</b><b>每人約承傷</b><b>最低需要減傷</b><b>扣盾後</b></div>'+records.map(e=>{
  const {total,remaining}=damageFloor(e)
  const note=[e.tank?'坦克':'',e.note].filter(Boolean).join(' · ')
  return '<div><span>'+e.skill+(note?'<small>'+note+'</small>':'')+'</span><span>'+damageNumber(e.damage)+'</span><b>'+total+'%</b><span>'+remaining+'%</span></div>'
 }).join('')
}
function readDamageSettings(saved){
 for(const key of ['hp','tankHP','shield']){
  const input=pool.elements.namedItem(key),v=saved?.[key]
  damageOptions[key]=Number.isInteger(v)&&v>=+input.min&&v<=+input.max?v:damageDefaults[key]
  input.value=damageOptions[key]
 }
}
function updateDamage(){
 try{localStorage.setItem(damageKey,JSON.stringify(damageOptions))}catch{}
 damageControls()
 paint(false)
}
let savedDamage
try{savedDamage=JSON.parse(localStorage.getItem(damageKey))}catch{}
damageOptions.enabled=savedDamage?.enabled===true
readDamageSettings(savedDamage)
pool.oninput=e=>{
 const field=e.target
 if(field.validity.valid){
  damageOptions[field.name]=field.valueAsNumber
  updateDamage()
 }
}
pool.onchange=e=>{if(!e.target.validity.valid)e.target.value=damageOptions[e.target.name]}
pool.onsubmit=e=>e.preventDefault()
$('#poolReset').onclick=()=>{readDamageSettings(damageDefaults);updateDamage()}
$('#damageToggle').onclick=$('#miniDamage').onclick=()=>{damageOptions.enabled=!damageOptions.enabled;updateDamage()}

if(Number(init.get('pre'))>0)t=-Math.min(segment().prep,Number(init.get('pre')))
else if(!init.has('step')&&!init.has('at'))t=startOf(part)
$('#runMethod').onchange=e=>preferGuide(Number(e.target.value))
initUI();setPlaying(true)

loadMapsAhead()
