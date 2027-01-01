// What tools/scene-rules.js has to know about the bosses. The eyes in P4 and the
// two dragons in P6 stay where they are and hit from any distance or from afar.
// Nidhogg and the Dragon-king never leave the middle, in every recording.
const notWalking=[4,6],turningOnly=[3,7]
const autoReach=(p,foe)=>p===4?Infinity:p===6?dragonReach:foe.r+3.6
// Every pair of tanks, each way round, in every guide and with every choice of who
// shares the towers: the plan works out with the recasts, and it is the tank in the
// plan who is hit, with his skill written next to him.
const planOf=k=>invulnPlan(k).map(r=>r.when+' '+(r.tanks.map(i=>roles[i]).join('')||r.else)).join('、')
assert.equal(planOf(0),'接線 ST、處刑 MT、三連斬 MT、天踵 ST、追魂砲 減傷、天踵 1 MT、天踵 2 換坦、雙龍俯衝 MTST、輪迴 2 3-3-2、輪迴 3 MT')
assert.equal(planOf(1),'接線 MT、處刑 ST、三連斬 MT、天踵 ST、追魂砲 MT、天踵 1 MT、天踵 2 換坦、雙龍俯衝 MTST、輪迴 2 3-3-2、輪迴 3 MT')
assert.equal(planOf(2),'接線 MT、處刑 ST、三連斬 MT、天踵 換坦、追魂砲 MTST、天踵 1 MT、天踵 2 換坦、雙龍俯衝 MT、輪迴 2 ST、輪迴 3 MT')
const hitsAlone={open:7,dash:1,mercy:3,heel:4,soul:1,heel5:4,meteors:4,cauterize:1,akh7b:6,akh7c:7}
for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(a!==b)for(let way=0;way<4;way++){
 jobPair=[a,b];chosenSplit.akh7b=Array(3).fill(way&1);chosenSplit.akh7c=Array(3).fill(way>>1);written.clear()
 for(const k of [0,1,2]){
  const uses=invulnUses(k),name=guides[k]+' '+tankNames[a]+tankNames[b]+' '+way
  for(const tank of [0,1])uses.filter(u=>u.tank===tank).forEach((u,n,own)=>{
   if(n&&own[n-1].at>=0)assert(u.at-own[n-1].at>=recast[jobPair[tank]],name+': '+u.id+' comes before '+skillOf(tank)+' is back')
  })
  for(const id of ['akh7b','akh7c'])if(splitOf(id,k))assert.equal(invulnTanks(id,k).length,1,name+' '+id)
  for(const {id,tank} of uses)for(const v of (data.find(it=>it.id===id).variants||[0]).keys()){
   const s=sceneOf(id,k,v),where=name+' '+id+' v'+v,first=invulnMoments[id][3]
   const own=s.hits.filter(h=>h.t>=first-.05&&list(h.ids??h.ok??[]).includes(tank)&&(['bust','tower'].includes(h.kind)||id==='cauterize'&&h.t<169))
   assert(own.length>=hitsAlone[id],where+' is hit '+own.length+' times')
   for(const h of own.slice(0,hitsAlone[id]))assert(s.arts.some(x=>h.t>=x.from&&h.t<x.to&&x.draw(h.t).includes('data-invuln="'+tank+'"')&&x.draw(h.t).includes(skillOf(tank))),where+' has no label at '+h.t)
  }
 }
}
jobPair=(process.env.JOBS||defaultJobs.join('')).split('').map(Number)
Object.assign(chosenSplit,structuredClone(splitUsual));written.clear()
