// What tools/scene-rules.js has to know about the bosses. None of them walks in
// the scripts: they stay in the middle or are moved by hand.
const notWalking=[1,2,3,4,5],turningOnly=[]
const autoReach=()=>Infinity
// Every pair of tanks, each way round: the plan works out with the recasts, and in
// every guide and pattern it is the tank in the plan who is hit, by himself.
assert.equal(invulnPlan(defaultJobs).map(r=>r.when+' '+r.who+r.skill).join('、'),'惡狠狠 2 ST神聖領域、超驅動 2 MT死鬥、大雷電 1 MT死鬥、大雷電 4 ST神聖領域、交響曲 1 MT死鬥、交響曲 2 ST神聖領域')
for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(a!==b){
 jobPair=[a,b];written.clear()
 const plan=invulnPlan(),name=tankNames[a]+tankNames[b]
 for(const tank of [0,1])plan.filter(r=>r.tank===tank).forEach((r,n,own)=>{
  if(n)assert(r.at-own[n-1].at>=recast[jobPair[tank]],name+': '+r.when+' comes before '+r.skill+' is back')
 })
 for(const {id,tank,who,skill} of plan){
  for(const k of typeof editionsOf==='function'?editionsOf(id):[0,1])for(const v of (data.find(it=>it.id===id).variants||[0]).keys()){
   const s=sceneOf(id,k,v),own=s.hits.filter(h=>h.kind==='bust'&&h.area[0]!=='rect'&&list(h.ids).join()===''+tank),where=name+' '+id+' k'+k+' v'+v
   assert.equal(own.length,{hyper2:3,orchestra:1,orchestra2:1}[id]||2,where)
   assert(Math.abs(own[0].t-invulnMoments[id][3])<.05,where+' starts at '+own[0].t)
   for(const h of own){
    const P=teamAt(s,h.t)
    for(const {o,b} of landings(s,h,h.t))assert.deepEqual(all.filter(i=>inArea(h.area,o,b,P[i])),[tank],where+' at '+h.t)
    assert(s.arts.some(x=>h.t>=x.from&&h.t<x.to&&x.draw(h.t).includes('data-invuln="'+tank+'"')&&x.draw(h.t).includes(who+' '+skill)),where+' has no label')
   }
  }
 }
}
jobPair=(process.env.JOBS||defaultJobs.join('')).split('').map(Number);written.clear()
