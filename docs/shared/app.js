const shapes={
 roster:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20v-1.5A4.5 4.5 0 0 1 7 14h4a4.5 4.5 0 0 1 4.5 4.5V20M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.1a4.5 4.5 0 0 1 3.5 4.4V20"/>',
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
const guideKey=site.store+'-default-guide'
// Sites differ in how many guides they show.
const countWord=['','一','兩','三','四','五'][guides.length]
const guideIndex=v=>/^\d$/.test(v)&&guides[v]?Number(v):null
let preferredGuide=null
try{preferredGuide=guideIndex(localStorage.getItem(guideKey))}catch{}
const initialGuide=guideIndex(init.get('g'))??preferredGuide??0
// The section on screen is known from the part being played. A walkthrough can
// be shared by two sections, so its ID alone does not tell.
// A mechanic that was split keeps the links to its old name.
const linked=site.renamed?.[init.get('m')]||init.get('m'),linkStep=Math.max(1,+init.get('step')||1)-1
let part=(init.has('step')?null:blocksOfFight.find(b=>b.id===linked)?.parts[0])||partAt(linked,linkStep)||allParts[0]
let item=part.it,method=initialGuide
const validVariant=(it,v)=>/^[0-9]$/.test(v)&&it.variants?.[+v]!=null
let variant=validVariant(item,init.get('v'))?+init.get('v'):0,step=0,t=0,playing=false,speed=1.5,repeat=false,last=0,raf,full=false
const gameTime=()=>localTime(item.id,t/frame)
const timestamp=sec=>{const ds=Math.round(sec*10);return stamp(ds/10)+'.'+(ds%10)}
const frame=6, pick=o=>Array.isArray(o)?o[method]:o,modal=$('#modal')
let follow=roles.indexOf(init.get('role'))
t=Math.max(part.from,Math.min(part.to-1,linkStep))*frame
t+=frame*Math.min(.999,Math.max(0,Number(init.get('at'))||0))
// A site reads the settings of its own that a link can carry.
site.readLink?.(init)
function sync(){
 if(scrubbing)return
 const presets=data.filter(it=>it.variants&&!site.ownCases?.includes(it.id)&&branch(it)).map(it=>it.id)
 const query=[
  'm='+item.id,'g='+method,'v='+variant,'step='+(step+1),
  marathon?'play=all':autoNext?'play=next':'',
  t<0?'pre='+(-t).toFixed(4):'',
  t-step*frame>.001&&t-step*frame<frame?'at='+Number((t/frame-step).toFixed(7)):'',
  presets.length?'cases='+presets.join('.'):'',
  follow>=0?'role='+roles[follow]:'',
  ...site.query?.()||[]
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
// The other maps load ahead of time, the next one first, so changing phase
// never shows a half loaded one. The images are kept, which keeps them decoded
// in memory as well. A map can consist of several images.
const mapsReady=new Set(),mapLoads=new Map()
function loadMap(key){
 if(!mapLoads.has(key))mapLoads.set(key,Promise.all(floorFiles(key).map(src=>{
  const img=new Image()
  img.src=src
  return img.decode().then(()=>img)
 })).then(images=>{mapsReady.add(key);return images},()=>{mapLoads.delete(key)}))
 return mapLoads.get(key)
}
// A map that is not here yet fades in once it is whole.
function showField(id){
 const before=currentFloor,key=floorOf(id)
 showFloor(id,method)
 if(currentFloor===before||mapsReady.has(key))return
 const plate=$('#ground').firstElementChild
 plate.classList.add('mapWait')
 loadMap(key).then(()=>plate.classList.remove('mapWait'))
}
async function loadMapsAhead(){
 const tried=new Set()
 for(;;){
  const at=floorKeys.indexOf(floorOf(item.id)),next=floorKeys.map((_,n)=>floorKeys[(at+n)%floorKeys.length]).find(key=>!mapsReady.has(key)&&!tried.has(key))
  if(next===undefined)return
  tried.add(next)
  await loadMap(next)
 }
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
const stepTitle=(it,i)=>site.stepTitle?.(it,i)||it.steps[i][0]
// What to do in a step, as guide.js says it. stepWords in a site's brief.js can say it
// in other words, or work it out from the guide and the pattern. An empty text leaves
// the title alone.
function stepNote(it,i,k=method){
 const text=(own=>Array.isArray(own)?typeof wayText==='function'?wayText(own,it.id,k):own[k]:own)
 const note=text(it.steps[i][1]),own=stepWords[it.id]?.[i]
 return typeof own==='function'?own(k,branch(it),note):own===undefined?note:text(own)
}
// Follow the selected navigation tab. Its controls stay mounted as the
// playhead crosses substeps, including the joined PT and Sigma runs.
// A site can lay out the settings of a mechanic itself. Otherwise every
// walkthrough with patterns gets one row of buttons.
function arrangeCases(){
 const panel=$('#casePanel'),slot=$('#caseRows'),block=section(),list=block.parts.map(p=>p.it).filter(it=>it.variants)
 const key=[block.id,method,...site.caseState?.()||[],...list.map(branch)].join('/')
 if(slot.dataset.settings===key)return
 const row=(name,html)=>'<div class="caseRow"><div class="caseLead">'+name+'</div>'+html+'</div>'
 const options=(name,attr,labels,current,values=labels.map((_,i)=>i),extra='')=>row(name,
  '<div class="caseBtns '+extra+'" role="group" aria-label="'+name+'">'+labels.map((label,i)=>
  '<button type="button" data-'+attr+'="'+values[i]+'" aria-pressed="'+(values[i]===current)+'">'+label+'</button>').join('')+'</div>')
 const variantRow=(id,label)=>{
  const it=data.find(a=>a.id===id)
  return '<div data-case="'+id+'">'+options(label,'v',it.variants,branch(it))+'</div>'
 }
 const html=site.caseRows?site.caseRows(block,{row,options,variantRow}):list.map(it=>variantRow(it.id,site.caseNames?.[it.id]||'情境')).join('')
 panel.hidden=!html
 if(slot.dataset.block!==block.id)panel.open=false
 slot.dataset.block=block.id
 slot.innerHTML=html
 slot.dataset.settings=key
}
function setVariant(id,value){
 branches.set(id,value)
 site.onVariant?.(id,value)
}
// Setting a later pattern must not seek to it or start playback.
function configureCase(b){
 const x=b.dataset,id=b.closest('[data-case]')?.dataset.case
 if(x.v!=null)setVariant(id,+x.v)
 else if(!site.configure?.(x,id,b))return
 const region=(['#caseRows','#guideStyle'].find(area=>b.closest(area))||'#p2panel')+' button'
 const index=$$(region).indexOf(b)
 variant=branch(item)
 refresh()
 $$(region)[index]?.focus({preventScroll:true})
}
// A walkthrough can stand in for one that has no guide of its own, such as
// opening auto-attacks. The guide column then already shows the next one.
const guideParts=()=>section().parts.filter(p=>!site.guideFrom?.[p.it.id])
function explain(draw){
 const other=site.guideFrom?.[item.id]
 if(!other)return draw()
 const shown=[item,step,variant]
 item=data.find(a=>a.id===other);step=variant=0
 try{draw()}finally{[item,step,variant]=shown}
}
function writeExample(){
 site.panel?.()
 arrangeCases()
}
const briefRows=({it,from,to})=>(site.briefRows?.(it)||brief[it.id]).filter(([steps])=>!steps||steps.some(n=>n>=from&&n<to))
// The order of players is written with >. What follows in time keeps its arrow.
const orders=text=>text.replace(/(?:(?:MT|ST|[HD]\d) → ){3,}/g,order=>order.replaceAll('→','&gt;'))
// The rows in two blocks: who goes first and where to stand, then what to do. That
// block lists every step with its title and text, and the rows of a step below it.
// The mechanics in ownSteps list their rows in place of the steps. Each jumps to its step.
function briefBlocks(){
 const listed=[]
 let first=0
 for(const p of guideParts()){
  const words=text=>site.words?.(p.it.id,text)??text
  if(!ownSteps.has(p.it.id))for(let n=p.from;n<p.to;n++)listed.push({label:words(stepTitle(p.it,n)),text:words(orders(stepNote(p.it,n))),at:[n-p.from+first],step:true})
  for(const [steps,label,value] of briefRows(p)){
   const own=briefText(value,method,branch(p.it)),text=words(steps&&!steps.rule?orders(own):own.replaceAll('→','&gt;'))
   const at=steps?.filter(n=>n>=p.from&&n<p.to).map(n=>n-p.from+first)
   // A rule that holds in both halves of a section is listed once.
   const same=listed.find(row=>unmarked(row.label+row.text)===unmarked(label+text))
   if(same)same.at=at&&same.at?.concat(at)
   else listed.push({label,text,at,rule:!steps||steps.rule,step:at&&!steps.rule&&ownSteps.has(p.it.id)})
  }
  first+=p.to-p.from
 }
 const list=rows=>rows.length?'<div class="briefList">'+rows.map(({label,text,at,step})=>{
  const tag=at?'button':'div'
  return '<'+tag+(at?' data-step="'+at[0]+'" data-steps="'+at.join(' ')+'"':'')+(step?' class="stepNote"':'')+'><b>'+label+'</b>'+(text&&'<span>'+text+'</span>')+'</'+tag+'>'
 }).join('')+'</div>':''
 // Rows that start at the same step share a number.
 const todo=listed.filter(row=>!row.rule),starts=[...new Set(todo.map(row=>row.at[0]))].sort((a,b)=>a-b)
 return [(site.signGuide?.(guideParts()[0].it.id)||'')+list(listed.filter(row=>row.rule)),starts.map(n=>'<li>'+list(todo.filter(row=>row.at[0]===n))+'</li>').join('')]
}
function markBrief(step,area=':is(#copy,#todo)'){
 for(const row of $$(area+' [data-steps]')){
  if(row.dataset.steps.split(' ').includes(String(step)))row.setAttribute('aria-current','step')
  else row.removeAttribute('aria-current')
 }
}
// Only the step that plays shows its text, until the reader opens them all. The choice
// holds for every mechanic and every fight.
const openStepsKey='xiv-atlas-open-steps'
let allSteps=false
try{allSteps=localStorage.getItem(openStepsKey)==='1'}catch{}
const stepsSwitch=()=>'<button type="button" class="axisLink stepsSwitch" data-act="allSteps" aria-controls="todoSteps" aria-expanded="'+allSteps+'">'+(allSteps?'全部收合':'全部展開')+'</button>'
function showAllSteps(){
 allSteps=!allSteps
 try{localStorage.setItem(openStepsKey,allSteps?'1':'0')}catch{}
 const button=$('#todo .stepsSwitch')
 button.textContent=allSteps?'全部收合':'全部展開'
 button.setAttribute('aria-expanded',allSteps)
 holdSteps()
}
// The list keeps the height of its longest step, so that what stands below it stays in
// place while the steps change. Beside the enlarged map nothing stands below it.
function holdSteps(){
 const list=$('#todoSteps')
 $('#todo').classList.toggle('oneStep',!allSteps)
 if(!list)return
 list.style.minHeight=''
 if(allSteps||!$('#sideNotes').hidden)return
 const now=[...$$('#todo [aria-current=step]')]
 const heights=guideSteps().map((_,n)=>{markBrief(n,'#todo');return list.getBoundingClientRect().height})
 for(const row of $$('#todo [data-steps]'))row.toggleAttribute('aria-current',false)
 for(const row of now)row.setAttribute('aria-current','step')
 list.style.minHeight=Math.max(...heights)+'px'
}
// The enlarged map takes the height of the screen. Where that leaves enough width, the
// rules and the steps move beside it. The map keeps its size, and the labels at its
// sides keep the rest. style.css draws the map from the same numbers. A phone on its side
// has no room for both.
function placeNotes(){
 const spare=innerWidth-(innerHeight-117)/1.024
 const box=$('#sideNotes'),beside=full&&innerHeight>550&&spare>=620
 $('#board').style.setProperty('--notes',Math.round(Math.min(580,Math.max(330,spare*.46)))+'px')
 if(beside===!box.hidden)return
 box.hidden=!beside
 $('#board').classList.toggle('withNotes',beside)
 if(beside)box.append($('#copy'),$('#todo'))
 else{$('#p2panel').before($('#copy'));$('#about').before($('#todo'))}
 holdSteps()
 followStep()
}
// Scrolls the column beside the map no further than the step that plays needs.
function followStep(){
 const box=$('#sideNotes'),row=$('#todo [aria-current=step]')
 if(box.hidden||!row)return
 const own=row.getBoundingClientRect(),area=box.getBoundingClientRect(),room=12
 const by=own.top<area.top+room?own.top-area.top-room:Math.max(0,Math.min(own.bottom-area.bottom+room,own.top-area.top-room))
 if(by)box.scrollBy({top:by,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
}
addEventListener('resize',placeNotes)
let stepsWidth=0
new ResizeObserver(([{contentRect:{width}}])=>{
 if(Math.abs(width-stepsWidth)<1)return
 stepsWidth=width
 holdSteps()
}).observe($('#todo'))
document.fonts?.ready.then(holdSteps)
// One tab per guide that differs anywhere in the mechanic. A difference stays in
// sight in the patterns and steps where the guides agree.
// Keep the source preference for the next mechanic and for recording links.
function methodGroups(){
 const told=k=>unmarked(JSON.stringify(section().parts.map(p=>ownSteps.has(p.it.id)?0:seq(p.to-p.from).map(n=>stepNote(p.it,p.from+n,k)))))
 const said=guides.map((_,k)=>unmarked(JSON.stringify(section().parts.map(({it})=>it.rows.map(r=>r[k+1]??r[1])))))
 // Guides with the same rows still get a tab each where a step tells them apart.
 return (site.methodGroups?.()||groupSame(said).map(g=>g.ids)).flatMap(ids=>groupSame(ids.map(told)).map(g=>g.ids.map(n=>ids[n]))).sort((a,b)=>a[0]-b[0])
}
const methodName=ids=>ids.length===guides.length?countWord+'套共通':ids.map(i=>guides[i]).join(' · ')
const activeGroup=()=>methodGroups().find(ids=>ids.includes(method))
function renderMethods(){
 const groups=methodGroups()
 const el=$('#methods')
 el.innerHTML=groups.length===1?'<span class="sharedMethod">'+methodName(groups[0])+'</span>':groups.map(ids=>{
  const selected=ids.includes(method),i=selected?method:ids[0]
  return '<button data-g="'+i+'" aria-pressed="'+selected+'">'+methodName(ids)+'</button>'
 }).join('')
 // A difference that only one pattern brings out is spelled out in every pattern.
 const only=site.patternDifferences?.[section().id],note=$('#patternNote')
 note.hidden=!only
 if(only){
  const {when,ways,shot}=only,[,at,v]=positionShots(section().id)[shot]
  note.innerHTML='<b>'+when+'</b>'+ways.map(([ids,text])=>'<span'+(ids.includes(method)?' class="mine"':'')+'><i>'+methodName(ids)+'</i>'+text+'</span>').join('')+
   '<button type="button" data-side="'+method+'" data-frame-id="'+section().id+'" data-second="'+shotTime(at,method)+'" data-pattern="'+v+'">看示範</button>'
 }
 // Versions of the chosen guide. They are agreed on beforehand, so they stay
 // out of the panel for patterns the fight picks at random.
 const style=site.guideStyle?.()
 const box=$('#guideStyle')
 box.hidden=!style
 if(!style){box.innerHTML='';return}
 const [name,attr,values,labels,current]=style
 box.innerHTML='<span>'+guides[method]+'的'+name+'</span><div role="group" aria-label="'+guides[method]+'的'+name+'">'+
  values.map((v,i)=>'<button type="button" data-'+attr+'="'+v+'" aria-pressed="'+(v===current)+'">'+labels[i]+'</button>').join('')+'</div>'
}
function revealField(){
 // A choice below the player can otherwise restart the animation off screen.
 if(!full&&$('#field').getBoundingClientRect().top<topBar.min)$('#workspace').scrollIntoView({block:'start'})
}
function changeMethod(k,force=false){
 if(method===k||!force&&activeGroup().includes(k))return
 setPlaying(false)
 method=k
 const at=site.guideTime?.()
 if(at!=null)t=frame*at
 else{
  if(!site.guideFrom?.[item.id]&&part!==guideParts()[0]){preserveBranch();enter(guideParts()[0])}
  t=startOf(part)
 }
 rebuild()
 setPlaying(true)
}
function refresh(){
 renderMethods()
 explain(()=>{
  const [rules,steps]=briefBlocks()
  // The plan of the whole fight stands in the party settings. Mechanics that need it link there.
  const plan=guideParts().some(p=>site.axisLink?.(p.it.id,p))?'<button type="button" class="axisLink" data-act="axisPlan" aria-haspopup="dialog" aria-controls="modal">查看無敵軸</button>':''
  $('#copy').innerHTML=`<h3>${icon('zap')}優先級與站位${plan}</h3>${rules}`
  $('#copy').classList.toggle('bare',!rules)
  $('#todo').innerHTML=steps&&`<h3>${icon('list')}處理步驟<span class="headButtons">${rules?'':plan}${guideSteps().length>1?stepsSwitch():''}</span></h3><ol id="todoSteps">${steps}</ol>`
  holdSteps()
  $('#about').innerHTML=noteFold('about','target','機制說明',`<p>${withStatusIcons(section().intro,section().id)}</p>`)+(site.moreNotes?.()||'')
 })
 // Comparison pictures are keyed to the choice being made, not to each
 // playback step. A changing playhead must not replace the selected view.
 if(scrubbing)comparisonPending=true
 else sideviews()
 step=-1;paint(false)
}
let comparisonPending=false
// The notes below the steps fold at their headings. What a reader folds stays folded in
// every mechanic and every fight.
const foldKey='xiv-atlas-folded-notes'
let foldedNotes=[]
try{foldedNotes=[JSON.parse(localStorage.getItem(foldKey))||[]].flat()}catch{}
const noteFold=(id,sign,title,body)=>'<details class="noteFold" data-note="'+id+'"'+(foldedNotes.includes(id)?'':' open')+'><summary><h3>'+icon(sign)+title+'</h3></summary>'+body+'</details>'
document.addEventListener('toggle',e=>{
 const id=e.target.dataset?.note
 if(!id||foldedNotes.includes(id)!==e.target.open)return
 foldedNotes=e.target.open?foldedNotes.filter(n=>n!==id):[...foldedNotes,id]
 try{localStorage.setItem(foldKey,JSON.stringify(foldedNotes))}catch{}
},true)
// The table lists a whole phase, one fold per mechanic. The mechanic on
// screen starts open and the others start folded, each naming its contents.
let foldsFor='',shownDifferences=''
const openFolds=new Set()
function wordedDifferences(part){
 const {it}=part
 const plain=text=>unmarked(text).replace(/（.*?）/g,'')
 const differ=values=>new Set(values.map(plain)).size>1
 const said=ownSteps.has(it.id)?[]:seq(part.to-part.from).map(n=>[stepTitle(it,part.from+n),guides.map((_,k)=>orders(stepNote(it,part.from+n,k))),part.from+n])
 let rows=[...briefRows(part).map(([,label,value])=>[label,guides.map((_,k)=>briefText(value,k,branch(it)).replaceAll('→','&gt;'))]),...said].filter(([,values])=>differ(values))
 if(!rows.length&&part.to-part.from===it.steps.length)rows=it.rows.map(([label,...values])=>[label,site.rowWords?.(it.id,values)||values]).filter(([,values])=>values.length>1&&differ(values))
 return positionShots(it.id).length?rows.filter(([label,,n])=>site.wordsBeside?.[it.id]?.some(own=>own===label||own===n)):rows
}
// One table for the whole section, then its pictures.
// Positions that several mechanics of a phase repeat can have a fold of their own.
const sharedFolds=p=>site.sharedFolds?.(p)||[]
const repeats=block=>sharedFolds(block.p).some(fold=>fold.users.includes(block.id))
function differences(block){
 if(block.shots)return {rows:[],shots:block.shots()}
 const own=site.shotsOf||(({it})=>positionShots(it.id))
 return {rows:block.parts.flatMap(wordedDifferences),shots:block.parts.flatMap(p=>own(p).map(shot=>[p.it.id,shot]))}
}
function shotPanels(id,[label,time,v,captions,part=id]){
 // A site can add pictures of other methods after those of its guides. A missing
 // text has no picture of its own.
 const groups=groupSame(shotKeys(id,captions)).filter(({ids})=>captions[ids[0]]!==undefined)
 // Identical instructions share a panel. Where the sample pull assigned
 // different people, show the active guide's example.
 const panels=groups.map(({ids})=>{
  const value=captions[ids[0]]
  const k=ids.includes(method)?method:ids[0],name=site.shotName?.(id,ids)||methodName(ids)
  return '<button class="formation" data-side="'+k+'" data-frame-id="'+part+'" data-second="'+shotTime(time,k)+'" data-pattern="'+v+'" aria-label="查看 '+name+'　'+label+'">'+
   '<div class="formationInfo"><strong>'+name+'</strong><span>'+value+'</span></div>'+
   '<svg viewBox="-245 -245 490 490" role="img" aria-label="'+oneLine(value)+'"><use href="#floor"/>'+positionDiagram(part,time,k,v)+'</svg></button>'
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
 if(foldsFor!==here.id){foldsFor=here.id;openFolds.clear();openFolds.add(here.id);for(const fold of sharedFolds(here.p))if(fold.users.includes(here.id))openFolds.add(fold.id)}
 const list=[...sharedFolds(here.p),...blocks].map(block=>{
  const title='<b>'+(block.shots?'共通':pad(blocks.indexOf(block)+1))+'</b><span class="diffTitle">'+block.title+'</span>'
  const {rows,shots}=differences(block)
  if(!rows.length&&!shots.length)return '<div class="diffFold sameNotice'+(block===here?' current':'')+'">'+title+'<small>'+(repeats(block)?'站位見上方的共通圖':countWord+'者攻略一樣')+'</small></div>'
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
 if(e.target.open&&!body.innerHTML)body.innerHTML=differenceBody([...sharedFolds(section().p),...blocksOfFight].find(b=>b.id===id))
},true)
function inspectFormation(x){
 setPlaying(false)
 preserveBranch()
 const pose=timeMap(x.frameId,+x.second,true),next=partAt(x.frameId,pose)
 if(next.block!==section())entryTrack=null
 enter(next);method=site.openGuide?.(+x.side,x.frameId)??+x.side;variant=+x.pattern
 preserveBranch()
 t=frame*pose
 rebuild();sync()
 $('#workspace').scrollIntoView({block:'start',behavior:'smooth'})
}
// Keep one continuous time scale. Chapter names, cue dots, the popup
// and the native range input all use the same game-second offsets.
let landmarks=[],timelineKey='',currentCue,hoverFrame=0
function writeTimeline(){
 const {segments,end}=playTrack()
 const key=[method,marathon,section().id,end,...site.timelineState?.()||[],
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
    for(const [f,desc] of site.moments(it.id,s,branch(it))){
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
 todo=site.words?.(item.id,todo)??todo
 // A line that is too long breaks between the two parts first.
 line.innerHTML=[todo,tail].filter(Boolean).map(part=>'<span>'+part+'</span>').join('　')
}
// The steps of a section count on through all of its parts.
const guideSteps=()=>guideParts().flatMap(p=>seq(p.to-p.from).map(n=>[p,p.from+n]))
function writeSteps(){
 stageHeading()
 writeTimeline()
 writeExample()
 site.onStep?.()
 explain(()=>{
  const all=guideSteps(),now=Math.max(0,all.findIndex(([p,n])=>p===part&&n===step))
  markBrief(now)
 })
 followStep()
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
 // Long scenes without anything to do can be skipped.
 const skip=$('#skipCut'),cut=bridging?null:site.skip?.()
 skip.hidden=!cut
 if(cut&&skip.dataset.kind!==cut.kind){skip.dataset.kind=cut.kind;skip.textContent=cut.label}
 if(bridging){drawBridge();endCard();return}
 let f=Math.max(0,(t-step*frame)/frame);
 draw(item.id,step,method,variant,f,animate)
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
const branches=new Map(site.firstCases?.(init))
for(const id of (init.get('cases')||'').split('.')){
 if(data.some(it=>it.id===id&&it.variants))setVariant(id,1)
}
site.readCases?.(init)
if(!validVariant(item,init.get('v'))&&item.variants)variant=branches.get(item.id)??variant
function preserveBranch(){setVariant(item.id,variant)}
const branch=it=>branches.get(it.id)??0
const section=()=>part.block
// Callers keep the pattern of the walkthrough they leave, and set the time.
function enter(next){part=next;item=next.it;variant=branch(item);site.onEnter?.()}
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
 const state={off:'關閉',next:'往下播放',all:'P1-P'+phases.length}[now]
 $('#autoNext small').textContent=state
 $('#miniRun span').textContent={off:'連播',next:'往下',all:'P1-P'+phases.length}[now]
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
 pick.firstElementChild.innerHTML='<b class="fullName">'+guides[method]+'</b><b class="initial">'+guides[method][0]+'</b>'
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
let bridgeNote='準備就位'
// Once a mechanic has played out, offer to replay it or go on to the next.
function endCard(){
 const card=$('#endCard'),done=!playing&&!scrubbing&&playSeconds()>=lengthSec()-1e-7
 if(done){
  const next=followingGroup(),button=$('#endNext')
  button.hidden=!next
  if(next)button.querySelector('small').textContent='P'+next.p+' '+pad(blocksOfFight.filter(a=>a.p===next.p).indexOf(next)+1)+'　'+next.title
  $('#skipCut').hidden=true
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
const link=(url,s)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${s}</a>`
// The help is alike for every fight. A site adds what its own pictures show.
function playerHelp({ways='',jumps,examples,signs,marks,legend,areas,extra='',terms='',more}){
 return `<h3>怎麼使用這張圖</h3><p>先挑階段和機制。按播放鍵右邊的「機制變化」，選擇會改變走位的情境。${ways}點選「優先級與站位」的項目跳到該次判定，相同的處理方式合併顯示，切換解法時會從頭播放。空白鍵播放或暫停，鍵盤左右鍵逐步切換。手機可在圖上左右滑動換步。點選圖中的隊員，即可在${countWord}套攻略中追蹤同一人。再次點選可取消。</p>
 <p>「預設攻略」會儲存在此瀏覽器，開新機制時自動套用。分享連結優先顯示指定攻略。</p><p>「自動連播」有兩種播法。「以當下進度往下播放」會接著目前的進度播到後面的機制，「P1-P${phases.length}完整播放」從頭播放全戰，可切換攻略或跳到指定階段。選「關閉自動連播」會保留當前進度，播完本機制就停止。放大戰術圖時，自動連播${damageDefaults?'與傷害量':''}的按鈕在播放列。單段的分隔線標示步驟，完整播放時則標出各機制與階段。拖曳時間軸或點選階段會停在選定位置。點時間旁的判定名稱，可從清單直接跳到${jumps}。${examples}是範例，距離與時間以遊戲內判定為準。比較表按實際站位合併相同的示例，點選小圖可在主圖檢視。</p>
 <h3>機制標記</h3><div class="symbolNotes">${signs.map(([key,name,hint])=>'<div><svg viewBox="-50 -50 100 100" aria-hidden="true">'+ffSign(key,O,92)+'</svg><div><b>'+name+'</b><small>'+hint+'</small></div></div>').join('')}</div><p>${marks}</p>
 <h3>玩家狀態表</h3>${statusTabs(item.p)}
 <h3>戰術圖例</h3><p>${legend}</p>
 <p>預設以 1.5× 自動播放。點倍率後拖曳滑桿，1× 為實戰速度。時間軸採用遊戲內的秒數。</p><p>${areas}</p>
 ${extra}<h3>隊伍用語</h3><p>散開就是各自離開，分攤則要一起承傷。踩塔是在圈裡等它結算。引導是站到指定位置讓攻擊朝你打。死刑是坦克重擊。${terms}</p><p>${more}</p>`
}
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
 const query=site.sheetQuery?.()
 body=`<p>依 P1～P${phases.length} 排列。點選小圖可以回到對應的動畫。</p><div class="posterList">
${site.sheets.map((note,i)=>` <a class="posterLink" href="${guideFiles[i]}.html${query?'?'+query:''}"><b>${guides[i]}</b><small>${note}</small><i>→</i></a>`).join('\n')}
 </div>`
 }else if(type==='sources'){
 title='攻略來源'
 body=site.sources()
 }else{
 title='圖例與操作說明'
 body=site.help()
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
 case 'zoom':full=!full;stageHeading();$('#board').classList.toggle('big',full);document.body.classList.toggle('lock',full);placeNotes();$('#board').scrollTop=0
 $('#fullscreen').innerHTML=icon(full?'close':'zoom');$('#fullscreen').title=full?'收合戰術圖':'放大戰術圖';$('#fullscreen').setAttribute('aria-label',$('#fullscreen').title)
 $$('.wrap.head,#phases,.flow,#info,#compare,#browse,footer').forEach(e=>e.inert=full);break
 case 'close':modal.close();break
 case 'allSteps':showAllSteps();break
 case 'axisPlan':site.actions.partySetup();$('#crewNote').scrollIntoView({block:'nearest'});break
 default:if(site.actions?.[a])site.actions[a]();else openModal(a)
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
 if(b.closest('#caseRows,#guideStyle')||site.settings&&b.matches(site.settings)){configureCase(b);return}
 // A line of the plan shows the jobs picked there, so they are applied first.
 if(x.axis!=null)$('#rosterForm')?.requestSubmit()
 if(site.click?.(b,x))return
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
 // A row of several steps goes on to its next one when it is pressed again.
 if(x.step!=null){
  const all=guideSteps(),own=x.steps?.split(' ')||[x.step],now=all.findIndex(([p,n])=>p===part&&n===step)
  showStep(...all[+own[(own.indexOf(String(now))+1)%own.length]])
 }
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
 if(Date.now()>swipedUntil&&site.teamClick?.(e))return
 const token=e.target.closest('[data-player],[data-ranked],[data-mark-for]')
 if(token&&Date.now()>swipedUntil)selectRole(+(token.dataset.player??token.dataset.ranked??token.dataset.markFor)===follow?-1:+(token.dataset.player??token.dataset.ranked??token.dataset.markFor))
})
preserveBranch()
if(!marathon&&Number(init.get('pre'))>0&&part===section().parts[0])entryTrack=withEntrance(section())
const damageKey=site.store+'-damage-v1'
const pool=$('#pool')
function damageControls(){
 const {enabled,hp,tankHP,shield}=damageOptions
 for(const button of [$('#damageToggle'),$('#miniDamage')]){
  button.hidden=!damageDefaults
  button.setAttribute('aria-pressed',String(enabled))
 }
 $('#board').classList.toggle('withDamage',enabled)
 $('#damagePanel').hidden=!enabled
 if(!enabled)return
 $('#hpSummary').textContent='非坦 '+damageNumber(hp)+' · 坦 '+damageNumber(tankHP)+' · 盾 '+damageNumber(shield)
 const records=[...new Set(section().parts.flatMap(damageOf))]
 $('#damageTable').innerHTML='<div><b>攻擊</b><b>每人約承傷</b><b>最低需要減傷</b><b>扣盾後</b></div>'+records.map(e=>{
  const {total,remaining}=damageFloor(e)
  const note=[e.tank?'坦克':'',e.note].filter(Boolean).join(' · ')
  return '<div'+(e.summary?' class="comboHit"':'')+'><span>'+e.skill+(note?'<small>'+note+'</small>':'')+'</span><span>'+damageNumber(e.damage)+'</span><b>'+total+'%</b><span>'+remaining+'%</span></div>'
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
damageOptions.enabled=!!damageDefaults&&savedDamage?.enabled===true
if(damageDefaults)readDamageSettings(savedDamage)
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
site.ready?.()
loadMapsAhead()
