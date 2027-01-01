const fs=require('node:fs')
// The words, the pictures and the sheets have to fit the scripts.
const fail=text=>problems.push(text)
const pairsIn=texts=>texts.flatMap((x,b)=>x===undefined?[]:[...Array(b).keys()].filter(a=>texts[a]!==undefined).map(a=>[a,b]))
const nameOf=k=>guides[k]||'method '+k
for(const id of [...ownSteps,...Object.keys(stepWords)])if(!data.some(it=>it.id===id))fail('brief.js: no mechanic '+id)
for(const id of ownSteps)if(!brief[id]?.some(([at])=>at&&!at.rule))fail(id+': in ownSteps without a row for a step')
for(const it of data){
 const {id}=it,[begin,end]=[timing[id][0][1],timing[id].at(-1)[1]]
 if(rowSteps[id]?.length!==it.rows.length)fail(id+': rowSteps does not match the rows')
 for(const at of rowSteps[id]||[])for(const n of at||[])if(!it.steps[n])fail(id+': row points at step '+n)
 for(const [,...texts] of it.rows)if(![1,guides.length].includes(texts.length))fail(id+': a row needs one text, or one for each guide')
 for(const [title,note] of it.steps)for(const text of [title,note].flat(2))if(typeof text!=='string')fail(id+': a step without words')
 for(const [title] of it.steps)if([title].flat(2).some(text=>!text))fail(id+': a step without a title')
 for(const [label,time,v,texts] of positionShots(id)){
  if(time<begin||time>end)fail(id+': picture outside the mechanic, '+label)
  if(texts.length<guides.length||v&&!it.variants?.[v])fail(id+': bad picture '+label)
  // Guides are grouped by their words, so other words need another picture.
  for(const [a,b] of pairsIn(texts))if(texts[a]!==texts[b]&&positionDiagram(id,time,a,v)===positionDiagram(id,time,b,v))fail(id+': '+label+' looks the same for '+nameOf(a)+' and '+nameOf(b))
 }
 for(const [,time,v,texts] of positionShots(id))for(const [a,b] of pairsIn(texts))if(texts[a]===texts[b]){
  const far=teamAt(sceneOf(id,a,v),time).map((p,i)=>[gapOf(p,placeAt(sceneOf(id,b,v),i,time)),i]).filter(([d])=>d>4)
  if(far.length)fail(id+': same words at '+time+' for '+nameOf(a)+' and '+nameOf(b)+', but '+far.map(([d,i])=>roles[i]+' '+d.toFixed(1)).join(' '))
 }
 for(const k of everyWay(id))for(const v of (it.variants||[0]).keys()){
  const s=sceneOf(id,k,v)
  for(const [,,,status] of s.pills)if(status&&!statuses[status])fail(id+': unknown status '+status)
  for(const m of s.marks)if(typeof m.icon==='number'&&!statuses[m.icon])fail(id+': unknown status '+m.icon)
  for(const m of s.marks)if(typeof m.icon==='number'&&m.label>1&&!fs.existsSync(siteFolder+statusSrc(m.icon,m.label)))fail(id+': missing picture of '+m.label+' stacks of status '+m.icon)
  // A countdown belongs to a status someone wears, and the icon goes at zero at the latest.
  for(const c of s.timers){
   const own=s.marks.filter(m=>m.i===c.i&&m.icon===c.icon&&m.from<c.to&&m.to>c.from),who=id+' '+nameOf(k)+': '+roles[c.i]+' '+(statuses[c.icon]?.[1]||c.icon)+' '
   if(typeof c.icon!=='number'||!(c.to-c.from>0))fail(who+'has a countdown without a status or without seconds')
   if(!own.length)fail(who+'counts down at '+c.from+' without an icon')
   if(s.timers.some(d=>d!==c&&d.i===c.i&&d.icon===c.icon&&d.from===c.from))fail(who+'counts down twice at '+c.from)
   // The number is a matter of the clock alone: whole seconds, never below one, gone at zero.
   const last=s.timers.filter(d=>d.i===c.i&&d.icon===c.icon&&d.from>c.from&&d.from<c.to+.5).length
   if(!last)for(const [t,n] of [[c.to-.01,1],[c.from+.01,Math.ceil(c.to-c.from-.01)],[c.to-1.5,c.to-c.from>1.5?2:null],[c.to+.51,0]])if(n!==null&&secondsLeft(s,c.i,c.icon,t)!==n)fail(who+'shows '+secondsLeft(s,c.i,c.icon,t)+' at '+t.toFixed(2)+', not '+n)
   for(const m of own)if(m.to>c.to+.5&&!s.timers.some(d=>d.i===c.i&&d.icon===c.icon&&d.from>c.from&&d.from<c.to+.5))fail(who+'is still shown '+(m.to-c.to).toFixed(1)+' s after zero at '+c.to.toFixed(1))
  }
  // Who is defeated falls within the picture, and does nothing afterwards.
  for(const f of Object.values(s.foes))if(f.fell!==undefined){
   const who=id+' '+nameOf(k)+': '+f.label+' ',drawn=t=>drawFoes(s,t).tokens.includes('data-fallen="'+f.key+'"')
   if(f.fell<begin||f.fell+fallTime>end)fail(who+'falls outside the mechanic')
   if(s.hits.some(h=>h.from===f.key&&h.t>f.fell))fail(who+'hits after the kill')
   if(drawCasts(id,s,f.fell+.02,v).includes('data-caster="'+f.label+'"'))fail(who+'casts after the kill')
   if(drawn(f.fell-.02)||!drawn(f.fell+.02)||drawn(f.fell+fallTime+.01))fail(who+'does not fall at '+f.fell)
  }
  // Comets that follow someone may only reach the ones they follow.
  for(const h of s.hits)if(h.free&&h.on!==undefined)for(const i of struck(s,h))if(!list(h.on).includes(i))fail(id+' '+nameOf(k)+': '+roles[i]+' stands in a hit meant for others at '+h.t.toFixed(1))
  if(!damageDefaults&&s.hits.some(h=>h.d?.[1]&&!isDodge(h,h.d)))fail(id+': has damage numbers, but damageDefaults is null')
  for(const {t,d,kind} of s.hits)if(d&&kind!=='auto'&&(t<begin-1e-6||t>end+1e-6))fail(id+': hit outside the mechanic, '+d[0])
  for(let t=begin;t<=end;t+=.1){
   const [,,reach,round]=reachOf(id)
   teamAt(s,t).forEach((p,i)=>{if((round?Math.hypot(...p):Math.max(...p.map(Math.abs)))>reach+.01&&!isDown(s,i,t))fail(id+' '+nameOf(k)+': '+roles[i]+' is outside at '+t.toFixed(1))})
  }
 }
}
// Within a phase nobody jumps: every mechanic starts where the last one ended,
// whichever variants the viewer picked, and every hit still finds the same people.
{
 const pick={},branches=it=>[...(it.variants||[0]).keys()]
 shownVariant=it=>pick[it.id]||0
 for(const b of data){
  const a=mechanicBefore(b.id)
  if(!a)continue
  const end=timing[a.id].at(-1)[1]
  for(const k of new Set([...everyWay(a.id),...everyWay(b.id)]))for(const w of branches(b)){
   let usual
   for(const v of branches(a)){
    pick[a.id]=v
    const last=sceneOf(a.id,k,v),s=sceneOf(b.id,k,w),name=a.id+' to '+b.id+' '+nameOf(k)+' '+v+w+': '
    drawnTeam(last,end-.001).forEach((p,i)=>{if(spanOf(p,drawnAt(s,i,end))>2)fail(name+roles[i]+' jumps')})
    s.segments.forEach((list,i)=>list.forEach(({t0,p0,t1,p1,push})=>{if(!push&&gapOf(p0,p1)>.4&&gapOf(p0,p1)/(t1-t0)>runSpeed*1.3+.05)fail(name+roles[i]+' runs too fast at '+t0)}))
    const got=s.hits.filter(h=>h.area&&!h.free&&h.kind!=='near').map(h=>h.t+' '+(h.d?.[0]||h.kind)+' '+struck(s,h)).join('|')
    usual??=got
    if(got!==usual)fail(name+'a hit finds other people')
   }
   delete pick[a.id]
  }
 }
 shownVariant=()=>0
}
for(const list of Object.values(phaseStates).flat())if(!statuses[list])fail('unknown status '+list)
for(const id of Object.keys(statuses))if(!fs.existsSync(siteFolder+statusSrc(+id)))fail('missing status picture '+id)
if(problems.length){console.log([...new Set(problems)].join('\n'));console.log(problems.length+' problems');process.exitCode=1}
else console.log('OK: everyone stands where each hit needs them')
