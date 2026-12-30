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
omegaCode=omegaKit.normal(init.get('omega'))
const guideKey='omega-default-guide'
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
jpMonitorOrder=Object.hasOwn(jpMonitorWays,init.get('priority'))?init.get('priority'):'tdh'
tvMirror=init.get('tv')==='mirror'
bowCase=Math.max(0,['','north','tank'].indexOf(init.get('bow')||''))
const maleKey='omega-p2-male-v1',maleCodes=['mt','st']
maleChoice=maleCodes.indexOf(init.get('p2'))
if(maleChoice<0)try{maleChoice=maleCodes.indexOf(localStorage.getItem(maleKey))}catch{}
if(maleChoice<0)maleChoice=0
const initialTV=(init.get('marked')||'').split('').map(Number)
if(/^[0-7]{3}$/.test(init.get('marked')||'')&&new Set(initialTV).size===3)tvOwners=initialTV.sort((a,b)=>a-b)
if(/^[0-3]$/.test(init.get('blueTV')||''))tvBlue=+init.get('blueTV')
if(init.has('shoulders')&&/^[0-9]{1,3}$/.test(init.get('shoulders')))tvLeft=Number(init.get('shoulders'))&255
if(init.has('screen')&&/^[0-3]$/.test(init.get('screen'))&&+init.get('screen')<tvPlan(item.id,method,variant).length)tvFocus=+init.get('screen')
stackCase=init.get('stack')==='2'?2:0
weapon=[1,2,3].includes(+init.get('weapon'))?+init.get('weapon'):0
t=Math.max(part.from,Math.min(part.to-1,linkStep))*frame
sigmaCross=init.get('legs')==='cross'?1:0
sigmaOrigin=init.get('origin')==='far'?1:0
const readMark=key=>[...sigmaMarks].indexOf(init.get(key))
sigmaM=Math.max(0,readMark('male'))
sigmaTip=readMark('tip')<0?sigmaM:readMark('tip')
if(sigmaTip%4!==sigmaM%4)sigmaM=sigmaTip
rotation=init.get('spin')==='-1'?-1:1
t+=frame*Math.min(.999,Math.max(0,Number(init.get('at'))||0))
if(/^[01]$/.test(init.get('tlb')))openingChoice=+init.get('tlb')
if(/^[01]$/.test(init.get('first')))firstMagic=+init.get('first')
const partyKey='omega-party-v2'
const isCrew=code=>typeof code==='string'&&/^[0-3]{2}$/.test(code)&&code[0]!==code[1]
function saveParty(){
 try{localStorage.setItem(partyKey,JSON.stringify({jobs:jobPair.join(''),rays:rayChoice()}))}catch{}
}
function setParty(code,choice){
 if(!isCrew(code))return
 jobPair=code.split('').map(Number)
 chosenRounds=rayChoice(jobPair,choice||'')
}
// Read jobs from legacy links without carrying over a strategy-specific setting.
const legacyJobs=/^[012][0-3]{2}$/.test(init.get('axis'))?init.get('axis').slice(-2):init.get('jp')==='1'?'23':''
let savedCrew=null
try{savedCrew=JSON.parse(localStorage.getItem(partyKey))}catch{}
const linkCrew=[init.get('jobs'),legacyJobs].find(isCrew)
setParty(linkCrew||savedCrew?.jobs,init.get('rays')||(!linkCrew&&savedCrew?.rays))
function tankQuery(){
 return method?(openingChoice<0?'':'&tlb='+openingChoice)+(firstMagic<0?'':'&first='+firstMagic):''
}
function partyQuery(){return '&jobs='+jobPair.join('')+'&rays='+rayChoice()}
function tankPanel(late){
 const src=link(['https://jp.finalfantasyxiv.com/lodestone/character/34120564/blog/5178791/','https://www.bilibili.com/video/BV1vz4y1B7xP/?p=4&t='+(late?1017:28),'https://ffxiv.tuufless.com/elemental/top/06_alpha_omega/'][method],['Lily Doll 巨集','莫古力 P6 解說','Tuufless P6'][method]+' ↗')
 const first=tankCast(method,true)
 const assignment=method?'<div class="caseBtns casters" data-case="'+(late?'magic':'memory')+'" role="group" aria-label="TLB3 分工">'+
  [method===1?'雙坦議定':'依職業順位','MT 先開','ST 先開'].map((label,j)=>'<button data-caster="'+(j-1)+'" aria-pressed="'+(j-1===tankCast(method,late))+'">'+label+'</button>').join('')+'</div>':''
 const desc=late?item.rows[1][method+1]:item.rows[0][method+1]
 const order=first===1?['ST','H1','MT','H2']:['MT','H1','ST','H2']
 const path=order.map(name=>'<b>'+name+'</b>').join('<i aria-hidden="true">→</i>')
 return '<section class="lbSchedule"><div class="tankTitle"><strong>LB3</strong>'+src+'</div>'+
  '<div class="lbPair"><div class="'+(late?'':'lbHere')+'"><span>開場</span><b>'+tankLabel(method)+'</b></div>'+
  '<div class="'+(late?'lbHere':'')+'"><span>魔數</span><div class="lbPath">'+path+'</div></div></div>'+
  assignment+'<p class="why">'+desc+'</p><p class="tankMuted why">開場在潛能量轉換前施放，不影響魔數分工。</p></section>'
}
// The P5 selection travels with the player and links straight to each cast.
const raySources={
 '0113':['https://note.com/lucky_godwit669/n/n535c2e52ae7e','戰騎・冷卻安排'],
 '0223':['https://jp.finalfantasyxiv.com/lodestone/character/38362597/blog/5312163/','戰暗・戰士筆記'],
 '0323':['https://www.bilibili.com/video/BV1Jm4y1J7Bq/?t=537','戰槍・戰士視角'],
 '1212':['https://note.com/holy_arnica7721/n/n601e31067391','騎暗・騎士筆記'],
 '1213':['https://www.bilibili.com/video/BV18z42187cz/?t=393','騎暗・白魔法師視角'],
 '1312':['https://note.com/jiojio1020/n/n315a268bdf1e','騎槍・減傷筆記'],
 '2323':['https://jp.finalfantasyxiv.com/lodestone/character/29354207/blog/5174745/','暗槍・絕槍筆記'],
 table:['https://ffxiv.tuufless.com/elemental/top/05_run_dynamis_delta/','職業與冷卻對照表'],
 timing:['https://www.bilibili.com/video/BV1vz4y1B7xP/?p=1&t=54','無敵與換坦輪次']
}
function rayConfig(){
 const choices=rayChoices()
 if(choices.length===1)return ''
 const buttons=choices.map(code=>'<button data-rounds="'+code+'" aria-pressed="'+(code===rayChoice())+'">'+rayTimingLabel(code)+'</button>').join('')
 return '<div class="rayAxes" role="group" aria-label="太陽射線無敵輪次">'+buttons+'</div>'
}
function rayPanel(id){
 const q=solarRound(id)
 const buttons=solarRounds().map((r,i)=>`<button data-ray-round="${i}" aria-pressed="${q.n===i}"><small><em>${i+1}</em><span class="rayWhen">${rayWhen[i]}</span></small><b>${r.summary}</b><span>${r.swap?roles[r.first]+' → '+roles[r.second]:r.skill}</span></button>`).join('')
 const [url,name]=raySources[pairCode(jobPair)+rayChoice()]||raySources[jobPair.includes(0)&&rayChoice()==='12'?'timing':'table']
 const note=jobPair.includes(1)?'<p class="earlyRay why">若前段擊殺較快，先確認第 1 組能否使用神聖領域。</p>':''
 const targets='第一擊 '+roles[q.first]+'　→　第二擊 '+roles[q.second]
 const jobs=jobPair.map((j,i)=>'<span><b>'+roles[i]+'</b> '+tankNames[j]+'</span>').join('')
 return '<section class="rayPanel">'+
  '<div class="tankTitle"><strong>太陽射線</strong><span>點選各組播放</span></div>'+
  '<div class="tankCrew">'+jobs+'</div>'+rayConfig()+
  '<div class="rayRounds" role="group" aria-label="播放各組太陽射線">'+buttons+'</div>'+
  '<div class="tankDetails"><b>'+rayWhen[q.n]+'　'+q.label+'</b><p>'+targets+'</p></div>'+note+
  '<div class="raySource">'+rayNote()+' '+link(url,name+' ↗')+'</div></section>'
}
function playRound(n){
 setPlaying(false);preserveBranch()
 const pose=timeMap(rayIds[n],solarHits[rayIds[n]][0]-5,true)
 enter(partAt(rayIds[n],pose))
 t=frame*pose
 rebuild();setPlaying(true);revealField()
}
function sync(){
 if(scrubbing)return
 const presets=data.filter(it=>it.variants&&!['party','knock','sigma','stower','panto'].includes(it.id)&&branch(it)).map(it=>it.id)
 const query=[
  'm='+item.id,'g='+method,'v='+variant,'mode='+mode,'step='+(step+1),
  marathon?'play=all':autoNext?'play=next':'',
  t<0?'pre='+(-t).toFixed(4):'',
  t-step*frame>.001&&t-step*frame<frame?'at='+Number((t/frame-step).toFixed(7)):'',
  presets.length?'cases='+presets.join('.'):'',
  sigmaM?'male='+sigmaMarks[sigmaM]:'',sigmaTip!==sigmaM?'tip='+sigmaMarks[sigmaTip]:'',
  pantoStart&&item.id!=='panto'?'fan='+pantoStart:'',
  rotation===-1?'spin=-1':'',weapon?'weapon='+weapon:'',stackCase?'stack='+stackCase:'',
  lbFrom?'':'from=mid',sigmaCross?'legs=cross':'',sigmaOrigin?'origin=far':'',
  follow>=0?'role='+roles[follow]:'',jpMonitorOrder!=='tdh'?'priority='+jpMonitorOrder:'',tvMirror?'tv=mirror':'',bowCase?'bow='+['','north','tank'][bowCase]:'',maleChoice?'p2='+maleCodes[maleChoice]:'',
  tvOwners.join('')!=='024'?'marked='+tvOwners.join(''):'',tvBlue!==3?'blueTV='+tvBlue:'',
  tvLeft!==tvDefault?'shoulders='+tvLeft:'',tvFocus>=0&&tvShows(item.id,step)?'screen='+tvFocus:'',
  omegaCode!==omegaKit.base?'omega='+omegaCode:''
 ]
 const hash='#'+query.filter(Boolean).join('&')+tankQuery()+partyQuery()
 if(location.hash!==hash)try{history.replaceState(null,'',hash)}catch{}
}
function initUI(){

 $$('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
 $('#phases').innerHTML=phases.map((p,i)=>`<button class="phase" aria-label="P${i+1} ${p}" data-p="${i+1}"><b>P${i+1}</b><span>${p}</span></button>`).join('')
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
// The maps of the other phases load ahead of time, the next phase first, so
// changing phase never shows a half loaded one. The images are kept, which
// keeps them decoded in memory as well.
const mapsReady=new Set(),mapLoads=new Map()
function loadMap(phase){
 if(!mapLoads.has(phase))mapLoads.set(phase,Promise.all(floorFiles(phase).map(src=>{
  const img=new Image()
  img.src=src
  return img.decode().then(()=>img)
 })).then(images=>{mapsReady.add(phase);return images},()=>{mapLoads.delete(phase)}))
 return mapLoads.get(phase)
}
// A map that is not here yet fades in once it is whole.
function showField(phase){
 if(currentFloor===phase)return
 makeField(phase)
 if(mapsReady.has(phase))return
 const plate=$('#ground').firstElementChild
 plate.classList.add('mapWait')
 loadMap(phase).then(()=>plate.classList.remove('mapWait'))
}
async function loadMapsAhead(){
 const tried=new Set()
 for(;;){
  const next=[0,1,2,3,4,5].map(n=>(item.p-1+n)%6+1).find(p=>!mapsReady.has(p)&&!tried.has(p))
  if(!next)return
  tried.add(next)
  await loadMap(next)
 }
}
function rebuild(){
 const keepMechFocus=mechRow.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')
 showField(item.p)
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
const psDistance=()=>item.id==='party'?!variant:!!variant
const crossTitles=['站十字，確認要不要換位','照王的電視偏開']
const stepTitle=(it,i)=>it.id==='tv'&&crossTV(method)&&crossTitles[i]||it.steps[i][0]
function stepNote(i){
 const text=pick(item.steps[i][1])
 if(rayAtStep(item.id,i)&&!(item.id==='ray'&&i===2)){
  const r=solarRound(item.id)
  if(item.id==='ray'&&i===1)return roles[r.second]+' 接第二擊，'+(r.swap?'原一仇保持距離。':'同一坦的無敵仍須有效。')+'第二擊沒有讀條。'
  return (item.id==='ray'?'':text)+solarAdvice(item.id)
 }
 if(item.id==='limit'&&!i)return text+'由 '+roles[maleTank()]+' 負責 M。'
 if(item.id==='limit'&&i===3)return text.replace('圖例為 MT','圖例為 '+roles[shieldTank])
 if(item.id==='sigma')return (i===0?'以 M 為相對北方，畫面上方固定是 A。'+p5Assignments.sworld[method].rules[0]+'。':'')+text
 if(item.id==='panto'&&!i)return text+' 斜向時，兩組各站在安區中央。'
 if(item.id==='tv'&&crossTV(method)&&i<3)return [
  '坦補站北與東，輸出站西與南，坦克近戰在內圈。各看自己這組四人，把全隊調整成橫軸兩台、直軸一台。搭檔是 MT 和 ST、H1 和 H2、D1 和 D2、D3 和 D4，每組最多換一對。只有一台且在直軸，和搭檔換到橫軸。兩台在同一軸，由 MT 和 ST 或 D1 和 D2 換。三台而直軸有兩台，由無點名和搭檔換。',
  '直軸四人往王照的反方向偏，小電視那位走得比其他三人更外側。橫軸無點名不動，小電視往自己要照的方向走一步。',
  '直軸小電視照王的反方向。橫軸西側照北、東側照南。同一側有兩台時，外側不變，內側照相反方向。面向王或背對王，就能照準北或南。'
 ][i]
 if(item.id==='tv'&&method===1&&tvMirror){
  if(i===1)return '鏡像換邊式跟著王的電視對調兩側。小電視 2、3 在安全側，無點名 2、3 在王照側。無點名 1、4 在目標圈上，5 貼場邊，三人都略偏安全側。2 靠場中，3 在最遠近戰距離。'
  if(i===2)return '小電視 1 站安全側北方，往外照小電視 2、3。2 照北，3 照南。王照無點名 2、3。'
 }
 if(item.id==='party'){
  if(i===2)return text+' 本圖為 '+weaponTypes[weapon]+'。'+weaponAdvice[weapon]
  if(i===3){
   const right=psDistance()?(method===2?'遠線右列只交換 ○ 和 □，排成 □ × △ ○。':'遠線右列整列反轉，排成 □ △ × ○。'):'中線兩列相同。'
   return text+' 左列固定 ○ × △ □。'+right+(psDistance()?'頭尾兩排貼近眼砲兩側，第二、三排往場邊拉。同圖兩人相距至少 35。':'同圖兩人保持 20～26 單位。')
  }
 }
 if(item.id==='knock'&&i===2)return text+(psDistance()?' 本例左組往 A，右組往 C。':' 本例左組往 A，右組往 D。')
 return text
}
const tvShows=(id,s)=>id==='tv'||(id==='dworld'||id==='oworld')&&s<2
function tvPicker(delta){
 const ids=delta?[tvBlue]:tvOwners
 const sides=ids.map(who=>'<button type="button" data-shoulder="'+who+'">'+roles[who]+' '+(tvSide(who)===3453?'左':'右')+'側 ⇄</button>').join('')
 const options=ids.map(who=>{
  const list=all.filter(i=>(!delta||i<4)&&(who===i||!ids.includes(i)))
  return `<label><span>${roles[who]}</span><select data-replace-tv="${who}" aria-label="將 ${roles[who]} 的小電視交給">${list.map(i=>`<option value="${i}"${who===i?' selected':''}>${roles[i]}</option>`).join('')}</select></label>`
 }).join('')
 return `<details class="tvPick"><summary>小電視點名與左右側</summary><div>${options}<button data-reset-tv>重設</button></div><div>${sides}</div></details>`
}
function changeTVs(button){
 const reset=button.dataset.resetTv!=null,delta=item.p===5
 const index=Number(button.dataset.replaceTv),next=Number(button.value)
 setPlaying(false)
 if(reset){
  if(delta)tvBlue=3
  else tvOwners=[0,2,4]
  tvLeft=tvDefault
 }else if(delta)tvBlue=next
 else tvOwners=tvOwners.map(i=>i===index?next:i).sort((a,b)=>a-b)
 tvFocus=-1
 refresh()
 const picker=$('#p2panel .tvPick')
 if(picker){
  picker.open=true
  picker.querySelector(reset?'[data-reset-tv]':'[data-replace-tv="'+next+'"]')?.focus({preventScroll:true})
 }
}
function tvPanel(id){
 const rows=tvPlan(id,method,variant)
 const omega=id==='oworld',delta=id==='dworld'
 const manual=delta?(tvBlue===2?'H1 同時中盾，單獨站在走廊邊緣，往南照。其餘三名藍線分攤。':roles[tvBlue]+' 的小電視朝南。H1 中盾離開，另三名藍線分攤。'):omega?'兩位兩層者站到電視側。這輪沒有人帶小電視。':crossTV(method)?'':'金色數字是小電視順位，白色數字是無標順位。'
 const body=rows.map(({owner,aim,face,status,targets},j)=>{
  const me=owner===follow&&follow>=0,main=owner===-1,name=main?'王電視':roles[owner],side=status===3452?'右':'左'
  const label=main?name:name+' '+side+'側小電視'
  const receiver=targets.map(i=>roles[i]).join('、')
  const hint='聚焦'+label+'，照'+tvDirection(aim)+'，命中'+receiver
  const direction=main&&delta?'—':tvDirection(face)
  const target=targets.map(i=>`<span class="${follow===i?'tracked':''}">${roles[i]}</span>`).join(' ')
  const sideKey='<span class="tvFixed">'+(main?'王電視':side+'側')+'</span>'
  return `<div class="tvLine${me?' tvMine':''}">${sideKey}<button data-isolate="${j}" aria-pressed="${tvFocus===j}" aria-label="${hint}" title="${hint}"><b>${main?'王':name}</b><span>${direction}</span><strong>${tvDirection(aim)}</strong><span>${target}</span></button></div>`
 }).join('')
 return `<div class="tvControl"><div class="tvTitle"><b>定位後的照向</b><button data-tvsnap>看判定</button><button data-isolate="-1" aria-pressed="${tvFocus<0}">全部</button></div>
 <div class="tvHead"><span>${omega?'來源':'小電視'}</span><div><span>角色</span><span>面向</span><span>照向</span><span>命中兩人</span></div></div>${body}
 <p class="why">${omega?'':`<strong>白箭頭</strong>指角色正面，`}<strong class="aqua">藍色電視</strong>朝照射方向。${manual}</p>
 ${!omega?'<p class="tvTip why">點表中角色查看單面範圍。</p>'+tvPicker(delta):' '}</div>`
}
function adjustTV(button){
 const x=button.dataset,id=item.id
 setPlaying(false)
 const atHit=x.tvsnap!=null,isolating=x.isolate!=null
 if(isolating)tvFocus=tvFocus===Number(x.isolate)?-1:Number(x.isolate)
 const at=timeMap(id,t/frame),hit=tvEnd(id)
 if(atHit)t=frame*timeMap(id,hit,true)
 else if(tvFocus>=0){
  if(!tvReady(id,at)||at>=hit+tvHold(id))t=frame*timeMap(id,hit-.6,true)
 }
 const previous=step
 paint(false)
 if(previous===step)writeExample()
 sideviews()
 sync()
 const target=atHit?'[data-tvsnap]':'[data-isolate="'+x.isolate+'"]'
 $(target)?.focus({preventScroll:true})
 if(window.innerWidth<=940&&$('#field').getBoundingClientRect().top<topBar.min)$('#workspace').scrollIntoView({block:'start'})
}
// Same assignments as the moving tokens and the three sheets.
const rankIcon=(src,alt,klass='')=>`<img width="27" height="27" class="${klass}" src="${fileAt(src)}" title="${alt}" alt="${alt}">`
const statusImage=n=>rankIcon(statusSrc(n),effectInfo[n][1],'statusMini')
function markPanel(){
 const {id}=item,k=method,first=id==='loop'||id==='panto'
 const activePanto=id==='panto',cue=activePanto?pantoStage(timeMap(id,t/frame)):2
 const pick=(i,content,note,style='')=>`<button type="button" class="markPick ${style}" data-trace="${i}" aria-pressed="${i===follow}" title="追蹤 ${roles[i]}"><span>${content}<b>${roles[i]}</b></span><small>${note}</small></button>`
 let body='',note='',label='',extra=''
 if(first){
  label=activePanto?'新麻將號碼':'麻將與接線輪次'
  const seats=activePanto?pantoTeams[0].map((_,j)=>pantoTeams.map(team=>team[j])):loopPairs
  body=seats.map(([a,b],j)=>{
   const n=j+1
   const job=activePanto?(step===n?'飛彈':step===(j+2)%4+1?'引光束':step?'分攤':''):(step===j?'踩塔':step===(j+2)%4?'接線':'')
   const rank=i=>`<button type="button" data-trace="${i}" aria-pressed="${i===follow}">${roles[i]}</button>`
   return `<div class="numPair"><div>${statusImage(numbers[j])}</div><span>${rank(a)}<i class="rankCmp" aria-label="優先於">&gt;</i>${rank(b)}</span>${job?'<small>'+job+'</small>':''}</div>`
  }).join('')
  note=activePanto&&!cue?'號碼會重新分配。第一對火扇出現前，先確認自己的號碼。':
   (activePanto?'第一對火扇決定分組，第二對才看得出轉向。':'從北順時針找塔和空位，兩者分開數。高順位取第一個，低順位取第二個。')
 }else{
  const plan=orderMarks(id,k,variant)
  if(!plan.length)return ''
  const sigma=id==='sworld',arms=id==='arms',last=id==='olast'
  label=arms?(k===1?'轉場手標':'同類排位'):k===2?'Tuufless 標記範例':sigma?'二傳分標':last?'四傳重新分標':'三傳分標'
  body=plan.map(({i,key,effect,number,note})=>{
   const icon=key?rankIcon(signFile(key),signName(key)):effect?statusImage(effect):'<i>無</i>'
   const desc=arms?(effect===3425?'紫':effect===3426?'白':'無')+'・'+note:effect?(effect===3442?'近':'遠')+'・'+note:note
   return pick(i,(number?statusImage(numbers[number-1]):'')+icon,desc)
  }).join('')
  if(arms){
   note=k===1?'紫圈標攻擊 1～4，從西經南往東。白圈標鎖鏈，沒點名標禁止，同號配一組。':'從左往右數，紫圈、白圈、無點名分開排。第 1 個白圈配第 1 個無點名，第 2 個也一樣。'
   extra=k===1?'鎖鏈 1 與禁止 1 在西北分攤，鎖鏈 2 與禁止 2 在東北分攤。':''
  }else if(id==='oworld'&&k===1){
   note='本例禁止 1、2 吃電視。鎖鏈 1 補右外，鎖鏈 2 補後右。'
  }
 }
 return `<section class="markPlan"><div class="markTitle"><b>${label}</b><button type="button" class="holdSigns" data-hold-signs>${first?"看號碼":id==="arms"&&k!==1?"看排位":"看分標"}</button></div><small class="markHint">本例分配・點職位追蹤</small><div class="markGrid" aria-label="本例分配，點職位追蹤">${body}</div>${note?'<p class="why">'+note+'</p>':''}${extra&&!mode?'<p class="markExtra">'+extra+'</p>':''}</section>`
}
// Follow the selected navigation tab. Its controls stay mounted as the
// playhead crosses substeps, including the joined PT and Sigma runs.
function arrangeCases(){
 const panel=$('#casePanel'),slot=$('#caseRows'),block=section()
 const key=[block.id,method,rotation,weapon,stackCase,omegaCode,sigmaCross,sigmaM,sigmaTip,bowCase,
  ...block.parts.map(p=>p.it).filter(it=>it.variants).map(branch)].join('/')
 if(slot.dataset.settings===key)return
 const row=(name,html)=>'<div class="caseRow"><div class="caseLead">'+name+'</div>'+html+'</div>'
 const options=(name,attr,labels,current,values=labels.map((_,i)=>i),extra='')=>row(name,
  '<div class="caseBtns '+extra+'" role="group" aria-label="'+name+'">'+labels.map((label,i)=>
  '<button type="button" data-'+attr+'="'+values[i]+'" aria-pressed="'+(values[i]===current)+'">'+label+'</button>').join('')+'</div>')
 const turnRow=(name,turn,current)=>row(name,'<select data-turn="'+turn+'" aria-label="'+name+'">'+
  [...sigmaMarks].map((m,i)=>'<option value="'+i+'"'+(i===current?' selected':'')+'>'+m+' '+sigmaDir(i)+'</option>').join('')+'</select>')
 const variantRow=(id,label)=>{
  const it=data.find(a=>a.id===id)
  return '<div data-case="'+id+'">'+options(label,'v',it.variants,branch(it))+'</div>'
 }
 let html=''
 switch(block.id){
 case 'panto':
  html=variantRow('panto','第一對火扇')+options('旋轉方向','spin',['順時針','逆時針'],rotation,[1,-1])
  break
 case 'party':
  html=variantRow('party','線距')+row('武器組合',weaponViews())+
   options('分攤標記','stack',['同側雙標','左右各一標'],stackCase,[0,2])
  break
 case 'limit':
  html=variantRow('limit','連線方向')+options('弓的直線','bow',bowCases,bowCase)
  break
 case 'tv':
  html=variantRow('tv','王電視')
  break
 case 'sigma':
  html=variantRow('stower','線距與塔')+turnRow('前段 M','male',sigmaM)+turnRow('塔尖','tip',sigmaTip)
  break
 case 'sworld':
  html=variantRow('sworld','旋轉方向')+
   options('F 招式','legs',['刀腳','普通腿・十字'],sigmaCross)
  break
 case 'omega':
 case 'oworld':
  html='<div class="omegaSettings">'+omegaKit.controls(omegaCode,block.id)+'</div>'
  break
 case 'arrow':
 case 'agun':
  html=variantRow(block.id,block.id==='arrow'?'第一輪':'第二輪')
  break
 case 'meteor':
  html=variantRow('meteor','核爆點名')
  break
 }
 panel.hidden=!html
 if(slot.dataset.block!==block.id)panel.open=false
 slot.dataset.block=block.id
 slot.innerHTML=html
 slot.dataset.settings=key
}
function setVariant(id,value){
 branches.set(id,value)
 if(id==='party'||id==='knock'){
  lbFrom=id==='party'?1-value:value
  branches.set('party',1-lbFrom)
  branches.set('knock',lbFrom)
 }
 if(id==='sigma'||id==='stower'){
  sigmaOrigin=value
  branches.set('sigma',value)
  branches.set('stower',value)
 }
 if(id==='panto')pantoStart=value
}
// Setting a later pattern must not seek to it or start playback.
function configureCase(b){
 const x=b.dataset,id=b.closest('[data-case]')?.dataset.case
 if(x.v!=null)setVariant(id,+x.v)
 else if(x.omega!=null)omegaCode=omegaKit.change(omegaCode,x.omega,x.value)
 else if(x.spin!=null)rotation=+x.spin
 else if(x.weapon!=null)weapon=+x.weapon
 else if(x.stack!=null)stackCase=+x.stack
 else if(x.legs!=null)sigmaCross=+x.legs
 else if(x.bow!=null)bowCase=+x.bow
 else if(x.tvLayout!=null)tvMirror=!!+x.tvLayout
 else if(x.priority!=null)jpMonitorOrder=x.priority
 else if(x.shoulder!=null)tvLeft^=1<<Number(x.shoulder)
 else if(x.caster!=null){
  if(id==='magic')firstMagic=+x.caster
  else openingChoice=+x.caster
 }else if(x.rounds!=null&&rayChoices().includes(x.rounds)){
  chosenRounds=x.rounds
  saveParty()
 }else if(x.resetTv!=null){changeTVs(b);return}
 else return
 const region=(['#caseRows','#guideStyle'].find(area=>b.closest(area))||'#p2panel')+' button'
 const index=$$(region).indexOf(b)
 variant=branch(item)
 tvFocus=-1
 refresh()
 $$(region)[index]?.focus({preventScroll:true})
}
// The opening auto-attacks have no guide of their own. Until the first round
// starts, the guide column already shows that round.
const guideParts=()=>section().parts.filter(p=>p.it.id!=='pull')
function explain(draw){
 if(item.id!=='pull')return draw()
 const shown=[item,step,variant]
 item=data.find(a=>a.id==='loop');step=variant=0
 try{draw()}finally{[item,step,variant]=shown}
}
function writeExample(){
 const wasOpen=$('#p2panel .tvPick')?.open
 explain(populateExample)
 if(wasOpen&&$('#p2panel .tvPick'))$('#p2panel .tvPick').open=true
 arrangeCases()
}

// The full guide opens with who goes first, or with everyone's own place. The
// text comes from the concise guide, which lists it below.
const leadRows={
 loop:['優先級'],panto:['優先級'],party:['排隊'],arms:['優先級'],tv:['優先級'],
 hw:['八方','起手站位'],kyrios:['西經南到東','六人站位','由西經南到東'],blue:['站位','左右列站位','由北到南'],rings:['站位','左右列站位','由北到南'],
 exa:['北起順時針','八方站位','北起順時針'],agun:['北起順時針','八方站位','北起順時針'],meteor:['北起順時針','八方站位','北起順時針']
}
function lineUp(){
 const id=item.id
 if(mode||!leadRows[id]||id==='party'&&step>1||id==='hw'&&step)return ''
 const [label,name='排隊優先順序',way='']=leadRows[id]
 const cross=id==='tv'&&crossTV(method)
 const value=(cross?tvCrossRows:brief[id]).find(row=>row[1]===(cross?'起手站位':label))[2]
 let text=id==='arms'&&method===1?'不排隊，看自己的狀態原地標記。':briefText(value,method,variant).replaceAll('→','&gt;')
 if(value===seats)text='西列 MT、D3、H1、D1<br>東列 ST、D4、H2、D2'
 if(follow>=0)text=text.replace(roles[follow],'<span class="tracked">$&</span>')
 const note=id==='tv'?(cross?'':method===2?'由北到南':'場標 4 往 3'):way
 return '<div class="lineUp"><b>'+(cross?'起手站位':name)+(id==='tv'&&!method?'・'+jpMonitorWays[jpMonitorOrder]:'')+'</b>'+(note?'<small>'+note+'</small>':'')+'<p>'+text+'</p></div>'
}
function populateExample(){
 renderExample()
 if(rayAtStep(item.id,step)||item.id==='olast'&&step===3)return
 const p=$('#p2panel')
 if(item.id==='tv'&&crossTV(method)){
  const {swaps,aim,flat}=crossPlan(variant)
  const list=ids=>ids.map(i=>'<span class="'+(follow===i?'tracked':'')+'">'+roles[i]+' 照'+tvCardinal(aim[i])+'</span>').join('　')
  p.insertAdjacentHTML('afterbegin','<div class="markPlan"><p><b>換位</b>　'+(swaps.map(pair=>pair.map(i=>'<span class="'+(follow===i?'tracked':'')+'">'+roles[i]+'</span>').join(' ⇄ ')).join('　')||'不用換')+'</p><p><b>橫軸電視</b>　'+list(tvOwners.filter(flat))+'</p><p><b>直軸電視</b>　'+list(tvOwners.filter(i=>!flat(i)))+'</p></div>')
 }else if(item.id==='tv'){
  const {marked,free}=tvProfile(method,variant)
  const note=fixedTV(method)?'<p><b>固定式</b>　小電視 2、3 固定西側，無點名 2、3 固定東側。'+(variant?'王照西側小電視，1 照東側無點名。':'王照東側無點名，1 照西側小電視。')+'</p>':''
  const list=team=>team.map((i,j)=>'<span class="'+(follow===i?'tracked':'')+'">'+(j+1)+' '+roles[i]+'</span>').join('　')
  p.insertAdjacentHTML('afterbegin','<div class="markPlan">'+note+(mode?'':'<p>小電視和無點名各自從頭數。'+(method===1?'不用手標。':'')+'</p>')+'<p><b>小電視</b>　'+list(marked)+'</p><p><b>無點名</b>　'+list(free)+'</p></div>')
 }
 p.insertAdjacentHTML('afterbegin',lineUp()+(item.id==='sworld'?sigmaChoices():'')+markPanel())
}


function renderExample(){
 const el=$('#p2panel')
 const active=item.id
 const cue=active==='panto'?pantoStage(timeMap('panto',t/frame)):2
 el.dataset.cue=cue
 if(rayAtStep(active,step)){el.innerHTML=rayPanel(active);return}
 if(active==='olast'&&step===3){el.innerHTML='';return}
 if(active==='memory'||active==='magic'){el.innerHTML=tankPanel(active==='magic');return}
 const tv=tvShows(active,step)?tvPanel(active):''
 if(tv&&active!=='oworld'){el.innerHTML=tv;return}
 if(active==='dive'){
  el.innerHTML='<p class="why"><b>近戰 LB3</b>　這是輸出安排。莫古力和 Tuufless 建議兩人輪流施放，Lily Doll 巨集未指定。示例依莫古力影片，實際看量表與隊伍分工。</p><div class="hwRef">'+link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=4&t=812','莫古力 13:32 ↗')+'　'+link(doc(6,'dive')+'#unlimited-wave-cannon--cosmo-dive','Tuufless 原文 ↗')+'</div>'
  return
 }
 if(active==='fire'){
  el.innerHTML='<div class="caseBtns rotate"><button data-instant="9.5">太陽射線讀條</button><button data-instant="14.1">查看雙坦紅圈</button></div>'+firewallTeams().map((ids,j)=>'<p class="why"><b>'+(j?'東側打 F':'西側打 M')+'</b>　'+ids.map(i=>roles[i]).join('、')+'</p>').join('')+
   '<p class="why">兩坦誰打 M 可在隊伍組成調整，其他人不變。雙坦在北，兩補留在南側，等死刑結束再排協同。</p>'
  return
 }
 if(active==='hw'){
  const pass=hwPass(step),part=hwPart(step),pairs=hwPairs(pass)
  const roundButtons=hwTimes.map((time,n)=>'<button data-instant="'+(time-7.35).toFixed(2)+'" aria-pressed="'+(step>0&&step<11&&pass===n)+'">第 '+(n+1)+' 輪</button>').join('')
  const pair=(ids,j)=>'<div><b>'+hwJobs[j]+'</b> '+ids.map(i=>'<span class="'+(follow===i?'tracked':'')+'">'+roles[i]+'</span>').join(' ')+'</div>'
  const detail=part===0?'讀條時先站八方。拿到狀態後維持散開，等塔出現再分路。':part===4?'大圈各自單吃。紅綠線在分攤側先靠攏，線生效就斷。分攤後藍線一起往場中，等易傷消失再向左右拉開，避開分攤塔主。':part===5?'四輪結束。集中補血，確認八人都有溢位免疫。':part===2?'分攤易傷消失再拉開藍線。'+hwHandover[method]:part===3?'破滅之印和易傷都消失，再靠近合斷紅綠線。遠離原塔主，避開舊毒爆炸。':hwTraffic
  const intent=follow<0?'選擇職位可追蹤隊員與下一輪分工。':roles[follow]+' 本輪'+hwJobs[pairs.findIndex(group=>group.includes(follow))]+(pass<3?'，下輪'+hwJobs[hwPairs(pass+1).findIndex(group=>group.includes(follow))]+'。':'。')
  const source=method===1?link('https://www.bilibili.com/video/BV1Fk4y1n7MD/?p=3&t=458','分路解說 07:38 ↗'):method===2?link(doc(3,'hw'),'Tuufless 步驟 2–11 ↗'):link('https://jp.finalfantasyxiv.com/lodestone/character/34120564/blog/5178791/','Lily Doll 巨集 ↗')
  el.innerHTML='<div class="caseBtns">'+roundButtons+'</div><p class="why"><b>'+(part===4?'末輪':part===5?'嚴重錯誤':part===2?'接毒':part===3?'避開舊毒':'走位')+'</b>　'+detail+'</p>'+(part===5?'':'<div class="hwPairs">'+pairs.map(pair).join('')+'</div><p class="hwHint">'+intent+'</p>')+'<div class="hwRef">'+source+(part<=1&&method!==1?'　'+link('https://note.com/jiojio1020/n/n315a268bdf1e#8cd670c7-a1b8-4f05-b2f7-908b589de362','じおじお・交會示例 ↗'):'')+'</div>'
  return
 }
 if(active==='loop'){
  if(!step){
   el.innerHTML='<p class="why"><b>南側集合</b>　3 號兩人一起往正前方攔線，看到兩條線都接到後才分開。其他人留在人群等接線完成。</p>'
   return
  }
  const take=carrier(step),previous=carrier(step-1)
  el.innerHTML='<p><b>本輪接線</b>　'+previous.map((i,j)=>roles[i]+' → '+roles[take[j]]).join('　／　')+'</p><p class="why">上一輪爆炸後，接手者切入線段，確認接到再向外拉。</p>'
  return
 }
 if(active==='omega'){
  const r=omegaActive()
  const explain=(a,n)=>'<p><b>第'+(n?'二':'一')+'組</b>　'+a.summary+'</p>'
  el.innerHTML=r.rounds.map(explain).join('')+'<p><b>'+r.shift+' 90°</b>　'+r.rounds.map(x=>x.note).join(' → ')+'</p>'
  return
 }
 if(active==='panto'){
  if(cue<2){
   el.innerHTML=!cue?'<p class="why"><b>先確認自己的號碼</b>　等待第一對火扇，現在還看不出轉向。</p>':'<p><b>第一對火扇</b>　高順位往'+fanTeamSide(variant,method,0)+'，低順位往'+fanTeamSide(variant,method,1)+'。等第二對出現再跟著轉。</p>'
   return
  }
  const row=(team,j)=>'<p><b>'+fanTeamSide(variant,method,j)+'組</b>　'+team.map((i,n)=>'<span class="'+(follow===i?'tracked':'')+'">'+(n+1)+' '+roles[i]+'</span>').join('　')+'</p>'
  el.innerHTML=pantoTeams.map(row).join('')+'<p class="why">黃圈鎖定腳下，退色後在原地爆炸。紅圈是飛彈，藍色直線由後方三人分攤。</p>'
  return
 }
 if(active==='sigma'){
  if(step===0){
   el.innerHTML='<p class="why"><b>雙手為南，M 為北</b>　'+(method===1?'全員先去北側，面朝北排成兩橫排，同圖形前後對齊。':method===0?'到北側 M 面前排兩列，同圖形左右對齊。':'留在兩臂之間，面北排兩列，同圖形左右對齊。')+'</p><p class="why"><b>'+(method===1?'左 → 右':'上 → 下')+'</b>　○　×　△　□</p><p class="why">等鋼鐵點名，再和同圖搭檔確認單標或雙標。</p>'
   return
  }
  const team=sigmaSpots(method),origin='A1B2C3D4'
  const list=[[2,3],[0,1],[4,5],[6,7]].map(([a,b],j)=>{
   const to=i=>'<span class="'+(i===follow?'tracked':'')+'">'+roles[i]+' '+rankIcon(waySrc(origin[team.indexOf(i)]),origin[team.indexOf(i)])+'</span>'
   return '<div><b style="color:'+symbolColor[psSymbols[j]]+'">'+psSymbols[j]+'</b> '+(j%2?'單標':'雙標')+to(a)+to(b)+'</div>'
  }).join('')
  el.innerHTML='<p class="why"><b>以 '+sigmaSpot(sigmaM)+' 的 M 為北</b>　'+(method===1?'從左往右':'從上往下')+'看 ○ × △ □。雙標單獨數，單標也單獨數。頭頂紅色倒錐是砲標。</p><div class="markPairList">'+list+'</div><p class="why">本例 ○ 是第一對雙標，△ 是第二對。× 是第一對單標，□ 是第二對。記自己腳下的地標，下一步用來找塔。</p>'
  return
 }
 if(active==='stower'){
  if(!step){el.innerHTML='<p class="why"><b>先記腳下地標</b>　等塔出現，再確認塔型和落點。</p>';return}
  const sign='A1B2C3D4',team=sigmaSpots(method)
  const labels=sigmaTowers(method,variant).map(([a,str])=>{
   const dir=sigmaDirs[a/22.5]
   const ids=[...str].map(c=>team[sign.indexOf(c)])
   return '<div class="'+(ids.includes(follow)?'me':'')+'"><span>'+dir+'</span><b>'+[...str].map(c=>rankIcon(waySrc(c),c)).join('')+'</b>'+ids.map(i=>roles[i]).join('、')+'</div>'
  })
  const rule=method===2?'以塔尖為北，用散開時實際站的地標認塔。':'順時針移 22.5°，跳過正外側的塔，選最近的一座。等距選雙人塔。'
  el.innerHTML='<p class="why"><b>塔尖 '+sigmaSpot(sigmaTip)+'・'+(sigmaM===sigmaTip?'朝 M':'背向 M')+'</b>　'+rule+'</p><div class="towerList">'+labels.join('')+'</div>'
  return
 }
 if(['dworld','sworld','oworld','olast'].includes(active)){
  const s={dworld:3,sworld:2,oworld:1,olast:1}[active]
  const pic=scenePose(active,s,method,variant,.67)
  const nearTip=active==='dworld'&&!method&&(step===2||step===3)?'<p><b>本例近傳</b>　H1 在 C 偏 3 號側，H2 在 C 偏 2 號側貼邊。</p>':''
  const chain=(label,far)=>worldHops(pic.P,pic.badges.indexOf(label),far).map(i=>'<span class="'+(i===follow?'tracked':'')+'">'+roles[i]+'</span>').join(' → ')
  el.innerHTML=tv+(active==='dworld'&&step===2?'<p class="why"><b>蟲砲 210°</b>　從蟲看向北方，左右各打 105°，眼睛兩旁都在範圍內。先走到斜邊外，再接世界。</p>':'')+nearTip+'<p><b>近世界</b>　'+chain('近',false)+'</p><p><b>遠世界</b>　'+chain('遠',true)+'</p><p class="why">以本例站位計算，每跳從剛受擊者重新判斷距離。'+(['oworld','olast'].includes(active)?jumpOrder:'')+'各圖沿用之前累積的層數。</p>'
  return
 }
 if(active==='limit'&&step===6){
  el.innerHTML='<p class="why"><b>'+p2Order+'</b></p>'
  return
 }
 if(!['knock','party','limit'].includes(active)){el.innerHTML='';return}
 const knock=active==='knock',far=psDistance()
 const plan=partyPlan(method,far),{rows,post}=plan
 const cols=(teams)=>teams.map((ids,j)=>`<div><strong>${j?'右':'左'}</strong>${ids.map(i=>`<span class="${i===follow?'me':''}">${roles[i]}<b style="color:${symbolColor[psSymbols[psDeal[i]]]}">${psSymbols[psDeal[i]]}</b></span>`).join('')}</div>`).join('')
 let summary='',list=''
 if(knock){
  summary=`<b>分攤示例</b>　${psNames(plan.targets)}。${swapHint(plan)}。`
  if(step>0&&step<4)summary=`<b>以中間的 M 為北</b>　左組往西，右組往${far?'東':'南'}。${swapHint(plan)}。`
  if(step<4)list=`<div class="psCols"><small>${!step?'眼砲時的站位　由上往下讀':'換組後的分攤名單'}</small>${cols(!step?rows:post)}</div>`
 }else if(active==='party'){
  if(step<2&&method===1)summary='<b>橫排示例</b>　ST 和 D2 同為 □。ST 順位較高去左組，D2 去右組。'
  if(step<2&&method!==1)summary='<b>兩列示例</b>　左列 H1、MT 同為 ○，右列 ST、D2 同為 □。MT 去右組，D2 去左組。'
  if(step===2){
   summary='<b>'+weaponTypes[weapon]+'</b>　'+weaponAdvice[weapon]
  }
  if(step>=3){
   summary=`<b>大眼作北</b>　${far?'遠線，頭尾靠直線外緣，中兩排貼場邊。搭檔相距至少 35。':method===1?'近線（中線），保持 20～26。':'中線，保持 20～26。'}`
   list=`<div class="psCols"><small>靠眼 → 遠離眼</small>${cols(rows)}</div>`
  }
 }else if(step<=2){
  const {angles}=limitPlan(method,variant)
  summary=`<b>${method===1?'A 側':'真南'}引弓</b>　MT 接${compassWord(angles[0])}，ST 接${compassWord(angles[1])}。${method===1?'不論順逆時針，MT 都拉到 A，ST 都拉到 C。':'取線後順時針轉到場邊。'}<br>${bowNote(method,variant)}`
 }
 if(active==='limit'){
  if(step===3||step===4)summary='<b>盾連擊S</b>　面向盾，'+(method===2?'本例':'')+'MT 左、ST 右。'+roles[shieldTank]+' 中盾，沿目標圈外側繞行。'+roles[1-shieldTank]+' 直接走到人群靠盾 M 側，和六人分攤能量投射。'
 }
 el.innerHTML=(summary?'<p>'+summary+'</p>':'')+list
}

const briefRows=({it,from,to})=>(it.id==='tv'&&crossTV(method)?tvCrossRows:brief[it.id]).filter(([steps])=>!steps||steps.some(n=>n>=from&&n<to))
// Priority and positions only. A row that belongs to a step jumps to it.
function briefPanel(){
 const listed=[]
 let first=0
 for(const p of guideParts()){
  for(const [steps,label,value] of briefRows(p)){
   const text=briefText(value,method,branch(p.it)).replaceAll('→','&gt;')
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
 return signGuideHTML(guideParts()[0].it.id,method)+(rows?'<div class="briefList">'+rows+'</div>':'')
}
function markBrief(step){
 for(const row of $$('#copy [data-steps]')){
  if(row.dataset.steps.split(' ').includes(String(step)))row.setAttribute('aria-current','step')
  else row.removeAttribute('aria-current')
 }
}
// One tab per distinct party assignment in the active pattern.
// Keep the source preference for the next mechanic and for recording links.
function methodGroups(){
 const id=item.id
 if(rayAtStep(id,step)||item.rows.every(r=>r.length===2)||id==='panto'&&variant!==1)return [[0,1,2]]
 if(id==='panto')return [[0],[1,2]]
 if(['arms','meteor'].includes(id)||['party','knock'].includes(id)&&!psDistance()||id==='limit'&&variant)return [[0,2],[1]]
 return [[0],[1],[2]]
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
 // Versions of the chosen guide. They are agreed on beforehand, so they stay
 // out of the panel for patterns the fight picks at random.
 const style=item.id==='tv'&&[
  ['電視打法','priority',Object.keys(jpMonitorWays),Object.values(jpMonitorWays),jpMonitorOrder],
  ['站法','tv-layout',['0','1'],['固定式','鏡像換邊式'],String(+tvMirror)]
 ][method]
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
 method=k;tvFocus=-1
 if(rayAtStep(item.id,step))t=frame*timeMap(item.id,solarHits[item.id][0]-5,true)
 else{
  if(item.id!=='pull'&&part!==guideParts()[0]){preserveBranch();enter(guideParts()[0])}
  t=startOf(part)
 }
 rebuild()
 setPlaying(true)
}
function sigmaChoices(){
 const labels=['刀腳','普通腿・十字']
 const pos=sigmaJobs(method,variant)
 const actor=job=>roles[worldOrder('sworld',method)[pos.indexOf(job)]]
 const route=variant?['東北','西北','東','西']:['西北','東北','西','東']
 const lane=(job,label)=>'<span class="'+(actor(job)===roles[follow]?'tracked':'')+'">'+actor(job)+' '+label+'</span>'
 const hands=lane('advance',route[0])+'、'+lane('back',route[1])
 const sides=method===2?lane('north','北外')+'、'+lane('south','南外')+'。'+lane('outside',route[3]+'外')+'、'+lane('second','往南四格'):lane('chase',route[2]+'外')+'、'+lane('outside',route[3]+'外')+'。'+lane('next','南外')+'、'+lane('last','南外')
 return '<p class="why"><b>'+labels[sigmaCross]+'</b>　'+(sigmaCross?'十字消失後再從斜外側起跑。':'尾砲轉開後進中線，避開左右兩側。')+'</p>'+
 '<p><b>引手</b>　'+hands+'。'+(method===0?'攻擊 1、2 固定左右。':'一人沿轉向走一個場標，另一人往反方向。')+'</p>'+
 '<p><b>外圈</b>　'+sides+'。</p><p><b>內圈</b>　'+lane('inner',route[3]+'內')+'、'+lane('centre','南內')+'。</p>'
}

function sprintNotes(){
 const who=run=>all.filter(i=>pantoRunner[i]===run).map(i=>roles[i]).join('、')
 return '<h3 class="how">'+icon('zap')+'疾跑走位</h3>'+
 '<p><b>疾跑組</b>（動畫示範 '+who('early')+'）　離隊前開疾跑，移動速度變成 1.3 倍。飛彈剩約 2 秒時，在王腳下靠自己隊伍的這一側放黃圈，離中心稍遠，圈才不會露到對面。接著跑到前方放飛彈，約 2 秒後在人群外側放下一圈，再回人群。外側那一圈放在目標圈外 3 公尺內，近戰全程都打得到王。4 號放完飛彈後沒有別的事，直接回場中。</p>'+
 '<p><b>詠唱疾跑組</b>（動畫示範 '+who('late')+'）　先留在人群裡詠唱，跟著放黃圈。飛彈剩約 2.4 秒、腳下的黃圈一出現就開疾跑，直線往前方的飛彈位衝，把下一個黃圈和飛彈都放在前面。中途不停留。</p>'
}

function refresh(){
 renderMethods()
 $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===mode))
 $('#copy').className=mode?'brief':''
 $('#strategyCard').classList.toggle('concise',!!mode)
 explain(()=>{$('#copy').innerHTML=mode?`<h3>${icon('zap')}優先級與站位</h3>${briefPanel()}`:`${signGuideHTML(guideParts()[0].it.id,method,true)}<h3>${icon('target')}機制說明</h3><p>${section().intro}</p><h3 class="how">${icon('route')}處理步驟</h3><div id="steps"></div>${item.id==='panto'?sprintNotes():''}`})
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
const wordsBeside={dworld:['先斷紅綠線'],stower:['找塔'],sworld:['世界位置']}
function wordedDifferences(part){
 const {it}=part
 const plain=text=>unmarked(text).replace(/（.*?）/g,'')
 const differ=values=>new Set(values.map(plain)).size>1
 let rows=briefRows(part)
  .map(([,label,value])=>[label,guides.map((_,k)=>briefText(value,k,branch(it)).replaceAll('→','&gt;'))]).filter(([,values])=>differ(values))
 if(!rows.length&&part.to-part.from===it.steps.length)rows=it.rows.filter(row=>row.length>2&&differ(row.slice(1))).map(([label,...values])=>[label,values])
 return positionShots(it.id).length?rows.filter(([label])=>wordsBeside[it.id]?.includes(label)):rows
}
// The positions that P6 repeats get a fold of their own above its mechanics.
const sharedFold={id:'shared',title:'八方散開與擋槍'}
const ownShots=({it:{id},from,to})=>positionShots(id).filter(([label,at])=>(!p6Users.includes(id)||label==='宇宙天箭・配對')&&partAt(id,timeMap(id,shotTime(at,0),true)).from===from)
// One table for the whole section, then its pictures.
function differences(block){
 if(block===sharedFold)return {rows:[],shots:p6Shared().map(shot=>['exa',shot])}
 return {rows:block.parts.flatMap(wordedDifferences),shots:block.parts.flatMap(p=>ownShots(p).map(shot=>[p.it.id,shot]))}
}
function shotPanels(id,[label,time,v,captions,part=id]){
 const groups=groupSame(shotKeys(id,captions))
 // Identical instructions share a panel. Where the sample pull assigned
 // different people, show the active guide's example.
 const panels=groups.map(({ids})=>{
  const value=captions[ids[0]]
  const k=ids.includes(method)?method:ids[0],name=methodName(ids)
  return '<button class="formation" data-side="'+k+'" data-frame-id="'+part+'" data-second="'+shotTime(time,k)+'" data-pattern="'+v+'" aria-label="查看 '+name+'　'+label+'">'+
   '<div class="formationInfo"><strong>'+name+'</strong><span>'+value+'</span></div>'+
   '<svg viewBox="-245 -245 490 490" role="img" aria-label="'+value+'"><use href="#floor"/>'+positionDiagram(part,time,k,v)+'</svg></button>'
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
 if(foldsFor!==here.id){foldsFor=here.id;openFolds.clear();openFolds.add(here.id);if(p6Users.includes(here.id))openFolds.add(sharedFold.id)}
 const list=[...(here.p===6?[sharedFold]:[]),...blocks].map(block=>{
  const title='<b>'+(block===sharedFold?'共通':pad(blocks.indexOf(block)+1))+'</b><span class="diffTitle">'+block.title+'</span>'
  const {rows,shots}=differences(block)
  if(!rows.length&&!shots.length)return '<div class="diffFold sameNotice'+(block===here?' current':'')+'">'+title+'<small>'+(p6Users.includes(block.id)?'站位見上方的共通圖':'三者攻略一樣')+'</small></div>'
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
 if(e.target.open&&!body.innerHTML)body.innerHTML=differenceBody([sharedFold,...blocksOfFight].find(b=>b.id===id))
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
function beatButtons(id,step,variant){
 const arrow=id==='arrow'||id==='agun'
 const events={
  pull:[...pullHits.map((sec,i)=>[sec,'普攻 '+(i+1)]),[11,'開始讀條'],[13.6,'MT 回人群'],[15,'讀條結束'],[20.5,'南側集合']],
  panto:[[71.3,'第一對火扇'],[75.38,'辨認轉向'],[77.31,'火炎放射']],
  kyrios:[[108,'第 1 擊＋直線'],[110.1,'第 2 擊'],[112.1,'第 3 擊'],[114.2,'第 4 擊'],[116.3,'第 5 擊'],[116.8,'第二批直線']],
  fire:[[3.4,'防禦程式讀條'],[6.4,'防禦程式生效'],[9.5,'太陽射線讀條'],[14.5,'讀條結束']],
  party:[[41.3,'武器'],[47.7,'個人圈'],[48,'眼砲']],
  knock:[[54.9,'擊退'],[55.6,'落地'],[59.1,'鋼鐵＋分攤']],
  limit:[[62.2,'雙體現身'],[67.68,'M 回到中央'],[77.4,'協作程式LB'],[95.6,'雙坦扇形'],[95.7,'弓箭'],[106.7,'盾擊'],[109.7,'三核爆'],[110,'分攤'],[118.8,'讀條結束'],[120.3,'宇宙記憶'],[121.2,p2Kill.M],[p2Finish.male,p2Kill.F],[p2Finish.female-1.5,'擊破前']],
  arms:[[14.3,'第 1 圈'],[16.4,'第 2 圈'],[18.4,'第 3 圈'],[20.4,'第 4 圈'],[22.4,'第 1 圈'],[24.5,'第 2 圈'],[26.4,'第一批拳頭'],[26.6,'第 3 圈'],[28.4,'白圈與紫圈'],[28.7,'第 4 圈'],[28.9,'第二批拳頭']],
  tv:[[161.4,'小電視點名'],[163.52,'出發'],[165.6,'轉身定位'],[166.75,'確認照向'],[171.4,'讀條結束'],[171.5,'電視命中']],
  blue:[[22.1,'八方直線'],[26.8,'直線再現'],[27,'四四分攤']],
  rings:[[29.5,'第 1 圈'],[31.6,'第 2 圈'],[32.3,'八方直線'],[33.7,'第 3 圈'],[35.8,'第 4 圈'],[37.1,'直線再現'],[37.3,'分攤'],[42.6,'八方直線'],[47.1,'第 1 圈'],[47.4,'直線再現'],[47.6,'分攤'],[49.3,'第 2 圈'],[51.4,'第 3 圈'],[53.5,'第 4 圈']],
  ray:[[18.6,'太陽射線讀條'],[23.6,'第一擊'],[26.8,'第二擊'],[40,'全體傷害']],
  delta:[[61.2,'長藍線斷'],[61.65,'長線組靠攏'],[63.2,'疊拳與眼砲'],[63.6,'電視點名'],[64.9,'短藍線斷'],[66.4,'拳頭爆炸']],
  dworld:[[100.2,'太陽射線讀條'],[105.2,'第一擊'],[108.5,'第二擊'],[68.5,'盾擊'],[71.1,'旋轉手起點'],[73,'旋轉手'],[73.6,'電視'],[74,'分攤']],
  sigma:[[124.8,'兩手定南'],[129.6,'圖形排隊'],[135.1,'鋼鐵點名'],[142.6,'八方站位'],[143.8,'手臂'],[144,'六條直線']],
  stower:[[146.7,'出塔'],[152.4,'擊退'],[153.1,'落地'],[156.4,'踩塔']],
  sworld:[[189.3,'太陽射線讀條'],[194.3,'第一擊'],[197.4,'第二擊'],[170.6,'旋轉開始'],[173.7,'F 判定'],[178.4,'尾砲末段']],
  oworld:[[235.8,'王電視出現']],
  omega:[[215.9,'第一組出現'],[219.9,'第二組出現'],[227.8,'擴散波動砲'],[228.8,'第一組武器'],[228.9,'第一輪判定'],[231.9,'換軸'],[232.7,'第二組武器'],[233,'第二輪判定']],
  memory:[[67.8,'宇宙記憶'],[72.8,'普攻 1'],[76,'普攻 2']],
  arrow:[[99.3,'宇宙龍炎'],[107,'普攻 1'],[110.2,'普攻 2']],
  exa:[[149.3,'普攻 1'],[152.5,'普攻 2'],[136,'第一批直線'],[138,'第二批直線'],[144.3,'分攤']],
  agun:[[183.2,'普攻 1'],[186.4,'普攻 2'],[169.9,'第一批直線'],[171.9,'第二批直線'],[178.2,'分攤']],
  dive:[[212.4,'宇宙龍炎'],[meleeExample[1][0],'近戰 LB3 示例 2'],[220.1,'普攻 1'],[223.2,'普攻 2']],
  meteor:[[231.6,'場中放圈'],[235.6,'中央判定'],[236.7,'第 1 批'],[237.7,'第 2 批'],[239.5,'法系 LB3'],[242.7,'第 3 批'],[243.7,'第 4 批'],[meteorClock.ranged,'遠敏 LB3'],[meteorClock.flare,'核爆點名'],[253.6,'五人集合'],[meteorClock.hit,'分攤＋核爆']],
  magic:[[266.7,'第一次命中'],[282.8,'第二次命中']],
  olast:[[271.8,'太陽射線讀條'],[276.8,'第一擊'],[279.9,'第二擊']]
 }[id]||[]
 if(id==='fire'||id==='tv')events.push(...normalSwings[id].map((sec,i)=>[sec,'普攻 '+(i+1)]))
 if(rayIds.includes(id)&&solarRound(id).swap)events.push([solarHits[id][0]-3.5,'讀條中挑釁'])
 if(arrow)events.push(...seq(variant?7:8).map(i=>[(id==='arrow'?84.2:160.7)+i*2,'天箭 '+(i+1)]))
 return events.sort((a,b)=>a[0]-b[0]).map(([time,desc])=>[timeMap(id,time+(solarHits[id]?0:.014),true)-step,desc]).filter(([f])=>f>=0&&f<1)
}
function moments(id,step,variant){
 if(id==='loop')return [[.025,step?'前一組持線':'南側集合'],[.16,step?'切入':'3 號往前'],[.24,'接到線'],[.67,'拉開'],[.83,'線爆炸']]
 if(id==='sworld'&&!step)return [[.001,'塔後'],[.19,'以 F 為北'],[.9,'起跑位']]
 if(id==='sworld'&&step===1)return [[170.6,'首發'],[173.709,'F 判定'],[176.2,'各自分流'],[178.43,'第 14 發'],[179.99,'就位']].map(([sec,label])=>[poseAt(id,1,sec),label])
 if(id==='arms'&&!step)return method===1?[[0,'確認狀態'],[.294,'各自標記'],[.94,'分頭就位']]:[[0,'同類比順位'],[.98,'分頭就位']]
 if(id==='olast'&&!step)return omegaBlasterMoments(method)
 if(id==='olast'&&step===3)return [[.001,'盲信'],[.27,'南側集合'],[.57,'擊退'],[.68,'落地'],[.85,'過場動畫']]
 if(id==='memory'&&!step)return [[0,'過場後起點'],[.16,'分頭就位'],[.35,'MT 拉正'],[.44,'開始讀條'],[.67,'宇宙記憶']]
 if(id==='panto'&&step){
  const n=(step-1)*3,impact=81.3+2*n
  const events=[]
  if(step!==1)events.push([pantoLock(n-2)+.02,'隨隊放圈'])
  events.push([pantoLock(n-1)+.02,step===1?'第一批地火':'內圈放圈'])
  if(n<=pantoLast)events.push([pantoLock(n)+.02,'前方放圈'])
  events.push([impact+.035,'飛彈＋光束'],[pantoLock(n-1)+3.19,step===4?'最後地火':'地火爆炸'])
  if(step===4)events.push([impact+1.57,'4 號回場中'])
  return events.map(([tm,label])=>[poseAt(id,step,tm),label])
 }
 if(id==='exa'&&step<=1||id==='dive'&&!step){
  const at=sec=>poseAt(id,step,firstBait(id)+sec+.06)
  const edge=step?[]:[[at(-5),'首道地火'],[at(-2),'四道地火']]
  if(id==='exa'&&!step)return edge
  return [...edge,...puddleTimes().map((v,n)=>[at(v),'第 '+(n+1)+' 圈']),[at(11.84),id==='exa'?'八方散開':'雙坦切入'],...(id==='dive'?[[poseAt(id,0,meleeExample[0][0]+.02),'近戰 LB3 示例 1']]:[])]
 }
 if(id==='limit'&&!step)return [[.13,'確認仇恨'],[.28,'M 坦拉中'],[.42,'雙體重合'],[.67,'集中引弓']]
 if(id==='limit'&&step===3)return [[.225,'沿外側移動'],[.55,'盾前分開'],[.671,'盾連擊S']]
 if(id==='limit'&&step===4)return [[.23,'外側繞行'],[.51,'七人集合'],[.68,'能量投射']]
 if(id==='limit'&&step===1)return [[87.48,'原持線者'],[88.25,'截線'],[89.8,'拉開'],[90.62,'弓箭鎖定']].map(([sec,label])=>[poseAt(id,step,sec),label])
 if(id==='olast'&&!step)return [[.06,'原持線者'],[.26,'截線'],[.66,'拉開'],[.82,'線爆炸']]
 if(id==='hw'){
  const part=hwPart(step)
  const {tower:T,expiry,contact,active,leave,local,remote,clear,go}=hwEvents(hwPass(step),method)
  const clicks=[
   [[41.35,'起手八方'],[42.38,'辨色'],[44.42,'散開等塔']],
   [hwPass(step)===1?[T-8.1,'大圈外、分攤內']:[Math.min(T-7.35,go-.6),'分路繞行'],[go+.05,'線組出圈'],[active,'線實體化'],[T+.07,'大圈與分攤']],
   [[T+.28,'等分攤易傷消失'],[leave,'藍線起步'],[remote.hit+.02,'藍線斷開'],[contact+.10,'接毒']],
   [[remote.clear+.02,'印與易傷消失'],[local.hit+.08,'紅綠線斷開'],[expiry,'舊毒爆炸'],[expiry+1.32,'換路']],
   [[T-6,'六人同側'],[local.hit+.08,'紅綠線斷開'],[T+.08,'三人分攤'],[T+.75,'藍線一起往中央'],[clear+.02,'分攤易傷消失'],[leave+.03,'向兩側拉開'],[remote.hit+.08,'藍線斷開'],[expiry,'舊毒爆炸']],
   [[150.1,'嚴重錯誤']]
  ][part]
  return clicks.map(([time,name])=>[poseAt(id,step,time),name])
 }
 if(id==='delta'&&step===1)return [[.05,'背後出拳'],[poseAt('delta',1,58.48),'六手轉向']]
 if(id==='dworld'&&step===2)return [[.01,'分攤後'],[.08,'蟲砲範圍'],[poseAt('dworld',2,77),'等魔法受傷加重消失'],[poseAt('dworld',2,79.2),'等破滅之印消失'],[poseAt('dworld',2,deltaClear+.1),'危險側靠近'],[poseAt('dworld',2,deltaFirst(method)+.01),'第一對合斷'],[poseAt('dworld',2,85.86),'一傳站位'],[.92,'蟲砲判定']]
 if(({dworld:3,sworld:2,oworld:1,olast:1})[id]===step)return [[.003,'起爆'],...(id==='oworld'?[[.18,'電視']]:[]),[.47,'第一跳'],[.75,'第二跳'],...(id==='dworld'?[[poseAt('dworld',3,92.5),'等魔法受傷加重消失'],[poseAt('dworld',3,deltaWorldClear+.01),'靠近斷線'],[poseAt('dworld',3,deltaSecond(method)+.03),'第二對合斷']]:[])]
 return beatButtons(id,step,variant)
}
// Keep one continuous time scale. Chapter names, cue dots, the popup
// and the native range input all use the same game-second offsets.
let landmarks=[],timelineKey='',currentCue,hoverFrame=0
function writeTimeline(){
 const {segments,end}=playTrack()
 const key=[method,crossTV(method),marathon,section().id,end,rayChoice(),omegaCode,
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
    marks.push({time,label:stepTitle(it,s),block,main:true})
    if(!marathon&&(n||s>from))tick(time,'stepTick')
    for(const [f,desc] of moments(it.id,s,branch(it))){
     const sec=at+localTime(it.id,s+f)-base
     marks.push({time:sec,label:desc,block})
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
 $('#title').textContent=(marathon?'P'+item.p+'　':'')+stepName(item,Math.max(0,step))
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
 if(['loop','panto'].includes(item.id))todo=todo.replace(/([1-4])\s*號/g,(_,n)=>statusIcon(numbers[n-1]))
 // A line that is too long breaks between the two parts first.
 line.innerHTML=[todo,tail].filter(Boolean).map(part=>'<span>'+part+'</span>').join('　')
}
// The steps of a section count on through all of its parts.
const guideSteps=()=>guideParts().flatMap(p=>seq(p.to-p.from).map(n=>[p,p.from+n]))
function writeSteps(){
 stageHeading()
 if(rayIds.includes(item.id))renderMethods()
 writeTimeline()
 writeExample()
 const marked=$('#copy .signGuide')
 if(marked){
  // The same chapter also includes Solar Ray and Blind Faith.
  marked.hidden=rayAtStep(item.id,step)||item.id==='olast'&&step===3
 }
 explain(()=>{
  const all=guideSteps(),now=Math.max(0,all.findIndex(([p,n])=>p===part&&n===step))
  $('#currentStep').innerHTML=`<b>${now+1} / ${all.length}</b><div><strong>${stepTitle(item,step)}</strong><p>${stepNote(step)}</p></div>`
  if(mode)markBrief(now)
  else $('#steps').innerHTML=all.map(([p,n],i)=>`<button class="step" data-step="${i}" ${i===now?'aria-current="step"':''}><b>${i+1}</b><span>${stepTitle(p.it,n)}${i===now?`<em>${stepNote(step)}</em>`:''}</span></button>`).join('')
 })
 $('#field').setAttribute('aria-label',section().title+'　'+methodName(activeGroup())+'　'+stepTitle(item,step))
 sync()
}
function paint(animate){
 const idx=Math.max(part.from,Math.min(Math.floor(t/frame+1e-9),part.to-1))
 const bridging=t<0
 const change=bridging!==$('#board').classList.contains('bridging')
 if(change)$('#board').classList.toggle('bridging',bridging)
 if(idx!==step||change){step=idx;writeSteps()}
 else if(item.id==='panto'&&+$('#p2panel').dataset.cue!==pantoStage(timeMap('panto',t/frame))){writeExample();sync()}
 updateClock()
 $('#transport [data-act=prev]').disabled=!canPrev();$('#transport [data-act=next]').disabled=!canNext()
 const skip=$('#skipCut'),phaseTime=timeMap(item.id,t/frame)
 const burn=item.id==='limit'&&phaseTime>=124.6&&phaseTime<p2Finish.female-1.5
 const film=item.id==='olast'&&phaseTime>=exitClock.cut
 skip.hidden=bridging||!(burn||film)
 if(skip.classList.contains('burnSkip')!==burn){
  skip.classList.toggle('burnSkip',burn)
  skip.textContent=burn?'跳至擊破前　›':'跳過過場　›'
 }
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
if(init.get('from')==='mid')lbFrom=0
const branches=new Map([['knock',lbFrom],['party',1-lbFrom],['sigma',sigmaOrigin],['stower',sigmaOrigin]])
for(const id of (init.get('cases')||'').split('.')){
 if(data.some(it=>it.id===id&&it.variants))setVariant(id,1)
}
if(/^[0-5]$/.test(init.get('fan')))setVariant('panto',+init.get('fan'))
if(!validVariant(item,init.get('v'))&&item.variants)variant=branches.get(item.id)??variant
function preserveBranch(){setVariant(item.id,variant)}
const branch=it=>branches.get(it.id)??(it.id==='knock'?1:['sigma','stower'].includes(it.id)?sigmaOrigin:0)
const section=()=>part.block
// Callers keep the pattern of the walkthrough they leave, and set the time.
function enter(next){part=next;item=next.it;variant=branch(item);tvFocus=-1}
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
 const state={off:'關閉',next:'往下播放',all:'P1-P6'}[now]
 $('#autoNext small').textContent=state
 $('#miniRun span').textContent={off:'連播',next:'往下',all:'P1-P6'}[now]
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
function bridgePicture(){
 const duration=prepTime[item.id],prev=precedingItem()
 const source=scenePose(prev.id,prev.steps.length-1,method,branch(prev),1)
 const dest=scenePose(item.id,0,method,variant,0)
 const progress=t+duration
 // Ω opens with the tank out in front of the seven, still taking hits. Walk
 // there directly and never fold into a stack of eight on the way.
 const goal=item.id==='omega'?autoIcons(dest,dest.P):dest.P
 const P=source.P.map((p,i)=>walk(p,goal[i],progress,0,duration))
 const groups=[],seen=new Set()
 for(let i=0;i<8;i++){
  if(seen.has(i))continue
  const ids=all.filter(n=>!seen.has(n)&&spanOf(P[i],P[n])<.05)
  if(ids.length>1){ids.forEach(n=>seen.add(n));groups.push([ids,ids.length+'人',cyan])}
 }
 return {mechanic:'bridge',next:item.id,clock:timing[item.id][0][1]+t,now:progress,step:0,k:method,v:variant,P,groups,badges:[],colors:[],bonds:[]}
}
let bridgeNote='準備就位'
function drawBridge(){
 const pic=bridgePicture(),now=timing[item.id][0][1]+t
 showDamage({mechanic:item.id,now,k:method,v:variant})
 const f=pic.now/prepTime[item.id]
 renderLayer($('#art'),bridgeTargets(precedingItem().id,item.id,f,method,variant,pic.P))
 renderLayer($('#team'),drawPartyMembers(pic,pic.P,true)+overheadCasts(item.id,now,method,variant))
 const phase=precedingItem().p!==item.p
 const label=item.id==='arms'&&pic.now<2?'F 擊破・準備 P3':(phase?'轉入 P'+item.p:'準備下一個機制')+'　'+Math.ceil(-t)+' 秒'
 bridgeNote=label;stageCaption()
 if(previousHUD){previousHUD='';$('#hud').textContent=''}
}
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
const direct={pull:[1,390],loop:[1,124],panto:[1,632],kyrios:[1,1155],fire:[2,25],party:[2,91],knock:[2,91],limit:[2,846],arms:[3,0],hw:[3,214],tv:[3,892],blue:[3,1327],rings:[3,1435],ray:[1,60],delta:[1,81],dworld:[1,435],sigma:[2,225],stower:[2,303],sworld:[2,735],omega:[3,140],oworld:[3,530],olast:[3,810],memory:[4,0],arrow:[4,170],exa:[4,170],agun:[4,170],dive:[4,812],meteor:[4,870],magic:[4,1030]}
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
 body=`<p>依 P1～P6 排列。點選小圖可以回到對應的動畫。</p><div class="posterList">
 <a class="posterLink" href="lily.html?${partyQuery().slice(1)}"><b>日野主流</b><small>アスト式電視　／　Σ 22.5°</small><i>→</i></a>
 <a class="posterLink" href="moogle.html?${partyQuery().slice(1)}"><b>莫古力</b><small>中國大陸　／　繁中整理</small><i>→</i></a>
 <a class="posterLink" href="tuufless.html?${partyQuery().slice(1)}"><b>Tuufless</b><small>Elemental　／　繁中整理</small><i>→</i></a>
 </div>`
 }else if(type==='sources'){
 title='攻略來源'
 let [part,sec]=direct[item.id]
 body=`<h3>P${item.p}　${item.title}</h3><p>以下比較依各作者公開的攻略版本整理。招募可能採混合解，進場前請核對隊伍巨集。</p>${item.p===2?'<p>P2 查閱位置　Lily Doll、Tuufless 的協作程式段落與莫古力的「索尼連線／射手天箭」。圖中配對、點名和方向為固定教學範例，用來比較同一局的不同處理方式。</p>':''}
 ${item.id==='loop'?'<h3>三份攻略如何描述北側</h3><p>Lily Doll 寫「北（11.5時）」，莫古力寫「從 A 點開始」，Tuufless 寫「CW from NW」。三者都是先看北側，再依東、南、西找塔與空位。莫古力的示範和 Tuufless 第 3 張步驟圖都把 A 偏西的塔分給高順位。</p>'+link('https://www.bilibili.com/video/BV1Fk4y1n7MD/?p=1&t=355','莫古力第一輪示範')+link('https://ffxiv.tuufless.com/images/ultimates/top/01/program_loop_03.jpg','Tuufless 第一輪站位'):''}
 ${item.p===2?'<h3>協作程式PT・遠線右列</h3><p>以大眼為北，日野主流與莫古力整列反轉，Tuufless 只對調 ○ 與 □。兩個分攤標記落在同側時，三家都由離眼較遠的人與同圖搭檔換組。</p>'+link('https://jp.finalfantasyxiv.com/lodestone/character/34120564/blog/5178791/','Lily Doll・【プレステ】')+link('https://www.bilibili.com/video/BV1Fk4y1n7MD/?p=2&t=466','莫古力・遠線散開 07:46')+link('https://www.bilibili.com/video/BV1Fk4y1n7MD/?p=2&t=583','莫古力・換組 09:43')+link('https://ffxiv.tuufless.com/elemental/top/02_omega_mf/#party-synergy','Tuufless・步驟 4、5'):''}
 <h3>站位原圖與分工</h3>
 <p>按原圖核對方位、分組和標點。原文未指定的距離與移動路線用示例呈現。P6 普攻示範 ST 站 2 號稍外，Lily Doll 巨集原文為東外。</p>
 ${link('https://fuucdayo.com/wp-content/uploads/2024/06/p2-12.jpg','日服圖解・盾前左右')}${link('https://fuucdayo.com/wp-content/uploads/2024/06/p3-4-1.jpg','日服圖解・交接位置')}${link('https://fuucdayo.com/wp-content/uploads/2024/06/p4.jpg','日服圖解・波動砲')}${link('https://fuucdayo.com/wp-content/uploads/2024/06/p5Siguma1.jpg','日服圖解・Σ 列隊')}
 ${link('https://www.bilibili.com/video/BV1Fk4y1n7MD/?p=3&t=530','莫古力・藍線與紅綠線')}${link('https://www.bilibili.com/video/BV1Fk4y1n7MD/?p=3&t=1360','莫古力・P4 場標')}${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=1&t=755','莫古力・世界易傷')}${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=1&t=995','莫古力・最後合斷')}
 ${link('https://ffxiv.tuufless.com/images/ultimates/top/05b/run_dynamis_sigma_01.jpg','Tuufless・Σ 列隊')}${link('https://ffxiv.tuufless.com/images/ultimates/top/05c/run_dynamis_omega_am1.jpg','Tuufless・電視照東')}${link('https://ffxiv.tuufless.com/images/ultimates/top/05c/run_dynamis_omega_am2.jpg','Tuufless・電視照西')}
 <h3>日野主流　日本野團</h3>
 ${link('https://jp.finalfantasyxiv.com/lodestone/character/34120564/blog/5178791/','Lily Doll（りりど）原巨集')}${link('https://fuucdayo.com/battle/3831/','ふうc 圖解')}
 <p>依招募的「りりど／検知アストTDH／デルタハムカツ／シグマ22.5」整理。未另指定的部分沿用原巨集。不同隊伍以當次招募為準。</p>
 <p>電視預設 TDH，可在攻略按鈕下方切換 HTDH 或十字式。HTDH 將 H1 移到最前，兩組重新計算順位，站位和照射規則相同。十字式不排順位，照各自的十字位置換位。Δ 採ハムカツ。Σ 採 りょんめ 排圖形，擊退塔改用 22.5° 法。</p>
 ${link('https://youtu.be/u8WJpR5TIak','Δ・ハムカツ原片')}${link('https://fuucdayo.com/wp-content/uploads/2024/06/p5delta6.jpg','Δ・內綠順時針移動')}${link('https://jp.finalfantasyxiv.com/lodestone/character/50244190/blog/5745542/','Σ・Itsumi Whiz 22.5° 法')}${link('https://jp.finalfantasyxiv.com/lodestone/character/28462615/blog/5223173/','Σ・Aikawa Kazuki 站位圖')}
 <h3>莫古力攻略組　中國大陸</h3>
 ${link('https://www.bilibili.com/opus/800287973844189204','修正版一圖流')}${link('https://docs.qq.com/doc/DSlBpR0JqSElVelhH','站位巨集')}${link('https://www.bilibili.com/video/'+(item.p<5?'BV1Fk4y1n7MD':'BV1vz4y1B7xP')+'/?p='+part+'&t='+sec,'相關影片段落')}
 <p>採攻略組公開圖解與站位巨集。全能之主示範飛彈在前，電視預設固定式，亦可切換鏡像換邊式。影片連結指向相關章節起點。</p>
 <h3>Tuufless　日服 Elemental 英語圈</h3>
 ${link(doc(item.p,item.id),'本階段逐步圖解')}${link('https://ffxiv.tuufless.com/elemental/top/','完整巨集與地標')}${link('https://ffxiv.tuufless.com/elemental/top/mitigation/','減傷範例')}
 <p>以 Elemental 公開解法為準。共通機制、時間限制與技能判定參照分段說明。未指定的職業與標記分配以示例呈現。</p>
 ${section().id==='sigma'?'<h3>Σ 塔尖與 M</h3><p>塔尖朝 M 或正對面。右下角可直接選中線、遠線、M 與塔尖。切換到不同軸線時，前段的手臂與散開也一起旋轉，地標維持原位。</p>'+link(doc(5,'sigma'),'Tuufless・擊退塔第 5 步')+link('https://www.icy-veins.com/ffxiv/the-omega-protocol-ultimate-phase-5-guide-sigma','Icy Veins・塔尖方向')+link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=2&t=1153','莫古力・M 在 1，遠線塔尖在 3')+link('https://www.bilibili.com/video/BV1bm4y117cr/?p=1&t=124','日服忍者・M 與中線塔尖同在 3'):''}
 ${item.id==='panto'?'<h3>全能之主的判定</h3><p>王面向 A 時，兩個扇形中心相隔 180°，起始軸每 30° 一種。先分組，第二對出現才判斷轉向。圖解採前飛彈、後分攤。飛彈與光束同時結算，戰鬥時間軸約為 81.3、87.3、93.3、99.3 秒。腳下圈比每次火扇早約 0.45 秒出現並鎖定，約 3 秒後在原地爆炸，也就是下一次火扇之後約 0.5 秒。動畫將轉向與交接分段示範。</p>'+link('https://ffxiv.tuufless.com/images/ultimates/top/01/pantokrator.gif','分步動圖')+link('https://github.com/OverlayPlugin/cactbot/blob/main/ui/raidboss/data/06-ew/ultimate/the_omega_protocol.txt','戰鬥時間軸'):''}
 <h3>日服野團影片能確認哪些做法</h3>
 <p>日服合集作者只錄到 P5，說明 Σ 除塔外採りょんめ，沒有交代塔的排法。P2 在南引弓符合主文。另一支忍者通關片在兩次波動砲往南 C 集合。這些做法相符，影片沒有附同場招募或完整巨集，無法認定整場都採 Lily Doll。</p>
 ${link('https://www.bilibili.com/video/BV1PvkdY1E9r/?p=5&t=222','合集 03:42　南引弓')}${link('https://www.bilibili.com/video/BV1bm4y117cr/?p=1&t=431','忍者 07:11　第一次分攤')}${link('https://www.bilibili.com/video/BV1bm4y117cr/?p=1&t=466','忍者 07:46　第二次分攤')}
 <p>${altDetail}影片作者列明 HTDH、縱兩列、アスト式電視、Σ りょんめ及最終ぬけまる，供核對共通判定。</p>
 ${link(nicoUrl,'Niconico　P1～P6 解說')}
 <h3>Tuufless　實戰影片與適用範圍</h3>
 <p>${gmtDetail}以下五段只能交叉核對 Δ 的共通判定和該視角的走位。</p>
 ${link(gmtUrl,'作者附錄 B　GMT')}${gmtClips.map(([nm,u])=>link(u,'Twitch　'+nm)).join('')}
 <p>作者另收錄八個職責的通關片。未能讀取這八支原片，亦無法確認來自同一場。</p>
 ${povCodes.map((c,i)=>link('https://www.youtube.com/live/'+c,roles[i]+' ↗')).join('')}
 <h3>P5 太陽射線與無敵分配</h3><p>六種職業搭配共用同一套排軸資料。切換攻略會保留雙坦職業與無敵輪次。實戰有不同排法，請先核對前段擊殺時間與後續冷卻。</p>${Object.values(raySources).map(([href,s])=>link(href,s)).join('')}${link('https://www.bilibili.com/video/BV1bm4y117cr/?p=1','暗槍・忍者視角')}${link('https://www.bilibili.com/video/BV1Yr421g74J/?t=558','暗槍・賢者視角')}${link('https://www.bilibili.com/video/BV15N411z7bf/?t=570','騎暗・騎士視角')}${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=2&t=10','騎暗・第二組換坦')}${link('https://github.com/alkalicell/omega-protocol-atlas/blob/main/POSITIONS.md#p5-四組太陽射線','各組合的實戰核對表')}
 <h3>P2 擊破雙體</h3><p>${p2GuardHint}</p>${link(doc(2,'limit'),'Tuufless・協作程式LB')}${link(nicoUrl+'?from=255','實戰示例・宇宙記憶後轉火')}${link('https://www.bilibili.com/video/BV1PvkdY1E9r/?p=5&t=242','另一場次・提早轉火')}
 <h3>Δ 一傳・日野主流</h3><p>以巨集的「ハロワ散開」為準。圖中依點名安排無世界的藍線兩人接近傳，職位隨點名改變。</p>${link('https://fuucdayo.com/wp-content/uploads/2024/06/p5delta7.jpg','ふうc・一傳站位圖')}${link('https://www.bilibili.com/video/BV1PvkdY1E9r/?p=5&t=605','日服實戰・近世界兩跳')}
 <h3>Hello, World・起手八方</h3><p>以下是各圖解的八方示例。先在王圈內散開，等塔出現再按本輪狀態分路。</p>
 ${link('https://fuucdayo.com/wp-content/uploads/2024/06/p3-2-1.jpg','日服圖解・八方')}${link('https://www.bilibili.com/video/BV1Fk4y1n7MD/?p=3&t=458','莫古力・起手與分路')}${link('https://ffxiv.tuufless.com/images/ultimates/top/03/hello_world_0_1.jpg','Tuufless・八方')}
 <h3>Hello, World・斷線</h3><p>前三輪先遠後近，第四輪先近後遠。圖中以莫古力的實戰節奏示範。斷線時看兩人距離，起步時間以易傷和破滅之印消失為準。</p>
 ${link('https://www.bilibili.com/video/BV1Fk4y1n7MD/?p=3&t=552','莫古力・斷線順序')}${link('https://www.bilibili.com/video/BV1Fk4y1n7MD/?p=3&t=727','第四輪・先合近線')}${link('https://www.bilibili.com/video/BV1Jm4y1J7Bq/?t=339','戰士視角・兩層狀態')}${link('https://www.bilibili.com/video/BV1PvkdY1E9r/?p=5&t=338','日服實戰・第一輪')}
 <h3>判定站位對照</h3>
 ${link('https://fuucdayo.com/wp-content/uploads/2024/06/p3-7-1.jpg','アスト式電視・TDH')}${link('https://jp.finalfantasyxiv.com/lodestone/character/26260906/blog/5187779/','電視・十字式')}${link('https://ffxiv.tuufless.com/images/ultimates/top/03/monitors_02b.jpg','Tuufless・電視照東')}
 ${link('https://fuucdayo.com/wp-content/uploads/2024/06/p5delta8.jpg','日服圖解・一傳後等易傷')}${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=1&t=997','莫古力・一傳後等易傷')}
 ${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=3&t=715','莫古力・三傳')}${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=3&t=843','莫古力・四傳')}
 ${link('https://ffxiv.tuufless.com/images/ultimates/top/05c/run_dynamis_omega_08.jpg','Tuufless・線炸')}${link('https://ffxiv.tuufless.com/images/ultimates/top/05c/run_dynamis_omega_09.jpg','Tuufless・四傳')}
 ${link('https://ffxiv.tuufless.com/images/ultimates/top/06/alpha_omega_1_10a.jpg','Tuufless・第一次龍炎')}${link('https://ffxiv.tuufless.com/images/ultimates/top/06/alpha_omega_2_6.jpg','Tuufless・第一次擋槍')}${link('https://ffxiv.tuufless.com/images/ultimates/top/06/alpha_omega_3_11.jpg','Tuufless・第二次擋槍')}
 <h3>Δ 一傳與斷線</h3>${link('https://www.bilibili.com/video/BV1Jm4y1J7Bq/?p=1&t=593','戰士視角・破滅之印：貳與魔法受傷加重')}${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=1&t=890','莫古力・安全側留在斜標')}${link(doc(5,'delta'),'Tuufless・斷線與接近世界（第 8 步）')}
 <h3>Δ 火箭飛拳</h3><p>藍線長短與換拳依各版圖解。兩條紅綠線在同一側分兩列拉開。</p>${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=1&t=165','莫古力・開場分線')}${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=1&t=324','莫古力・短線平移')}${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=1&t=435','莫古力・長藍線斷後疊拳')}${link(doc(5,'delta'),'Tuufless・長短線與疊拳')}
 <h3>Ω M／F 連擊</h3><p>分別判讀 M 和 F 的武器。中央兩次擴散波動砲互換軸線。M 持劍、F 持杖時，三套攻略都站在 M 側遠點。</p>${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=3&t=82','莫古力・四種組合')}${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=3&t=879','莫古力・連續刀腳實例')}${link(doc(5,'omega'),'Tuufless・組合判讀')}
 <h3>頭頂點名</h3><p>分攤、擊退、玩家核爆與爆心使用 RaidPlan 圖示。金色與紅色倒錐採用 Tabler。圖示供辨識機制，出現與消失時間參照實戰影片。</p>${link('https://raidplan.io/','RaidPlan')}${link('https://tabler.io/icons/icon/cone-2-filled','Tabler・倒錐')}${link('credits.txt','素材來源及授權')}${link('https://www.bilibili.com/video/BV1PvkdY1E9r/?p=5&t=117','P1 波動砲P')}${link('https://www.nicovideo.jp/watch/sm42940584?from=183','P2 聚光燈')}${link('https://www.nicovideo.jp/watch/sm42940584?from=237','核爆')}${link('https://www.nicovideo.jp/watch/sm42940584?from=490','P4 分攤')}${link('https://www.nicovideo.jp/watch/sm42940584?from=664','P5 Σ 六人砲標')}
 <h3>協作程式LB 前的拉王</h3><p>擊退分攤後，原 M 坦拉回外圈的 M。F 已在場中。實戰範例採 MT 負責 M。</p>${link('https://www.bilibili.com/video/BV1Fk4y1n7MD/?p=2&t=770','莫古力・回中說明')}${link('https://www.bilibili.com/video/BV1PvkdY1E9r/?p=5&t=192','日服實戰・兩王重合')}
 <h3>攻擊與承傷對象</h3><p>招式下方會標出承傷對象。虛線在判定前一秒出現，命中時亮起一次，再逐漸淡出。依狀態點名時顯示麻將或狀態名。普攻命中者亮框。開啟「顯示傷害量」後，可在播放列下方查閱每人估值、最低需要減傷及來源，並調整血量與盾值。</p><p>M、F 同時出手時，會各自標出目標。P6 同時命中一仇和最遠者，各自波及周圍 5 公尺。時點參照減傷表與實戰掉血，實際出手會隨拉王距離和擊倒時間改變。P4 沒有獨立普攻。</p>${link('https://docs.google.com/spreadsheets/d/1G10SCv2lJ-42k0bnTduYnBRnOQ5pj9xLs-qMSqJBYb8/edit','Last Agous・各階段減傷表')}${link('https://www.bilibili.com/video/BV1Jm4y1J7Bq/?t=732','Ω 連擊・戰士視角')}
 <h3>開場普攻與轉向</h3><p>以莫古力把王拉到場中、面朝 A 的開場示範。Tuufless 也提到朝南或斜向的起手。此例循環程式前後分別畫出三次與兩次普攻。依開怪距離、第一仇恨的位置，初次受擊和轉向的時點可能不同。</p>${link('https://www.bilibili.com/video/BV1Fk4y1n7MD/?p=1&t=390','莫古力・開場拉正')}${link(doc(1,'loop'),'Tuufless・開場')}
 <h3>首領目標圈</h3><p>有缺口的一側為背面，正前方有三角記號。半徑依遊戲資料的模型半徑與縮放比計算。圖中朝向依示例站位，實戰以王的轉向為準。只標示當下可攻擊的本體。</p>${link('https://v2.xivapi.com/api/sheet/BNpcBase?rows=15708,15712,15713,15717,15720,15725&fields=IsOmnidirectional,Scale,ModelChara.Radius','本體模型與半徑')}${link('https://github.com/OverlayPlugin/cactbot/blob/main/ui/raidboss/data/06-ew/ultimate/the_omega_protocol.txt','本體出現與消失時間')}
 <h3>招式名稱語言</h3><p>頂欄可切換招式名稱。以遊戲的招式編號對照三種語言，中文採國服原名轉繁體。攻略內的簡稱、狀態名稱和職位維持原樣。一圖流也會使用所選的招式名稱。</p>${link('https://github.com/thewakingsands/ffxiv-datamining-cn/blob/master/Action.csv','中文招式資料表')}${link('https://github.com/xivapi/ffxiv-datamining/blob/master/csv/en/Action.csv','English')}${link('https://github.com/xivapi/ffxiv-datamining/blob/master/csv/ja/Action.csv','日本語')}
 <h3>敵人頭上讀條</h3><p>對照 ${link('https://www.bilibili.com/video/BV1PvkdY1E9r/?p=5&t=141','雙王太陽射線')} 與 ${link('https://www.nicovideo.jp/watch/sm42940584?from=249','雷射驟雨與宇宙記憶')}。金色細條表示詠唱進度。從讀完到實際命中可能有時間差。</p>
 <h3>戰鬥資料與狀態名稱</h3><p>技能與狀態名依國服遊戲資料表的編號轉為繁體，圖解另用電視、小電視、近世界等隊伍簡稱。公開機制紀錄用於交叉核對技能範圍、狀態編號與判定次序。動畫依公開戰鬥事件與機制間隔編排。合併段落共用計時。連播保留固定讀條、判定間隔和過場長度。各階段以轉階事件重新計時，省略因隊伍輸出而變動的壓血等待。段落間的移動為示意，影片未提供八人完整座標。</p>
 ${link('https://ff14.huijiwiki.com/wiki/欧米茄绝境验证战','灰機維基・副本條目')}${link('https://github.com/thewakingsands/ffxiv-datamining-cn/blob/master/Action.csv','中國服技能表')}${link('https://github.com/thewakingsands/ffxiv-datamining-cn/blob/master/Status.csv','中國服狀態表')}${link('https://github.com/awgil/ffxiv_bossmod/blob/master/BossMod.Ultimate/Endwalker/Ultimate/TOP/TOPEnums.cs','技能與狀態編號')}${link('https://github.com/OverlayPlugin/cactbot/blob/main/ui/raidboss/data/06-ew/ultimate/the_omega_protocol.txt','戰鬥時間軸')}
 <h3>分標實例</h3>
 ${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=3&t=672','莫古力・三傳電視順位 11:12')}${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=3&t=693','莫古力・傳遞順位 11:33')}${link('https://www.bilibili.com/video/BV1vz4y1B7xP/?p=3&t=764','莫古力・鎖鏈補位 12:44')}
 ${liveReference()}
 <h3>標記來源</h3><p>攻擊、鎖鏈、禁止採用遊戲標記圖示。麻將 Ⅰ～Ⅳ 沿用遊戲第一至第四目標的狀態圖示。職位右上角的麻將號碼方便追蹤初始分工，消除時間以遊戲狀態欄為準。角色分配只示範這一輪抽到的組合。</p>
 ${link('https://www.bilibili.com/opus/800287973844189204','莫古力原圖')}${link('https://ffxiv.gamerescape.com/wiki/Dictionary_of_Icons','Gamer Escape 圖示索引')}
 ${link('https://ffxiv.consolegameswiki.com/wiki/Signs','攻擊、鎖鏈、禁止原圖')}
 <h3>場地與圖示</h3><p>P3、P4 使用 Tuufless 相同場地的三張攻略圖，對齊未被隊員擋住的地板。</p>${link('https://ffxiv.tuufless.com/images/ultimates/top/03/transition_01.jpg','Tuufless・轉場 1')}${link('https://ffxiv.tuufless.com/images/ultimates/top/03/transition_03.jpg','Tuufless・轉場 3')}${link('https://ffxiv.tuufless.com/images/ultimates/top/03/hello_world_0_0a.jpg','Tuufless・Hello, World')}<p>場標取自遊戲圖示 061241～061248，隊員使用 062571～062574 方框。站位仍以隊內代號為準。</p>${link('https://v2.xivapi.com/api/asset?path=ui/icon/061000/061241_hr1.tex&format=png','場標 A')}${link('https://v2.xivapi.com/api/asset?path=ui/icon/062000/062571_hr1.tex&format=png','職能圖示')}<p>點戰術圖右上角「地標」可查空場圖、座標與實戰截圖。場底參照莫古力一圖流。紅綠線與藍線按實戰和攻略圖重繪。遮擋區以其他紋路拼接，角色移動與技能範圍為教學示例。狀態表按 XIVAPI 的狀態編號顯示圖示。實戰截圖與參照圖出自 Tuufless。</p><p>FINAL FANTASY XIV © SQUARE ENIX。圖解素材 © 莫古力攻略組、Nanjolno灰。</p>`
 }else{
 title='圖例與操作說明'
 body=`<h3>怎麼使用這張圖</h3><p>先挑階段和機制。按播放鍵右邊的「機制變化」，選擇會改變走位的情境。同一套攻略有不同打法時，在攻略按鈕下方切換，例如電視的 TDH、HTDH 和十字式。小電視點名、無敵輪次與 LB3 分工可在各招式說明內調整。點選步驟跳到該次判定，相同的處理方式合併顯示，切換解法時會從頭播放。空白鍵播放或暫停，鍵盤左右鍵逐步切換。手機可在圖上左右滑動換步。點選圖中的隊員，即可在三套攻略中追蹤同一人。再次點選可取消。</p>
 <p>「預設攻略」會儲存在此瀏覽器，開新機制時自動套用。分享連結優先顯示指定攻略。</p><p>「自動連播」有兩種播法。「以當下進度往下播放」會接著目前的進度播到後面的機制，「P1-P6完整播放」從頭播放全戰，可切換攻略或跳到指定階段。選「關閉自動連播」會保留當前進度，播完本機制就停止。放大戰術圖時，自動連播與傷害量的按鈕在播放列。單段的分隔線標示步驟，完整播放時則標出各機制與階段。拖曳時間軸或點選階段會停在選定位置。點時間旁的判定名稱，可從清單直接跳到截線、地火、飛彈與傳遞的時點。點名、轉向和塔位是範例，距離與時間以遊戲內判定為準。比較表按實際站位合併相同的示例，點選小圖可在主圖檢視。</p>
 <h3>機制標記</h3><div class="symbolNotes">${[['stack','分攤','朝內的金色箭頭。與同組隊員集合。'],['knock','擊退','箭頭從擊退來源向外。'],['player-prox','核爆點名','藍色箭頭跟著被點名的人。'],['area-prox','核爆結算','紅環從爆心擴散，僅表示命中瞬間。']].map(([key,name,hint])=>'<div><svg viewBox="-50 -50 100 100" aria-hidden="true">'+ffSign(key,O,92)+'</svg><div><b>'+name+'</b><small>'+hint+'</small></div></div>').join('')}</div><p>角色旁的小標籤表示本次分工。比較表與一圖流的循環程式圖示保留起手分組，供已消除號碼的玩家對照。戰術圖右上角列出本步判定與主要相關狀態，點選可核對編號與圖示。未列出所有同時存在的增減益。</p>
 <h3>玩家狀態表</h3>${statusTabs(item.p)}
 <h3>戰術圖例</h3><p>Ω 為王的中心。A 北、B 東、C 南、D 西，數字 1～4 從東北順時針起算。地標使用 Tuufless 座標，點頁尾的「地標」可檢查空場圖。需要轉向時，示例會標出新的參照方向。實戰請依出現位置整體旋轉站位，地標留在原位。</p>
 <p>預設以 1.5× 自動播放。點倍率後拖曳滑桿，1× 為實戰速度。時間軸採用遊戲內的秒數。</p><p>多重金環是塔，紫色連線是需要引開的攻擊。色帶代表作用範圍。電視的金色數字代表小電視順位，白色數字代表無標順位。白箭頭指角色正面，藍色電視朝照射方向。點藍色面板可查看這一面會照到哪兩人。P5 世界結算後的火焰圖示顯示潛能量層數。</p>
 <div class="strandLegend"><span>${strandPreview('local',68)}紅綠線・靠近斷線</span><span>${strandPreview('remote',68)}藍線・拉開斷線</span></div><p>先確認線已實體化，再按機制指定的順序與時機斷線。</p>
 <h3>標點與麻將</h3><p>頭標在職位正上方，麻將和其他狀態貼在職位右上角。攻擊、鎖鏈、禁止由隊伍分配，詳見動畫旁的本例分工。Tuufless 原圖的 △ 是近世界、＋ 是遠世界，動畫以狀態顯示。點分工表或圖中角色可追蹤該玩家，再點一次回到全隊。</p>${[['攻擊','a',6],['鎖鏈','b',3],['禁止','s',2]].map(([name,p,n])=>'<div class="rankOrder"><b>'+name+'</b>'+seq(n).map(i=>rankIcon(signFile(p+(i+1)),signName(p+(i+1)))).join('')+'</div>').join('')}<div class="rankOrder"><b>麻將</b>${numbers.map(statusImage).join('')}</div>
 <h3>隊伍用語</h3><p>散開就是各自離開，分攤則要一起承傷。踩塔是在圈裡等它結算。引導是站到指定位置讓攻擊朝你打。死刑是坦克重擊。</p><p>HTDH 的優先順序為 ${priority}。同組內才需要比較先後，順位靠前的人先取位置。</p>`
 }
 $('#modaltitle').textContent=title;$('#modalbody').innerHTML=body
 if(type==='posters'&&omegaCode!==omegaKit.base){
  for(const link of $$('.posterLink')){
   const url=new URL(link.href)
   url.searchParams.set('omega',omegaCode)
   link.href=url.href
  }
 }
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function action(a){
 switch(a){
 case 'skipCut':{
  if(item.id==='limit'&&step===6&&!$('#skipCut').hidden){
   positionAt(segment().end-1.5)
   if(!playing)setPlaying(true)
   break
  }
  if(item.id!=='olast'||timeMap('olast',t/frame)<exitClock.cut)break
  if(marathon){positionAt(segment().end);if(!playing)setPlaying(true)}
  else if(autoNext){continueToNext();setPlaying(true)}
  else {preserveBranch();enter(partAt('memory'));entryTrack=null;t=0;rebuild();setPlaying(true)}
  sync();break
 }
 case 'partySetup':openRoster();break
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
 if(b.closest('#caseRows,#guideStyle')||b.matches('[data-rounds],[data-caster],[data-shoulder],[data-reset-tv]')){configureCase(b);return}
 if(x.rayRound!=null){playRound(+x.rayRound);return}
 if(x.tvsnap!=null||x.isolate!=null){adjustTV(b);return}
 if(x.seek!=null){
  const menu=!!b.closest('#cueList')
  jumpOnTrack(Number(x.seek))
  if(menu)$('#cueButton').focus({preventScroll:true})
  return
 }
 if(x.p)choose(blocksOfFight.find(b=>b.p===+x.p))
 if(x.m){choose(blocksOfFight.find(b=>b.id===x.m));if(modal.open){modal.close();window.scrollTo(0,0)}}
 if(x.holdSigns!=null){
  if(item.id==='pull')seekStep(part.to)
  const pose={loop:.67,panto:.06,arms:.294,sworld:.93,oworld:.84,olast:.67}[item.id]
  setPlaying(false);t=pose*frame;paint(false);sync()
  if(window.innerWidth<=940)$('#workspace').scrollIntoView({block:'start'})
  return
 }
 if(x.trace!=null){const i=+x.trace;selectRole(follow===i?-1:i);$('#p2panel [data-trace="'+i+'"]').focus({preventScroll:true})}
 if(x.g!=null){changeMethod(+x.g);revealField();return}
 if(x.side!=null){inspectFormation(x);return}
 if(x.mode!=null){mode=+x.mode;refresh()}
 if(x.instant!=null){
  setPlaying(false)
  t=frame*timeMap(item.id,Number(x.instant),true)
  paint(false);sync()
  $('#p2panel [data-instant="'+x.instant+'"]')?.focus({preventScroll:true})
  if(window.innerWidth<=940)$('#workspace').scrollIntoView({block:'start'})
  return
 }
 if(x.step!=null)showStep(...guideSteps()[+x.step])
 if(x.neighbor){choose(blocksOfFight.find(b=>b.id===x.neighbor));$('#workspace').scrollIntoView({block:'start'})}
 if(x.effect)openModal('status',Number(x.effect))
 if(x.library)openModal('status',null,Number(x.library))
 if(x.act)action(x.act)
})
modal.addEventListener('click',e=>{if(e.target!==modal)return;const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()})
document.addEventListener('change',e=>{if(e.target.matches('[data-replace-tv]'))changeTVs(e.target)})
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
 const panel=e.target.closest('[data-monitor]')
 if(panel&&tvShows(item.id,step)&&Date.now()>swipedUntil){
  const j=tvPlan(item.id,method,variant).findIndex(r=>r.owner===Number(panel.dataset.monitor))
  const b=$('#p2panel [data-isolate="'+j+'"]')
  if(b){adjustTV(b);return}
 }
 const token=e.target.closest('[data-player],[data-ranked],[data-mark-for]')
 if(token&&Date.now()>swipedUntil)selectRole(+(token.dataset.player??token.dataset.ranked??token.dataset.markFor)===follow?-1:+(token.dataset.player??token.dataset.ranked??token.dataset.markFor))
})
preserveBranch()
if(!marathon&&Number(init.get('pre'))>0&&part===section().parts[0])entryTrack=withEntrance(section())
const damageKey='omega-damage-v1'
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
// A 180° flip keeps the other end of the axis fixed. Changing axes
// rotates the whole setup, preserving whether the apex faces M.
$('#caseRows').addEventListener('change',e=>{
 const turn=e.target.dataset.turn,n=Number(e.target.value)
 if(turn==='tip'){
  if(n%4!==sigmaM%4)sigmaM=(n+(sigmaM===sigmaTip?0:4))%8
  sigmaTip=n
 }else if(turn==='male'){
  if(n%4!==sigmaTip%4)sigmaTip=(n+(sigmaM===sigmaTip?0:4))%8
  sigmaM=n
 }else return
 refresh()
 $('#caseRows [data-turn="'+turn+'"]').focus({preventScroll:true})
})
initUI();setPlaying(true)

// The sheet edits a draft. Closing it with Esc, the close button, or a backdrop click discards it.
const rosterKey='omega-role-labels-v1'
const rosterHealers=['白魔法師','學者','占星術士','賢者']
const rosterDps=['武僧','龍騎士','忍者','武士','釤鐮客','蝰蛇劍士','吟遊詩人','機工士','舞者','黑魔法師','召喚師','赤魔法師','繪靈法師']
const rosterList=i=>i<2?rosterHealers:rosterDps
let rosterOther=Array(6).fill('')
try{
 const values=JSON.parse(localStorage.getItem(rosterKey))
 if(Array.isArray(values))rosterOther=rosterOther.map((_,i)=>rosterList(i).includes(values[i])?values[i]:'')
}catch{}
function openRoster(){
 const resume=playing
 setPlaying(false)
 const choices=(names,selected,zero=0)=>names.map((name,i)=>'<option value="'+(i+zero)+'"'+(selected===i+zero?' selected':'')+'>'+name+'</option>').join('')
 $('#modaltitle').textContent='隊伍組成'
 $('#modalbody').innerHTML='<form id="rosterForm">'+
  '<p>雙坦職業只影響 P5 太陽射線的無敵與仇恨順序。</p>'+
  '<fieldset><legend>雙坦職業</legend><div class="rosterGrid">'+jobPair.map((job,i)=>'<label>'+roles[i]+'<select data-roster-pair="shared" data-slot="'+i+'">'+choices(tankNames,job)+'</select></label>').join('')+'</div><div role="status" class="rosterStatus" id="crewNote"></div></fieldset>'+
  '<fieldset><legend>P2 MT 打 M 或 F</legend><select id="maleSelect" aria-label="P2 MT 打 M 或 F">'+choices(['MT 打 M，ST 打 F','ST 打 M，MT 打 F'],maleChoice)+'</select><div class="rosterStatus">只交換兩坦，其他人不變。H1、D1、D3 打 M，H2、D2、D4 打 F。各攻略沒有統一規定，進場前先行確認。</div></fieldset>'+
  '<details><summary>其他隊員職業 <small>選填</small></summary><p>職業設定會儲存在這台裝置，站位與分工維持原設定。</p><div class="rosterGrid">'+rosterOther.map((name,i)=>'<label>'+roles[i+2]+'<select data-other-slot="'+i+'">'+choices(['未指定',...rosterList(i)],rosterList(i).indexOf(name),-1)+'</select></label>').join('')+'</div></details>'+
  '<div class="rosterActions"><button type="button" data-act="close">取消</button><button type="submit">套用設定</button></div></form>'
 const form=$('#rosterForm')
 const slots=Array.from(form.querySelectorAll('[data-roster-pair]'))
 const readPair=()=>slots.map(el=>+el.value)
 let previous=jobPair.slice()
 const selection=()=>pairCode(readPair())===pairCode(jobPair)?rayChoice():''
 function notes(){
  $('#crewNote').textContent='太陽射線　'+raySummary(readPair(),selection())
 }
 form.onchange=e=>{
  if(!e.target.hasAttribute('data-roster-pair'))return
  const i=+e.target.dataset.slot
  if(slots[i].value===slots[1-i].value)slots[1-i].value=previous[i]
  previous=readPair()
  notes()
 }
 form.onsubmit=e=>{
  e.preventDefault()
  setParty(readPair().join(''),selection())
  saveParty()
  maleChoice=+$('#maleSelect').value
  try{localStorage.setItem(maleKey,maleCodes[maleChoice])}catch{}
  rosterOther=Array.from(form.querySelectorAll('[data-other-slot]'),(el,i)=>rosterList(i)[+el.value]||'')
  try{localStorage.setItem(rosterKey,JSON.stringify(rosterOther))}catch{}
  refresh();sync();modal.close()
 }
 notes()
 modal.addEventListener('close',()=>{if(resume&&!modal.open)setPlaying(true)},{once:true})
 modal.showModal()
 modal.scrollTop=0
}
loadMapsAhead()
