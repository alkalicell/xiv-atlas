// Resolve snapshots on the phase clock. Use independent expectations for the
// example pull, in the source's local north (eye, monitor or beetle).
{
 const nearby=(P,i,r)=>all.filter(j=>i!==j&&spanOf(P[i],P[j])<r*unit-1e-6)
 const same=(P,ids)=>ids.every(i=>spanOf(P[ids[0]],P[i])<1e-6)
 const validDistance=(d,far)=>far?d>=35:d>=20&&d<=26
 const at=(id,t,k,v=0)=>fightScripts[id].at(t,k,v).P
 const members=(P,i,r)=>nearby(P,i,r).length+1
 const opening=omegaCode
 let diagrams=0
 for(const k of [0,1,2]){
  for(const it of data){
   const times=timing[it.id].map(([,sec])=>sec)
   for(const t of [...times,...times.slice(1).map((sec,j)=>(sec+times[j])/2)]){
    const pic=fightScripts[it.id].at(t,k)
    assert.equal(pic.P.length,8)
    assert(!/團減|團滅|全隊減傷|補盾承受/.test(pic.art+it.steps[pic.step][0]),it.id+' '+t)
    for(const p of pic.P)assert(Number.isFinite(spanOf(p,O)),it.id+' '+t)
    for(const mini of [false,true]){
     const art=drawPartyMembers(pic,pic.P,true,mini)
     assert(!/NaN|Infinity|undefined/.test(art),it.id+' '+t)
     for(const mark of art.matchAll(/data-(head|status-row)="[^"]+" transform="translate\(([^ ]+) ([^)]+)\)/g)){
      const x=+mark[2],y=+mark[3]
      if(mark[1]==='head')assert(x===0&&y<0,it.id)
      else assert((x===17.75||x===29.25)&&y===-17,it.id)
     }
     diagrams++
    }
   }
  }
  // P3. Everyone already stands in the monitor queue when Hello World ends.
  for(jpMonitorOrder of ['cross','htdh','tdh']){
   const queue=fightScripts.tv.at(161.4,k,0).P
   for(const t of [159.8,160.16])fightScripts.hw.at(t,k,0).P.forEach((p,i)=>assert(spanOf(p,queue[i])<.01))
  }
  // P6. The comparison sheet shows one spread for all three mechanics. In the
  // meteors MT and D3 trade places, except in Tuufless, where they already have.
  const compass=(id,t)=>at(id,t,k,0).map(p=>Math.round((angleOf(p)+360)%360/45)%8)
  const eight=compass('exa',135.96)
  assert.deepEqual(compass('agun',169.88),eight)
  assert.deepEqual(compass('meteor',234.99),k===2?eight:eight.map((_,i)=>eight[i===0?6:i===6?0:i]))
  // P2. The tanks hold the swords two small crystals short of a large one, or on
  // the first one back from it that the arrow misses. The arrow and the cones miss everyone
  // else. Each archer position on offer asks for a different movement.
  for(const v of [0,1])for(bowCase of [0,1,2]){
   const {sources,stops,tanks,angles}=limitPlan(k,v),P=at('limit',95.6,k,v)
   for(const i of all)assert(bowGap(P[i],k,v)>5.2,'bow '+[k,v,bowCase,i])
   for(const i of all)assert(i>1||spanOf(P[i],tanks[i])<1e-6)
   const moved=limitPlan(k,v).moved.length
   assert(stops.every(n=>n>1),'past the large crystal '+[k,v,bowCase])
   assert.equal(moved,[0,v||k===1?2:0,1][bowCase],'moved '+[k,v,bowCase])
   // Lily and Tuufless always turn clockwise. Moogle ends north and south on
   // either diagonal, which is counterclockwise on one of them.
   const turns=[0,1].map(i=>(angleOf(tanks[i])-angles[i]+540)%360-180)
   assert(turns.every(a=>k===1&&!v?a<0:a>0),'turn '+[k,v,turns])
   if(k===1)assert(Math.abs(tanks[0][0])<Math.abs(tanks[0][1])&&tanks[0][1]<0&&tanks[1][1]>0)
   assert(bowCase===1?Math.abs(P[2][0])>5*unit:Math.abs(P[2][0])<3.5*unit)
   for(const p of at('limit',87,k,v))assert(Math.abs(spanOf(p,O)-5.01*unit)<.01,'bait on the ring '+k)
   for(const i of [0,1]){
    const small=angleOf(P[i])/5
    assert(Math.round(small)%9,'on a large crystal')
    assert(Math.abs(small-Math.round(small))<1e-6,'crystal '+[k,v,bowCase,i])
    const aim=angleOf(offset(P[i],-sources[i][0],-sources[i][1]))
    for(const n of all)if(n!==i){
     const off=Math.abs((angleOf(offset(P[n],-sources[i][0],-sources[i][1]))-aim+540)%360-180)
     assert(off>47,'blade '+[k,v,bowCase,i,n,off])
    }
   }
  }
  // Both reach their side of the shield before it lands.
  for(const v of [0,1])for(bowCase of [0,1,2]){
   for(const t of [106.2,106.65])for(const i of [0,1])assert(spanOf(at('limit',t,k,v)[i],pt(30*shieldHour+(i?31:-31),7.65*unit))<1,'shield '+[k,v,bowCase,t])
  }
  bowCase=0
  // M fades and the link breaks from his end. F turns red after that, while
  // her target ring is there at once.
  {
   const art=t=>{const pic=fightScripts.limit.at(t,k,0);return pic.art},dashes=t=>(art(t).match(/data-link-break/g)||[]).length
   const start=p2Finish.male
   assert(!art(start-.02).includes('data-fallen="M"')&&art(start+.02).includes('data-fallen="M"')&&!art(start+1.1).includes('data-fallen'))
   for(let t=start+.02;t<start+1.6;t+=.05)assert(dashes(t+.05)<=dashes(t))
   assert(dashes(start+.02)>2&&!dashes(start+1.2))
   assert(!art(start+.5).includes('data-warming')&&art(start+1.2).includes('data-warming="F"')&&!art(start+1.7).includes('data-warming'))
   assert(art(start+.02).includes('data-target-ring="F"'))
  }
  // A phase that ends with a kill shows the boss fall before it closes. P4 and P5
  // go on below 20% HP.
  for(const [id,name,at] of [['kyrios','Ω',bossKill[1]],['limit','F',p2Finish.female],['tv','Ω',bossKill[3]],['magic','Ω',bossKill[6]]]){
   const scene=t=>fightScripts[id].at(t,k,0),end=timing[id].at(-1)[1]
   assert(scene(at-.02).art.includes('data-target-ring')&&!scene(at-.02).art.includes('data-fallen'),id)
   for(const t of [at+.02,at+1])assert(scene(t).art.includes('data-fallen="'+name+'"')&&!scene(t).art.includes('data-target-ring')&&!scene(t).casts,id)
   assert(end>at+fallTime&&!/data-fallen|data-enemy/.test(scene(end-.01).art),id+' end')
  }
  for(const id of ['rings','olast'])assert(!fightScripts[id].at(timing[id].at(-1)[1]-.5,k,0).art.includes('data-fallen'))
  // P5. Whoever shares the first Delta monitor is drawn as a column. No tile
  // jumps on the way in or out, and none hides another while they wait.
  const blueTV=tvBlue
  for(tvBlue of [0,1,2,3]){
   let before
   const four=[0,1,2,3].filter(i=>i!==2)
   for(let t=67.6;t<80;t+=1/30){
    const pic=fightScripts.dworld.at(t,k,0),q=tankIcons(pic,autoIcons(pic,pic.P))
    if(before)for(const i of four)assert(spanOf(q[i],before[i])<9,'delta jump '+[k,tvBlue,t.toFixed(2),i])
    if(tvBlue===3)assert(spanOf(q[0],q[1])>22,'delta tanks '+[k,t.toFixed(2)])
    if(t>73&&t<74.9)for(const a of four)for(const b of four)if(a<b)assert(spanOf(q[a],q[b])>25,'delta column '+[k,tvBlue,t.toFixed(2),a,b])
    before=q
   }
  }
  tvBlue=blueTV
  // P1. Both tanks take the cone cannon on one spot and never step apart.
  for(let t=102.8;t<=117.3;t+=.1){
   const pic=fightScripts.kyrios.at(t,k),icons=tankIcons(pic,pic.P)
   assert(spanOf(icons[0],icons[1])<.01)
   assert(drawPartyMembers(pic,pic.P,true).includes('雙坦'))
  }
  // P6. The two tanks keep one shared aim point but each gets a full icon.
  for(const [id,t] of [['exa',144.38],['agun',178.28]]){
   const pic=fightScripts[id].at(t,k)
   const icons=tankIcons(pic,pic.P)
   assert.equal(spanOf(icons[0],icons[1]),36)
   for(const axis of [0,1])assert(Math.abs((icons[0][axis]+icons[1][axis])/2-pic.P[0][axis])<1e-6)
   for(const mini of [false,true]){
    const svg=drawPartyMembers(pic,pic.P,true,mini)
    for(const i of [0,1])assert(svg.includes('data-player="'+i+'"'))
    assert(!svg.includes('data-arrow-pair="0-1"'))
   }
  }
  // P1. Three, four, one, two take the lines. Other players stay out of both blasts.
  for(const [j,t] of [29.08,38.08,47.08,56.08].entries()){
   const P=at('loop',t,k),pair=[[0,4],[6,3],[2,5],[1,7]][j]
   for(const i of pair){
    assert(spanOf(P[i],O)>18*unit)
    // Three yalms to spare, so nobody waits at the edge of the circle.
    assert.deepEqual(nearby(P,i,18),[])
   }
  }
  for(const v of fanAxes.keys())for(rotation of [1,-1]){
   for(const [j,t] of [81.3,87.3,93.3,99.3].entries()){
    const P=at('panto',t,k,v)
    for(const team of [[1,0,6,2],[3,5,7,4]]){
     assert.equal(members(P,team[j],5),1)
     // The next caster leans 1.9 yalms in, on the same bearing, still in the beam.
     const [first,...rest]=team.filter((_,n)=>n!==j)
     for(const i of rest)assert(spanOf(P[i],P[first])<2*unit&&Math.abs(P[i][0]*P[first][1]-P[i][1]*P[first][0])<1e-3)
    }
   }
  }
  rotation=1
  for(const t of [108,116.8]){
   const P=at('kyrios',t,k)
   assert(same(P,[0,1])&&P[0][1]<0)
   assert.deepEqual(all.slice(2).sort((a,b)=>P[a][0]-P[b][0]),[[6,4,2,3,5,7],[6,2,4,5,3,7],[2,4,6,7,5,3]][k])
  }
  // P2. Check the weapon safe point, actual distances, and both four-person stacks.
  const fire=at('fire',14.5,k)
  for(const i of all)assert(fire[i][0]*(i%2?1:-1)>0&&fire[i][1]*(i<2?-1:1)>0)
  for(weapon of [0,1,2,3])for(const v of [0,1]){
   assert(same(at('party',41.3,k,v),all))
   const P=at('party',47.7,k,v),{left,right}=partyPlan(k,!v)
   for(const [j,i] of left.entries())assert(validDistance(spanOf(P[i],P[right[j]])/unit,!v))
   for(const i of all)assert(!nearby(P,i,7).length&&Math.abs(P[i][0])>8*unit)
  }
  weapon=0
  for(const v of [0,1])for(stackCase of [0,1,2,3]){
   const {post,targets}=partyPlan(k,!!v),P=at('knock',59.1,k,v)
   for(const side of post)assert(same(P,side)&&side.filter(i=>targets.includes(i)).length===1)
   assert(validDistance(spanOf(P[post[0][0]],P[post[1][0]])/unit,v))
  }
  stackCase=0
  // Protection belongs to the central M, not the shield clone. Check
  // both sword layouts, the clone casts and the exact change of target.
  for(const v of [0,1])for(const t of [72.2,85.5,87.399,87.4,90.1,95.6,106.7,110,111.3,114.9,120.3,122.299,122.3,122.301,145.2]){
   const pic=fightScripts.limit.at(t,k,v),guard=t>=87.4&&t<122.3
   assert.equal(pic.art.includes('data-guard="M"'),guard)
   assert.equal(pic.art.includes('data-invulnerable="F"'),guard)
   assert.equal(pic.art.includes('>無敵</text>'),guard||t>=122.3&&t<123)
   assert.equal(pic.casts.includes('data-caster="F" data-cast="雷射驟雨"'),t>=87.4&&t<p2Finish.female)
   if(t>=111.3&&t<p2Finish.female)assert(pic.art.includes(guard?'>優先擊殺 M</text>':'>擊殺 F</text>'))
  }
  for(const [id,t] of [['limit',116],['limit',121.4],['limit',122.3],['ray',39],['memory',60],['memory',66]]){
   const pic=fightScripts[id].at(t,k)
   drawStatus(id,pic.step,k,0,timeMap(id,t,true)-pic.step,pic)
   const hud=svgStub['#hud'].innerHTML+stageNote.say
   assert(!/團減|團滅|全隊減傷/.test(pic.art+hud))
   if(t===121.4)assert(hud.includes('優先擊殺 M'))
   if(t===122.3)assert(hud.includes('擊殺 F'))
   if(t===66)assert(hud.includes('TLB3'))
  }
  // The final instruction changes on M's kill. Never display estimated HP.
  for(const [time,mark] of [[121.2,'M'],[122.29,'M'],[122.3,'F'],[p2Finish.female-.01,'F']]){
   const label=p2Burn(time)
   assert(label.includes('data-burn="'+mark+'"')&&label.includes(mark==='M'?'優先擊殺 M':'擊殺 F'))
   assert(!/體力|血量|%/.test(label))
   assert(arenaTargets('limit',time,k,0,at('limit',time,k),'',6).rings.includes('data-target-ring="'+mark+'"'))
  }
  assert.equal(p2Burn(p2Finish.female),'')
  // P3. Individual white stacks, status ownership, every ring, and both sets of fists.
  for(const [j,t] of [14.3,16.4,18.4,20.4,22.4,24.5,26.6,28.7].entries()){
   for(const p of at('arms',t,k))assert(Math.abs(spanOf(p,O)/unit-(3+6*(j%4)))>3)
  }
  for(const t of [26.4,28.9])for(const p of at('arms',t,k)){
   for(const hand of arc(3,t<27?60:0,120,14.8*unit))assert(spanOf(p,hand)>11*unit)
  }
  for(const t of [17.8,18.46,19.2,26.64,26.85,27.24,27.3,27.35,28.4]){
   const pic=fightScripts.arms.at(t,k)
   assert.deepEqual(pic.P,at('arms',t,1))
   for(const mini of [false,true]){
    const art=drawPartyMembers(pic,pic.P,true,mini)
    assert.equal((art.match(/data-player=/g)||[]).length,8)
    assert(!art.includes('2人'))
    for(const i of all){
     const marks=playerMarks(pic,i,orderMarks('arms',k).find(m=>m.i===i))
     assert.equal(marks.includes(statusSrc(3426)),[4,7].includes(i)&&t<28.4)
     assert.equal(marks.includes(statusSrc(3425)),[1,2,3,5].includes(i)&&t<28.4)
    }
   }
  }
  for(const [i,partner] of [[4,0],[7,6]])assert.deepEqual(nearby(at('arms',28.4,k),i,6),[partner])
  for(const i of [1,2,3,5])assert.equal(members(at('arms',28.4,k),i,6),1)
  // Enter Hello World at clock spots before seeing colours, including
  // the transition from the fists. Test the ring with an off-axis MT too.
  const spread=k===1?[0,7,1,5,3,4,2,6]:[0,7,3,5,1,4,2,6]
  const pre=at('arms',29.7,k),start=at('hw',41.3,k)
  for(const t of [36.3,41.3,42.5]){
   const P=t<41.3?pre.map((p,i)=>walk(p,start[i],t-29.7,0,11.6)):at('hw',t,k)
   spread.forEach((i,j)=>assert(Math.abs(faceOffset(P[i],j*45))<1e-5))
   assert(Math.abs(finalFacing(t,k,P))<1e-5)
  }
  const shifted=[pt(73,75),...start.slice(1)]
  assert(!bridgeTargets('arms','hw',.2,k,0,shifted).includes('data-target-ring'))
  assert(bridgeTargets('arms','hw',.25,k,0,shifted).includes('data-facing="73"'))
  for(const t of [36.3,39,41.29])assert(Math.abs(finalFacing(t,k,shifted))<1e-5)
  for(const t of [55.4,76.4,97.5,118.8]){
   assert(Math.abs(finalFacing(t+8.99,k,shifted)-angleOf(at('hw',t,k)[0]))<1e-5)
  }
  // All three guides use the same lanes after the opening spread.
  const lanes=hwState(k,46.4)
  for(const i of lanes.pairs[0])assert(Math.hypot(...lanes.P[i])>12.502*unit)
  for(const i of lanes.pairs[1])assert(Math.abs(Math.hypot(...lanes.P[i])/unit-12.502)<.001)
  for(const i of lanes.pairs.slice(2).flat())assert(Math.hypot(...lanes.P[i])<12.502*unit)
  // Scan through the last tower. The only uncoloured players allowed
  // near a carrier are that round's assigned recipients after the tower.
  // The fourth round has no handoff, so there the lines may cross a carrier.
  const meetings=new Set()
  for(let tick=4130;tick<=12880;tick++){
   const {P,colours,n,pairs,tower,contact,last}=hwState(k,tick/100)
   if(last)break
   for(const i of all)if(colours[i]!==-1)for(const j of all){
    if(colours[i]===colours[j]||spanOf(P[i],P[j])>2*unit)continue
    const kind=colours[i],side=pairs[kind].indexOf(i)
    assert(tick/100>tower&&tick/100<contact&&j===pairs[kind+2][side],
      'Unexpected Hello World contact '+[k,tick,i,j].join('/'))
    meetings.add([n,i,j].join('/'))
   }
  }
  assert.equal(meetings.size,12)
  // Round 2 sends big circle and stack towards each other on both sides. They
  // pass with the big circle outside, far enough apart for both tiles to show.
  const passed=new Set()
  for(let t=76.4;t<82;t+=.02){
   const {P,xy,pairs}=hwState(k,t)
   for(const [j,b] of pairs[0].entries()){
    const s=pairs[1][j],gap=spanOf(P[b],P[s])
    assert(gap>38&&xy[b].r>xy[s].r+3)
    if(gap<46)passed.add(b)
   }
  }
  assert.equal(passed.size,2)
  for(const t of [65.4,86.4,107.5,128.8]){
   const {P,pairs,towers}=hwState(k,t)
   for(const i of pairs[0])assert.equal(members(P,i,20),t===128.8?1:2)
   for(const i of pairs[1])assert.equal(members(P,i,5),t===128.8?3:2)
   for(const p of towers)assert.equal(P.filter(q=>spanOf(p,q)<6*unit).length,1)
  }
  // Fourth round turns inward on both sides. The blue pair should not
  // meet either stack holder, and should break only after the debuff.
  const fourth=hwEvents(3,k),[,hosts,,far]=hwPairs(3)
  assert(fourth.clear<fourth.leave&&fourth.leave<fourth.far)
  // The four on the lines walk one straight line between the stacks and wait.
  for(const i of hwPairs(3).slice(2).flat()){
   const from=at('hw',fourth.appear,k)[i],to=at('hw',fourth.tower,k)[i]
   for(let t=fourth.appear;t<fourth.tower;t+=.05){
    const p=at('hw',t,k)[i]
    assert(spanOf(from,p)+spanOf(p,to)<spanOf(from,to)+.01,'straight '+roles[i]+' '+t.toFixed(2))
    if(t>fourth.appear+3.2)assert(spanOf(p,to)<.01,'waits '+roles[i]+' '+t.toFixed(2))
   }
  }
  // Afterwards red-green follows blue straight up and stops behind it.
  for(const i of hwPairs(3)[2]){
   const from=at('hw',fourth.tower,k)[i],to=at('hw',136.9,k)[i]
   for(let t=fourth.tower;t<136.9;t+=.05){
    const p=at('hw',t,k)[i]
    assert(spanOf(from,p)+spanOf(p,to)<spanOf(from,to)+.01,'follows '+roles[i]+' '+t.toFixed(2))
   }
   assert(Math.abs(from[0]-to[0])<2&&to[1]<from[1]-40)
  }
  // The old poison of all four hosts goes off with room to spare.
  {
   const P=at('hw',fourth.expiry,k)
   for(const i of hwPairs(3).slice(0,2).flat())for(const j of all)if(i!==j)assert(spanOf(P[i],P[j])>8*unit,'poison '+roles[i]+' '+roles[j])
  }
  const turn=at('hw',fourth.leave,k)
  for(const i of far)assert(spanOf(O,turn[i])<7*unit)
  for(let t=fourth.tower;t<137;t+=1/60){
   const P=at('hw',t,k)
   for(const i of far)for(const j of hosts)assert(spanOf(P[i],P[j])>2.5*unit)
   if(t<fourth.leave)assert(spanOf(P[far[0]],P[far[1]])<hwRange*unit)
  }
  // Verify visible tokens too. World coordinates alone cannot catch a
  // stack reordering at the start or end of an auto-attack display.
  let prior
  for(let n=0;n<=23*30;n++){
   const pic=fightScripts.hw.at(137+n/30,k),icons=tankIcons(pic,autoIcons(pic,pic.P))
   if(prior)for(const i of all)assert(spanOf(icons[i],prior[i])<3.2,'Critical Error icon jump')
   if(n/30>5&&n/30<18.8){
    assert.deepEqual(pic.groups.map(([ids])=>ids),[[1,2,3,4,5,6,7]])
    assert(new Set(icons.map(a=>a.join())).size===2)
   }
   prior=icons
  }
  // Each TV's actual half-plane must have exactly the two listed recipients.
  for(const v of [0,1])for(const id of ['tv','dworld','oworld']){
   omegaCode=omegaKit.change(omegaCode,5,v)
   for(tvBlue of (id==='dworld'?[0,1,2,3]:[3]))for(tvMirror of (id==='tv'&&k===1?[false,true]:[false])){
    const P=at(id,tvEnd(id),k,v)
    for(const {owner,aim,origin,targets} of tvPlan(id,k,v)){
     const [x,y]=origin||P[owner],[a,b]=pt(aim,1)
     const struck=all.filter(i=>i!==owner&&(P[i][0]-x)*a+(P[i][1]-y)*b>1e-5)
     assert.deepEqual(struck,targets.slice().sort(),[k,id,owner,aim].join('/'))
     for(const i of struck)assert.equal(members(P,i,7),1)
    }
    if(id==='tv'&&k!==1){
     const {free}=tvProfile(k,v)
     assert(spanOf(P[free[1]],O)<(k===2?2:5)*unit)
     if(k===0){
      const [one,two,three]=tvProfile(k,v).marked
      assert(P[free[4]][1]>18*unit&&P[free[0]][1]<-18*unit)
      // 1 is level with the waymark and inside it. 2 and 3 still reach the boss.
      assert(Math.abs(P[one][1]+9.192*unit)<.5*unit&&Math.abs(P[one][0])<8*unit)
      for(const i of [two,three,free[1],free[2]])assert(spanOf(P[i],O)<=15.4*unit)
     }
    }
    if(id==='tv'){
     // Eight circles of 7y, one on each player, must not reach anyone else.
     for(const i of all)for(const j of all)if(i<j)assert(spanOf(P[i],P[j])>(k===2?7:8)*unit,[k,v,tvMirror,roles[i],roles[j],spanOf(P[i],P[j])/unit].join(' '))
     if(k===1){const y=P[tvProfile(k,v).free[0]][1]/unit;assert(y>-11&&y<-9.5)}
    }
   }
  }
  tvMirror=false
  // P4. Each side has one marked player at resolution.
  for(const t of [27,37.3,47.6]){
   const P=at(t===27?'blue':'rings',t,k),{targets,left,right}=bluePattern(t)
   for(const team of [left,right])assert(same(P,team)&&team.filter(i=>targets.includes(i)).length===1)
   assert(P[left[0]][0]<0&&P[right[0]][0]>0)
  }
  // P5. Check the real distance, not just a timer, and both turret layouts.
  const [a,b]=k===2?[6,7]:[4,5]
  for(const d of [-.01,.01]){
   const pic=fightScripts.dworld.at(deltaSecond(k)+d,k)
   assert.equal(spanOf(pic.P[a],pic.P[b])>hwRange*unit,d<0)
   assert.equal(pic.bonds.length,d<0?1:0)
  }
  // Neither near pair may come within range before its own break.
  for(const [pair,cut] of [[k===2?[4,5]:[6,7],deltaFirst(k)],[[a,b],deltaSecond(k)]]){
   for(let t=74.7;t<cut-.01;t+=.05){
    const {P}=fightScripts.dworld.at(t,k)
    assert(spanOf(P[pair[0]],P[pair[1]])>hwRange*unit,'near tether '+k+' '+t)
   }
   const {P}=fightScripts.dworld.at(cut+.02,k)
   assert(spanOf(P[pair[0]],P[pair[1]])>8*unit,'breaks at range')
  }
  assert.equal(tetherPrompt('dworld',k,94.05).join(' ').includes('2 秒'),k===2)
  assert(!tetherPrompt('hw',k,hwEvents(0).far+patchDuration+.05).join(' ').includes('線剩約 2 秒'))
  const wait=at('dworld',93.96,k)
  if(k!==2)assert(wait[k?a:b][0]<-6*unit&&wait[k?b:a][0]>6*unit)
  if(k===0)assert(wait[0][1]<0&&wait[3][1]>19*unit)
  if(k===1)assert(all.filter(i=>spanOf(wait[i],O)<6*unit).length===6)
  for(const id of ['sigma','stower'])for(const v of [0,1]){
   const P=at(id,id==='sigma'?143.8:156.4,k,v)
   for(const [i,j] of sigmaPairs)assert(validDistance(spanOf(P[i],P[j])/unit,v))
   if(id==='stower')for(const [angle,n] of sigmaTowers(k,v)){
    assert.equal(P.filter(q=>spanOf(q,pt(angle,17*unit))<=3*unit).length,n.length)
   }
  }
  for(const [id,t] of [['dworld',87],['sworld',180.6],['oworld',245.8],['olast',263.4]]){
   for(const v of [0,1])for(let bug=0;bug<4;bug++){
    omegaCode=omegaKit.change(omegaKit.change(omegaCode,5,v),6,bug)
    const pic=fightScripts[id].at(t,k,v),P=pic.P
    const n=worldHops(P,pic.badges.indexOf('近'),false),f=worldHops(P,pic.badges.indexOf('遠'),true)
    assert.equal(new Set([...n,...f]).size,6)
    for(const chain of [n,f])for(const [j,i] of chain.entries())assert.equal(members(P,i,j?4:8),1)
    if(id==='olast'||id==='oworld'){
     const order=worldOrder(id,k)
     assert.deepEqual(n.map(i=>order.indexOf(i)),k===2?[4,6,7]:[4,7,6])
     assert.deepEqual(f.map(i=>order.indexOf(i)),k===1?[5,3,2]:[5,2,3])
     if(id==='olast'){
      const before=at(id,261.6,k)
      for(const i of order.slice(0,2)){
       assert.equal(members(before,i,15),1)
       if(k===2)assert(spanOf(P[i],O)<spanOf(before[i],O)-2*unit)
      }
     }
    }
   }
  }
  // P6. Sets of arrows, both waves and both dives.
  for(const id of ['arrow','agun'])for(const v of [0,1])for(let n=0;n<2;n++){
   const lanes=(n?!v:v)?[15,7.5,2.5,2.5,7.5,12.5,17.5]:[0,7.5,12.5,17.5]
   for(const [beat,d] of lanes.entries()){
    const P=at(id,(id==='arrow'?84.2:160.7)+2*(n+beat),k,v)
    for(const p of P)for(const z of p)assert(Math.abs(Math.abs(z/unit)-d)>(beat?2.5:5))
   }
  }
  const clock=[[0,7,3,5,1,4,2,6],[0,7,1,5,3,4,2,6],[6,7,3,5,1,4,2,0]][k]
  for(const [id,time,stack] of [['exa',136,144.3],['agun',169.9,178.2]])for(const v of [0,1]){
   const spread=at(id,time,k,v),P=at(id,stack,k,v)
   clock.forEach((i,n)=>assert(Math.abs(faceOffset(spread[i],n*45))<.01))
   assert(same(P,[0,1])&&same(P,all.slice(2)))
   assert(spanOf(P[0],O)<spanOf(P[2],O))
   assert(Math.abs(faceOffset(P[2],k===2?90:180))<.01)
   if(k===2)assert(spanOf(P[2],O)<12*unit)
  }
  // The two exaflare sets start from different corners. Nobody stands in either.
  const firstFlare=id=>{
   const tags=[...fightScripts[id].at(firstBait(id)-.5,k,0).art.matchAll(/translate\(([^)]*)\) rotate\(0\)"><rect[^>]*>(?:<[^>]*>)*1</g)]
   return tags.map(m=>Math.round(angleOf(m[1].split(',').map(Number))+360)%360)[0]
  }
  assert.deepEqual(['exa','dive'].map(firstFlare),[315,135])
  for(const id of ['exa','dive'])for(let c=2;c<13;c+=.05){
   const P=at(id,firstBait(id)+c,k)
   for(let j=0;j<4;j++)for(let h=0;h<7;h++){
    if(Math.abs(c-2-j-1.1*h)>.03)continue
    const loc=pt(315+exaTurn(id)+45*j,(24-8*h)*unit)
    for(const p of P)assert(spanOf(p,loc)>8*unit,id+' exaflare '+[k,c.toFixed(2),j,h])
   }
  }
  for(const [id,t] of [['arrow',99.3],['dive',212.4]]){
   const P=at(id,t,k)
   assert(same(P,all.slice(2)))
   for(const i of [0,1])assert(spanOf(P[i],O)<spanOf(P[2],O)&&members(P,i,8)===1)
  }
  for(const v of [0,1]){
   const P=at('meteor',254.7,k,v)
   assert.equal(members(P,0,1),5)
   assert.equal(Math.sign(P[0][1]),v?-1:1)
  }
 }
 omegaCode=opening
 console.log('OK P1–P6 resolutions, contact distances, receiver order and '+diagrams+' rendered samples')
}

