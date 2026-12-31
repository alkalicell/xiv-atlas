// The fight as one clock: how the walkthroughs join, and what stands between them.
function timeMap(id,value,back=false){
 const pair=timing[id],a=back?1:0,b=1-a
 if(value>=pair.at(-1)[a]-1e-8)return pair.at(-1)[b]
 if(value<=pair[0][a])return pair[0][b]
 for(let j=1;j<pair.length;j++){
  const p=pair[j-1],q=pair[j]
  if(value<=q[a])return p[b]+(q[b]-p[b])*(value-p[a])/(q[a]-p[a])
 }
 return pair.at(-1)[b]
}
const localTime=(id,pose)=>timeMap(id,pose)-timing[id][0][1]
const localPose=(id,seconds)=>timeMap(id,seconds+timing[id][0][1],true)

function poseAt(id,n,sec){return Math.min(.9999,Math.max(.0001,timeMap(id,sec,true)-n))}

const stepName=(it,n)=>stepNames[it.id]?.[n]||it.title
const blocksOfFight=[],sectionOf=new Map()
// In one phase, the gap is the difference of the actual event timestamps.
 // At phase changes the first action is timed from the phase reset. A variable
 // DPS tail is usually omitted. Those in followsOn come right after the phase before.
const prepTime=Object.fromEntries(data.map((it,n)=>{
 if(!n)return [it.id,0]
 const prev=data[n-1],start=timing[it.id][0][1],finish=timing[prev.id].at(-1)[1]
 if(prev.p!==it.p)return [it.id,followsOn.includes(it.id)?0:Math.max(0,start)]
 if(start<finish-1e-6)throw Error('Overlapping clocks: '+it.id)
 return [it.id,Math.round((start-finish)*1000)/1000]
}))
for(const it of data){
 const uses=joined.filter(({parts})=>parts.some(([id])=>id===it.id))
 for(const {parts,intro} of uses.length?uses:[{parts:[[it.id]]}]){
  if(parts[0][0]!==it.id)continue
  const block={title:actionTitles[it.id]||it.title,p:it.p,id:it.id}
  block.parts=parts.map(([id,from=0,to])=>{
   const walk=data.find(a=>a.id===id)
   return {it:walk,from,to:to??walk.steps.length,block}
  })
  block.intro=intro??block.parts.at(-1).it.intro
  for(const [id] of parts)if(!sectionOf.has(id))sectionOf.set(id,block)
  blocksOfFight.push(block)
 }
}
const allParts=blocksOfFight.flatMap(block=>block.parts)
// The part that holds a step, which may be fractional.
const partAt=(id,step=0)=>{
 const parts=allParts.filter(part=>part.it.id===id)
 return parts.find(({to})=>step<to)||parts.at(-1)
}
function activeWindows(p,now){
 return enemyWindows[p].filter(([start,end,,,stop=end])=>start<=now+1e-6&&now<stop-1e-6)
}
// Some chapters start with the resolution of a cast. Include that cast
// on direct entry too, without adding a second copy in continuous play.
function leadTime(it){
 const at=timing[it.id][0][1]
 const cast=activeWindows(it.p,at-.001).find(([,end])=>Math.abs(at-end)<1e-6)
 return cast?Math.min(prepTime[it.id],Math.round((at-cast[0])*1000)/1000):0
}

// Base is how far into its walkthrough a part begins. It follows on directly
// from the step before, so there is no walk or cast to lead into it.
function timeline(parts){
 let end=0
 const segments=parts.map((part,n)=>{
  const {it,from,to}=part
  const start=end,base=localTime(it.id,from),prep=from?0:n?prepTime[it.id]||0:leadTime(it),at=start+prep
  end=at+localTime(it.id,to)-base
  return {it,part,start,at,end,base,prep,n}
 })
 return {segments,end}
}
const wholeTimeline=timeline(allParts)
for(const block of blocksOfFight)block.track=timeline(block.parts)
