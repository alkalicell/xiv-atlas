// Who takes which tank buster invulnerable. This file is the only place to change
// it: the animation, the rows beside the map and the party settings all read it.
// Sources, recasts and what is worked out stand in sites/dsr/POSITIONS.md.
const tankNames=['戰士','騎士','暗黑騎士','絕槍戰士']
const jobShort=['戰','騎','暗','槍']
const invuln=['死鬥','神聖領域','行屍走肉','超火流星']
const recast=[240,420,300,360]
// Jobs of MT and ST, as indices into tankNames.
const defaultJobs=[0,1]
let jobPair=defaultJobs.slice()
// In the order of the fight: phase, name, seconds since the pull of phase 2, and
// the second of the phase at which the first hit lands. Phase 1 is a fight of its own.
const invulnMoments={
 open:[1,'接線',-9999,23.2],dash:[1,'處刑',-9950,68.7],
 mercy:[2,'三連斬',15,6.1],heel:[2,'天踵',83,71],soul:[3,'追魂砲',280,84.2],
 heel5:[5,'天踵 1',586,71.6],meteors:[5,'天踵 2',680,155.4],cauterize:[6,'雙龍俯衝',857,168.6],
 akh7b:[7,'輪迴 2',1060,135.8],akh7c:[7,'輪迴 3',1140,215.8]
}
// The plan of each pair of jobs, from phase 2 on, by the document on 1-1-6. Each
// letter is one of the moments above and names the job, '-' is taken with cooldowns.
const axisOrder=['mercy','heel','soul','heel5','meteors','cauterize','akh7b','akh7c']
const invulnAxis={'01':'0100-010','02':'02002020','03':'0300-030','12':'-1212-12','13':'-31-3-13','23':'-3232-32'}
// What a guide says itself comes first, as the tanks who are invulnerable, 0 for MT
// and 1 for ST. An empty list means that it uses cooldowns. null leaves it to the jobs.
const splitsAlone=k=>['akh7b','akh7c'].some(id=>splitOf(id,k))
const guideAxis={
 open:()=>[[1],[0],[0]],dash:()=>[[0],[1],[1]],
 heel:()=>[[1],null,[]],soul:()=>[[],null,[0,1]],
 // Both are back for the dive only if no tank stands alone in the towers later.
 cauterize:k=>Array(3).fill(splitsAlone(k)?null:[0,1])
}
// The one-page guides hold for every pair of tanks, so they show what the guides say.
let partyAxis=true
function invulnUses(k,jobs=jobPair){
 const uses=[]
 for(const [id,[,,at]] of Object.entries(invulnMoments)){
  const own=guideAxis[id]?.(k)[guideOf(k)],job=invulnAxis[[...jobs].sort().join('')][axisOrder.indexOf(id)]
  if(own)for(const tank of own)uses.push({id,at,tank,own:true})
  // Shared by three and two, the towers of the second round are the limit break's.
  else if(partyAxis&&job!=='-'&&!(id==='akh7b'&&!splitOf(id,k)))uses.push({id,at,tank:jobs.indexOf(+job)})
 }
 // A skill that would not be back for what the guide asks for is saved for that.
 return uses.filter(u=>u.own||!uses.some(o=>o.own&&o.tank===u.tank&&Math.abs(o.at-u.at)<recast[jobs[u.tank]]))
}
const invulnTanks=(id,k,jobs)=>invulnUses(k,jobs).filter(u=>u.id===id).map(u=>u.tank)
const skillOf=tank=>partyAxis?invuln[jobPair[tank]]:'無敵'
// Every moment, also those without: who is invulnerable, or how it is done instead.
const invulnPlan=(k,jobs=jobPair)=>{
 const uses=invulnUses(k,jobs)
 return Object.entries(invulnMoments).map(([id,[p,when,at]])=>({id,p,when,at,tanks:uses.filter(u=>u.id===id).map(u=>u.tank),
  else:['heel','heel5','meteors'].includes(id)?'換坦':p===7?'3-3-2':'減傷'}))
}
