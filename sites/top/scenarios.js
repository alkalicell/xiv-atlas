const phaseOffsets=new Map()
for(let seg of wholeTimeline.segments){
 let offsetSec=seg.at-seg.base-timing[seg.it.id][0][1]
 if(!phaseOffsets.has(seg.it.p))phaseOffsets.set(seg.it.p,offsetSec)
 assert(Math.abs(offsetSec-phaseOffsets.get(seg.it.p))<1e-7,seg.it.id)
}
console.log('phase clock offsets',Object.fromEntries(phaseOffsets))
assert(Math.abs(phaseOffsets.get(6)-phaseOffsets.get(5)-exitClock.push)<1e-6)
assert.equal(exitClock.end-exitClock.push+1e-6>=54.7,true)
assert.equal(phaseOffsets.get(3),phaseOffsets.get(2)+p2Finish.end)
assert.equal(prepTime.arms,9.3)
assert(p2Finish.female<p2Finish.deadline)
// A cast ending, a hit and the next auto are different events. The bar
// must survive step boundaries, but an early kill interrupts its fill.
for(const [id,start,end,count] of [
 ['pull',11,15,1],['loop',21.1,29,1],['panto',64.2,69.2,1],
 ['fire',3.4,6.4,2],['fire',9.5,14.5,2],['party',27.9,30.9,2],
 ['limit',77.4,82.4,1],['hw',36.3,41.3,1],['hw',55.4,64.4,1],
 ['tv',161.4,171.4,1],['blue',16.4,21.4,1],['rings',53.6,61.6,1],
 ['ray',18.6,23.6,1],['dworld',100.2,105.2,1],['sworld',189.3,194.3,1],['olast',271.8,276.8,1],
 ['memory',61.8,67.8,1],['arrow',91.3,99.3,1],['dive',204.4,212.4,1],['magic',291.9,321.9,1]
]){
 const markup=overheadCasts(id,(start+end)/2,0,0)
 assert.equal((markup.match(/data-progress="0.50000"/g)||[]).length,count,id+' '+start)
 assert(!overheadCasts(id,start-.001,0,0).includes('data-caster'))
 assert(!overheadCasts(id,end,0,0).includes('data-caster'))
}
for(const t of [88.4,114.8,122.29,122.31,141,p2Finish.female-.01]){
 const bar=fightScripts.limit.at(t,1).casts
 assert(bar.includes('data-caster="F" data-cast="雷射驟雨" data-progress="'+((t-87.4)/60).toFixed(5)+'"'))
 if(t===114.8)assert.equal((bar.match(/data-cast="宇宙記憶"/g)||[]).length,2)
}
for(const it of data){
 const lead=leadTime(it)
 if(lead)assert(overheadCasts(it.id,timing[it.id][0][1]-lead*.5,0,0).includes('data-caster'),it.id)
 for(const [title,at,v,captions] of positionShots(it.id)){
  assert.equal(captions.length,3,title)
  assert(new Set(shotKeys(it.id,captions)).size>1,title)
  for(const k of [0,1,2])assert(shotTime(at,k)>=timing[it.id][0][1]&&shotTime(at,k)<=timing[it.id].at(-1)[1],title)
  const frames=guides.map((_,k)=>positionDiagram(it.id,at,k,v))
  assert(frames.every(s=>!(/NaN|Infinity|undefined/.test(s))),title)
  assert(new Set(frames).size>1,title)
 }
}
// The sword still: both cones, the party's walk to the middle, and neither the
// shield nor the invulnerability. The animation keeps those two.
for(const k of [0,1,2])for(const v of [0,1]){
 const still=positionDiagram('limit',92.1,k,v)
 assert.equal(still.split('data-blade-cone=').length-1,2)
 assert.equal(still.split('data-party-walk=').length-1,1)
 // Only the guides that always turn clockwise say so.
 assert.equal(still.split('data-clockwise=').length-1,k===1?0:2)
 assert(!still.includes('data-guard')&&!still.includes('data-invulnerable')&&!still.includes('無敵'))
 assert(fightScripts.limit.at(92.1,k,v).art.includes('data-invulnerable'))
}
// Partners in Moogle's row are joined below it, no deeper than they have to be.
{
 const lines=[...fightScripts.party.at(32.7,1,0).art.matchAll(/data-partner-line="(\d)" d="M(-?\d+) 0V(\d+)H(-?\d+)V0"/g)].map(m=>m.slice(1).map(Number))
 assert.deepEqual(lines.map(l=>l[0]).sort(),[0,0,0,1])
 for(const [level,x,h,end] of lines){
  assert.equal(h,38+22*level)
  for(const [other,a,,b] of lines)if(other===level&&a!==x)assert(b<x||end<a,'partner lines overlap')
 }
}
// The arms point each player at the spot they take from the line-up. The other
// queues show their order alone. Who changes groups in P2 only wears a 換 tag,
// and nobody does in Moogle's row.
for(const k of [0,1,2])for(const [id,at,v] of [['arms',10.5,0],['arms',9.9,0],['party',32.7,0],['tv',162.8,0],['tv',162.8,1],['sigma',130.55,0]]){
 const still=positionDiagram(id,at,k,v)
 const arrows=[...still.matchAll(/data-spot="([^"]+)"/g)].map(m=>m[1].split(',').map(Number))
 if(id==='party'){
  assert.deepEqual([...still.matchAll(/data-exchange="(\w+)"><title>\w+ 換到(.)組/g)].map(m=>m[1]+m[2]).sort(),k===1?[]:['D2左','MT右'])
  assert(!still.includes('data-target-ring'),'no bosses on the line-up')
  // The same tag as in play: over the head, right of the shape.
  assert.equal(still.split(headMark(g([13,0],badge('換',cyan)))).length-1,k===1?0:2)
  assert.equal(still.split('<g data-head="true" transform="translate(0 -28) scale(1)">'+g([-13,0],'')
   .replace('</g>','')).length-1,k===1?0:2,'the shape makes room')
 }
 if(id!=='arms'||k===1){assert.equal(arrows.length,0);continue}
 // Each arrow has the colour of its circle, so there are four of each.
 for(const c of ['#c47afa','#f2f8ff'])assert.equal(still.split('data-go="').slice(1).filter(a=>a.slice(0,a.indexOf('</g>')).includes(c)).length,4,c)
 const from=fightScripts[id].at(at,k,v).P,to=fightScripts[id].at(18,k,v).P
 const movers=all.filter(i=>spanOf(from[i],to[i])>=31)
 for(const [a,b] of [[4,0],[7,6]])assert(spanOf(to[a],to[b])<34&&spanOf(to[a],to[b])*1.8<spanOf(to[4],to[6]),'pairs stand together')
 assert.deepEqual([...still.matchAll(/data-arm-spot="(\w+)"/g)].map(m=>m[1]),['purple1','purple2','purple3','purple4','white1','white2'])
 assert(movers.length>=2&&arrows.length>=movers.length,id+' arrows '+k)
 for(const i of movers)assert(arrows.some(q=>spanOf(q,to[i])<32),id+' arrow '+k+' '+roles[i])
 // Each head points at the middle of its circle.
 const spots=[...still.matchAll(/<g transform="translate\(([-\d.]+),([-\d.]+)\)[^>]*><g data-arm-spot/g)].map(m=>[+m[1],+m[2]])
 assert.equal(spots.length,6)
 for(const [,role,path] of still.matchAll(/data-go="(\w+)"[^>]*><path d="M([^Z]+)Z/g)){
  const pts=path.split(' L').map(p=>p.split(',').map(Number)),n=(pts.length-3)/2
  const tip=pts[n+1],base=between(pts[n],pts[n+2],.5),dir=between(base,tip,1/spanOf(base,tip)).map((c,d)=>c-base[d])
  // The shaft is a straight line.
  for(const q of pts.slice(0,n))assert(Math.abs((q[0]-tip[0])*dir[1]-(q[1]-tip[1])*dir[0])<2,'straight arrow '+k+' '+role)
  const aim=spots.reduce((a,b)=>spanOf(b,tip)<spanOf(a,tip)?b:a)
  const off=Math.abs((aim[0]-tip[0])*dir[1]-(aim[1]-tip[1])*dir[0])
  assert(off<.5,'arrow head '+k+' '+role+' misses the middle by '+off.toFixed(1))
 }
}
// Stills are about positions: no hits, and no debuffs on the opening spread.
for(const it of data)for(const [title,at,v] of positionShots(it.id))for(const k of [0,1,2]){
 const still=positionDiagram(it.id,shotTime(at,k),k,v)
 assert(!still.includes('data-hit-sparks'),title)
 if(it.id==='hw')assert(!still.includes('data-mark-for'),title)
}
// Moogle's comparison picture has everyone at the spot of their head mark.
{
 const at=shotTime(positionShots('arms')[0][1],1),now=fightScripts.arms.at(at,1,0).P,end=fightScripts.arms.at(17.8,1,0).P
 assert(all.every(i=>spanOf(now[i],end[i])<2))
}
for(const [id,names] of Object.entries(stepNames)){
 const it=data.find(x=>x.id===id)
 assert(it&&names.length<=it.steps.length,id)
}
// Beside the map every guide and pattern has words: short rules, and a note where the title of a step is not enough.
for(const it of data)for(const k of [0,1,2])for(const v of (it.variants||['']).keys()){
 for(const [steps,label,value] of brief[it.id]){
  const text=briefText(value,k,v)
  assert(typeof text==='string'&&text&&!/undefined|NaN/.test(text)&&text.length<(steps&&!steps.rule?190:75),it.id+' '+label+' '+text)
  assert(!steps||steps.every(n=>it.steps[n]),it.id+' '+label)
 }
 for(const n of it.steps.keys()){
  const note=briefText(it.steps[n][1],k),own=stepWords[it.id]?.[n],text=own?own(k,v,note):note
  assert(typeof text==='string'&&!/undefined|NaN|^<br>|<br>$/.test(text)&&text.length<120,it.id+' step '+n+' '+text)
 }
}
assert.equal(positionShots('kyrios').length,1)
assert.equal(positionShots('dworld').length,1)
assert.equal(positionShots('hw').length,1)
assert.equal(positionShots('sworld').filter(([name])=>name.includes('引手')).length,1)
// Everyone has a tile of their own where the teams first split, clear of the cones.
for(const k of [0,1,2])for(const v of [0,1]){
 const still=positionDiagram('panto',74.6,k,v)
 assert.equal(still.split('data-player=').length-1,8)
 assert(!still.includes('3人')&&positionDiagram('panto',75.86,k,v).includes('3人'))
 const spread=openTrios(fightScripts.panto.at(74.6,k,v).P)
 for(const p of spread)assert(Math.abs(p[v?0:1])*Math.tan(Math.PI/3)>Math.abs(p[v?1:0]),'cone '+k+' '+v)
 for(const i of all)for(const j of all)if(i<j)assert(spanOf(spread[i],spread[j])>36,'tiles '+k+' '+v)
}
// The three guides name the two hand baiters the same way.
for(const k of [0,1,2]){
 const marks=orderMarks('sworld',k,1)
 for(const [way,west] of [['逆',true],['順',false]]){
  const n=sigmaHandRules[k].match(new RegExp('攻擊 (\\d) 從北'+way+'轉向一標'))[1]
  const at=fightScripts.sworld.at(179.94,k,1).P[marks.find(m=>m.key==='a'+n).i]
  assert(at[1]<0&&at[0]<0===west,'hand '+k+' '+way)
 }
}
// Lily and Moogle line up for the monitors on the same line, Tuufless in the middle.
for(const k of [0,1,2]){
 const P=fightScripts.tv.at(162.8,k,1).P
 tvProfile(k,1).order.forEach((i,n)=>assert(spanOf(P[i],[k===2?0:-94,n*42-147])<1e-6,'monitor line '+k+' '+roles[i]))
}
// The monitor spots show the circle each player takes, and only there.
for(const k of [0,1,2])for(const v of [0,1]){
 const count=t=>positionDiagram('tv',t,k,v).split('data-reach=').length-1
 assert.deepEqual([162.8,170.8,171.54].map(count),[0,8,0])
}
// The fourth relay goes by the stacks held before it. The two with three take
// the beetle's lines, and the beetle alone carries the lowered maximum HP.
for(const k of [0,1,2])for(const merged of [false,true]){
 const still=positionDiagram('olast',265.48,k,0,merged)
 const held=[...still.matchAll(/data-mark-for="(\d)"(?:(?!data-mark-for).)*?data-effect-id="3444" data-stacks="(\d)"/g)].map(m=>[+m[1],+m[2]])
 assert.equal(held.length,8)
 assert.deepEqual(held.filter(([,n])=>n===3).map(([i])=>i).sort(),worldOrder('olast',k).slice(0,2).sort())
 assert.equal(held.filter(([,n])=>n===2).length,6)
 assert.equal(still.split('data-effect-id="3401"').length-1,1)
 assert(/data-curse="1"><g data-status-row="1"[^>]*><g data-effect-id="3401" data-stacks="1"><title>/.test(still),'beetle '+k)
 assert(!still.includes('data-left='))
}
for(const k of [0,1,2]){
 const still=positionDiagram('dworld',89.06,k,0)
 assert(!/data-effect-id="(3444|2941)"/.test(still)&&/data-effect-id="3442"/.test(still)&&/data-effect-id="3443"/.test(still),'only the Worlds '+k)
 const P=fightScripts.dworld.at(89.06,k).P
 for(const start of [0,1]){
  const [a,b,c]=worldHops(P,start,!!start)
  const name=start?'far':'near'
  assert(still.includes('data-world="'+name+'" data-hop="1" data-from="'+a+'" data-to="'+b+'"'))
  assert(still.includes('data-world="'+name+'" data-hop="2" data-from="'+b+'" data-to="'+c+'"'))
  // All three blasts are drawn, at true size, and only ever cover their own target.
  for(const [n,i] of [a,b,c].entries()){
   const r=(n?4:8)*unit
   assert(still.includes('data-blast="'+name+'" data-hit="'+i+'"><circle cx="'+P[i][0]+'" cy="'+P[i][1]+'" r="'+r+'"'))
   assert(all.every(j=>j===i||spanOf(P[j],P[i])>r),'relay blast '+k+' '+roles[i])
  }
 }
 assert(!/近世界|遠世界/.test(still))
 // Later relays: folded into the sheet's sign cell, and in their own diagram.
 for(const [id,at,merged] of [['sworld',179.94,true],['sworld',182.66],['oworld',244.8,true],['oworld',247.47],['olast',265.48,true],['olast',265.48]]){
  for(const v of id==='sworld'?[0,1]:[0]){
   const turned=id==='oworld'&&merged,real=fightScripts[id].at(at,k,v).P
   const P=turned?real.map(p=>spinPoint(p,monitorTurn())):real,art=positionDiagram(id,at,k,v,merged)
   for(const [n,start] of worldOrder(id,k).slice(4,6).entries()){
    const ids=worldHops(P,start,!!n),name=n?'far':'near'
    for(const [j,i] of ids.entries()){
     const r=(j?4:8)*unit
     assert(art.includes('data-blast="'+name+'" data-hit="'+i+'"><circle cx="'+P[i][0]+'" cy="'+P[i][1]+'" r="'+r+'"'))
     assert(all.every(q=>q===i||spanOf(P[q],P[i])>r),id+' relay blast '+k+' '+roles[i])
     if(j)assert(art.includes('data-world="'+name+'" data-hop="'+j+'" data-from="'+ids[j-1]+'" data-to="'+i+'"'))
    }
   }
  }
 }
 // The sheet turns the third relay so the monitor faces up, like the beetle.
 {
  const base=omegaCode
  for(const tv of [0,1]){
   omegaCode='30020'+tv+'0'
   const P=fightScripts.oworld.at(244.8,k,0).P,turn=monitorTurn()
   const {aim,targets}=tvPlan('oworld',k,0)[0]
   assert.equal(turnTV(aim+90*turn),0)
   assert(targets.every(i=>spinPoint(P[i],turn)[1]<0),'monitor side on top '+k+tv)
   const art=positionDiagram('oworld',244.8,k,0,true)
   assert(all.every(i=>art.includes('translate('+spinPoint(P[i],turn)+')')),'turned plates '+k+tv)
   assert.equal(art.includes('>北<'),k===2)
   // Every frame of the full sheet turns with its floor, blasts included.
   for(const [s,f] of [[0,.85],[1,.18],[1,.02],[1,.79]]){
    const pic=scenePose('oworld',s,k,0,f),still=stillLayers(monitorUp(pic),f)
    assert(all.every(i=>still.includes('translate('+spinPoint(pic.P[i],turn)+')')),'full sheet plates '+k+tv+s+f)
    assert(still.includes('<g clip-path="url(#clip)" transform="rotate('+90*turn+')">'))
    if(f===.79)for(const [n,start] of worldOrder('oworld',k).slice(4,6).entries())for(const [j,i] of worldHops(pic.P,start,!!n).entries()){
     const [x,y]=spinPoint(pic.P[i],turn)
     assert(still.includes('data-blast="'+(n?'far':'near')+'" data-hit="'+i+'"><circle cx="'+x+'" cy="'+y+'" r="'+(j?4:8)*unit+'"'))
    }
   }
   assert.equal((turnedFloor(turn).match(/data-waymark/g)||[]).length,8)
  }
  omegaCode=base
 }
 for(const v of [0,1]){
  const frame=positionDiagram('sworld',179.94,k,v)
  assert(frame.includes('data-tail-spin="'+(v?'cw':'ccw')+'"'))
  // One dashed arc, from below F to the one who runs against the clock.
  assert.equal(frame.split('data-counter-run').length-1,1)
  assert.equal(frame.split('逆時針走').length-1,1)
  const P=fightScripts.sworld.at(179.94,k,v).P,path=frame.match(/data-counter-run="1"><path d="M([^"]+)"/)[1].split(' L').map(p=>p.split(',').map(Number))
  const runner=all.reduce((a,b)=>spanOf(P[b],path.at(-1))<spanOf(P[a],path.at(-1))?b:a)
  if(v)assert.equal(orderMarks('sworld',k,v).find(m=>m.i===runner).key,['a1','a3','a2'][k])
  assert(spanOf(P[runner],path.at(-1))<50&&all.every(i=>path.every(q=>spanOf(P[i],q)>22)),'counter run '+k+' '+v)
 }
 // No one heads for a tower before the first set appears.
 // The three guides spread at one distance, on their own bearings.
 for(const p of hwState(k,41.35).P)assert(Math.abs(Math.hypot(...p)-Math.hypot(...hwState(0,41.35).P[0]))<1e-6)
 for(const t of [44.4,50,55.3])hwState(k,t).xy.forEach((o,i)=>assert(Math.abs(o.a-hwStartAngles(k)[i])<1e-6))
 // ST and H2 carry opposite Nisis and must not touch on the way.
 for(let t=55.4;t<65;t+=.05){const {P}=hwState(k,t);for(const a of hwPairs(0)[0])for(const b of hwPairs(0)[1])assert(spanOf(P[a],P[b])>2.5*unit,k+' '+t+' '+spanOf(P[a],P[b])/unit)}
}
{
 const [split,far]=positionShots('party')
 const ids=shot=>groupSame(shot[3]).map(group=>group.ids)
 assert.deepEqual(ids(split),[[0,2],[1]])
 assert.deepEqual(ids(far),[[0,1],[2]])
 assert.deepEqual(ids(positionShots('knock')[0]),[[0,1],[2]])
 for(const k of [0,1,2]){
  const pic=fightScripts.party.at(47.53,k,0)
  const right=all.filter(i=>pic.P[i][0]>0).sort((a,b)=>pic.P[a][1]-pic.P[b][1])
  const order=right.map(i=>pic.badges[i]).join(' ')
  assert.equal(order,k===2?'□ × △ ○':'□ △ × ○')
  assert(far[3][k].endsWith(order))
  assert.equal(far[3][k]===far[3][2],k===2)
 }
 for(stackCase of [1,2,3])assert.equal(positionShots('knock').length,0)
 stackCase=0
}
assert.equal(positionShots('panto')[0][2],1)
for(let k=0;k<3;k++){
 const [name,time,v]=positionShots('panto')[0]
 const pos=fightScripts.panto.at(time,k,v).P
 const dir=k===0?1:-1
 assert(pos[1][0]*dir>0&&pos[3][0]*dir<0,name)
 for(const [at,n] of [[54,4],[61.22,3],[64.92,2]]){
  const pic=fightScripts.delta.at(at,k)
  const wires=linkedPlayers(pic,pic.P,0)
  assert.equal((wires.match(/data-strand=/g)||[]).length,n)
  assert(!wires.includes('<image'))
  assert.notEqual(wires,linkedPlayers({...pic,now:at+.08},pic.P,0))
 }
}
// Delta's fists: one behind each player, outside the party to the north or south,
// clear of every tile, in place until they strike, and one of each colour per stack.
for(const k of [0,1,2]){
 const at=t=>fightScripts.delta.at(t,k,0),fists=t=>[...at(t).art.matchAll(/data-fist="(\w+)" data-fist-owner="(\d)"><title>[^<]*<\/title><g transform="translate\(([^)]*)\)/g)].map(m=>[m[1],+m[2],m[3].split(',').map(Number)])
 assert.equal(fists(fistSpawn-.05).length,0)
 const spawn=fists(fistSpawn+.3),P=at(fistSpawn).P
 assert.equal(spawn.length,8)
 for(const [colour,i,p] of spawn){
  assert(Math.abs(p[0]-P[i][0])<.01&&Math.sign(p[1])===Math.sign(P[i][1])&&Math.abs(p[1])>Math.abs(P[i][1])+25)
  for(const q of P)assert(spanOf(p,q)>25,'fist on a tile '+k+' '+i)
 }
 for(const t of [57,60.7,63.4,65.9])assert.deepEqual(fists(t).map(f=>f[2].map(Math.round)),spawn.map(f=>f[2].map(Math.round)))
 assert.equal(fists(fistHit).length,0)
 const stacked=at(63.9).P
 for(const [colour,i] of spawn)assert(spawn.some(([other,j])=>other!==colour&&spanOf(stacked[i],stacked[j])<.01),'colours '+k+' '+i)
 for(const t of [52.5,53.6,57,61.5])assert(!/[黃藍]</.test(drawPartyMembers(at(t),at(t).P,true)))
 for(const [t,on] of [[timeMap('delta',0),true],[50,true],[53.6,true],[55,false]])assert.equal(drawPartyMembers(at(t),at(t).P,true).includes('data-player-facing'),on)
 // Two on one spot are one tile. It keeps the Near or Distant World of its member.
 const tilesAt=t=>drawPartyMembers(at(t),at(t).P,true)
 for(const [t,n] of [[53.6,0],[62.9,4],[63.5,4],[64.05,4],[64.3,0]])assert.equal(tilesAt(t).split('>2人<').length-1,n,'pairs '+k+' '+t)
 const tiles=tilesAt(63.5)
 for(const id of [3442,3443])assert(tiles.includes(statusTile(id).src),'world '+id)
 // Whoever runs looks the way they run. All look down their line for the fists.
 for(const i of all){
  for(let t=timeMap('delta',0);t<54;t+=.05){
   const a=at(t).P[i],b=at(t+.02).P[i]
   if(spanOf(a,b)<.5)continue
   const off=Math.abs(turnTo(0,deltaHeading(k,i,t)-angleOf(offset(b,-a[0],-a[1])),1))
   assert(off<1,'heading '+k+' '+i+' '+t+' '+off)
  }
  assert(Math.abs(turnTo(0,deltaHeading(k,i,fistSpawn)-fistFace(i),1))<1e-6)
 }
}
// Both Program Loop tethers reach the boss icon (radius 22) and their holder.
for(let k=0;k<3;k++)for(let s=0;s<4;s++){
 const pic=scenePose('loop',s,k,0,.6),wires=pic.bonds.filter(b=>b[2]==='blast')
 assert.equal(wires.length,2)
 for(const wire of wires){
  const [,a,b]=linkedPlayers({...pic,bonds:[wire]},pic.P,0).match(/d="M([^ ]+) L([^"]+)"/).map(x=>x.split(',').map(Number))
  assert(Math.abs(Math.hypot(...a)-22)<.01)
  assert(spanOf(b,pic.P[wire[1]])<.01)
 }
}
console.log('OK cast windows, caster ownership, interruption, comparison frames and tethers')

for(let k=0;k<3;k++){
 for(const [at,target] of [[120.3,'M'],[p2Finish.male-.01,'M'],[p2Finish.male,'F'],[p2Finish.female-.01,'F'],[p2Finish.female,null]]){
  const pic=fightScripts.limit.at(at,k)
  const rings=Array.from(pic.art.matchAll(/data-target-ring="(.*?)"/g),m=>m[1])
  assert.deepEqual(rings,target?[target]:[])
  assert(!/NaN|Infinity|undefined/.test(pic.art))
  assert.equal(pic.casts.includes('雷射驟雨'),!!target)
  assert.deepEqual(hitTargets(pic),[])
 }
 for(let [id,t,n] of [['blue',20,2],['rings',31,2],['rings',41,2],['knock',55,2],['sigma',134.8,0],['sigma',135.11,6],['sigma',142.68,6],['sigma',143.21,0],['kyrios',106,3],['limit',105,3],['meteor',246.78,3],['meteor',254.77,0]]){
  const pic=fightScripts[id].at(t,k)
  for(let mini of [true,false]){
   const markup=drawPartyMembers(pic,pic.P,true,mini)
   assert.equal((markup.match(/data-cue=/g)||[]).length,n,id+' '+t)
  }
 }
 // MT meets M before leading him in, and keeps him in melee range all the way.
 for(lbFrom of [0,1])for(stackCase=0;stackCase<4;stackCase++){
  const mt=t=>fightScripts.limit.at(t,k).P[0]
  for(const [t,n] of [[106.8,1],[107.3,1],[109.9,1],[110.71,0],[111.2,0]]){
   const {art}=fightScripts.limit.at(t,k)
   assert.equal((art.match(/data-shield-clone/g)||[]).length,n,'clone '+t)
   assert.equal(art.includes('>M 盾<'),!!n,'clone name '+t)
   // He lands beside the tank, never on him.
   const spot=art.match(/data-shield-clone=[^>]*><g transform="translate\(([-\d.]+)[ ,]([-\d.]+)/)
   if(n)assert(spot,'clone spot')
   if(n&&t>107.2)assert(Math.abs(spanOf(spot.slice(1).map(Number),fightScripts.limit.at(106.7,k).P[shieldTank])/unit-5.5)<.05,'clone beside '+t)
  }
  for(let t=60.15,last=mt(t);t<77;t+=.05){
   const p=mt(t),gap=spanOf(p,returningMale(t))/unit
   assert(gap>6.5&&(t<64.5||gap<6.6),'fetch '+t)
   assert(spanOf(p,last)/unit<runSpeed*.05+.01,'fetch pace '+t)
   last=p
  }
 }
 for(lbFrom of [0,1])for(stackCase=0;stackCase<4;stackCase++){
  const q=fightScripts.knock.at(60.15,k,lbFrom),p=fightScripts.limit.at(60.15,k)
  for(const i of all)assert(spanOf(q.P[i],p.P[i])<1e-5)
  for(const v of [0,1]){
   const before=fightScripts.limit.at(87.5,k,v),after=fightScripts.limit.at(87.62,k,v)
   assert(before.P.every(p=>spanOf(before.P[0],p)<1e-7))
   assert.deepEqual(after.bonds.filter(b=>b[2]==='blade').map(b=>b[1]).sort(),[0,1])
   for(let [src,i] of after.bonds.filter(b=>b[2]==='blade')){
    let q=after.P[i]
    assert(Math.abs(spanOf(src,q)+spanOf(q,before.P[0])-spanOf(src,before.P[0]))<1e-5)
   }
  }
 }
 stackCase=0
 for(tvBlue=0;tvBlue<4;tvBlue++){
  const guard=k===2?5:7,runner=guard-1,from=fightScripts.dworld.at(74.68,k).P
  for(let j=0;j<750;j++){
   let time=74.7+j/60
   const pic=fightScripts.dworld.at(time,k)
   if(k!==2||time<deltaFirst(k)+.32)assert(spanOf(pic.P[guard],from[guard])<1e-6,'anchor')
   if(time<deltaClear)assert(spanOf(pic.P[runner],from[runner])<1e-6,'runner')
   assert.equal(pic.bonds.length,time<deltaFirst(k)-1e-6?2:1,'bonds '+time)
   if(k===1&&time>deltaFirst(k))assert.equal(pic.P[guard][0],from[guard][0])
   if(time>=86.4)for(const [x,y] of pic.P)assert(y>(x+205)*Math.tan(Math.PI/12))
   if(time>=87){
    assert.deepEqual(worldHops(pic.P,0,false),[[0,2,3],[0,7,6],[0,4,5]][k])
    assert.deepEqual(worldHops(pic.P,1,true),[[1,4,5],[1,4,5],[1,6,7]][k])
    if(k===0){
     const [mt,st,h1,h2]=pic.P
     assert(h1[0]<0&&h2[0]>0&&h1[1]<h2[1])
     assert(spanOf(O,h2)>19*unit&&spanOf(O,h2)<20*unit)
     for(const initial of [mt,st])for(const p of pic.P)if(p!==initial)assert(spanOf(initial,p)>8*unit)
     assert(spanOf(h1,h2)>4*unit)
    }
   }
  }
 }
 // Without a saved pair MT is a Warrior and ST a Paladin.
 if(k===0)assert.equal(invulnPlan(defaultJobs).filter(r=>r.skill).map(r=>'P'+r.p+r.when+r.who+r.skill).join(' '),'P5開場ST神聖領域 P5三運前MT死鬥 P6一擋ST神聖領域 P6二擋MT死鬥')
 for(let a=0;a<4;a++)for(let z=0;z<4;z++)if(a!==z){
  jobPair=[a,z]
  const defaults={'01':'11 10 00 01','02':'02 22 00 02','03':'33 30 00 03','12':'11 22 21 12','13':'11 33 31 13','23':'33 22 23 32'}
  const guns={'01':'10','02':'20','03':'30','12':'12','13':'13','23':'32'}
  const mapJobs=()=>solarRounds().map(r=>''+jobPair[r.first]+jobPair[r.second]).join(' ')
  assert.equal(mapJobs(),defaults[pairCode(jobPair)])
  assert.equal(gunRounds().map(r=>jobPair[r.tank]).join(''),guns[pairCode(jobPair)])
  for(const [n,id] of gunIds.entries()){
   const r=gunRounds()[n],art=fightScripts[id].at(gunShares[n]+.05,k).art
   assert(art.includes('data-gun-invuln="'+r.tank+'"')&&art.includes(roles[r.tank]+' '+invuln[jobPair[r.tank]]))
   assert(!fightScripts[id].at(gunShares[n]+1,k).art.includes('data-gun-invuln'))
  }
  {
   assert.equal(solarRounds().filter(r=>!r.swap).map(r=>r.n+1).join(''),invulnAxis[pairCode(jobPair)])
   for(const r of solarRounds()){
    if(r.handoff>=0)assert.equal(r.handoff,solarRounds()[r.n+1].first)
    if(r.swap)assert.notEqual(r.first,r.second)
    else assert.equal(r.first,r.second)
   }
   for(const id of [...rayIds,'omega','oworld']){
    const part=id==='omega'||id==='oworld'?'sworld':id
    const round=solarRound(part)
    for(const at of normalSwings[id]){
     const pic=fightScripts[id].at(at+.12,k)
     const tank=at<solarHits[part][0]?round.first:round.second
     assert.deepEqual(hitTargets(pic).map(x=>x.owner),[tank])
     const label='普攻 → '+roles[tank]
     assert(!drawPartyMembers(pic,pic.P,true).includes('data-hit-label'))
     drawStatus(id,pic.step,k,0,timeMap(id,pic.now,true)-pic.step,pic)
     assert(svgStub['#autoTarget'].innerHTML.replace(/<[^>]*>/g,'').includes(label))
     assert(!svgStub['#hud']?.innerHTML?.includes('普攻 →'))
     assert.equal(hitTargets(fightScripts[id].at(at+.64,k)).length,0)
    }
   }
   for(let id of rayIds){
    const r=solarRound(id),slots=solarSlots(id)
    assert.equal(slots.filter(p=>spanOf(p,slots[2])<1e-7).length,r.swap?6:7)
    const t=normalSwings[id].at(-1)+.12,pic=fightScripts[id].at(t,k)
    assert.equal(hitTargets(pic)[0]?.owner,r.second,id+' '+t)
   }
  }
 }
}
// Include the staggered M swings in LB, as well as the two simultaneous
// attacks in Firewall and each P6 splash pair. Test both ends of each cue.
for(const [id,times] of Object.entries(normalSwings)){
 const extra=id==='limit'?times.slice(0,3).map(t=>t+.96):[]
 for(const k of [0,1,2])for(const t of [...times,...extra])for(const age of [.01,.32,.58]){
  const pic=fightScripts[id].at(t+age,k)
  const hits=hitTargets(pic),feedback=hitFeedback(pic,pic.P,false)
  assert(hits.length>0,id+' '+t)
  if(p6Swings.includes(id))assert.deepEqual(hits.map(e=>[e.owner,e.radius]),[[0,5],[1,5]])
  if(id==='fire')assert.deepEqual(hits.map(e=>[e.source,e.owner]),[['F',1],['M',0]])
  if(id==='limit')assert.deepEqual(hits.map(e=>e.owner),[extra.includes(t)?0:1])
  if(['pull','hw','tv'].includes(id))assert.deepEqual(hits.map(e=>e.owner),[0])
  const cue=swingLabel(id,hits)
  assert(!cue.includes('坦克'))
  assert(!feedback.includes('data-hit-label'))
  const drawn=drawPartyMembers(pic,pic.P,true)
  if(['pull','omega','ray','dworld','sworld','olast'].includes(id)){
   for(const h of hits)assert(drawn.includes('data-player="'+h.owner+'"'))
   if(['pull','omega','ray'].includes(id))assert(drawn.includes('7人'))
  }else if(p6Swings.includes(id)){
   // The six behind the tanks stay one tile through every P6 swing.
   assert.deepEqual(Array.from(drawn.matchAll(/data-player="(\d)"/g),m=>+m[1]).sort(),[0,1],id+' '+t)
   assert(drawn.includes('6人'),id+' '+t)
  }else if(id==='fire'||id==='limit'){
   // Both tanks stand apart to be hit. The others keep their shared tiles.
   for(const h of hits)assert(drawn.includes('data-player="'+h.owner+'"'),id+' '+t)
   assert(drawn.includes(id==='fire'?'3人':'6人')||id==='limit'&&t>77,id+' '+t)
  }else if(id==='hw'&&t>137&&t<155.9){
   // The seven gather under one tile for Critical Error, away from MT.
   assert(drawn.includes('data-player="0"'),id+' '+t)
   assert(t<140||drawn.includes('7人'),id+' '+t)
  }else assert.equal((drawn.match(/data-player="/g)||[]).length,8,id+' '+t)
  assert(!/8 ?人/.test(drawn),id+' '+t)
  assert(hits.every(h=>drawn.includes('data-hit-flash="'+roles[h.owner]+'"')))
  if(id==='pull'){
   const drawing=drawPartyMembers(pic,pic.P,true)
   assert.equal((drawing.match(/data-player="/g)||[]).length,1)
   assert(drawing.includes('data-hit-flash="MT"'))
   assert(!drawing.includes('8 人'))
   if(hits[0].number>=4){
    assert(pic.P.every(p=>spanOf(pic.P[0],p)<1e-5))
    assert.equal(new Set(pullIcons(pic,pic.P).map(p=>p.join(','))).size,2)
   }
  }
  assert.equal((feedback.match(/data-auto-hit=/g)||[]).length,hits.length)
  for(const {owner} of hits){
   assert(cue.includes(roles[owner]))
   // One look for every hit: flash, frame and sparks, also inside a stack.
   if(age<.5)for(const part of ['flash','sparks'])assert(feedback.includes('data-hit-'+part+'="'+roles[owner]+'"'),id+' '+t+' '+part)
  }
 }
}
// Raid-wide damage gives every token that same effect.
{
 const raids=[['party',47.7],['limit',109.7],['limit',120.3],['hw',41.3],['hw',150.1],['blue',22.1],['rings',61.6],['ray',40],['sigma',121.7],['stower',156.4],['omega',210.7],['olast',exitClock.push],['memory',67.8],['magic',266.7],['magic',282.8],
  // Split into stacks, spreads or lasers, but everyone is hit at once.
  ['panto',81.3],['panto',87.3],['panto',93.3],['panto',99.3],['arms',28.4],['knock',59.1],['hw',65.4],['hw',86.4],['hw',107.5],['hw',128.8],['tv',171.5],['blue',27],['rings',37.3],['rings',47.6],
  ['sigma',144],['arrow',99.3],['exa',144.3],['agun',178.2],['dive',212.4],['meteor',254.7]]
 for(const k of [0,1,2])for(const [id,t] of raids){
  const pic=fightScripts[id].at(t+.1,k),drawn=drawPartyMembers(pic,pic.P,true)
  assert(raidHits(pic).length,id+' '+t)
  const hit=what=>new Set([...drawn.matchAll(new RegExp('data-hit-'+what+'="([^"]+)"','g'))].flatMap(m=>m[1].split(' ')))
  for(const what of ['flash','sparks'])assert.deepEqual([...hit(what)].sort(),[...roles].sort(),id+' '+t)
  if(t-.05>timing[id][0][1])assert(!drawPartyMembers(fightScripts[id].at(t-.05,k),pic.P,true).includes('data-raid-hit="'+raidHits(pic).at(-1).skill+'"'),id)
 }
}
// P2's party holds the exact centre from the shield hit until every flare and
// the shared hit are over, and only then makes room for M.
for(const k of [0,1,2])for(const v of [0,1]){
 for(let t=99;t<=flareEnd;t+=.1){
  const P=fightScripts.limit.at(t,k,v).P
  for(const i of [2,3,4,5,6,7])assert(Math.hypot(...P[i])<1,'limit '+t)
 }
 // The other tank goes straight in and waits on the clone's side of the party.
 for(shieldTank of [0,1]){
  const at=t=>fightScripts.limit.at(t,k,v).P,mate=1-shieldTank,from=at(106.7)[mate]
  for(let t=106.7,last=Infinity;t<110.6;t+=.05){
   const P=at(t),left=spanOf(P[mate],at(110)[mate])
   assert(left<=last+1e-6,'straight in '+t)
   assert(Math.hypot(...P[mate])<=Math.hypot(...from)+1e-6)
   last=left
  }
  for(let t=106.7;t<p2Finish.female;t+=.1){
   const labels=fightScripts.limit.at(t,k,v).groups.map(g=>g[1]).join()
   assert(t<113.5?['6人','7人','8人'].includes(labels):labels==='8人','one party '+t+' '+labels)
  }
  const P=at(110)
  assert(Math.abs(Math.hypot(...P[mate])/unit-3.2)<.01)
  assert(spanOf(P[mate],pt(30*shieldHour,13*unit))<11.5*unit)
  for(const i of all)assert(i===shieldTank?spanOf(P[i],P[mate])>9*unit:spanOf(P[i],P[mate])<6*unit)
 }
 shieldTank=0
 assert(spanOf(fightScripts.limit.at(113,k,v).P[2],guardStack)<1)
}
// Loop's carriers lose their maximum HP for nine seconds, then show low health.
// The tile sits on the centre of gravity of its three flare arrows.
for(const out of [0,2.5]){
 const spots=[...flareSign(out).matchAll(/translate\((-?[\d.]+) (-?[\d.]+)\) rotate/g)].map(m=>[+m[1],+m[2]])
 assert.equal(spots.length,3)
 for(const axis of [0,1])assert(Math.abs(spots.reduce((sum,p)=>sum+p[axis],0))<1e-6,'flare balance')
}
for(const k of [0,1,2])for(const [n,at] of loopBlasts.entries())for(const [age,left,low] of [[-.1,0,0],[.05,9,0],[4.5,5,0],[8.9,1,0],[9.1,0,1],[13.9,0,1],[14.1,0,0]]){
 const now=at+age,pic=now<57.3?fightScripts.loop.at(now,k):now>=69.2?fightScripts.panto.at(now,k):{mechanic:'bridge',next:'panto',clock:now,now:0,step:0,k,v:0,P:seq(8).map(i=>pt(i*45,120)),groups:[],badges:[],colors:[],bonds:[]}
 for(const i of all){
  const state=hpPenalty(pic,i),mine=carrier(n).includes(i)
  if(!mine)continue
  assert.equal(Math.ceil(state?.left||0),left,'loop '+now)
  assert.equal(!!(state?.low>=0),!!low,'loop '+now)
 }
 const drawn=drawPartyMembers(pic,pic.P,true)
 if(left)assert.equal((drawn.match(new RegExp('data-left="'+left+'"','g'))||[]).length,2,'loop '+now)
 if(low){
  assert.equal((drawn.match(/data-low-hp=/g)||[]).length,2,'loop '+now)
  assert(!drawPartyMembers(pic,pic.P,true,true).includes('data-low-hp'),'sheet '+now)
 }
}
// P2's knockback marks the pair that trades teams, until each joins the new one.
for(const k of [0,1,2])for(const v of [0,1])for(stackCase of [0,1,2,3])for(const now of [48.71,50,51.5,53,54.89,56,59.1]){
 const {swap,post,side}=partyPlan(k,!!v),pic=fightScripts.knock.at(now,k,v)
 for(const mini of [false,true]){
  const drawn=drawPartyMembers(pic,pic.P,true,mini),shown=[...drawn.matchAll(/data-exchange="(\w+)"><title>\w+ 換到(.)組/g)].map(m=>[m[1],m[2]])
  const want=now>54.8?[]:swap.filter(i=>!pic.groups.some(([ids])=>ids.includes(i))).map(i=>[roles[i],post[0].includes(i)?'左':'右'])
  assert.deepEqual(shown,want,'swap '+k+v+stackCase+' '+now)
  if(now<51)assert.equal(shown.length,side===-1?0:2)
 }
}
stackCase=0
// Pantokrator's missiles count down on the pair leaving, never on the stack.
for(const k of [0,1,2])for(const v of [0,1,2])for(let now=69.4;now<100;now+=.25){
 const pic=fightScripts.panto.at(now,k,v),drawn=drawPartyMembers(pic,pic.P,true)
 const want=[0,1,2,3].filter(n=>now<81.3+6*n-1e-6&&(!n||now>=73.3+6*n-1e-6)).flatMap(n=>pantoTeams.map(team=>[team[n],Math.ceil(81.3+6*n-now-1e-6)]))
 const shown=[...drawn.matchAll(/data-mark-for="(\d)"(?:(?!data-mark-for).)*?data-effect-id="3424"(?:(?!data-mark-for).)*?data-left="(\d+)"/g)].map(m=>[+m[1],+m[2]])
 assert.deepEqual(shown.sort(),want.sort(),'missile '+now)
 // Everyone is still drawn, alone or in a badge that counts only its own people.
 const alone=(drawn.match(/data-player=/g)||[]).length,stacked=[...drawn.matchAll(/>(\d)人</g)].reduce((n,m)=>n+ +m[1],0)
 assert.equal(alone+stacked,8,'party '+now)
 assert(!drawPartyMembers(pic,pic.P,true,true).includes('data-effect-id="3424"'))
}
// Two pairs sprint. Whatever the route, nobody stands in a fan, a puddle that
// goes off, someone else's missile, or outside their own team's beam.
for(const runs of [false,true]){
 pantoRuns=runs
 for(const v of fanAxes.keys())for(const k of [0,1,2])for(const spin of [1,-1]){
  const at=now=>pantoPositions(now,k,v,spin),north=fanSafe(v,k)
  for(let n=-1;n<=9;n++)for(const p of at(81.3+2*n)){
   const a=((angleOf(p)-north)*spin-30*n+720)%180
   assert(a>34&&a<146,'fan '+n)
  }
  for(let m=-1;m<=pantoLast;m++){
   const drops=at(pantoLock(m))
   at(pantoLock(m)+pantoBurst).forEach((p,i)=>assert(drops.every(q=>spanOf(p,q)>5.05*unit),'puddle '+m+' '+roles[i]))
  }
  for(const r of [0,1,2,3]){
   const P=at(81.3+6*r)
   for(const team of pantoTeams){
    const owner=team[r],aim=angleOf(P[team[(r+2)%4]])
    P.forEach((p,i)=>{
     assert(i===owner||spanOf(p,P[owner])>5.4*unit,'missile '+r+' '+roles[i])
     const a=(angleOf(p)-aim)*Math.PI/180,far=Math.hypot(...p)
     assert.equal(Math.cos(a)>0&&Math.abs(far*Math.sin(a))<3*unit,team.includes(i)&&i!==owner,'beam '+r+' '+roles[i])
    })
   }
  }
  let last
  for(let now=75.5;now<103;now+=.05){
   const P=at(now)
   if(last)P.forEach((p,i)=>assert(spanOf(p,last[i])/unit/.05<(pantoRun(i)?7.9:7),'pace '+now+' '+roles[i]))
   last=P
  }
 }
}
for(let now=69.4;now<100;now+=.25){
 const pic=fightScripts.panto.at(now,0,0),drawn=drawPartyMembers(pic,pic.P,true)
 const alone=all.filter(i=>sprintOn(pic,i)&&drawn.includes('data-player="'+i+'"')).length
 assert.equal((drawn.match(/data-sprint=/g)||[]).length,alone,'sprint '+now)
 assert(!drawPartyMembers(pic,pic.P,true,true).includes('data-sprint'))
}
// After the fourth missile nothing is left to place, so its owners walk in.
for(const runs of [false,true]){
 pantoRuns=runs
 for(const team of pantoTeams){
  const far=now=>Math.hypot(...pantoPositions(now,0,0,1)[team[3]])/unit
  for(let now=99.35;now<102.7;now+=.05)assert(far(now+.05)<=far(now)+1e-6,'walks in '+now)
  assert(far(101)<5&&far(102.7)<5)
 }
}
// The sprinting melee never leave attack range: 3 yalms outside the ring.
for(let now=pantoTurn;now<102.8;now+=.05)for(const i of [4,5])assert(Math.hypot(...pantoPositions(now,0,0,1)[i])<=15*unit,'melee '+now)
// The casters stay in the stack until the puddle under them appears, then dash
// once along the line to the usual missile spot. The next puddle is in front.
for(const i of [2,7]){
 const at=(now,runs=true)=>{pantoRuns=runs;const P=pantoPositions(now,0,0,1);pantoRuns=true;return P}
 const hit=pantoMissile(i),mates=pantoTeams.find(team=>team.includes(i))
 const from=at(hit-2.44)[i],to=at(hit-.01)[i],usual=at(hit-.01,false)[i]
 for(let now=hit-6;now<hit-2.44;now+=.1)assert(spanOf(at(now)[i],at(now)[mates[0]])<2*unit,'stays '+roles[i]+' '+(hit-now))
 for(let now=hit-2.8;now<hit-2.44;now+=.1)assert(spanOf(at(now)[i],from)<.01,'waits '+roles[i])
 for(let now=hit-2.43;now<hit;now+=.1)assert(Math.abs(spanOf(from,at(now)[i])+spanOf(at(now)[i],usual)-spanOf(from,usual))<.01,'straight '+roles[i])
 assert(spanOf(to,usual)<1.1*unit&&spanOf(from,at(pantoLock((hit-81.3)/2))[i])>15*unit)
}
// Puddles against the logs: 0.45 s before the fan, gone off 2.98 s later.
for(const [n,at] of [[-1,78.85],[0,80.85],[8,96.85]])assert(Math.abs(pantoLock(n)-at)<.01)
assert.equal(pantoBurst,2.98)
assert.deepEqual([4,5,2,7].map(i=>sprintOn({mechanic:'panto',now:pantoMissile(i)-1},i)),[true,true,true,true])
assert.deepEqual([4,5,2,7].map(i=>sprintOn({mechanic:'panto',now:pantoMissile(i)-3},i)),[true,true,false,false])
// The owner eases out of the stack when the missile lands, then lies over it at
// one small offset and moves as they really do, never towards or away from it.
for(const team of pantoTeams)for(const n of [1,2,3]){
 const spot=now=>{
  const pic=fightScripts.panto.at(now,0,0),drawn=drawPartyMembers(pic,pic.P,true)
  const m=drawn.match(new RegExp('data-player="'+team[n]+'"[^>]*><g transform="translate\\((-?[\\d.e-]+)[ ,]+(-?[\\d.e-]+)'))
  assert(m,'owner '+now)
  return {drawn:[+m[1],+m[2]],real:pic.P[team[n]]}
 }
 const off=pantoLock(3*n-2)+.09
 for(let now=73.32+6*n,gap=0;now<73.9+6*n;now+=.05){const s=spot(now),d=spanOf(s.drawn,s.real);assert(d>=gap-1e-6&&d<gap+2.5,'ease '+now);gap=d}
 for(let now=73.92+6*n;now<off;now+=.05){const s=spot(now);assert(Math.abs(spanOf(s.drawn,s.real)-(pantoRun(team[n])==='late'?0:18))<.01,'offset '+now)}
 let last=spot(73.92+6*n)
 for(let now=73.97+6*n;now<81.3+6*n;now+=.05){
  const s=spot(now),slip=[0,1].map(a=>s.drawn[a]-last.drawn[a]-s.real[a]+last.real[a])
  assert(Math.hypot(...slip)<1,'bounce '+now)
  last=s
 }
}
// Both Cosmo Arrows: while a lane is lit, no tile is drawn with its middle inside.
// Tanks are always named MT or ST, and a limit break is LB3.
for(const id of ['memory','magic'])for(const k of [0,1,2])for(let now=timing[id][0][1]+.1;now<timing[id].at(-1)[1];now+=.7){
 const pic=fightScripts[id].at(now,k,0)
 assert(!/首坦|次坦|三級極限|坦克? LB3|補師? LB3/.test(JSON.stringify(pic)),id+' '+now)
}
// The tanks stand still through each Cosmo Dive, and MT through the swings after it.
for(const [id,from,hit,end] of [['arrow',96,99.3,110.3],['dive',210,212.4,223.3]])for(const k of [0,1,2])for(const v of [0,1]){
 const at=t=>{const pic=fightScripts[id].at(t,k,v);return tankIcons(pic,autoIcons(pic,pic.P))},still=at(from)
 for(let t=from;t<end;t+=.1)for(const i of t<hit+.5?[0,1]:[0])assert(spanOf(at(t)[i],still[i])<.01,id+' '+roles[i]+' '+t.toFixed(1))
}
// Tiles may stand beside the real spot, but they never jump there. Whoever has
// no tile of their own is under a shared badge, which stays on the real spot.
{
 const drawn=(id,t,k,n)=>{
  const at=timeMap(id,t,true),s=Math.min(Math.floor(at),n-1),pic=scenePose(id,s,k,0,at-s)
  const art=drawPartyMembers(pic,pic.P,true)
  if(!art)return null
  const own=pic.P.map(()=>[0,0]),rest=new Set(all)
  for(const m of art.matchAll(/data-player="(\d)"[^>]*><g transform="translate\(([^)]*)\)/g)){
   const p=m[2].split(/[ ,]+/).map(Number);rest.delete(+m[1]);own[m[1]]=[p[0]-pic.P[m[1]][0],p[1]-pic.P[m[1]][1]]
  }
  return {own,rest}
 }
 for(const it of data)for(const k of [0,1,2]){
  let last=null
  for(let t=timing[it.id][0][1];t<timing[it.id].at(-1)[1];t+=.05){
   const now=drawn(it.id,t,k,it.steps.length)
   if(now&&last)for(const i of all)if(!(now.rest.has(i)&&last.rest.has(i)))
    assert(spanOf(now.own[i],last.own[i])<8.5,'jump '+it.id+' '+roles[i]+' '+t.toFixed(2)+' '+spanOf(now.own[i],last.own[i]).toFixed(1))
   last=now
  }
 }
 // The tank keeps his place beside the seven where one mechanic runs into the next.
 for(const [from,to] of [['pull','loop'],['ray','delta'],['omega','oworld']])for(const k of [0,1,2]){
  const a=fightScripts[from].at(timing[from].at(-1)[1]-1e-4,k),b=fightScripts[to].at(timing[to][0][1],k)
  const p=autoIcons(a,a.P),q=autoIcons(b,b.P)
  for(const i of all)assert(spanOf(p[i],q[i])<.1,from+' to '+to+' '+roles[i])
 }
}
// The beetle of the first Dynamis run never moves.
for(const k of [0,1,2])for(const id of ['delta','dworld'])for(let t=timing[id][0][1];t<86.7;t+=.2){
 if(t>=timing[id].at(-1)[1])break
 const seen=fightScripts[id].at(t,k).art
 if(seen.includes('>蟲<'))assert(seen.includes(boss(deltaBeetle,'蟲',gold)),'beetle '+id+' '+t.toFixed(1))
}
// The third World opens with one straight walk each, never back or sideways.
for(const k of [0,1,2])for(const code of [omegaKit.base,'2030100','3002010']){
 omegaCode=code
 const drawn=(id,t)=>{const pic=fightScripts[id].at(t,k);return autoIcons(pic,pic.P)}
 const first=drawn('oworld',233.14),last=drawn('oworld',239.2)
 drawn('omega',233.14).forEach((p,i)=>assert(spanOf(p,first[i])<.01,'jump '+roles[i]))
 let prev=first
 for(let t=233.16;t<239.2;t+=1/30){
  const now=drawn('oworld',t)
  for(const i of all){
   assert(spanOf(now[i],last[i])<=spanOf(prev[i],last[i])+.01,'back '+roles[i]+' '+t.toFixed(2))
   assert(spanOf(first[i],now[i])+spanOf(now[i],last[i])<spanOf(first[i],last[i])+.1,'sideways '+roles[i]+' '+t.toFixed(2))
   assert(spanOf(now[i],prev[i])<3,'fast '+roles[i]+' '+t.toFixed(2))
  }
  prev=now
 }
}
omegaCode=omegaKit.base
for(const [id,first] of [['arrow',84.2],['agun',160.7]])for(const k of [0,1,2])for(const v of [0,1])for(const n of [0,1]){
 const lanes=(n?!v:v)?[15,7.5,2.5,2.5,7.5,12.5,17.5]:[0,7.5,12.5,17.5]
 for(const [beat,d] of lanes.entries())for(const late of [0,.1,.2,.29])for(const mini of [false,true]){
  const now=first+2*(n+beat)+late,pic=fightScripts[id].at(now,k,v),drawn=drawPartyMembers(pic,pic.P,true,mini)
  const spots=[...drawn.matchAll(/data-player="\d"[^>]*><g transform="translate\(([^)]*)\)/g)].map(m=>m[1].split(',').map(Number))
  assert(id==='arrow'||spots.length===8)
  for(const p of [...spots,...pic.P])for(const z of p)assert(Math.abs(Math.abs(z)-d*unit)>(beat?2.5:5)*unit,'lane '+id+' '+now)
 }
}
// With the centre lanes last, nobody leaves a corner before they have gone off.
for(const [id,first] of [['arrow',84.2],['agun',160.7]])for(const k of [0,1,2]){
 const still=fightScripts[id].at(first+5.6,k,0).P
 for(let now=first+5.6;now<=first+8;now+=.1)for(const i of all)assert(spanOf(fightScripts[id].at(now,k,0).P[i],still[i])<.01,'early '+id+' '+now)
}
// Nobody is moved faster than a sprint anywhere in either set.
for(const [id,from,to] of [['arrow',84.3,99],['agun',160.8,176]])for(const k of [0,1,2])for(const v of [0,1]){
 let last=fightScripts[id].at(from,k,v).P
 for(let now=from+.05;now<to;now+=.05){
  const P=fightScripts[id].at(now,k,v).P
  for(const i of all)assert(spanOf(P[i],last[i])/unit/.05<8,'speed '+id+' '+now)
  last=P
 }
}
// Every status, in every mechanic: upper-right corner, one row, one size,
// Dynamis leading and the number in line next.
for(const it of data)for(const k of [0,1,2])for(const v of [0,1])for(let now=timing[it.id][0][1]+.1;now<timing[it.id].at(-1)[1];now+=.7){
 const pic=fightScripts[it.id].at(now,k,v),drawn=drawPartyMembers(pic,pic.P,true)
 for(const row of drawn.split('data-status-row="').slice(1)){
  const at=row.match(/transform="translate\(([\d.]+) (-[\d.]+)\)"/)
  assert(at&&(at[1]==='17.75'||at[1]==='29.25')&&at[2]==='-17',it.id+' '+now)
  const count=+row.split('"')[0],part=row.split('data-mark-for=')[0]
  const icons=(part.match(/<image[^>]*reference[^>]*>/g)||[]).slice(0,count)
  icons.forEach(icon=>assert(icon.includes('width="17"')&&icon.includes('y="-11.3'),it.id+' '+now+' '+icon))
  const order=[...part.matchAll(/data-effect-id="(\d+)"/g)].slice(0,count).map(m=>[3444,3446].includes(+m[1])?0:numbers.includes(+m[1])?1:2)
  assert.deepEqual(order,[...order].sort(),it.id+' order '+now)
 }
}
// Dynamis: the jumps pick these people by distance, and from then on the stacks never leave.
for(const k of [0,1,2]){
 for(const v of [0,1])for(const [id,start] of Object.entries(worldStart)){
  const order=id==='dworld'?all:worldOrder(id,k)
  for(const [far,chain] of worldChains[id](k).entries())chain.forEach((slot,n)=>
   assert.equal(worldHops(fightScripts[id].at(start+n,k,v).P,order[chain[0]],!!far)[n],order[slot],id+' jump '+n))
 }
 for(const [clock,want] of [[86.9,[0,0,0,0,0,0,0,0]],[89,[0,0,1,1,1,1,1,1]],[182.6,[1,1,1,1,2,2,2,2]],[247.4,[2,2,2,2,2,2,3,3]],[265.4,[3,3,3,3,3,3,3,3]]])
  assert.deepEqual(all.map(i=>dynamisStacks({mechanic:'olast',now:clock,k},i)).sort(),want)
 for(const it of data.filter(it=>it.p===5||it.id==='memory'))for(const v of [0,1])for(let now=timing[it.id][0][1]+.1;now<timing[it.id].at(-1)[1]-.1;now+=.5){
  const pic=fightScripts[it.id].at(now,k,v),drawn=drawPartyMembers(pic,pic.P,true)
  for(const m of drawn.matchAll(/data-player="(\d)"/g)){
   const n=dynamisStacks(pic,+m[1]);if(!n)continue
   const own=drawn.split('data-mark-for="'+m[1]+'"')[1]?.split('data-mark-for=')[0]||''
   assert(own.includes('data-effect-id="3444" data-stacks="'+n+'"'),'dynamis '+it.id+' '+now+' '+roles[m[1]])
  }
 }
}
// The bar goes before the carriers' own towers two rounds later. The beetle's
// carriers in P5 take the same penalty, over before the solar ray.
assert(penaltyTime+lowTime<18-.02)
assert(beetleClear<solarHits.olast[0])
for(const k of [0,1,2])for(const [age,left,low] of [[-.1,0,0],[.05,9,0],[4.5,5,0],[8.9,1,0],[9.1,0,1],[13.9,0,1],[14.1,0,0]]){
 const pic=fightScripts.olast.at(beetleBlast+age,k),owners=worldOrder('olast',k).slice(0,2)
 for(const i of all){
  const state=hpPenalty(pic,i),mine=owners.includes(i)
  assert.equal(Math.ceil(state?.left||0),mine?left:0,'olast '+age)
  assert.equal(state?.low>=0,!!(mine&&low),'olast '+age)
 }
 const drawn=drawPartyMembers(pic,pic.P,true)
 assert.equal((drawn.match(/data-left=/g)||[]).length,left?2:0,'olast '+age)
 assert.equal((drawn.match(/data-low-hp=/g)||[]).length,low?2:0,'olast '+age)
}
// Cast bars live in their own layer. The animation draws it over the players,
// and the stills leave it out.
for(const it of data)for(const [from,to] of visibleCasts(it.id,timing[it.id][0][1]+.01).slice(0,1)){
 const pic=fightScripts[it.id].at(Math.max(from,timing[it.id][0][1])+.02,0)
 assert(!pic.art.includes('data-caster=')&&pic.casts.includes('data-caster='),it.id)
 assert(!stillLayers(pic,.5).includes('data-caster='),it.id)
}
for(let n=1;n<=6;n++){
 makeField(n)
 assert.equal((svgStub['#floor'].innerHTML.match(/data-base="circle"/g)||[]).length,4)
 assert.equal((svgStub['#floor'].innerHTML.match(/data-base="square"/g)||[]).length,4)
 // Rim landmarks: 8 large crystals (3 gems each) and 64 small ones, every 5 degrees.
 const rim=kind=>[...svgStub['#floor'].innerHTML.split('data-rim="'+kind+'"')[1].split('</g>')[0].match(/d="([^"]+)"/)[1].matchAll(/M(\S+) ([^L]+)L/g)].map(m=>[+m[1],+m[2]])
 assert.equal(rim('large').length,24)
 const tips=rim('small').map(([x,y])=>(Math.atan2(x,-y)*180/Math.PI+360)%360).sort((a,b)=>a-b)
 assert.equal(tips.length,64)
 tips.forEach((a,i)=>assert.ok(Math.abs(a-(Math.floor(i/8)*45+(i%8+1)*5))<.1))
}
// Waymarks: published coordinates and base sizes measured in game.
{
 makeField(1)
 const html=svgStub['#floor'].innerHTML
 marks.forEach((m,i)=>{
  const part=html.split('data-waymark="'+m[0]+'"')[1],size=+part.match(i%2?/width="([\d.]+)"/:/<circle r="([\d.]+)"/)[1]
  assert(Math.abs(size/unit-(i%2?2.25:1.28))<.001,m[0])
  const [x,y]=wayCoords(m)
  assert(Math.abs(Math.hypot(x,y)/unit-13)<.001)
 })
 // A 2-yalm P1 tile must be 2 yalms wide on the field. The source tile is 2.025.
 assert(Math.abs(2.025*plates[1][3]-2)<.001)
}
console.log('OK clocks, cues, knockback, intercepts, green holders, hops, tank cooldowns, auto attacks, waymarks')

// Compare positions in the mechanic's local frame rather than absolute screen coordinates.
const faceOffset=(p,heading)=>(angleOf(p)-heading+540)%360-180
for(const k of [0,1,2]){
  for (const v of [0,1]) {
    const shield=fightScripts.limit.at(106.65,k,v).P
    const face=30*shieldHour
    // The party holds the centre, clear of the 5 m shield splash.
    for(shieldTank of [0,1])for(const t of [100,106.69,106.75,107.19]){
     const pic=fightScripts.limit.at(t,k,v),hit=fightScripts.limit.at(106.7,k,v).P[shieldTank]
     if(t>100)assert(spanOf(pic.P[2],hit)>5*unit,'shield splash '+t)
     assert(spanOf(pic.P[2],O)<1)
     assert(pic.art.includes('data-guard-line="F"'))
    }
    for(shieldTank of [0,1]){
     const share=fightScripts.limit.at(110.05,k,v),near=share.P.filter(p=>spanOf(p,share.P[2])<6*unit)
     assert.equal(near.length,7)
     assert(spanOf(share.P[shieldTank],share.P[2])>6*unit)
    }
    shieldTank=0
    assert(faceOffset(shield[0],face)<0 && faceOffset(shield[1],face)>0)
    const sig=fightScripts.sigma.at(130.55,k,v).P
    for (const [n,[i,j]] of sigmaPairs.entries()){
      if(k===1) assert(sig[i][1]<sig[j][1] && sig[j][1]<0 && sig[i][0]===sig[j][0])
      else assert(sig[i][0]<sig[j][0] && sig[i][1]===sig[j][1] && Math.sign(sig[i][1])===(k===2?1:-1))
      if(n>0) assert(sig[i][k===1?0:1]>sig[sigmaPairs[n-1][0]][k===1?0:1])
    }
    const towers=fightScripts.stower.at(156.4,k,v).P
    for(const [i,j] of sigmaPairs){
      const distance=spanOf(towers[i],towers[j])/unit
      assert(v?distance>=34:distance>=20&&distance<=26)
    }
  }
  for(const t of [22.1,32.3,42.6]){
    const id=t<29?'blue':'rings'
    const {L,R,left,right,share}=bluePattern(t)
    const spread=fightScripts[id].at(t,k).P
    const stack=fightScripts[id].at(share,k).P
    for(const side of [left,right])assert(side.every(i=>spanOf(stack[i],stack[side[0]])<.001))
    if(k<2)for(const side of [L,R])side.forEach((i,n)=>assert(Math.abs(Math.abs(faceOffset(spread[i],0))-(67.5+22.5*n))<1e-5))
  }
  for(const [n,T] of hwTimes.entries()){
    const e=hwEvents(n,k),{far,near,remote,local}=e
    const at=t=>fightScripts.hw.at(t,k)
    const marks=t=>{const pic=at(t);return drawPartyMembers(pic,pic.P,true)}
    assert(T<e.towerStatus&&e.towerStatus<e.clear&&e.clear<far)
    const status='data-effect-id="2941"'
    // The rot beside the big circle or stack icon is what tells the pairing.
    for(const v of [0,1])for(const t of n?[T-5]:[43,T-5]){
     const pic=fightScripts.hw.at(t,k,v),[big,share]=hwPairs(n),smell=t<44.3
     const held=i=>(playerMarks(pic,i).match(/data-effect-id="\d+"/g)||[]).map(x=>+x.match(/\d+/)[0])
     const red=smell?3438:3526,blue=smell?3439:3429
     for(const i of big)assert.deepEqual(held(i),[smell?3437:3525,v?red:blue],'big circle rot '+t)
     for(const i of share)assert.deepEqual(held(i),[smell?3436:3524,v?blue:red],'stack rot '+t)
     for(const i of hwPairs(n).slice(2).flat())assert.equal(held(i).length,1)
    }
    assert(!marks(T-.01).includes(status))
    assert(marks(T+.04).includes(status)&&!marks(e.clear+.01).includes(status))
    if(n<3)assert(remote.clear<near&&far<e.contact)
    else assert(local.clear<T&&near===e.active+hwFirstCheck)
    for(const {kind,at:cut,hit,clear,ids} of e.events){
     const has=t=>at(t).bonds.some(x=>x[2]===kind)
     const distance=t=>spanOf(...ids.map(i=>at(t).P[i]))/unit
     assert(has(cut-.002)&&!has(cut+.002))
     if(n!==3||kind==='remote')assert.equal(distance(cut-.01)>hwRange,kind==='local')
     assert.equal(distance(cut+.01)>hwRange,kind==='remote')
     assert(at(hit+.01).art.includes('data-patch-break="'+kind+'"'))
     assert(!at(cut-.01).art.includes('data-patch-break="'+kind+'"'))
     assert(!at(clear).art.includes('data-patch-break="'+kind+'"'))
     for(const icon of ['219862.png','218022.png']){
      assert(!marks(hit-.01).includes(icon))
      assert(marks(hit+.03).includes(icon)&&marks(clear-.01).includes(icon))
      assert(!marks(clear+.01).includes(icon))
     }
    }
    if(n<3){
      assert.equal(tetherPrompt('hw',k,far+.5)[2],'wait')
      assert.equal(tetherPrompt('hw',k,remote.clear+.02)[2],'move')
      for(const i of hwPairs(n)[0])assert(Math.abs(spanOf(hwState(k,far).P[i],O)/unit-13)<.001)
      assert(near>far+patchDuration)
      // They only ever close in, stop inside the break distance and stay there,
      // clear of the old hosts' bursts.
      const gap=t=>spanOf(...local.ids.map(i=>at(t).P[i]))/unit
      for(let t=e.contact+.2;t<e.expiry;t+=.05)assert(gap(t+.05)<gap(t)+1e-6,'near pair '+t)
      assert(gap(e.expiry)<hwRange-.3&&gap(e.expiry)>8)
      const last=at(e.expiry).P
      for(const i of local.ids)for(const j of [...hwPairs(n)[0],...hwPairs(n)[1]])assert(spanOf(last[i],last[j])>5.5*unit)
    }else assert(near<T&&far>T+1)
  }
  for (const [t,expect] of [[78,'wait'],[80.99,'wait'],[81.01,'move'],[93.99,'wait'],[94.02,'move']]){
    assert.equal(tetherPrompt('dworld',k,t)[2],expect)
  }
  for (const [t,count] of [[79.69,2],[deltaFirst(k)+.01,1],[94.01,1],[deltaSecond(k)+.01,0]]) {
    assert.equal(fightScripts.dworld.at(t,k).bonds.filter(b=>b[2]==='local').length,count)
  }
  // The first pair waits for the last Pile Pitch mark. The other pair
  // must wait for both chains, even if its own icons have already cleared.
  const holders=(t,code)=>deltaEffects(fightScripts.dworld.at(t,k)).flatMap((tiles,i)=>tiles.some(b=>b.id===code)?[i]:[])
  for(const [time,ids] of [[68.49,[]],[68.51,[2]],[73.61,[2,4,5,6,7]],[74.01,all],[79.24,[0,1,3,4,5,6,7]],[80.61,[0,1,3]],[81.01,[]]]){
   assert.deepEqual(holders(time,2534),ids)
  }
  assert.deepEqual(holders(74.3,2941),[4,5,6,7])
  assert.deepEqual(holders(78.61,2941),[])
  const jumps=[[0,1],[[2,4],[4,7],[4,6]][k],[[3,5],[5,6],[5,7]][k]]
  // Each debuff counts down in whole seconds, in play only.
  const lefts=(t,code,mini)=>deltaEffects(fightScripts.dworld.at(t,k),mini).map(row=>row.find(b=>b.id===code)?.left)
  for(const [t,n] of [[73.61,5],[74.61,4],[78.59,1]])assert.deepEqual(lefts(t,2941).slice(4),Array(4).fill(n),'vuln '+t)
  assert.deepEqual([lefts(68.51,2534)[2],lefts(74.01,2534)[0],lefts(80.9,2534)[0]],[7,7,1])
  jumps.forEach((ids,n)=>ids.forEach(i=>assert.deepEqual([.01,2.5,4.9].map(a=>lefts(87+n+a,2941)[i]),[5,3,1],'jump '+n)))
  for(const mini of [false,true]){
   const pic=fightScripts.dworld.at(89.1,k)
   assert.equal((drawPartyMembers(pic,pic.P,true,mini).match(/data-left="/g)||[]).length,mini?0:6)
  }
  for(const t of [86.9,87.1,88.1,89.1,90.45,91.8,92.1,93.65,94.01]){
   const targets=jumps.flatMap((ids,n)=>t>=87+n&&t<92+n?ids:[]).sort()
   assert.deepEqual(holders(t,2941),targets)
   assert.equal(tetherPrompt('dworld',k,t)?.[1]===2941,targets.length>0)
  }
  for(const [t,icon,count] of [[79.24,'219861',7],[80.7,'219861',3],[89.1,'215057',6],[93.65,'215057',2]]){
   const pic=fightScripts.dworld.at(t,k)
   for(const mini of [true,false])assert.equal(drawPartyMembers(pic,pic.P,true,mini).split(icon+'.png').length-1,count)
  }
  for(const t of [deltaFirst(k),deltaSecond(k)]){
   const on=deltaEffects(fightScripts.dworld.at(t+.01,k))
   assert(on.every(row=>row.length===2&&row[0].id===2530&&row[1].id===3516&&row.every(b=>b.count===2)))
   assert.deepEqual(holders(t+1,3516),[])
  }
  if(k===1)assert(fightScripts.dworld.at(73.6,k).P[2][0]>0)
}
for(const tv of [0,1]){
  omegaCode=omegaKit.change(omegaCode,5,tv)
  const P=omegaFormation('oworld',2)
  assert(P[2][1]<0&&P[3][1]>0&&P[5][1]>0)
  assert(P[4][0]*(tv?1:-1)>0)
}
console.log('OK shield, Sigma, towers, stacks, HW, Delta and Omega')

for(let k of [0,1,2])for(let tv of [0,1])for(let bug of [0,1,2,3]){
 omegaCode=omegaKit.change(omegaCode,'5',tv)
 omegaCode=omegaKit.change(omegaCode,'6',bug)
 const {actors,lines,src,at}=omegaBlaster(k)
 const begin=timeMap('olast',0),end=timeMap('olast',.77),hits={}
 for(let t=begin;t<end;t+=.01){
  const P=at(t)
  for(let i of [0,1]){
    let j=t<lines[i].hit?i+2:i
    const dx=P[j][0]-src[0],dy=P[j][1]-src[1],ds=Math.hypot(dx,dy)
    P.forEach(([x,y],id)=>{
      if(id===j)return
      const s=((x-src[0])*dx+(y-src[1])*dy)/ds,d=Math.abs((x-src[0])*dy-(y-src[1])*dx)/ds
      const key=i+'-'+j+'-'+id
      if(s>0&&s<ds&&d<16.5) hits[key]=Math.min(hits[key]??Infinity,Math.round(d*10)/10)
    })
  }
 }
 assert.deepEqual(hits,{},[k,tv,bug].join("/"))
}

// Test both the event model and the output markup. Keep captions in sync with
// the actual party selection; evaluating a frame must not alter the formation.
const hitAt=(id,time,k=1,v=0)=>damageRows(fightScripts[id].at(time,k,v))
for(let k=0;k<3;k++)for(let v=0;v<2;v++){
 for(rotation of [1,-1]){
  for(const time of [69.2,69.8,71.29]){
   const pic=fightScripts.panto.at(time,k,v)
   assert.equal(new Set(pic.P.map(p=>p.join())).size,8)
   assert.deepEqual(pic.P,pantoHome)
   assert(pic.P.every(p=>Math.hypot(...p)<7.2*unit))
  }
  for(let j=0;j<4;j++){
   const rows=hitAt('panto',81.32+6*j,k,v)
   assert.equal(rows[0].target,(j+1)+'麻')
   assert(rows[1].target.startsWith(((j+2)%4+1)+'麻'))
   for(const hits of [rows,hitAt('loop',29.12+9*j,k,v)]){
    const markup=damageMarkup(hits)
    assert(!/[1-4]麻/.test(markup))
    assert.deepEqual([...markup.matchAll(/class="effectIcon"[^>]*alt="([^"]+)"/g)].map(m=>m[1]),
     [j,(j+2)%4].map(i=>effectInfo[numbers[i]][1]))
   }
   assert(damageMarkup(rows).includes('各 3 人分攤'))
   for(const at of [80.5+6*j,81.32+6*j]){
    const pic=fightScripts.panto.at(at,k,v)
    drawStatus('panto',pic.step,k,v,timeMap('panto',at,true)-pic.step,pic)
    const hud=svgStub['#hud'].innerHTML
    assert(!/[1-4]\s*號/.test(hud))
    if(!pic.panto.hit)for(const [name,n] of [['飛彈',j],['光束',(j+2)%4]])assert(hud.includes(name+' '+pantoTeams.map(team=>roles[team[n]]).join(' '))&&hud.includes(statusIcon(numbers[n])))
   }
  }
 }
 for(const t of [211.49,214.45,221,229.61,232.58]){
  const pic=fightScripts.omega.at(t,k,v)
  assert(pic.P.every(p=>spanOf(p,pic.P[0])<1e-6))
  assert.equal(new Set(autoIcons(pic,pic.P).map(p=>p.join())).size,2)
 }
 const m=hitAt('meteor',meteorClock.hit+.01,k,v)
 assert.deepEqual(m.map(x=>x.target.split('、').length),[3,5])
 assert.equal(new Set(m.flatMap(x=>x.target.split('、'))).size,8)
}
rotation=1
assert.deepEqual(hitAt('pull',17).map(e=>e.target),['MT'])
assert.deepEqual(hitAt('fire',19.4).map(e=>e.target),['ST','MT'])
// The reader's own M and F split moves the two tanks, the aggro and the pull.
const firePlaces=[1,0].map(choice=>{maleChoice=choice;return [0,1,2].map(k=>fightScripts.fire.at(14.5,k).P)})
firePlaces[0].forEach((P,k)=>{
 const other=firePlaces[1][k]
 assert.deepEqual(P.slice(2),other.slice(2))
 assert.deepEqual([P[0],P[1]],[other[1],other[0]])
})
for(maleChoice of [1,0]){
 const m=maleTank(),f=1-m
 assert.deepEqual(hitAt('fire',19.4).map(e=>e.target),[roles[f],roles[m]])
 for(const k of [0,1,2]){
  fightScripts.fire.at(14.5,k).P.forEach((p,i)=>assert((p[0]<0)===firewallTeams()[0].includes(i)))
  // The two tanks and the six fold straight into eight at the bow bait.
  for(let t=77.4;t<82;t+=.02){
   const labels=fightScripts.limit.at(t,k).groups.map(g=>g[1]).join()
   assert(labels==='8人'||t<79.5&&labels==='6人',k+' '+t+' '+labels)
  }
  const pull=fightScripts.limit.at(70,k)
  assert(pull.P[m][0]<-6*unit&&pull.P[f][1]<-4*unit)
 }
}
assert.equal(hitAt('hw',129.21).length,3)
assert(!damageMarkup(hitAt('hw',129.21)).includes('最低需要減傷'))
assert.equal(hitAt('hw',129.21)[1].profile.damage,28000)
assert.equal(hitAt('hw',117.05)[0].profile.damage,35200)
assert.equal(hitAt('memory',67.81)[0].target,'全體')
// Cue appearance follows encounter time, even if a frame is sought twice.
const cuesAt=(mechanic,now,k=1,v=0)=>damageCues({mechanic,now,k,v})
for(const [id,at] of [['pull',3.86],['panto',81.3],['hw',41.3],['sigma',121.7],['omega',210.7],['memory',67.8]]){
 const read=t=>cuesAt(id,t).find(r=>r.at===at)
 assert(!read(at-1.01))
 const cue=read(at-1)
 assert(cue&&cue.target===read(at).target)
 const state=t=>cueState(t,at,cue.end)
 assert.equal(state(at-.01).state,'pending')
 assert.equal(state(at).flash,1)
 assert.equal(state(at+.5).flash,0)
 assert(state(cue.end-.7).alpha>state(cue.end-.2).alpha)
 assert.equal(state(at).flash,1)
 assert(!read(cue.end))
}
assert.equal(cuesAt('hw',hwEvents(3,1).remote.hit-.95).length,4)
assert.equal(cuesAt('oworld',246.5).flatMap(e=>e.chain||e).length,7)
assert.equal(cuesAt('oworld',246.5).length,3)
assert(damageCues({mechanic:'loop',now:20.65,k:0,v:0},{id:'pull',p:1,v:0}).some(e=>e.at===19.91))
assert.deepEqual(damageFloor({damage:68000}),{total:.1,remaining:.1})
assert.deepEqual(damageFloor({damage:100000},{hp:68000,shield:8000}),{total:32.1,remaining:24.1})
assert.deepEqual(damageFloor({damage:304000,tank:true},{tankHP:110000,shield:8000}),{total:63.9,remaining:61.2})
assert.deepEqual(damageFloor({damage:49000}),{total:0,remaining:0})
damageOptions.enabled=true
const counted=new Set()
for(const it of data){
 const start=timing[it.id][0][1],end=timing[it.id].at(-1)[1]
 let found=false
 for(let now=start;now<end;now+=.25){
  const rows=hitAt(it.id,now)
  for(const e of rows){
   assert(e.target&&!e.target.includes('undefined')&&e.profile?.damage>0,it.id+' '+e.skill)
   counted.add(e.profile.basis||e.profile);found=true
  }
  if(rows.length)assert(damageMarkup(rows).includes('最低需要減傷'))
 }
 assert(found,it.id)
}
assert.deepEqual(damageBook.filter(e=>!e.summary&&!counted.has(e)),[])
damageOptions.enabled=false
console.log('OK all chapters, '+counted.size+' incoming damage profiles, opening formations, labels and shield math')
for(const it of data){
 const at=timing[it.id].at(-1)[1]
 for(let k=0;k<3;k++){
  const art=fightScripts[it.id].at(at,k).casts
  assert(!art.includes('data-progress="0.00000"'),it.id)
 }
}
// A section ends with no cast on screen. The third World is the exception, as
// the beetle has just begun the cast that the fourth one resolves.
for(const block of blocksOfFight){
 const {it,to}=block.parts.at(-1)
 for(let k=0;k<3;k++){
  const art=fightScripts[it.id].at(timeMap(it.id,to),k).casts
  assert.equal(art.includes('data-caster='),block.id==='oworld',block.id)
 }
}
// Every step belongs to exactly one section, in the order of the fight.
assert.deepEqual(allParts.flatMap(({it,from,to})=>seq(to-from).map(n=>it.id+(from+n))),data.flatMap(it=>it.steps.map((_,n)=>it.id+n)))
assert.deepEqual([1,2,3,4,5,6].map(p=>blocksOfFight.filter(b=>b.p===p).length),[3,3,3,1,8,7])
assert.equal(partAt('dworld',1.99).block.id,'delta')
assert.equal(partAt('dworld',2).block.id,'dworld')
for(const block of blocksOfFight)assert(block.title&&block.intro,block.id)
for(const id of ['memory','arrow','exa','agun']){
 const at=timing[id].at(-1)[1],next=data[data.findIndex(it=>it.id===id)+1]
 assert.equal(visibleCasts(id,at).length,0)
 assert.equal(visibleCasts(next.id,at+1/30).length,1)
}
assert.equal(hitAt('limit',110.15)[1].sequence.damage,155000)
assert.equal(hitAt('hw',129.2)[1].sequence.damage,74000)
assert.equal(hitAt('kyrios',108.05)[0].sequence.damage,112000)
console.log('OK clean end frames, next cast timings and combined damage')

const eastWest=positionShots('panto')[0][3]
assert.notEqual(eastWest[0],eastWest[1])
assert.equal(eastWest[1],eastWest[2])
assert.equal(new Set(positionShots('kyrios')[0][3]).size,3)

// Presentation must not change assignments or collapse a partially formed team.
for(const k of [0,1,2]){
 const render=(id,time,v=0)=>{
  const pic=fightScripts[id].at(time,k,v)
  return drawPartyMembers(pic,pic.P,true)
 }
 for(const id of ['sworld','oworld','olast']){
  const text=signGuideHTML(id,k)
  assert(text.indexOf('頭標順位')<text.indexOf('站點・'))
  for(const {key} of orderMarks(id,k,0))if(key)assert(text.includes(signFile(key)))
 }
 // Sigma opens out of its single tile, never in one jump.
 assert(render('sigma',sigmaOpen-.05).includes('8人'))
 for(let t=sigmaOpen,last;t<126.6;t+=1/30){
  const seen=[...render('sigma',t).matchAll(/data-player="(\d)"[^>]*><g transform="translate\(([-\d.e]+)[ ,]([-\d.e]+)\)/g)].map(m=>[+m[1],[+m[2],+m[3]]])
  if(t>sigmaOpen+.02)assert.equal(seen.length,8)
  const now=Object.fromEntries(seen)
  for(const i of all)if(now[i])assert(spanOf(now[i],last?.[i]||O)<9,'sigma '+t+' '+spanOf(now[i],last?.[i]||O))
  last=now
 }
 for(const [id,t] of [['sigma',123.8],['sigma',135.8],['stower',150],['sworld',177]]){
  const view=render(id,t)
  for(const code of [3442,3443])assert(view.includes('data-effect-id="'+code+'"'))
  assert.equal((view.match(/data-sign="/g)||[]).length,k===0?4:6)
  assert.equal((view.match(/data-effect-id="3444"/g)||[]).length,6)
 }
 for(const [id,at] of [['sworld',200.45],['olast',282.95]]){
  const label=solarRound(id).swap?'6人':'7人'
  for(const offset of [-1,0,.2,1])assert(render(id,at+offset).includes(label))
 }
 assert.equal(tetherPrompt('dworld',k,77)[1],2941)
 assert.equal(tetherPrompt('dworld',k,79)[1],2534)
 for(let t=22;t<51;t+=.05){
  const {groups}=fightScripts[t<29?'blue':'rings'].at(t,k)
  assert(groups.every(([ids])=>ids.length===4))
 }
 for(const p of fightScripts.exa.at(136,k).P)assert(Math.abs(Math.hypot(...p)/unit-12)<1e-5)
 for(const v of [0,1]){
  const pair=render('agun',162,v)
  assert(!pair.includes('data-arrow-pair'))
  assert.equal((pair.match(/data-player="/g)||[]).length,8)
  const tanks=fightScripts.arrow.at(94,k,v).P
  assert(Math.abs(tanks[0][0])<.001&&Math.abs(tanks[1][1])<.001)
 }
}
console.log('OK P4 group transitions, P5 priority, signs and status windows, P6 pair tiles and cardinal exits')
