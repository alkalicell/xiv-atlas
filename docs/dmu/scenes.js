// Yalms: x east, y south, zero in the middle. Where each place comes from stands
// in sites/dmu/POSITIONS.md. The order of the seats is that of the roles.
// Unmitigated damage has not been collected yet, so every hit says 0.
const placesOf=(ids,spots)=>Object.fromEntries(ids.map((i,n)=>[i,spots[n]]))
const sameSpot=(ids,p)=>Object.fromEntries(ids.map(i=>[i,p]))
const allTo=p=>all.map(()=>p)
const teamMT=[0,2,4,6],teamST=[1,3,5,7],support=[0,1,2,3],dealers=[4,5,6,7]
const namesList=ids=>ids.map(i=>roles[i]).join(' ')
const flipX=([x,y])=>[-x,y],flipY=([x,y])=>[x,-y],halfTurn=([x,y])=>[-x,-y]
const hurt=(name,role='',note='')=>[name,0,role,note]
const deadly=name=>[name,99,'','即死級']
const addAutos=()=>{}
// How far a push carries someone standing at `p`.
const pushed=(p,from,far)=>{const d=gapOf(from,p);return plus(p,[(p[0]-from[0])/d*far,(p[1]-from[1])/d*far])}
// A walk that keeps clear of circles on the floor, given as [x, y, radius]. The
// circles someone already stands in do not count.
function detour(from,to,blocks){
 const near=blocks.filter(([x,y,r])=>gapOf(from,[x,y])>r&&gapOf(to,[x,y])>r)
 const clear=(a,b)=>near.every(([x,y,r])=>{
  const d=[b[0]-a[0],b[1]-a[1]],l=d[0]*d[0]+d[1]*d[1]||1,u=Math.max(0,Math.min(1,((x-a[0])*d[0]+(y-a[1])*d[1])/l))
  return gapOf([x,y],[a[0]+d[0]*u,a[1]+d[1]*u])>=r
 })
 if(clear(from,to))return null
 let best=null,least=1e9
 for(let x=-18;x<=18;x+=1.5)for(let y=-18;y<=18;y+=1.5){
  const via=[x,y],far=gapOf(from,via)+gapOf(via,to)
  if(Math.hypot(x,y)<19&&far<least&&clear(from,via)&&clear(via,to)){best=via;least=far}
 }
 return best
}
function walkRound(s,go,by,to,blocks){
 for(const [i,p] of Object.entries(to)){
  const from=placeAt(s,+i,go),via=detour(from,p,blocks)
  if(!via){s.move(go,by,{[i]:p});continue}
  const first=gapOf(from,via),far=first+gapOf(via,p),turnAt=go+first/Math.max(runSpeed,far/(by-go))
  s.move(go,turnAt,{[i]:via}).move(turnAt,by,{[i]:p})
 }
 return s
}

// Phase 1. The statue stands far behind the north edge. Its head is on the left,
// its hand on the right.
const graven=(s,parts=['像'])=>{for(const part of parts)s.foe('神'+part,{label:part,at:{像:[0,-21.3],頭:[-4.4,-21.3],手:[4.4,-21.3]}[part],face:180,color:'#c9a0ff'});return s}
const kefka=(s,o={})=>s.foe('王',{r:6,face:0,color:'#ff9bd0',...o})
// Real magic comes with a blue orb, false magic with a red one that has a
// question mark. They are listed in the corner of the picture.
const orbs=(s,from,to,list)=>s.art(from,to,()=>list.map(([name,real],n)=>sprite('assets/orb-'+(real?'true':'false')+'.png',-238,-238+n*36,32,32)+txt([-182,-222+n*36],name+(real?'　真':'　假'),real?'#9fd0ff':'#ff9a8f',15)).join(''),'over')
const ice='#8fd8ff',volt='#b98cff',flame='#ff8a4c'
// The ice takes two of the four quarters, here the north-east and south-west.
const iceFan=(s,t)=>s.hit({t,from:O,b:[45,225],area:['cone',90,40],lead:4.2,color:ice,d:deadly('擴大大冰封')})
// The lightning takes two of four stripes of 10. Here they run from the
// north-west to the south-east, or the other way with `turned`.
const stripes=(s,t,turned=false)=>s.hit({t,at:turned?[[3.54,3.54],[-10.6,-10.6]]:[[3.54,-3.54],[-10.6,10.6]],b:turned?45:135,area:['strip',40,10],lead:4.2,color:volt,d:deadly('劈啪啪大雷電')})
// Who has the trap at each of the three passes: one tank or healer, one dealer.
const trapHolders=[[0,5],[3,6],[2,7]]
const trap=5078
// Four share it. The other three are pushed over, a second after the hit.
function passTrap(s,t,round){
 const held=trapHolders[round]
 s.hit({t,kind:'stack',on:held,area:['c',6],lead:3,need:4,d:hurt('連環環陷阱','','四人分攤，傳給其中一人')})
 for(const h of held)s.hit({t:t+1.2,kind:'push',from:placeAt(s,h,t),lead:1})
 for(const [n,group] of [support,dealers].entries()){
  const from=placeAt(s,held[n],t)
  s.move(t+1.2,t+2,Object.fromEntries(group.filter(i=>i!==held[n]).map(i=>[i,pushed(placeAt(s,i,t),from,14)])),true)
 }
 return s
}