// A safe tile must be outside both weapon hazards and the simultaneous sweep.
// Preserve old links but limit Omega choices to weapons, sweep and monitors.
{
 const legacy='2130113'
 const keys=[...omegaKit.controls(legacy).matchAll(/data-omega="(\d+)"/g)].map(m=>Number(m[1]))
 assert.deepEqual(keys,[2,2,2,2,3,3,3,3,4,4,5,5])
 assert.equal(omegaKit.normal(legacy),legacy)
 const shuffled=omegaKit.change(legacy,'random')
 assert.equal(shuffled.slice(0,2)+shuffled.slice(5),legacy.slice(0,2)+legacy.slice(5))
 assert.notEqual(shuffled,legacy)
}

// Project the snapshot onto the clones' axes to test all 256 two-wave layouts.
{
 const saved=omegaCode
 let layouts=0
 for(let m=0;m<4;m++)for(let turn=0;turn<2;turn++){
  for(let one=0;one<4;one++)for(let two=0;two<4;two++)for(let axis=0;axis<2;axis++){
   omegaCode=[m,turn,one,two,axis,0,0].join('')
   const second=(m+(turn?3:1))%4
   for(const [j,t] of [228.8,232.7].entries()){
    // Both the seven and the tank's own tile are clear, and neither covers the other.
    const pic={mechanic:'omega',now:t,k:0,v:0,P:all.map(()=>omegaPosition(t))},icons=autoIcons(pic,pic.P)
    const tank=solarRound('sworld').second
    assert(spanOf(icons[tank],pic.P[0])>33,omegaCode+' tank covers the stack')
    for(const p of [pic.P[0],icons[tank]]){
     const [x,y]=p.map(n=>n/unit)
     const angle=(45+90*(j?second:m))*Math.PI/180
     const along=x*Math.sin(angle)-y*Math.cos(angle)
     const across=x*Math.cos(angle)+y*Math.sin(angle)
     const d=Math.hypot(along-10,across),w=j?two:one,room=.9
     assert(w<2?d<10-room:d>10+room,omegaCode+' M')
     assert(w===1||w===2?Math.abs(across)>5+room&&Math.abs(along+10)>5+room:Math.abs(across)<4-room,omegaCode+' F')
     const [wide,tall]=axis^j?[Math.abs(x),Math.abs(y)]:[Math.abs(y),Math.abs(x)]
     assert(wide/2-tall*Math.sqrt(3)/2>room,omegaCode+' sweep')
     assert(Math.hypot(x,y)<20-room,omegaCode+' rim')
    }
   }
   layouts++
  }
 }
 omegaCode=saved
 console.log('OK both weapon snapshots in '+layouts+' Omega combinations')
}

