// Status ID → [name, icon, group, what it means].
const statuses={
 2661:['蒼天刻印',215446,'倒數結束時在腳下留下地雷，約 3 秒後爆炸。'],
 2662:['空間牢獄',215447,'移動變慢，走出圈外即死。'],
 2733:['動搖',215449,'受到的傷害增加 50%。'],
 562:['獵物',215026,'被彗星盯上，神聖隕星會連續落在腳下。'],
 3004:['第一目標',215401,'第一個處理。'],3005:['第二目標',215402,'第二個處理。'],3006:['第三目標',215403,'第三個處理。'],
 2755:['鎖定目標：黑暗高跳',215389,'塔生成在腳下。'],2756:['鎖定目標：黑暗破碎衝',215390,'塔生成在面前 14 米。'],2757:['鎖定目標：黑暗迴避跳躍',215391,'塔生成在背後 14 米。'],
 2775:['邪龍之爪',215734,'紅線。受到傷害時削弱左眼。'],2776:['邪龍之牙',215735,'藍線。受到傷害時恢復右眼。'],2777:['爪牙不變',215454,'紅藍不再互換。'],
 3131:['突刺耐性降低',215065,'再吃一次幻象衝會倒下。'],
 2833:['雷翼',215597,'倒數結束時對周圍造成雷屬性傷害。'],
 2976:['死亡宣告',215503,'倒數歸零時倒下，踩白圈可以解除。'],
 769:['烈焰鏈',215666,'被鎖鏈連住，要拉開才會斷。'],
 2896:['滅殺的誓言',215457,'持續扣血、補量降低。倒數結束時傳給一起分攤的人。'],2897:['滅殺的贖罪',215458,'已經接過，不能再接。'],
 3133:['灼傷',215979,'最大體力降低，受到的傷害增加。'],
 2758:['復仇之炎',215452,'紫色標記，倒數結束時各自分散。'],2759:['同歸於盡之炎',215453,'白色標記，倒數結束時兩人分攤。'],
 2898:['逐漸升溫',215459,'結束時變成熱病。要被冰打中才會抵銷。'],2899:['逐漸結冰',215238,'結束時被凍住。要被火打中才會抵銷。'],
 960:['熱病',215647,'一有動作就受到火屬性傷害。'],2658:['凍結',215637,'無法行動。']
}
const effectInfo=Object.fromEntries(Object.entries(statuses).map(([id,[name,,desc]])=>[id,[id,name,desc]]))
const statusSrc=id=>'reference/'+statuses[id][1]+'.png'

const statusIcon=id=>`<img class="effectIcon" src="${fileAt(statusSrc(id))}" width="24" height="32" alt="${statuses[id][0]}" title="${statuses[id][0]} · #${id}">`
const phaseStates=[[2661,2662,2733],[562],[3004,3005,3006,2755,2756,2757],[2775,2776,2777,3131,3133,2661,2662],[2833,2976,769],[2896,2897,2758,2759,2898,2899,960,2658],[]]
function statusEntry(id){
 const [name,icon,text]=statuses[id]
 return `<article class="statusEntry"><header>${statusIcon(id)}<strong>${name}</strong><span>減益</span></header><p>${text}</p><div class="statuslinks">${link('https://v2.xivapi.com/api/sheet/Status/'+id+'?fields=Name,Description,Icon,StatusCategory','#'+id+' · '+id.toString(16).toUpperCase())}${link('https://v2.xivapi.com/api/asset?path=ui/icon/'+Math.floor(icon/1000)+'000/'+icon+'_hr1.tex&format=png','查閱圖示 ↗')}</div></article>`
}
function statusTabs(phase){
 return '<div class="statusIndex" role="group" aria-label="各階段玩家狀態表">'+phases.map((_,i)=>'<button data-library="'+(i+1)+'" aria-pressed="'+(i+1===phase)+'">P'+(i+1)+'</button>').join('')+'</div>'
}
function statusLibrary(id,phase){
 const group=phaseStates[phase-1],list=id?[id,...group.filter(n=>n!==id)]:group
 return statusTabs(phase)+'<p>列出本階段會影響走位的玩家狀態。按編號查閱資料列，編號依序為十進位及十六進位。</p>'+
  (list.length?list.map(statusEntry).join(''):'<h3>光、暗耐性降低</h3><p>三劍一體會讓前面的坦克疊暗耐性降低、另一名坦克疊光耐性降低，最近的人兩種各一層並附加物理受傷加重。每多一層傷害增加約 1.5 萬，所以坦克每兩刀換位、其他六人輪流接刀。</p>')
}
function floorDetails(){
 const id=item.id,vault=markSetOf(id)==='vault',points=markSets[markSetOf(id)][method],[,,reach,round]=reachOf(id)
 return `<div class="mapLayout"><svg viewBox="-245 -245 490 490" aria-label="地標位置與空場圖"><use href="#floor"/></svg><div class="coords"><div>標點</div><div>X</div><div>Z</div>${points.map(([x,z],i)=>`<b style="color:${wayColors[i>>1]}"><img src="${fileAt(waySrc(markNames[i]))}" width="24" height="24" alt="">${markNames[i]}</b><div>${x}</div><div>${z}</div>`).join('')}</div></div>
 <p>場心 X 100、Z 100，北方 Z 較小。本場地是${round?'半徑 '+reach+' 米的圓形':'邊長 '+2*reach+' 米的正方形'}。MapID 788。</p>
 <p>絕龍詩要準備兩組場標：教皇廳用一組（P1 與拯救奧爾什方），騎神托爾丹之後用另一組。目前顯示${guides[method]}的${vault?'教皇廳':'P2 之後'}場標，切換攻略會跟著換。</p>
 <p>P2、P5、P7 的地板取自 Tuufless 攻略圖，P1 取自莫古力影片，去除圖上的站位後作為底圖。紅色大環是目標圈，缺口為背面，三角為正面。</p>
 ${link('https://ffxiv.tuufless.com/elemental/dsr/','Tuufless・地標資料 ↗')}${link(guideUrl[0],'日野主流・巨集與場標 ↗')}${link(guideUrl[1],'莫古力・攻略文件 ↗')}`
}