scenes.ruin=()=>{
 const s=script([[.1,-8.4],[.1,2.1],[-1.4,4.8],[-3.4,4.2],[1.5,4.8],[3.4,4.2],[-.2,7],[2.2,7]])
 kefka(s)
 const cone={from:'王',area:['cone',120,40],lead:4.5}
 s.hit({t:15.6,kind:'bust',...cone,toward:0,ids:[0],ok:[0],d:hurt('惡狠狠大毀滅 第 1 下','T')})
 s.move(15.7,17.6,{0:[7.4,-3.2]}).move(15.7,18.2,{1:[0,-6.5]})
 s.hit({t:18.7,kind:'bust',...cone,lead:3,toward:1,ids:[1],ok:[1],d:hurt('惡狠狠大毀滅 第 2 下','T')})
 s.pill(10.6,15.6,'MT 死刑，120° 扇形',0,'sky').pill(15.7,18.7,'換 ST 吃第二下',0,'sky')
 s.say(0,10.6,'其他人在王的南側集合').say(10.6,15.6,'MT 開減傷').say(15.6,18.8,'MT 離開正面，ST 站到北邊').say(18.8,25,'準備分左右')
 return s
}
// The four on the line stand further north when their safe quarter is there.
const lineUpX={jp:[-3.2,-8.5,-13.7,-18.7,3.1,8.1,13.4,18.7],mmw:[-2.9,-8.1,-13.9,-18.8,3.9,9.2,14.6,18.9]}
const firstSpread={
 jp:[[-1.3,-6.9],[-6.2,-1.2],[-8.7,-9.2],[-17,-1],[1.4,6.7],[6.1,1.2],[8.9,8.9],[17,1.2]],
 mmw:[[-1,-6.7],[-7,-1.1],[-8.9,-10.5],[-16,-.9],[2.3,7.2],[6.9,1.3],[9.6,9.2],[17,1.2]]
}
scenes.image1=(k,v)=>{
 const mmw=isMmw(k),apart=wayOf('image1',k)===1,set=mmw?'mmw':'jp'
 const linked=v?support:dealers,free=all.filter(i=>!linked.includes(i))
 // The safe quarters are the north-west and the south-east. In 盜火燼式 the four
 // on the line take the half whose safe quarter is further from the statue.
 const swapped=apart&&v===1,west=i=>support.includes(i)!==swapped
 const s=graven(kefka(script(all.map(i=>[west(i)!==swapped?-5:5,0]))))
 for(const i of linked)s.link(29.3,35.1,'神像',i,'volt')
 const wait=i=>[west(i)?-5.4:5.4,west(i)?-18.5:-16.5]
 s.move(29.9,34.4,Object.fromEntries(linked.map(i=>[i,wait(i)]))).move(29.9,32.6,Object.fromEntries(free.map(i=>[i,[west(i)?-8.5:8.5,0]])))
 s.hit({t:35.1,kind:'push',from:[0,-20],lead:3,d:hurt('波動彈')})
 s.move(35.1,35.9,Object.fromEntries(linked.map(i=>[i,pushed(wait(i),[0,-35],13)])),true)
 const pair=mmw?apart?[[-4.4,-5.1],[5.8,4.6]]:[[-4.4,-4.6],[4.8,4.4]]:[[-4.1,-3.4],[4.2,3.2]]
 const spots=v?all.map(i=>pair[west(i)?0:1]):firstSpread[set]
 s.move(33.7,37.2,placesOf(free,free.map(i=>spots[i]))).move(35.95,38.2,placesOf(linked,linked.map(i=>spots[i])))
 orbs(s,32.4,38.4,[['冰',1],['火',!v]])
 iceFan(s,37.4)
 if(v)s.hit({t:38.3,kind:'stack',on:[0,4],area:['c',6],lead:3,need:4,color:gold,d:hurt('呼啦啦大火焰','','四人分攤')})
 else s.hit({t:38.3,kind:'spread',on:all,area:['c',5],lead:3,color:flame,d:hurt('呼啦啦大火焰')})
 const lane=lineUpX[set].map(x=>[swapped?-x:x,0]),struckBy=[2,1,4,6],rest=[3,0,5,7]
 s.move(38.45,42.2,lane)
 s.hit({t:42.5,kind:'spread',from:[0,-35],toward:struckBy,area:['rect',100,6],lead:1.6,color:'#ffd27a',d:hurt('波動砲','','附加受傷加重')})
 s.mark(42.6,57,struckBy,2941)
 s.move(42.7,44.6,Object.fromEntries(struckBy.map(i=>[i,[lane[i][0],8]])))
 s.move(43.2,45.8,placesOf(rest,struckBy.map(i=>lane[i])))
 s.hit({t:46,kind:'tower',at:struckBy.map(i=>lane[i]),area:['c',4],lead:3,need:1,d:hurt('爆炸')})
 s.mark(44.7,49.7,trapHolders[0],trap).mark(50.3,57,trapHolders[1],trap)
 const [out,inner]=mmw?[8.8,6.1]:[8.4,4.7]
 s.move(46.1,49.4,all.map(i=>[(west(i)?-1:1)*(trapHolders[0].includes(i)?out:inner),0]))
 passTrap(s,49.7,0)
 orbs(s,48.7,53.9,[['冰',1],['雷',!v]])
 s.move(51.75,53.5,all.map(i=>placeAt(s,i,51.75)[0]>0?[5,6.5]:[-6.5,-5]))
 iceFan(s,53.7);stripes(s,53.7)
 s.pill(29.3,35.1,v?'坦補被連線':'輸出被連線',0,'yellow').pill(32.4,38.4,v?'火是假的，要分攤':'火是真的，要分散',0,v?'red':'blue')
 s.pill(42.6,46,'被打到的不能踩塔',2941,'red').pill(44.7,49.8,'帶陷阱的站外側',trap,'')
 s.pill(48.7,53.8,v?'雷是假的，線裡安全':'冰和雷都是真的',0,v?'red':'blue')
 s.say(25,29.3,'坦補在西，輸出在東').say(29.3,32.4,swapped?'坦補去東側等推，輸出去西側':'被連的四人往北站').say(32.4,35.1,'看冰和火的真假').say(35.1,38.4,v?'進安全區，四人疊好':'進安全區分散').say(38.4,42.6,'回場中排成一排').say(42.6,46.1,'沒被打到的照順序補塔').say(46.1,49.8,'四人一組分攤陷阱').say(49.8,53.8,'去最近的安全區').say(53.8,57,'補血，準備全體攻擊')
 return s
}
function hyperdrive(s,at,first){
 s.hit({t:at,kind:'raid',d:hurt('制裁之光')})
 first.forEach((t,n)=>s.hit({t,kind:'bust',on:0,area:['c',5],ids:[0],ok:[0],lead:n?1.8:2.6,d:n?null:hurt('超驅動','T','連續三下')}))
 return s
}
const tankAlone=[[-.1,-6.5],[-3.1,3.4],[2.9,3.4],[4.2,4.8],[-.1,3.4],[-1.4,5.4],[1.4,6.4],[-3.4,6]]
scenes.hyper=()=>{
 const s=kefka(script(tankAlone))
 s.mark(57,72,trapHolders[1],trap)
 hyperdrive(s,62.7,[65.8,67.8,69.8])
 s.pill(62.8,69.9,'MT 連吃三下',0,'sky')
 s.say(57,62.7,'全體攻擊，開減傷').say(62.7,69.9,'MT 在北，其他人離他 5 米以上').say(69.9,72,'準備第二次神像')
 return s
}
scenes.hyper2=()=>{
 const s=kefka(script(tankAlone))
 s.mark(125,142,trapHolders[2],trap)
 hyperdrive(s,132.4,[135.6,137.7,139.7])
 s.pill(132.5,139.8,'MT 連吃三下',0,'sky')
 s.say(125,132.4,'全體攻擊，開減傷').say(132.4,139.8,'MT 在北，其他人離他 5 米以上').say(139.8,142,'準備看箭頭')
 return s
}
// Graven Image 2. Gravitas leaves a circle of 5 where each of its players stood.
// `drop` and `rock` hold the places of both rounds, `trapAt` that of the trap.
const pairsOf=[[0,6],[2,4],[1,7],[3,5]]
const gatherings={
 jp:{
  wait:[[-.5,6.4],[.8,6.6],[-2.2,5.6],[2.4,5.8],[-1.2,8],[1.6,8.2],[-3.4,7.2],[3.8,7.4]],
  drop:[allTo([.8,9.2]),allTo([0,-9.2])],
  rock:[[[-9.1,-.3],[9.2,-.3],[-11.7,14.1],[11.6,14.1],[-9.1,-.3],[9.2,-.3],[-11.7,14.1],[11.6,14.1]],
   [[-9.1,-.3],[9.2,-.3],[-11.7,-14.9],[11.6,-14.9],[-9.1,-.3],[9.2,-.3],[-11.7,-14.9],[11.6,-14.9]]],
  trapAt:[[-6.2,0],[-4.2,-3.7],[6.2,0],[4.3,3.2]]
 },
 four:{
  wait:all.map(i=>[[-.9,.9,-1.6,1.6,.9,-.9,1.6,-1.6][i],teamMT.includes(i)?i===2||i===6?-9.6:-7.6:i===3||i===7?9.6:7.6]),
  drop:[all.map(i=>teamMT.includes(i)?[-1.2,-18.4]:[1.2,18.4]),all.map(i=>teamMT.includes(i)?[0,-11.8]:[0,11.8])],
  rock:[0,1].map(()=>[[8.4,-2.4],[-8.4,2.4],[-12,-9.5],[12,9.5],[8.4,-2.4],[-8.4,2.4],[-12,-9.5],[12,9.5]]),
  trapAt:[[0,-5.6],[-.2,-3.9],[0,5.9],[0,3.9]]
 },
 corners:{
  wait:(spots=>all.map(i=>{const n=pairsOf.findIndex(p=>p.includes(i)),near=[0,1,4,5].includes(i);return spots[n].map(x=>x*(near?.55:1))}))([[0,-15],[-15,0],[15,0],[0,15]]),
  drop:[[[-11.5,-15.6],[-16.5,-10.2],[16.5,8.7],[9.2,16.5]],[[-5.6,-10.3],[-11.6,-4.5],[11.9,4.2],[6.1,11.6]]].map(spots=>all.map(i=>spots[pairsOf.findIndex(p=>p.includes(i))])),
  rock:[[[0,-6.2],[9.2,.7],[-18.9,1.5],[-1.8,19],[-9.6,0],[0,9.9],[1.5,-19.2],[18.9,-2]],
   [[3,-18.7],[18.5,-4],[-18.5,4],[-3,18.7],[-18.5,4],[-3,18.7],[3,-18.7],[18.5,-4]]],
  trapAt:[[-5.9,-5.1],[-4,-3.5],[6.1,5.4],[4.2,3.7]]
 }
}
scenes.image2=(k,v)=>{
 const way=isMmw(k)?['four','corners','jp'][wayOf('image2',k)]:'jp',plan=gatherings[way]
 const s=graven(kefka(script(plan.wait)),['頭','手']),first=v?support:dealers
 const heads=[first,all.filter(i=>!first.includes(i))]
 s.mark(72,118.1,trapHolders[1],trap).mark(118.7,125,trapHolders[2],trap)
 const pools=[]
 const need=way==='jp'?8:way==='four'?4:2
 // One round: the four on the head drop circles, the four on the hand rocks.
 function round(n,from,go,drop,rock,leave){
  const heavy=heads[n],thrown=heads[1-n],spots=plan.drop[n]
  for(const i of heavy)s.link(from,drop,'神頭',i,'red')
  for(const i of thrown)s.link(from,rock,'神手',i,'volt')
  walkRound(s,go,drop-.3,{...spots},pools.map(p=>[...p,5.4]))
  s.hit({t:drop,kind:'stack',on:heavy,area:['c',5],lead:3.4,need,stay:117.4-drop,grace:2.4,stain:'#7a3bd8',color:'#b06bff',d:hurt('重力彈','',need===8?'八人分攤':need===4?'四人分攤，連吃兩份':'兩人分攤')})
  pools.push(...[...new Map(heavy.map(i=>[spots[i].join(),spots[i]])).values()])
  const blocks=pools.map(p=>[...p,5.4])
  walkRound(s,drop+.1,rock-.15,{...placesOf(thrown,thrown.map(i=>plan.rock[n][i])),...placesOf(heavy,heavy.map((i,m)=>[[-1.1,.4],[1.1,.4],[-.9,2],[.9,2]][m]))},blocks)
  s.hit({t:rock,kind:'spread',on:thrown,area:['c',5],lead:3,color:'#ffd27a',d:hurt('岩石彈')})
  leave?.(blocks)
 }
 // The glowing side of the statue shows the half that is hit.
 const half=(t,side)=>{
  s.art(t-5.2,t,now=>{const p=px([side*7.5,-20]),c=side<0?'#b45cff':'#ffd84d';return circle(p,13+1.4*Math.sin(now*6),'#fff',1.4,c,.85)+circle(p,21,c,2,'none',.5)},'over')
  s.hit({t,from:O,b:side<0?270:90,area:['cone',180,40],lead:3,color:side<0?'#b45cff':'#ffd84d',d:deadly(side<0?'重力波':'撲殺的神氣')})
 }
 const side=v?1:-1,safe=([x,y])=>[-side*x,y]
 orbs(s,82.1,87.3,[['冰',1]]);iceFan(s,87.1)
 round(0,80.1,82.7,87.2,91.2,blocks=>walkRound(s,91.3,96.6,{0:[.1,-8.4],1:safe([2.6,2.9]),2:safe([4.8,1.2]),3:safe([5.6,2.8]),4:safe([8.9,-.7]),5:safe([8.2,1.4]),6:safe([10.4,-.2]),7:safe([9.8,1.9])},blocks))
 const cone={from:'王',area:['cone',120,40]}
 s.hit({t:97.1,kind:'bust',...cone,toward:0,ids:[0],ok:[0],lead:4.5,d:hurt('惡狠狠大毀滅 第 1 下','T')})
 s.move(97.2,99.6,{0:safe([6.3,-1.9])}).move(97.2,99.6,{1:safe([.9,-7])})
 s.hit({t:100.2,kind:'bust',...cone,toward:1,ids:[1],ok:[1],lead:3,d:hurt('惡狠狠大毀滅 第 2 下','T')})
 half(101.1,side)
 round(1,101.4,101.5,105.8,109.8,blocks=>walkRound(s,109.9,114,Object.fromEntries(all.map(i=>[i,safe([[-3.4,-1.6],[-2.6,1.4],[-4.2,-.2],[-3.4,2.8],[-1.6,-.2],[-1.8,2.4],[-4.6,1.6],[-2.6,-3]][i])])),blocks))
 half(114.4,-side)
 const [thOut,th,dpsOut,dps]=plan.trapAt,held=trapHolders[1]
 walkRound(s,114.5,117.8,all.map(i=>i<4?held[0]===i?thOut:th:held[1]===i?dpsOut:dps),pools.map(p=>[...p,5.2]))
 s.art(117.4,125,now=>pools.map((p,n)=>now<poolEnds[n]?circle(px(p),5*unit,'#e3b6ff',2.6,'#8a45e8',.38+.12*Math.sin(now*7)):'').join(''))
 passTrap(s,118.1,1)
 const poolEnds=[],th3=support.filter(i=>i!==held[0]),dps3=dealers.filter(i=>i!==held[1])
 const burst=(t,at,need)=>s.hit({t,kind:'stack',at,area:['c',5],lead:1.1,need,color:'#b06bff',d:hurt('強重力')})
 if(way==='jp'){
  pools.forEach((_,n)=>poolEnds[n]=121)
  s.move(120.15,120.9,{...sameSpot(th3,[.6,-11.4]),...sameSpot(dps3,[.2,11.6])}).move(118.8,120.8,{[held[0]]:[-1.2,-7],[held[1]]:[1.8,7]})
  burst(121,pools,4)
 }else if(way==='four'){
  pools.forEach((_,n)=>poolEnds[n]=n<2?123.4:121)
  const south=[...th3,held[1]],north=[...dps3,held[0]]
  s.move(118.8,120.7,{[held[0]]:[0,-9.6],[held[1]]:[0,9.6]})
  burst(121,pools.slice(2),4)
  s.move(121.1,122.8,{...sameSpot(north,[.6,-15.6]),...sameSpot(south,[-.6,15.6])})
  burst(123.4,pools.slice(0,2),4)
 }else{
  // The inner two of a side can be entered together, the outer two one by one.
  const outer=pools.slice(0,4),near=outer.filter(([x])=>Math.abs(x)>13),far=outer.filter(p=>!near.includes(p))
  pools.forEach((p,n)=>poolEnds[n]=near.includes(p)?122.4:far.includes(p)?123.4:120.9)
  const south=[...th3,held[1]],north=[...dps3,held[0]]
  const run=(go,by,p)=>s.move(go,by,{...sameSpot(south,p),...sameSpot(north,halfTurn(p))})
  run(120.15,120.8,[8.9,7.8]);run(121,122.2,[13.6,9.9]);run(122.5,123.2,[10.4,13.4])
  burst(120.9,pools.slice(4),4);burst(122.4,near,4);burst(123.4,far,4)
 }
 const who=n=>heads[n]===support?'坦補':'輸出'
 s.pill(80.1,91.2,who(0)+'放重力彈，'+who(1)+'放岩石彈',0,'yellow').pill(101.4,109.8,who(1)+'放重力彈，'+who(0)+'放岩石彈',0,'yellow').pill(114.5,118.2,'帶陷阱的貼近紫圈',trap,'')
 const where=way==='jp'?['八人在南側疊好','八人在北側疊好']:way==='four'?['MT 組在北、ST 組在南，各四人疊好','往場中靠一步，各四人疊好']:['去最近的安全斜角，兩人一組','往場中靠一步，兩人一組']
 s.say(72,80.1,way==='jp'?'全員到王的南側':way==='four'?'MT 組在北，ST 組在南':'兩人一組站四方').say(80.1,82.6,'看連的是頭還是手').say(82.6,87.3,where[0]).say(87.3,91.3,'連手的去放岩石彈，其他人回場中').say(91.3,97.2,'神像哪邊發光，就去另一邊').say(97.2,101.2,'ST 接第二下').say(101.2,105.9,where[1]).say(105.9,109.9,'連手的去放岩石彈，其他人回場中').say(109.9,114.5,'再躲一次半場').say(114.5,118.2,way==='jp'?'坦補在西，輸出在東':'坦補在北，輸出在南').say(118.2,121,'進紫圈踩掉').say(121,125,way==='jp'?'補滿血量':'把剩下的紫圈也踩掉')
 return s
}
// Graven Image 3. Arrows are written by the side they point to: 上下左右. A place
// is looked up by the two arrows of a player, `same` when both agree.
const boxCells=(o,i)=>({
 same:{下:[[-o,-o],[-o,-i]],左:[[o,-o],[i,-o]],右:[[-i,o],[-o,o]],上:[[o,o],[o,i]]},
 pair:{上左:{上:[-i,-i],左:[-i,-o]},右上:{右:[i,-i],上:[o,-i]},左下:{左:[-i,i],下:[-o,i]},下右:{下:[i,i],右:[i,o]}}
})
const arrowPlans={
 box:boxCells(12.6,6.2),
 // 回轉壽司: one square of sixteen, all pointing on counterclockwise.
 ring:{
  same:{左:[[0,-12],[6,-12]],下:[[-12,0],[-12,-6]],右:[[0,12],[-6,12]],上:[[12,0],[12,6]]},
  pair:{上左:{左:[12,-12],上:[12,-6]},右上:{上:[12,12],右:[6,12]},左下:{下:[-12,-12],左:[-6,-12]},下右:{右:[-12,12],下:[-12,6]}}
 },
 turned:{
  same:{左:[[5.8,-11.5],[1.2,-11.4]],下:[[-11.7,-3],[-11.7,1.6]],右:[[-6.2,11.5],[-1.8,11.5]],上:[[11.3,3],[11.3,-1.6]]},
  pair:{右上:{右:[1.2,-7.1],上:[5.8,-7.1]},上左:{左:[-7.4,-3],上:[-7.2,1.6]},下右:{下:[6.8,-1.4],右:[6.8,2.8]},左下:{左:[-1.8,7],下:[-6,7]}}
 }
}
const arrowTurn={上:0,右:90,下:180,左:270}
const arrowShape=(p,way,size)=>g(p,'<g transform="rotate('+arrowTurn[way]+') scale('+size+')"><path d="M0 -11L9.5 -1.5H4V10H-4V-1.5H-9.5Z" fill="#fff4d0" stroke="#4a1d05" stroke-width="2" stroke-linejoin="round"/></g>')
for(const way in arrowTurn){
 headSigns['傳'+way]=()=>'<rect x="-11.5" y="-11.5" width="23" height="23" rx="4" fill="#3d1e78" stroke="#e8c26a" stroke-width="1.6"/>'+arrowShape(O,way,.72)
}
// The two arrows of everyone, the shorter first. One job group has the same
// arrow twice.
const twice=['下','左','右','上'].map(a=>[a,a]),mixed=[['上','左'],['右','上'],['左','下'],['下','右']]
const crossSeats=[[0,-8.1],[8,0],[-15.5,0],[0,15.7],[-7.9,0],[0,8.2],[0,-15.8],[15.4,0]]
const boxSeats=[[-4.1,-4],[4.1,-4],[-8.2,8.4],[8.4,8.5],[-4.1,4.3],[4.3,4.3],[-8.7,-8.6],[8.6,-8.4]]
// Inside for those asleep, outside for the confused, by the side each pair keeps.
const turnedSeats={inner:[[-.7,-4.9],[-.9,4],[-4.9,-.3],[3.3,-.8],[-4.9,-.3],[-.9,4],[-.7,-4.9],[3.3,-.8]],outer:[[1,-10.3],[-3,9.2],[-10,.7],[9,-2.3],[-10,.7],[-3,9.2],[1,-10.3],[9,-2.3]]}
const cornerSeats={inner:[[-4.6,-4.6],[4.6,4.6],[-4.6,4.6],[4.6,-4.6],[-4.6,4.6],[4.6,4.6],[-4.6,-4.6],[4.6,-4.6]],outer:[[-9.6,-9.6],[9.6,9.6],[-9.6,9.6],[9.6,-9.6],[-9.6,9.6],[9.6,9.6],[-9.6,-9.6],[9.6,-9.6]]}
scenes.image3=(k,v)=>{
 const mmw=isMmw(k),way=mmw?['ring','turned','box'][wayOf('image3',k)]:'box',plan=arrowPlans[way],corner=mmw&&way==='box'
 const s=graven(kefka(script([[-.4,-5.6],[1.8,2.8],[-2.2,3.4],[.2,5.6],[-1.2,1.6],[3.4,4.2],[-3.6,5.2],[1.6,7]])),['頭','手'])
 const same=v?dealers:support,dazed=v?support:dealers,asleep=v?dealers:support
 const own=all.map(i=>same.includes(i)?twice[i%4]:mixed[i%4])
 const cells=own.map(([a,b],i)=>same.includes(i)?plan.same[a]:[a,b].map(x=>plan.pair[a+b][x]))
 s.mark(142,167.8,trapHolders[2],trap)
 own.forEach(([a,b],i)=>s.mark(151.8,159.4,i,'傳'+a).mark(151.8,162.4,i,'傳'+b))
 s.move(152.6,158.9,cells.map(([p])=>p)).move(159.5,162.1,cells.map(([,p])=>p))
 const arrows=cells.flatMap((list,i)=>list.map((p,n)=>({p,way:own[i][n],from:n?162.4:159.4,to:180.4})))
 const blocks=arrows.map(({p})=>[...p,2.3])
 for(const i of dazed)s.link(163.7,173.4,'神頭',i,'red')
 for(const i of asleep)s.link(163.7,173.4,'神手',i,'volt')
 const [thOut,th]=way==='ring'?[[-6.4,-6],[-4.4,-4.4]]:way==='turned'?[[-5.8,-7.2],[-2.9,-4.4]]:corner?[[0,-7.4],[-.2,-4.6]]:[[-8.4,0],[-4.7,0]]
 const [dpsOut,dps]=way==='ring'?[[6.1,6],[4.4,4.3]]:way==='turned'?[[4.7,7.2],[3,5]]:corner?[[0,7.6],[0,4.8]]:[[8.4,0],[4.7,0]]
 walkRound(s,162.6,167.3,all.map(i=>i<4?i===trapHolders[2][0]?thOut:th:i===trapHolders[2][1]?dpsOut:dps),blocks)
 passTrap(s,167.8,2)
 const seats=way==='ring'?crossSeats:way==='box'&&!corner?boxSeats:all.map(i=>(corner?cornerSeats:turnedSeats)[dazed.includes(i)?'outer':'inner'][i])
 walkRound(s,169.85,173.2,{...seats},blocks)
 s.hit({t:173.4,kind:'spread',on:asleep,area:['c',5],lead:3.4,color:'#9fb4ff',d:hurt('睡魔的神氣','','睡著 6 秒')})
 s.mark(174,180,asleep,'睡').mark(174,180,dazed,'亂')
 // Whoever is confused runs along the arrows ahead of him, a quarter of the way
 // round, and uses them up. Kill recordings show the same.
 const compass=p=>(bearing(O,p)+360)%360
 const taken=new Map(dazed.map(i=>[i,[]]))
 for(const a of arrows){
  const ahead=i=>(compass(seats[i])-compass(a.p)+380)%360,i=dazed.reduce((x,y)=>ahead(y)<ahead(x)?y:x)
  taken.get(i).push([ahead(i),a])
 }
 for(const [i,list] of taken){
  const path=list.sort((a,b)=>a[0]-b[0]).map(([,a])=>a),step=5.4/(path.length+1)
  path.forEach((a,n)=>{const go=174.1+n*step;s.move(go,go+step*.96,{[i]:a.p},true);a.to=go+step})
  const next=(Math.ceil(compass(seats[i])/90-1e-6)*90-90+360)%360
  s.move(174.1+path.length*step,179.6,{[i]:pol(next,11.8)},true)
 }
 s.art(159.4,180.4,now=>arrows.map(({p,way,from,to})=>now<from||now>=to?'':circle(px(p),2*unit,'#e8c26a',1.8,'#4a2a8c',.78)+arrowShape(px(p),way,1)).join(''))
 const who=ids=>ids===support?'坦補':'輸出'
 s.pill(151.8,162.5,who(same)+'同向，'+who(same===support?dealers:support)+'異向',0,'yellow').pill(163.7,180,who(dazed)+'混亂，'+who(asleep)+'睡眠',0,'red').pill(162.6,167.9,'帶陷阱的站外側',trap,'')
 s.say(142,151.8,'集合等箭頭').say(151.8,159.4,'左邊那支先到時間，先去放').say(159.4,162.5,'換到旁邊放第二支').say(162.5,167.9,'分兩組傳陷阱，別踩傳送陣').say(167.9,173.5,'照自己的位置站開').say(173.5,180.1,'混亂的人踩著傳送陣繞場').say(180.1,180.4,'站起來')
 return s
}
for(const [key,name,color] of [['睡','睡眠','#9fb4ff'],['亂','混亂','#ff8d6a']])headSigns[key]=()=>'<rect x="-17" y="-9" width="34" height="18" rx="5" fill="#0a1220" stroke="'+color+'" stroke-width="1.6"/>'+txt(O,name,color,12)
// The last true or false fire. The stripes leave the one through the north-west
// just below the middle, so whoever stands above it moves into the middle.
const lastPlans={
 jp:{spread:[[-6.8,6.6],[6.7,7.3],[.2,13.4],[14.7,-.4],[-7.4,-6.7],[7.7,-7.6],[-13.4,-.2],[.4,-14.8]],stack:[[6.7,7.4],[-7.4,-6.7]]},
 fixed:{spread:[[-6.9,-6.4],[-6.2,5.9],[.5,-15.2],[-13.4,-.4],[-.4,.3],[5.6,6.4],[.6,13.4],[14.8,-.6]],stack:[[-7.4,-6.6],[6,6.8]]},
 held:{spread:[[-6.5,-6.1],[-.4,.3],[-13.4,-.4],[.6,13.4],[-6.3,5.6],[5.6,6.4],[.5,-15.2],[14.8,-.6]],stack:[[-7.4,-6.6],[6,6.8]]},
 band:{spread:[[4.2,-4.8],[-2.1,-10.1],[12,-13],[5.4,-17.6],[-9.2,-2.7],[-4.1,3.9],[-17.9,5.5],[-13.8,12]],stack:[[3.6,-8],[-7.8,3.4]]}
}
scenes.last1=(k,v)=>{
 const way=isMmw(k)?['fixed','held','band'][wayOf('last1',k)]:'jp',plan=lastPlans[way],band=way==='band'
 const s=graven(kefka(script([])),['頭','手'])
 // First everyone takes the places they always have. The stripes then show who moves.
 const base=way==='jp'?[[-7,7],[7,7],[0,13],[13.6,0],[-7,-7],[7,-7],[-13.6,0],[0,-13.6]]:way==='fixed'?[[-7,-7],[-7,7],[0,-13.6],[-13.6,0],[7,-7],[7,7],[0,13.6],[13.6,0]]:way==='held'?[[-6.6,-6.3],[6.6,-6.3],[-13,0],[0,13],[-6.3,6],[6.3,6],[0,-13.4],[13,0]]:null
 const goal=v?all.map(i=>plan.stack[i<4?0:1]):plan.spread
 if(base&&!v)s.move(180.5,184.6,base).move(184.7,186.1,goal)
 else s.move(181.6,186,goal)
 orbs(s,181.3,187.2,[['火',!v],['雷',1]])
 stripes(s,186.3,band)
 s.hit({t:186.3,kind:'gaze',from:v?'神頭':'神手',lead:5,d:v?null:hurt('懶惰的神氣')})
 if(v)s.hit({t:187.1,kind:'stack',on:[2,5],area:['c',6],lead:3.4,need:4,color:gold,d:hurt('呼啦啦大火焰','','四人分攤')})
 else s.hit({t:187.1,kind:'spread',on:all,area:['c',5],lead:3.4,color:flame,d:hurt('呼啦啦大火焰')})
 s.pill(181.3,187.1,v?'火是假的，要分攤':'火是真的，要分散',0,v?'red':'blue').pill(181.3,186.4,v?'黃色眼睛帶問號，面對神像':'紫色眼睛，背對神像',0,'yellow')
 s.say(180.4,184.2,band?'看雷，全員進靠近王的安全區':v?'坦補和輸出分兩邊':'先站自己的位置').say(184.2,186.4,v?'面對神像':'被雷打到的挪開，再背對神像').say(186.4,187.3,v?'四人分攤':'八人分散').say(187.3,197.5,'把王打到 15% 以下')
 return s
}