// Both JP monitor priorities use the same slots. Check every possible set of
// three marked players and the actual players within each casting half-plane.
{
 const savedOwners=tvOwners,savedLeft=tvLeft
 let formations=0
 for(jpMonitorOrder of ['tdh','htdh']){
  const priority=jpMonitorOrder==='tdh'?[0,1,4,5,6,7,2,3]:[2,0,1,4,5,6,7,3]
  const atLine=fightScripts.tv.at(162.8,0).P
  assert.deepEqual(all.slice().sort((a,b)=>atLine[a][1]-atLine[b][1]),priority)
  assert.deepEqual(tvProfile(1,0).order,[2,0,1,4,5,6,7,3])
  assert.deepEqual(tvProfile(2,0).order,[2,3,0,1,4,5,6,7])
  for(let mask=0;mask<256;mask++){
   tvOwners=all.filter(i=>mask&(1<<i))
   if(tvOwners.length!==3)continue
   for(const v of [0,1]){
    const pic=fightScripts.tv.at(170.8,0,v)
    const marked=priority.filter(i=>tvOwners.includes(i)),free=priority.filter(i=>!tvOwners.includes(i))
    for(const ids of [marked,free])ids.forEach((i,j)=>assert.equal(pic.badges[i],String(j+1)))
    for(let side=0;side<8;side++){
     tvLeft=marked.reduce((word,i,j)=>word|((side>>j&1)<<i),0)
     const plan=tvPlan('tv',0,v)
     assert.deepEqual(plan.map(r=>r.owner),[-1,...marked])
     const hits=[]
     for(const {origin,owner,aim,face,targets} of plan){
      const [x,y]=origin||pic.P[owner],[dx,dy]=pt(aim,1)
      if(owner>=0)assert.equal(turnTV(face+(tvLeft&(1<<owner)?-90:90)),aim)
      const actual=all.filter(i=>i!==owner&&(pic.P[i][0]-x)*dx+(pic.P[i][1]-y)*dy>1e-6)
      assert.deepEqual(actual,targets.slice().sort())
      hits.push(...actual)
     }
     assert.deepEqual(hits.sort(),all)
     formations++
    }
   }
  }
 }
 assert.equal(formations,1792)
 tvLeft=savedLeft;tvOwners=savedOwners;jpMonitorOrder='tdh'
 console.log('OK Astoh TDH and HTDH: 56 owner sets, both boss directions and 8 personal orientations ('+formations+' formations)')
}
// The cross. One trade at most in each half of the party leaves two monitors on
// the east-west arms and one on the others, whoever holds them.
{
 const savedOwners=tvOwners,savedLeft=tvLeft
 let formations=0
 jpMonitorOrder='cross'
 const pairs=[[0,1],[2,3],[4,5],[6,7]].map(String)
 for(let mask=0;mask<256;mask++){
  tvOwners=all.filter(i=>mask&(1<<i))
  if(tvOwners.length!==3)continue
  const before=fightScripts.tv.at(162.8,0).P
  // Tanks and healers wait north and east, damage dealers west and south.
  for(const i of all){const [x,y]=before[i];assert(i<4?x>1||y<-1:x<-1||y>1)}
  for(const v of [0,1])for(tvLeft of [0,mask,tvDefault]){
   const {P,badges}=fightScripts.tv.at(170.8,0,v),{swaps,flat}=crossPlan(v)
   assert(badges.every(b=>!b),'the cross has no numbers')
   assert(swaps.length<3&&swaps.every(pair=>pairs.includes(String(pair))))
   assert(new Set(swaps.map(([a])=>a>3)).size===swaps.length)
   assert.equal(tvOwners.filter(flat).length,2)
   assert.deepEqual(teamChange({mechanic:'tv',now:162.8,k:0,v,groups:[]}).ids.slice().sort(),swaps.flat().sort())
   for(const i of all)for(const j of all)if(i<j)assert(spanOf(P[i],P[j])>8*unit,[tvOwners,v,roles[i],roles[j]].join(' '))
   for(const i of [0,1,4,5])assert(spanOf(P[i],O)<=15.4*unit)
   const plan=tvPlan('tv',0,v),hits=[]
   assert.deepEqual(plan.map(r=>r.owner).sort(),[-1,...tvOwners].sort())
   for(const {origin,owner,aim,face,targets} of plan){
    const [x,y]=origin||P[owner],[dx,dy]=pt(aim,1)
    if(owner>=0)assert.equal(turnTV(face+(tvLeft&(1<<owner)?-90:90)),aim)
    const actual=all.filter(i=>i!==owner&&(P[i][0]-x)*dx+(P[i][1]-y)*dy>1e-6)
    assert.deepEqual(actual,targets.slice().sort())
    hits.push(...actual)
   }
   assert.deepEqual(hits.sort(),all)
   formations++
  }
 }
 assert.equal(formations,336)
 // The two examples in the source.
 const aims=(owners,v)=>{tvOwners=owners;const {swaps,aim}=crossPlan(v);return [swaps,owners.map(i=>tvCardinal(aim[i])).join('')]}
 assert.deepEqual(aims([0,2,6],1),[[[0,1]],'南東北'])
 assert.deepEqual(aims([4,5,7],0),[[[6,7]],'南西北'])
 tvLeft=savedLeft;tvOwners=savedOwners;jpMonitorOrder='tdh'
 console.log('OK monitor cross: 56 owner sets, both boss directions, two published examples ('+formations+' formations)')
}
// The 22.5-degree assignment is by previous waymark. Do not copy the
// Moogle roles, which were assigned to different markers in the line-up.
for(const v of [0,1]){
 const expected=v?['4A','1','B2','C3','D']:['A','4','12','B','3','CD']
 for(const k of [0,1]){
  const towers=sigmaTowers(k,v)
  assert.deepEqual(towers.map(row=>row[1]),expected)
  const half=fightScripts.stower.at(149.29,k,v).P,land=fightScripts.stower.at(156.4,k,v).P
  sigmaSpots(k).forEach((i,n)=>{
   assert(Math.abs(turnTV(angleOf(half[i]))-(n*45+22.5))<.01)
   const tower=towers.find(([,marks])=>marks.includes('A1B2C3D4'[n]))
   assert(spanOf(land[i],pt(tower[0],17*unit))<3*unit)
  })
 }
 assert.deepEqual(groupSame(positionShots('stower')[v][3]).map(g=>g.ids),[[0,1],[2]])
 // Stills name the spread waymark for Tuufless alone, and show all eight tiles apart.
 for(const k of [0,1,2]){
  const still=positionDiagram('stower',155.78,k,v)
  assert(!still.includes('data-effect-id')&&!still.includes('data-ranked'),'tower still '+k)
  const pic=fightScripts.stower.at(155.78,k,v),P=towerPairs(pic,pic.P)
  for(const i of all)for(const j of all)if(i<j)assert(spanOf(P[i],P[j])>30,[k,v,roles[i],roles[j]].join(' '))
 }
}
{
 let prev=fightScripts.dworld.at(76.4,0).P
 for(let j=1;j<=300;j++){
  const P=fightScripts.dworld.at(76.4+j/30,0).P
  for(const i of [4,5])assert(spanOf(prev[i],P[i])<=unit*6/30+.001)
  assert(spanOf(P[4],P[5])>13*unit)
  prev=P
 }
 assert(prev[4][0]>0&&prev[4][1]>0&&prev[5][0]<0)
 console.log('OK clockwise green tether, both 22.5 degree tower patterns and 16 landings per guide')
}