// What a hit is called and whom it takes. Repeats of a hit are written without
// a name of their own and keep the last one of the same shape.
const namedHits=new WeakMap()
function namesOf(s){
 if(!namedHits.has(s)){
  const last=new Map(),rows=[]
  for(const h of s.hits){
   const key=h.kind+JSON.stringify(h.area||'')+(h.color||'')
   if(h.d)last.set(key,h.d)
   const d=h.d||last.get(key)
   if(d&&!h.quiet)rows.push({h,d})
  }
  namedHits.set(s,rows)
 }
 return namedHits.get(s)
}
// Everything that should be dodged is marked with 99 or more in the scripts.
const isDodge=(h,[,amount])=>h.kind==='aoe'||amount>=99&&h.kind!=='bust'&&h.kind!=='raid'&&h.kind!=='tower'&&h.kind!=='near'
const damageDefaults={enabled:false,hp:58000,tankHP:93000,shield:0}
const damageOptions={...damageDefaults}
const damageNumber=n=>n.toLocaleString('en-US')
function damageProfile([skill,amount,role,note]){
 return {skill,damage:Math.round(amount*1000),tank:role==='T',note:note||''}
}
// One row per hit that somebody has to take, for the table under the player.
function damageOf({it}){
 const seen=new Set()
 return namesOf(sceneOf(it.id,method,branch(it))).filter(({h,d})=>!isDodge(h,d)).map(({d})=>damageProfile(d)).filter(e=>{
  const key=e.skill+e.damage+e.tank
  return !seen.has(key)&&seen.add(key)
 })
}
// Require at least one HP. Combine the effective reduction of all cooldowns
// first, then subtract the usable flat barrier once per damage window.
function damageFloor(event,options=damageOptions){
 const hp=event.tank?options.tankHP:options.hp
 const need=Math.max(0,event.damage-hp+1)
 const percent=points=>Math.ceil(1000*Math.max(0,points)/event.damage)/10
 return {total:percent(need),remaining:percent(need-options.shield)}
}
const cueLead=1,cueLifetime=2.4,cueFade=.9,cueFlash=.46
// Whom the hits of one skill at one time take, as one phrase.
function hitTarget(s,hits){
 const kinds=hits.map(({h,d})=>isDodge(h,d)?'躲開':h.kind==='gaze'?'背對':'')
 const taken=hits.filter((_,n)=>!kinds[n]).map(({h})=>h),says=[...new Set(kinds.filter(Boolean))]
 if(!taken.length)return {target:says.join('、'),who:[]}
 const met=new Set(taken.flatMap(h=>h.kind==='near'||h.kind==='raid'?all:struck(s,h).filter(i=>!isDown(s,i,h.t-.01))))
 const who=all.filter(i=>met.has(i)),every=test=>taken.every(test),{need}=taken[0]
 const how=every(h=>h.kind==='spread')&&who.length>1?'（分散）':need>1&&every(h=>h.kind==='stack'&&h.need===need)?'（'+need+' 人分攤）':''
 return {target:[who.length===8?'全體':who.map(i=>roles[i]).join('、'),...says].join('、')+how,who}
}
// Hits of one skill at one time share a line.
function damageRows(id,k,v,now){
 const s=sceneOf(id,k,v),waves=[],rows=[]
 for(const {h,d} of namesOf(s)){
  if(now<h.t-cueLead-1e-6||now>=h.t+cueLifetime-1e-6)continue
  const same=waves.find(w=>w.skill===d[0]&&Math.abs(w.at-h.t)<.16)
  if(same)same.hits.push({h,d})
  else waves.push({at:h.t,skill:d[0],hits:[{h,d}]})
 }
 for(const {at,skill,hits} of waves){
  const {target,who}=hitTarget(s,hits)
  // The next of a quick series takes over the line of the one before.
  const before=rows.findIndex(r=>r.skill===skill&&(r.target===target||r.who.some(i=>who.includes(i))))
  if(before>=0&&now>=at-.25)rows.splice(before,1)
  else if(before>=0)continue
  const taken=hits.find(({h,d})=>!isDodge(h,d)&&h.kind!=='gaze')
  rows.push({at,end:at+cueLifetime,skill,target,who,profile:taken?damageProfile(taken.d):null})
 }
 return rows
}
function cueState(now,at,end){
 const age=now-at,left=end-now
 if(age<-1e-6)return {state:'pending',flash:0,alpha:1}
 if(age<cueFlash)return {state:'impact',flash:Math.min(1,1-age/cueFlash),alpha:1}
 if(left<cueFade)return {state:'fading',flash:0,alpha:Math.max(0,left/cueFade)}
 return {state:'',flash:0,alpha:1}
}
function damageMarkup(rows){
 return rows.map(({at,end,skill,target,profile})=>{
  let amount=''
  if(damageOptions.enabled&&profile){
   const {total,remaining}=damageFloor(profile)
   amount='<small>約 '+damageNumber(profile.damage)+' · 最低需要減傷 '+total+'%'+(damageOptions.shield?' · 扣盾後需 '+remaining+'%':'')+'</small>'
  }
  return '<div class="incoming" data-hit="'+at+'" data-end="'+end+'"><span><b>'+skill+'</b> → <strong data-victim>'+target+'</strong></span>'+amount+'</div>'
 }).join('')
}
// `previous` keeps the last hits of the mechanic before on screen for a moment.
function showDamage(id,k,v,now,previous){
 const rows=damageRows(id,k,v,now)
 if(previous)for(const e of damageRows(previous.id,k,previous.v,now))if(e.at<=now&&!rows.some(r=>r.skill===e.skill))rows.unshift(e)
 const box=$('#autoTarget'),html=damageMarkup(rows.sort((a,b)=>a.at-b.at).slice(0,4))
 if(box.hitMarkup!==html){
  box.hitMarkup=html
  box.innerHTML=html
  box.cueNodes=box.querySelectorAll?.('[data-hit]')
 }
 // No timers: pause, rewind and speed changes all seek the same single pulse.
 for(const el of box.cueNodes||[]){
  const {state,flash,alpha}=cueState(now,+el.dataset.hit,+el.dataset.end)
  if(el.cueState!==state){
   if(el.cueState)el.classList.remove(el.cueState)
   if(state)el.classList.add(state)
   el.cueState=state
  }
  el.style.setProperty('--alpha',alpha.toFixed(3))
  el.style.setProperty('--flash',flash.toFixed(3))
 }
}
let previousHUD='',stageNote={say:'',tail:''}
// The marks between clauses are where a long label may break.
const words=name=>'<b class="words">'+name.replace(/ ?・ ?|，|　/g,'<b class="cut">$&</b>')+'</b>'
function writeHUD(s,now){
 const live=rows=>rows.filter(([from,to])=>now>=from-1e-6&&now<to-1e-6)
 stageNote={say:live(s.says).at(-1)?.[2]||'',tail:''}
 const html=live(s.pills).map(([,,text,status,style])=>status?
  `<button class="${style}" data-effect="${status}" title="${statuses[status][0]}">${statusIcon(status)}${words(text)}</button>`:
  `<span class="${style}">${words(text)}</span>`).join('')
 if(html!==previousHUD){previousHUD=html;$('#hud').innerHTML=html}
}
function draw(id,step,k,v,f,previous){
 const pic=scenePose(id,step,k,v,f),{art,team}=drawPose(pic)
 renderLayer($('#art'),art)
 renderLayer($('#team'),team)
 writeHUD(pic.scene,pic.now)
 stageCaption()
 showDamage(id,k,v,pic.now,previous)
}