// Phase 2. Two bosses' worth of towers: eight rounds, each a step of 45° further
// round the floor. Places are written as if the middle between the two towers
// were north. Seen towards the boss the left tower is then the eastern one.
const soakAt=[48.5,58.4,69.4,79.4,90.5,100.5,111.4,121.4],spellAt=[49.1,59.1,70,80.1,91.2,101.1,112,122]
const endAt=[57.8,78.7,100,120.7],kickAt=[69.1,90.4,111.2,132.1]
const towerPair=[[5.66,-5.66],[-5.66,-5.66]]
// Both patterns are those of a recorded kill. `past` says which of the four ends
// are the past. The lists give the marks of a group each time it steps in.
const rounds=[
 {first:135,step:45,past:[1,0,1,1],A:['攤圈扇攤','圈扇圈扇','攤扇攤圈','扇扇圈圈'],B:['圈圈扇扇','扇攤圈攤','扇扇圈圈','扇攤圈攤']},
 {first:90,step:-45,past:[0,1,1,0],A:['圈攤攤扇','扇扇圈圈','圈扇攤攤','扇圈扇圈'],B:['圈圈扇扇','攤攤圈扇','圈扇扇圈','攤圈扇攤']}
]
const roundName=['第 1 輪','第 2 輪','第 3 輪','第 4 輪','第 5 輪','第 6 輪','第 7 輪','第 8 輪']
for(const [key,file] of [['扇','cone'],['圈','circle'],['攤','stack']])headSigns[key]=()=>sprite('assets/umad-forsaken-'+file+'.png',-13,-13,26,26)
// Where a mark stands in odd and in even rounds, from left to right. The four
// outside the towers have places of their own.
const towerPlans={
 jp:{
  odd:{攤:[[5.4,-4.8],[-4.6,-3.3]],扇:[[5.6,-8.7]],圈:[[-5.7,-9]],out:[[1.3,-4],[5.8,-10.8],[-1.2,-4.4],[-1.5,-3.4]]},
  even:{扇:[[5.7,-2.3],[-5.7,-2.3]],圈:[[5,-8.9],[-5,-8.9]],out:[[3.8,5],[10.5,-5.6],[-3.9,5],[-10.5,-5.6]]}
 },
 blend:{
  odd:{攤:[[6.5,-4.9],[-8.2,-3.8]],扇:[[5.7,-9]],圈:[[-2.4,-6.7]],out:[[8.6,-2.2],[5.6,-11.2],[-9.3,-1.9],[-10,-3.2]]},
  even:{扇:[[9.1,-6.1],[8.3,-8.2]],圈:[[-3.6,-8.1],[-8.7,-3.6]],out:[[1.9,3.7],[2.6,-2.4],[-4.3,3.9],[-3,-2.2]]}
 },
 // The four outside are the first and second circle, then both fans.
 numbers:{
  odd:{攤:[[3.4,-8],[-3.6,-3.3]],圈:[[7.9,-3.4]],扇:[[-7.8,-3.3]],out:[[5.2,-10.8],[-9.8,-1.4],[3.2,-11.3],[-1.9,-1.2]]},
  even:{扇:[[3.4,-3.3],[-3.4,-3.3]],圈:[[7.8,-8.4],[-7.8,-8.4]],out:[[9.5,-2.1],[-9.5,-2.1],[3.4,3.8],[-3.4,3.8]]}
 },
 // Outside: in odd rounds two circles and two fans, in even ones both stacks,
 // the fan and the circle.
 signs:{
  odd:{攤:[[4.7,-6],[-4,-4.3]],扇:[[5.3,-8.9]],圈:[[-6.9,-9.2]],out:[[-1.6,-4.6],[-2.2,-3.2],[1.9,-4],[5.3,-11.8]]},
  even:{扇:[[4.4,-2.1],[-4.7,-2.4]],圈:[[5.4,-7.9],[-5.3,-7.8]],out:[[9.8,-2],[-9.9,-2.2],[4.8,4.8],[-5.6,5.6]]}
 }
}
const forsakenPlan=(k,v)=>{
 const way=isMmw(k)?['blend','numbers','signs'][wayOf('forsaken1',k)]:'jp',R=rounds[v],plan=towerPlans[way]
 // Whoever has to step in first, in the order of the lists above.
 const A=way==='numbers'?[[0,3,6,7],[3,2,5,7]][v]:way==='signs'?[[0,1,6,7],[1,2,5,7]][v]:[0,2,5,7]
 const B=way==='numbers'?[[1,2,4,5],[0,1,4,6]][v]:way==='signs'?[[2,3,4,5],[3,0,4,6]][v]:[1,3,4,6]
 const turnsOf={A:way==='signs'?[0,3,4,7]:[0,1,2,7],B:way==='signs'?[1,2,5,6]:[3,4,5,6]}
 const marks=[],lane=new Map()                 // what each group carries at its nth turn
 const order=way==='jp'?[2,3,0,1,4,5,6,7]:way==='signs'?[2,3,0,1,4,5,6,7]:[0,1,2,3,4,5,6,7]
 // Two with the same mark: the one further left goes left again. In the first
 // turn, and always in the Japanese guide, the order of the roles decides.
 const leftFirst=(ids,first)=>[...ids].sort((a,b)=>first||way==='jp'||!lane.has(a)||!lane.has(b)?order.indexOf(a)-order.indexOf(b):lane.get(b)-lane.get(a))
 const list=[]
 for(let n=0;n<8;n++){
  const group=turnsOf.A.includes(n)?'A':'B',turnNo=turnsOf[group].indexOf(n),ids=group==='A'?A:B,others=group==='A'?B:A
  const has=Object.fromEntries(ids.map((i,m)=>[i,R[group][turnNo][m]]))
  const odd=n%2===0,spots=plan[odd?'odd':'even'],to={},byMark={}
  for(const mark of ['扇','圈','攤']){
   let same=leftFirst(ids.filter(i=>has[i]===mark),!turnNo)
   // The first stacks have not met yet: each goes with the partner from the pairs.
   if(way==='blend'&&!n&&mark==='攤')same=same.sort((a,b)=>{const left=i=>has[ids.find(j=>j!==i&&pairMates.some(p=>p.includes(i)&&p.includes(j)))]==='扇'?0:1;return left(a)-left(b)})
   byMark[mark]=same
   same.forEach((i,m)=>to[i]=spots[mark][m])
  }
  // The four outside.
  const turnBefore=turnsOf[group==='A'?'B':'A'].filter(x=>x<n).length,otherGroup=group==='A'?'B':'A'
  const held=Object.fromEntries(others.map((i,m)=>[i,R[otherGroup][Math.min(3,turnBefore)][m]]))
  const spent=turnBefore?Object.fromEntries(others.map((i,m)=>[i,R[otherGroup][turnBefore-1][m]])):held
  let outs
  if(way==='jp'||way==='blend')outs=[others.find(i=>i<2),others.find(i=>i===2||i===3),others.find(i=>i===4||i===5),others.find(i=>i>5)]
  else{
   const use=way==='numbers'?turnBefore===4?spent:held:odd?turnBefore===4?spent:held:spent,by=mark=>leftFirst(others.filter(i=>use[i]===mark),!turnBefore)
   outs=way==='numbers'?turnBefore===4?[...by('圈'),...by('扇'),...by('攤')]:[...by('圈'),...by('扇')]:odd?[...by('圈'),...by('扇')]:[...by('攤'),...by('扇'),...by('圈')]
  }
  outs.forEach((i,m)=>to[i]=spots.out[m])
  list.push({n,odd,axis:R.first+R.step*n,ids,has,to,byMark,held,outs})
  const from=ids.map(i=>[i,to[i]]).sort((a,b)=>bearing(O,b[1])%360-bearing(O,a[1])%360)
  const left=p=>(bearing(O,p)+540)%360
  from.sort((a,b)=>left(b[1])-left(a[1]))
  // In one tower of the mixed method the outer player counts as the left one.
  if(way==='blend'&&odd){const [x,y]=from.map(([i])=>i);if(has[x]==='攤'&&has[y]==='扇')from.splice(0,2,from[1],from[0])}
  from.forEach(([i],m)=>lane.set(i,4-m))
 }
 return {way,R,A,B,list,turnsOf}
}
const pairMates=[[0,2],[1,3],[4,6],[5,7]]
const signNames={扇:'sign-b',圈:'sign-a',攤:'sign-s'}
const inFrame=(p,axis)=>turn(p,axis)
// The rounds from `a` to `b`, counted from zero.
function forsaken(s,k,v,a,b,begin){
 const leave=n=>Math.max(begin+.05,spellAt[n-1]+.15)
 const plan=forsakenPlan(k,v),{way,R,list,turnsOf}=plan
 // Everyone's mark, from the moment it appears until its tower.
 for(const group of ['A','B'])turnsOf[group].forEach((n,turnNo)=>{
  const from=turnNo?spellAt[turnsOf[group][turnNo-1]]+.25:35.4,to=spellAt[n]
  const ids=group==='A'?plan.A:plan.B
  ids.forEach((i,m)=>s.mark(from,to,i,R[group][turnNo][m]))
  // Marks that the team puts on: circle attack, fan bind, stack ignore.
  const waits=n-(turnNo?turnsOf[group][turnNo-1]:-1)>2||way==='signs'
  if(waits&&(way==='numbers'||way==='signs'||way==='jp'&&turnNo===3)){
   const lead=list[n].byMark
   for(const mark of ['扇','圈','攤'])lead[mark].forEach((i,m)=>s.mark(from+1.6,to,i,signNames[mark]+(m+1+(way==='signs'&&lead[mark].length===1&&mark!=='攤'?2:0))))
  }
 })
 for(let n=a;n<=b;n++){
  const {odd,axis,ids,has,to,byMark}=list[n],at=i=>inFrame(to[i],axis),goal=Object.fromEntries(all.map(i=>[i,at(i)]))
  if(odd&&n){
   // The end before this round decides where the kick goes.
   const past=R.past[n/2-1],kick=kickAt[n/2-1],wait=inFrame([0,past?-7.6:7],axis)
   s.move(leave(n),kick-5.6,allTo(wait))
   s.fly('王',kick-6,kick-5.3,undefined,axis+(past?0:180))
   s.move(kick-4.7,kick-.4,goal)
   s.hit({t:kick,from:'王',b:axis+180,area:['cone',180,40],lead:4.7,color:past?'#c58bff':'#ffb35c',d:deadly('消滅之腳')})
   s.pill(endAt[n/2-1]-6,kick,past?'過去：打背面，站兩塔之間':'未來：打正面，站塔的對面',0,past?'sky':'yellow')
  }else s.move(n?leave(n):38.4,(n?endAt[(n-1)/2]:soakAt[n])-.6,goal)
  s.hit({t:soakAt[n],kind:'tower',at:towerPair.map(p=>inFrame(p,axis)),area:['c',4],lead:n?6.5:8,need:2,d:hurt('光之波動','','兩人踩')})
  const spots=all.map(at),near=i=>all.filter(j=>j!==i).sort((x,y)=>gapOf(spots[i],spots[x])-gapOf(spots[i],spots[y]))[0]
  for(const i of byMark.攤)s.hit({t:spellAt[n],kind:'stack',on:i,area:['c',5],lead:2.6,need:3,color:gold,d:hurt('詠唱危機・驅動','','三人分攤')})
  for(const i of byMark.圈)s.hit({t:spellAt[n],kind:'spread',on:i,area:['c',5],lead:2.6,color:flame,d:hurt('詠唱危機・散碎')})
  for(const i of byMark.扇)s.hit({t:spellAt[n],kind:'bust',from:spots[i],toward:near(i),ids:[near(i)],ok:[near(i),i],area:['cone',90,40],lead:2.6,color:'#7fd0ff',d:hurt('詠唱危機・波動','','打最近的人')})
  if(!odd){
   const four=[...all].sort((x,y)=>Math.hypot(...spots[x])-Math.hypot(...spots[y])).slice(0,4),e=(n-1)/2
   s.hit({t:endAt[e]+.3,kind:'spread',on:four,area:['c',5],lead:4,color:'#ff8fc8',d:hurt(R.past[e]?'過去終結':'未來終結','','最近的四人')})
   for(const i of four)s.link(endAt[e]-1.2,endAt[e]+.3,'王',i,'line')
  }
 }
 return plan
}
scenes.embrace=()=>{
 const s=script([[-6.7,3.3],[-2.6,3.3],[-6.7,6.2],[-2.6,6.2],[2.6,3.3],[6.7,3.2],[2.6,6.2],[6.7,6.2]])
 kefka(s)
 s.move(12,16.5,{0:[-.5,-6.1],1:[.4,-6.1],2:[-3.2,6.6],3:[-.6,7.4],4:[1.6,5.4],5:[4.6,4.6],6:[2.2,7.8],7:[5.6,7.4]})
 s.hit({t:20.1,kind:'stack',on:0,ids:[0,1],area:['c',5],lead:4.8,need:2,color:'#ff9bd0',d:hurt('終末雙腕','T','兩坦分攤')})
 s.pill(15.1,20.1,'兩坦分攤死刑',0,'sky')
 s.say(8,15.1,'兩坦到王的北側疊好').say(15.1,20.2,'其他人離坦克 5 米以上').say(20.2,24,'準備看記號')
 return s
}
const lineUpSpots={
 jp:[[-6.7,3.3],[-2.6,3.3],[-6.7,6.2],[-2.6,6.2],[2.6,3.3],[6.7,3.2],[2.6,6.2],[6.7,6.2]],
 rows:[[-7.6,-5],[-4.7,-5],[-1.8,-5],[1.1,-5],[-7.6,-1.6],[-4.7,-1.6],[-1.8,-1.6],[1.1,-1.6]].map(([x,y])=>[x+3.2,y+9.4]),
 files:[[-5.2,11.4],[-5.2,14.6],[-5.2,4.6],[-5.2,8],[4.4,4.6],[4.4,8],[4.4,11.4],[4.4,14.6]]
}
scenes.forsaken1=(k,v)=>{
 const way=isMmw(k)?['jp','rows','files'][wayOf('forsaken1',k)]:'jp',s=script(lineUpSpots[way])
 kefka(s)
 s.hit({t:35.3,kind:'raid',lead:5,d:hurt('遺棄末世')})
 const {R}=forsaken(s,k,v,0,2,24)
 s.say(24,35.3,'站好隊形，等頭上的記號').say(35.3,41,'看記號，分成先踩和後踩兩組').say(41,49.2,'第 1 輪：左右塔各三人分攤').say(49.2,59.2,'第 2 輪：離王最近的四人吃衝撞').say(59.2,64.6,R.past[0]?'過去：先到下兩座塔之間集合':'未來：先到下兩座塔的對面集合').say(64.6,70.4,'王開始讀條就跑，第 3 輪')
 return s
}
scenes.forsaken2=(k,v)=>{
 const s=script([]),signs=isMmw(k)&&wayOf('forsaken2',k)===2
 kefka(s)
 const {R}=forsaken(s,k,v,3,6,70.4)
 s.say(70.4,80.2,signs?'第 4 輪：第一組回來踩':'第 4 輪：換另一組踩').say(80.2,85.8,R.past[1]?'過去：下兩座塔之間集合':'未來：下兩座塔的對面集合').say(85.8,91.3,'王開始讀條就跑，第 5 輪').say(91.3,101.2,signs?'第 6 輪：再換一組':'第 6 輪：同一組繼續踩').say(101.2,106.6,R.past[2]?'過去：下兩座塔之間集合':'未來：下兩座塔的對面集合').say(106.6,112.3,'王開始讀條就跑，第 7 輪')
 return s
}
scenes.forsaken3=(k,v)=>{
 const s=script([])
 kefka(s)
 const {R}=forsaken(s,k,v,7,7,112.3),past=R.past[3]
 s.move(122.2,126.6,allTo([0,-7.6])).fly('王',126.2,126.8,undefined,0)
 if(!past)s.move(127.4,131.6,allTo([0,7]))
 s.hit({t:132.1,from:'王',b:past?180:0,area:['cone',180,40],lead:4.7,color:past?'#c58bff':'#ffb35c',d:deadly('消滅之腳')})
 s.move(132.2,136,allTo([0,2.6]))
 s.hit({t:141.1,kind:'raid',lead:5,d:hurt('制裁之光')})
 s.pill(114.7,132.1,past?'過去：打背面，留在 A':'未來：打正面，跑到 C',0,past?'sky':'yellow')
 s.say(112.3,122.1,'第 8 輪：先踩的那組回來').say(122.1,127.2,'全員到 A 集合').say(127.2,132.2,past?'過去：留在 A 不動':'未來：王讀條後跑到 C').say(132.2,143,'全體攻擊，層數沒清完會死')
 return s
}
// Seven triangles. Each corner is hit by a circle of 6. The corners are those of
// the kill recordings.
const trineSpots={北:[[0,-10],[0,-20],[8.7,-15]],東北:[[8.7,-5],[17.3,0],[17.3,-10]],東南:[[8.7,5],[8.7,15],[17.3,10]],南:[[0,10],[0,20],[-8.7,15]],西南:[[-8.7,5],[-17.3,0],[-17.3,10]],西北:[[-8.7,-5],[-8.7,-15],[-17.3,-10]],中左:[[-5.8,0],[2.9,5],[2.9,-5]],中右:[[5.8,0],[-2.9,5],[-2.9,-5]]}
const trineCases=[
 {waves:[['北','西北','西南'],['東北'],['東南','南','中右']],tank:{near:[2.9,-8.6],far:[3.4,-19]},rest:[[-13.4,4.6],[-13.4,4.6]],where:['西南','西南']},
 {waves:[['東北','南','西北'],['北'],['東南','西南','中左']],tank:{near:[-5.2,-6.6],far:[-13.4,-13.6]},rest:[[-2,13.5],[12.2,-5.6]],where:['南','東北']}
]
scenes.trine=(k,v)=>{
 const C=trineCases[v],mmw=isMmw(k),s=script([]),rest=C.rest[mmw?1:0],side=v?-1:1
 kefka(s)
 // Each batch of triangles appears about a second after the one before.
 C.waves.forEach((names,n)=>s.art(153.2+n*1.6,165.2+n*2,()=>names.map(name=>{
  const c=trineSpots[name],o=[(c[0][0]+c[1][0]+c[2][0])/3,(c[0][1]+c[1][1]+c[2][1])/3]
  return '<path d="M'+c.map(p=>px(p).map(x=>x.toFixed(1)).join(' ')).join('L')+'Z" fill="#ffd84d" fill-opacity=".2" stroke="#ffe48a" stroke-width="1.8"/>'+circle(px(o),10,'#0a1220',1.6,'#ffe48a')+txt(px(o),String(n+1),'#ffe48a',13)
 }).join('')))
 C.waves.forEach((names,n)=>s.hit({t:165.2+2*n,at:names.flatMap(name=>trineSpots[name]),area:['c',6],lead:n?1.8:2.6,color:'#ffc23d',d:n?null:deadly('異三角')}))
 s.art(154.4,159.4,now=>{const p=px([-side*5.4,-1.2]),c='#ffffff';return circle(p,12+1.4*Math.sin(now*6),'#fff',1.4,c,.75)},'over')
 s.hit({t:159.4,from:O,b:side>0?270:90,area:['cone',180,40],lead:4,color:'#c58bff',d:deadly('破壞之翼')})
 s.move(154.6,157.6,allTo([side*2.6,1]))
 s.move(159.5,162,allTo([0,1.6]))
 s.move(165.3,168.9,all.map(i=>i===0?C.tank.near:i===1?C.tank.far:rest))
 s.hit({t:169.5,kind:'bust',on:0,ids:[0],ok:[0],area:['c',7],lead:3.4,color:'#ff8fc8',d:hurt('破壞之翼','T','最近的人')})
 s.hit({t:169.5,kind:'bust',on:1,ids:[1],ok:[1],area:['c',7],lead:3.4,color:'#ff8fc8',d:hurt('破壞之翼','T','最遠的人')})
 s.move(169.8,175.8,{0:[-.5,-6.1],1:[.4,-6.1],2:[-3.2,6.6],3:[-.6,7.4],4:[1.6,5.4],5:[4.6,4.6],6:[2.2,7.8],7:[5.6,7.4]})
 s.hit({t:176.7,kind:'stack',on:0,ids:[0,1],area:['c',5],lead:4.8,need:2,color:'#ff9bd0',d:hurt('終末雙腕','T','兩坦分攤')})
 s.pill(154.4,159.5,side>0?'左翼發光，去右半場':'右翼發光，去左半場',0,'').pill(159.5,169.6,'最近和最遠的人吃死刑',0,'sky').pill(171.7,176.7,'兩坦分攤死刑',0,'sky')
 s.say(143,153.2,'集合在王腳下').say(153.2,159.5,'記住第 1 批三個，躲發光的半場').say(159.5,165.3,'回場中，等第 1 批炸完').say(165.3,169.6,'坦克去'+(v?'西北':'北')+'，其他人去'+C.where[mmw?1:0]).say(169.6,176.8,'兩坦回王的北側疊好').say(176.8,180,'把王打到 0%')
 return s
}