// Check the full spread-to-towers motion for both ends of each M axis.
{
 const heading=(a,b)=>Math.abs((a-b+540)%360-180)
 const close=(a,b)=>assert(spanOf(a,b)<.01,JSON.stringify([a,b]))
 const marks='A1B2C3D4'
 let resolutions=0
 for(let k=0;k<3;k++){
  sigmaM=sigmaTip=0
  const north=sigmaSpots(k)
  for(const m of all)for(const flip of [0,4])for(const far of [0,1]){
   sigmaM=m;sigmaTip=(m+flip)%8;sigmaOrigin=far
   const spread=sigmaSpots(k),zones=sigmaTowers(k,far)
   const positions=(id,at)=>fightScripts[id].at(at,k,far).P
   const arms=fightScripts.sigma.at(130,k,far).art
   for(const n of [3,5])assert(arms.includes('data-sigma-arm="'+((n+m)%8)*45+'"'))
   const first=positions('sigma',144.88),start=positions('stower',144.9)
   const middle=positions('stower',149.29),before=positions('stower',152.399),land=positions('stower',156.4)
   const next=positions('sworld',157.1)
   assert.deepEqual(zones.map(([a,str])=>[(a-sigmaTip*45+360)%360,str.length]),far?
     [[0,2],[90,1],[135,2],[225,2],[270,1]]:[[337.5,1],[22.5,1],[112.5,2],[157.5,1],[202.5,1],[247.5,2]])
   assert.equal([...zones.map(z=>z[1]).join('')].sort().join(''),'1234ABCD')
   const ids=k===2?(far?['21','D','C4','3B','A']:['1','2','D4','C','B','A3']):
     (far?['4A','1','B2','C3','D']:['A','4','12','B','3','CD']).map(s=>[...s].map(c=>marks[(marks.indexOf(c)+sigmaTip)%8]).join(''))
   assert.deepEqual(zones.map(z=>z[1]),ids)
   for(const [a,str] of zones)assert.equal(land.filter(p=>spanOf(p,pt(a,17*unit))<3*unit).length,str.length)
   for(const [j,i] of spread.entries()){
    assert.equal(i,north[(j-m+8)%8])
    close(first[i],start[i]);close(land[i],next[i])
    assert(heading(angleOf(start[i]),j*45)<1e-6)
    assert(heading(angleOf(middle[i]),j*45+(k===2?0:22.5))<1e-6)
    const tower=zones.find(z=>z[1].includes(marks[j]))
    assert(spanOf(land[i],pt(tower[0],17*unit))<3*unit)
    assert(heading(angleOf(before[i]),angleOf(land[i]))<1e-6)
    assert(Math.abs(spanOf(before[i],land[i])/unit-13)<1e-6)
    resolutions++
   }
   for(const [i,j] of sigmaPairs){
    const distance=spanOf(land[i],land[j])/unit
    assert(far?distance>=35:distance>=20&&distance<=26)
   }
  }
 }
 sigmaM=sigmaTip=sigmaOrigin=0
 assert.equal(resolutions,768)
 console.log('OK 8 M bearings × 2 apex orientations × 2 tower types × 3 guides, 768 player landings')
 const expected=[0,90,300,330,30,60]
 for(const v of fanAxes.keys())for(const k of [0,1,2]){
  const initial=v===1&&k!==0?270:expected[v]
  const at=sec=>fightScripts.panto.at(sec,k,v)
  rotation=1
  const split=at(74.7)
  rotation=-1
  assert.deepEqual(at(74.7).P,split.P)
  assert.deepEqual(at(71.299).P,pantoHome)
  assert.equal(split.art,at(74.7).art)
  for(const [j,team] of pantoTeams.entries())for(const i of team)
   assert(heading(angleOf(split.P[i]),initial+180*j)<1e-6)
  assert.notEqual(pantoCones(75.5,v,-1),pantoCones(75.5,v,1))
  for(rotation of [1,-1]){
   pantoStart=v
   const last=at(102.78).P
   fightScripts.kyrios.at(102.8,k).P.forEach((p,i)=>close(p,last[i]))
   for(const time of [71.35,75.4,79.6,85.9,95.7])assert.equal((at(time).art.match(/data-fan="/g)||[]).length,1)
  }
 }
 assert.equal(new Set(fanAxes.map((_,v)=>pantoCones(72,v,1))).size,6)
 pantoStart=0;rotation=1
 console.log('OK six first fan axes, both turn directions, all missile/stack rounds and transition')
}
