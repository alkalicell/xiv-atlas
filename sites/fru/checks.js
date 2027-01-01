// What tools/scene-rules.js has to know about the bosses. None of them walks in
// the scripts: they stay in the middle or are moved by hand.
const notWalking=[1,2,3,4,5],turningOnly=[]
const autoReach=()=>Infinity
// The invulnerability plan has to fit the recasts. Seconds from the pull to the
// six moments, from two published mitigation sheets, and the recast of each job.
{
 const atFight=[130,172,571,661,915,1032],recast=[240,420,300,360]
 for(const [pair,plan] of Object.entries(invulnAxis)){
  assert.equal(plan.length,invulnMoments.length,pair+' needs every moment')
  for(const job of pair){
   const used=atFight.filter((_,n)=>plan[n].includes(job))
   used.slice(1).forEach((t,n)=>assert(t-used[n]>=recast[job],tankNames[job]+' in '+pair+' is not ready at '+t))
  }
  for(const job of plan.join(''))assert(pair.includes(job),pair+' has no job '+job)
 }
}
