// Checks every script against its own hits: who stands where when it lands. A
// site's checks.js says which phases have bosses that do not walk.
const problems=[],seenHits=new Set()
const sprint=runSpeed*1.3+.05
const only=process.env.ONLY?process.env.ONLY.split(','):null
const names=ids=>ids.map(i=>roles[i]).join('/')||'—'
// A site whose guides have several methods lists all of them for a mechanic.
const everyWay=id=>typeof editionsOf==='function'?editionsOf(id):[...guides.keys()]
for(const it of data.filter(({id})=>scenes[id]&&(!only||only.includes(id)))){
 const {id}=it,[,reach,round]=[0,reachOf(id)[2],reachOf(id)[3]]
 for(const k of everyWay(id))for(let v=0;v<(it.variants?.length||1);v++){
  const s=sceneOf(id,k,v),tell=(t,text)=>problems.push(id+' k'+k+' v'+v+' '+t.toFixed(1)+'s '+text)
  const begin=timing[id][0][1],end=timing[id].at(-1)[1]
  s.segments.forEach((list,i)=>list.forEach(({t0,p0,t1,p1,push},n)=>{
   if(!n)return
   const far=gapOf(p0,p1),pace=far/Math.max(.001,t1-t0)
   if(!push&&far>.4&&pace>sprint)tell(t0,roles[i]+' runs '+far.toFixed(1)+' in '+(t1-t0).toFixed(1)+'s')
   const next=list[n+1]
   if(next&&next.t0<t1-.35&&!push&&!list[n].walk&&gapOf(placeAt(s,i,next.t0),p1)>1.2)tell(t1,roles[i]+' is called away before arriving')
   if((round?Math.hypot(...p1):Math.max(...p1.map(Math.abs)))>reach-.2)tell(t1,roles[i]+' leaves the floor')
  }))
  // A boss only ever walks towards the player he is after. He never passes them,
  // and he does not stand still while they are out of his reach. Those in
  // `turningOnly` never leave the middle, so they only turn.
  if(!notWalking.includes(it.p))for(const key in s.foes){
   const foe=s.foes[key];let far=0,wrong=0
   if(!foe.aims)continue
   const casts=enemyWindows[it.p].filter(w=>w[3]===key)
   for(let t=Math.max(begin,foe.from+.2);t<Math.min(end,foe.to)-.1;t+=.1){
    const who=targetOf(foe,t)
    if(typeof who!=='string')continue
    const a=foeSpot(s,foe,t),b=foeSpot(s,foe,t+.1),there=placeAt(s,+who,t),pace=gapOf(a,b)/.1
    const away=pace>1.5&&pace<15&&(gapOf(a,there)<foe.r||angleGap(bearing(a,b),bearing(a,there))>50)
    wrong=away?wrong+.1:0
    if(Math.abs(wrong-.3)<.05)tell(t,key+' walks away from '+roles[+who])
    far=!turningOnly.includes(it.p)&&pace<.5&&gapOf(a,there)>chaseGap(foe)+1.5&&!casts.some(([x,y,,,z=y])=>t>=x-.3&&t<z+.3)?far+.1:0
    if(Math.abs(far-1.5)<.05)tell(t,key+' stands still while '+roles[+who]+' is '+gapOf(a,there).toFixed(1)+' away')
   }
  }
  for(const h of s.hits){
   seenHits.add(h.kind)
   // An auto-attack needs its foe on the field and, in reach.
   if(h.kind==='auto'){
    const foe=s.foes[h.from],far=gapOf(foeAt(s,h.from,h.t).at,placeAt(s,h.ids[0],h.t))
    if(h.t<foe.from||h.t>=foe.to)tell(h.t,h.d[0]+' without its foe')
    else if(foe.aims&&far>1.5&&angleGap(foeAt(s,h.from,h.t).face,bearing(foeAt(s,h.from,h.t).at,placeAt(s,h.ids[0],h.t)))>30)tell(h.t,h.d[0]+' while he looks away from '+roles[h.ids[0]])
    else if(far>autoReach(it.p,foe))tell(h.t,h.d[0]+' reaches '+roles[h.ids[0]]+' from '+far.toFixed(1))
    continue
   }
   if(h.t<begin-1||h.t>end+1)tell(h.t,'hit outside the walkthrough')
   // A swing goes where the boss looks.
   if(typeof h.from==='string'&&s.foes[h.from].aims&&(typeof h.b==='number'||h.kind==='bust'&&h.toward!==undefined)&&['cone','rect'].includes(h.area?.[0])){
    const {face}=foeAt(s,h.from,h.t),aim=landings(s,h,h.t)[0].b-(h.off||0)
    if(angleGap(face,aim)>12)tell(h.t,(h.d?.[0]||h.kind)+' goes to '+aim.toFixed(0)+' while he looks to '+face.toFixed(0))
   }
   if(!h.area||h.kind==='near'||h.free)continue
   const P=teamAt(s,h.t),spots=landings(s,h,h.t),label=(h.d?.[0]||h.kind)
   const inside=({o,b})=>all.filter(i=>!isDown(s,i,h.t-.01)&&inArea(h.area,o,b,P[i]))
   if(h.kind==='aoe'){
    const hit=all.filter(i=>spots.some(x=>inside(x).includes(i))&&!list(h.ok).includes(i))
    if(hit.length)tell(h.t,label+' hits '+names(hit))
   }else if(h.kind==='stack'){
    const hit=all.filter(i=>spots.some(x=>inside(x).includes(i)))
    for(const x of spots){const n=inside(x).length;if(n!==h.need)tell(h.t,label+' shared by '+n+', not '+h.need+': '+names(inside(x)))}
    if(h.ids&&names(hit)!==names([...h.ids].sort((a,b)=>a-b)))tell(h.t,label+' shared by '+names(hit)+', not '+names(h.ids))
   }else if(h.kind==='spread'){
    for(const x of spots){const hit=inside(x);if(hit.length!==(h.need||1)||x.who!==undefined&&!hit.includes(x.who))tell(h.t,label+' on '+roles[x.who]+' hits '+names(hit))}
   }else if(h.kind==='bust'){
    const hit=all.filter(i=>spots.some(x=>inside(x).includes(i))),bad=hit.filter(i=>!list(h.ok).includes(i))
    if(bad.length)tell(h.t,label+' also hits '+names(bad))
    if(list(h.ids).some(i=>!hit.includes(i)))tell(h.t,label+' misses its tank')
   }else if(h.kind==='tower'){
    for(const x of spots){const hit=inside(x);if(hit.length!==(h.need||1))tell(h.t,label+' tower at '+x.o.map(n=>n.toFixed(0))+' holds '+names(hit)+', needs '+(h.need||1))}
   }
   if(h.stay&&h.kind!=='tower')for(let t=h.t+(h.grace||.4);t<Math.min(end,h.t+h.stay);t+=.2){
    const Q=teamAt(s,t),hit=all.filter(i=>!list(h.pass).includes(i)&&spots.some(({o,b})=>inArea(h.area,o,b,Q[i])))
    if(hit.length){tell(t,label+' lingers under '+names(hit));break}
   }
  }
 }
}
