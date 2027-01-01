// The statuses' library and the line of hits above the map. What each status
// means and how hard a skill hits stands in the site's effects.js.
// `damageDefaults` is null while a site has no numbers. It then has no switch.
const damageOptions={...damageDefaults}
const damageNumber=n=>n.toLocaleString('en-US')
// Require at least one HP. Combine the effective reduction of all cooldowns
// first, then subtract the usable flat barrier once per damage window.
function damageFloor(event,options=damageOptions){
 const hp=event.tank?options.tankHP:options.hp
 const need=Math.max(0,event.damage-hp+1)
 const percent=points=>Math.ceil(1000*Math.max(0,points)/event.damage)/10
 return {total:percent(need),remaining:percent(need-options.shield)}
}
// Presentation uses the same clock as the encounter. The default query
// still returns resolved hits only, not forecasts or lingering labels.
const cueLead=1,cueLifetime=2.4,cueAuto=1.95,cueFade=.9,cueFlash=.46
function cueState(now,at,end){
 const age=now-at,left=end-now
 if(age<-1e-6)return {state:'pending',flash:0,alpha:1}
 if(age<cueFlash)return {state:'impact',flash:Math.min(1,1-age/cueFlash),alpha:1}
 if(left<cueFade)return {state:'fading',flash:0,alpha:Math.max(0,left/cueFade)}
 return {state:'',flash:0,alpha:1}
}
function statusIcon(id,count=1){
 const title=effectInfo[id][1]+(stackStatus.includes(id)||count>1?' '+count+' 層':'')
 return `<img class="effectIcon" src="${fileAt(statusSrc(id,count))}" width="24" height="32" alt="${title}" title="${title} · #${id}">`
}
// The descriptions show the icon of a status in front of its name, once a line.
// Every full name counts that has one icon only. A site adds other words in
// `statusWords`, for the whole fight under `all` or for one mechanic under its
// ID: a status ID, a list of them, or null where the word means something else.
// The longest word wins. The texts themselves stay plain.
function statusWordsOf(id){
 const words={}
 for(const key of Object.keys(effectInfo)){
  const name=effectInfo[key][1],same=words[name]
  words[name]=same===undefined||same&&statusSrc(same)===statusSrc(key)?+key:null
 }
 return {...words,...statusWords.all,...statusWords[id]}
}
function withStatusIcons(text,id){
 // The local text editor needs its numbered texts in one piece.
 if(text!==unmarked(text))return text
 const words=statusWordsOf(id)
 const match=RegExp(Object.keys(words).sort((a,b)=>b.length-a.length).map(word=>word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g')
 return text.split('<br>').map(line=>{
  const shown=new Set()
  const drawn=line.replace(match,word=>{
   const icons=[words[word]??[]].flat().filter(key=>!shown.has(statusSrc(key)))
   icons.forEach(key=>shown.add(statusSrc(key)))
   // The word joiner keeps an icon on the line of its name.
   return icons.map(key=>`<img class="effectIcon" src="${fileAt(statusSrc(key))}" width="24" height="32" alt="" title="${effectInfo[key][1]}">\u2060`).join('')+word
  })
  return shown.size?'<span class="iconLine">'+drawn+'</span>':line
 }).join('<br>')
}
function statusTabs(phase){
 return '<div class="statusIndex" role="group" aria-label="各階段玩家狀態表">'+phases.map((_,n)=>n+1).map(i=>'<button data-library="'+i+'" aria-pressed="'+(i===phase)+'">P'+i+'</button>').join('')+'</div>'
}
function statusLibrary(id,phase){
 const group=phaseStates[phase-1]
 const list=id?[id,...group.filter(n=>n!==id)]:group
 return `${statusTabs(phase)}${libraryIntro(phase)}${list.length?list.map(statusEntry).join(''):libraryEmpty}`
}
// `unit` follows the amount, `label` names the series the reduction is for.
function amountText({profile,sequence},unit='',label=''){
 const {total,remaining}=damageFloor(sequence||profile)
 return '約 '+damageNumber(profile.damage)+unit+(label?' · '+label:'')+' · 最低需要減傷 '+total+'%'+(damageOptions.shield?' · 扣盾後需 '+remaining+'%':'')
}
function damageMarkup(rows){
 const clock=e=>e.end?' data-hit="'+e.at+'" data-end="'+e.end+'"':''
 return rows.map(row=>{
  const {skill,target,profile,chain}=row
  const to=target.replace(/([1-4])麻/g,(_,n)=>statusIcon(numbers[n-1]))
  const amount=damageOptions.enabled&&profile?'<small>'+amountNote(row,rows)+'</small>':''
  const compact=chain?.length>1
  const recipients=compact?chain.map(e=>'<strong data-victim'+clock(e)+'>'+e.target+'</strong>').join(' › '):'<strong data-victim>'+to+'</strong>'
  return '<div class="incoming'+(compact?' chain':'')+'"'+(compact?'':clock(row))+'><span><b>'+skill+'</b> → '+recipients+'</span>'+amount+'</div>'
 }).join('')
}
function showDamage(pic){
 let previous
 if(typeof segment==='function'&&(segment().n||entryTrack)){
  const prev=precedingItem()
  if(prev)previous={id:prev.id,p:prev.p,v:branch(prev)}
 }
 const box=$('#autoTarget'),html=damageMarkup(damageCues(pic,previous))
 if(box.hitMarkup!==html){
  box.hitMarkup=html
  box.innerHTML=html
  box.cueNodes=box.querySelectorAll?.('[data-hit]')
 }
 // No timers: pause, rewind and speed changes all seek the same single
 // pulse. Keep the nodes and localized names intact during the fade.
 for(const el of box.cueNodes||[]){
  const {state,flash,alpha}=cueState(pic.now,+el.dataset.hit,+el.dataset.end)
  if(el.cueState!==state){
   if(el.cueState)el.classList.remove(el.cueState)
   if(state)el.classList.add(state)
   el.cueState=state
  }
  el.style.setProperty('--alpha',alpha.toFixed(3))
  el.style.setProperty('--flash',flash.toFixed(3))
 }
}

let previousHUD=''
