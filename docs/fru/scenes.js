// Yalms: x east, y south, zero in the middle. The MMW places are read off the
// pictures of its document. The Japanese macros only give directions and orders,
// so their distances come from the sources named in POSITIONS.md.
// Unmitigated damage has not been collected yet, so every hit says 0.
const placesOf=(ids,spots)=>Object.fromEntries(ids.map((i,n)=>[i,spots[n]]))
const sameSpot=(ids,p)=>Object.fromEntries(ids.map(i=>[i,p]))
const allTo=p=>all.map(()=>p)
const teamMT=[0,2,4,6],teamST=[1,3,5,7],support=[0,1,2,3],dealers=[4,5,6,7]
const namesList=ids=>ids.map(i=>roles[i]).join(' ')
// Who has a status, a mark or a line: the names of one or two, from three on how
// many. Its label goes up when the game gives it and comes down once it is dealt with.
const whoHas=ids=>ids.length<3?namesList([...ids].sort()):ids.length===8?'全員':ids.length+' 人'
// Around the middle, as a compass bearing.
const spin=(list,deg)=>list.map(p=>p&&turn(p,deg))
const isMmw=k=>k===1
// Nobody has published the damage of this fight in a form we can cite.
const hurt=(name,role='',note='')=>[name,0,role,note]
const deadly=name=>[name,99,'','即死級']
// What the Fatebreaker wears while the element of the next hit shows on him, after
// footage of the fight: two broken rings behind his back, one in the other, and a
// small orb. Burning orange for fire, deep blue with white lightning for thunder. The
// outer edge stays within 54 of the middle and the name on the token is free.
// A crescent that opens upwards: outer radius, thickness below, half of the opening.
const crescent=(r,thick,open)=>{
 const a=open*Math.PI/180,c=((r-thick)**2-r*r)/(2*(r*Math.cos(a)+r-thick)),x=(r*Math.sin(a)).toFixed(1),y=(-r*Math.cos(a)).toFixed(1),inner=(r-thick-c).toFixed(1)
 return `M${x} ${y} A${r} ${r} 0 1 1 ${-x} ${y} A${inner} ${inner} 0 1 0 ${x} ${y}Z`
}
const auraRings=[[46,12,17,-38],[33.5,8,38,24]]
const auraOrb=(a,fill,edge)=>{const q=pt(a,49);return circle(q,9,edge,4,'none',.6,'filter="url(#glow)"')+circle(q,6.2,edge,2,fill)+circle([q[0]-1.8,q[1]-2],1.8,'#fff',0,'#fff',.9)}
function ringFire(p,now,size=1){
 const ring=auraRings.map(([r,thick,open,roll],m)=>{
  const count=m?9:15,tongues=(h,w,fill,speed)=>[...Array(count).keys()].map(n=>{
   const a=open+14+(360-2*open-28)*n/(count-1),tall=h*(.72+.28*Math.sin(now*speed+n*2.4+m))
   return '<path transform="rotate('+a.toFixed(1)+')" d="'+flameTongue(r-2,tall,w,2.6*Math.sin(now*speed*.7+n*1.7))+'" fill="'+fill+'"/>'
  }).join('')
  return '<g transform="rotate('+roll+')">'+tongues(m?8:16,m?4.4:6.2,'#f0350a',8)+tongues(m?4.5:10,m?3:4,'#ffa51f',10)+'<path d="'+crescent(r,thick,open)+'" fill="#ff7a12" stroke="#a81e00" stroke-width="1.6" stroke-linejoin="round"/><path d="'+crescent(r-thick*.24,thick*.42,open+9)+'" fill="#ffe17a"/></g>'
 }).join('')
 return g(p,'<g data-aura="fire" transform="scale('+size+')">'+circle(O,38,'#ff5a14',20,'none',.42,'filter="url(#glow)"')+ring+auraOrb(64,'#ff9a2e','#ff5a14')+'</g>')
}
function ringBolt(p,now,size=1){
 const beat=Math.floor(now*9),rough=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)},spot=(a,r)=>pt(a,r).map(x=>x.toFixed(1))
 const ring=auraRings.map(([r,thick,open,roll],m)=>{
  // Lightning crawls along the ring and leaps off it.
  const steps=m?13:20,from=open+10,span=360-2*from,crawl='M'+[...Array(steps).keys()].map(n=>{const a=from+span*n/(steps-1),wide=thick*(1-Math.cos(a*Math.PI/180))/2;return spot(a,r-wide*(.5+(n%2?.42:-.42)*(.6+.4*rough(n+beat*5+m))))}).join(' L')
  const leaps=m?'':[0,1,2,3,4,5,6].map(n=>{const a=34+n*49+18*(rough(n+beat*3)-.5);return 'M'+[spot(a,r-3),spot(a+8,r+2),spot(a-1,r+4),spot(a+6,r+10)].join(' L')}).join('')
  return '<g transform="rotate('+roll+')"><path d="'+crescent(r,thick,open)+'" fill="#1136d8" stroke="#06104d" stroke-width="1.6"/><path d="'+crawl+leaps+'" fill="none" stroke="#4db4ff" stroke-width="4.4" opacity=".75"/><path d="'+crawl+leaps+'" fill="none" stroke="#f2fbff" stroke-width="1.9"/></g>'
 }).join('')
 return g(p,'<g data-aura="bolt" transform="scale('+size+')" stroke-linejoin="round" stroke-linecap="round">'+circle(O,38,'#2f6bff',20,'none',.42,'filter="url(#glow)"')+ring+auraOrb(64,'#2f74ff','#39a0ff')+'</g>')
}
// The element shows on the boss himself: fire or lightning.
const wear=(s,key,from,to,fire)=>s.art(from,to,now=>((typeof fire==='function'?fire():fire)?ringFire:ringBolt)(px(foeAt(s,key,now).at),now),'over')
// A status and its seconds. It is worn between the first two times. `got` is when
// the game gives it and the seconds it then shows, both read off logs.
const timed=(s,from,to,ids,icon,got,still=false,layers)=>s.mark(from,to,ids,icon,layers).timer(...got,ids,icon,still)
// This fight has no table of auto-attacks yet.
const addAutos=()=>{}
// Who is invulnerable, for the row beside the map.
const coverPill=who=>roles[who]+' '+skillOf(who)
// The wings hit both tanks. Where one is invulnerable, the other mitigates.
const wingCover=id=>{const n=momentOf(id),on=coversOf(n);return coverText(n)+(on.length===1?'，'+roles[1-on[0]]+' 減傷':'')}
// Phase 1. Seats of the Japanese guide, in the order of the roles.
const seats=[[0,-6.5],[0,6.4],[-6.9,0],[7.1,0],[-5,5.1],[5.1,5.1],[-5,-5.1],[5.1,-5.1]]
const wideSeats=[[0,-10.3],[0,10.4],[-10.1,0],[9.4,.4],[-6.5,7],[7.2,7.6],[-7.8,-7.9],[7.5,-7.2]]
// Half a step clockwise. Every second one stands further out.
const spreadSeats=[[3.3,-7.7],[-4.2,10.2],[-11.7,-5.2],[11.5,4.7],[-7.7,3.4],[3.3,7.7],[-5,-10.5],[11.6,-4.5]]
const swaySeats=[[2.9,-7.1],[-2.8,6.9],[-7.7,-3.2],[6.9,3.3],[-7.6,3.3],[2.9,7],[-2.8,-6.9],[6.9,-2.9]]
// Tanks and healers against the clock, the others with it. They meet in pairs.
const pairSeats=[[-2.8,-7.8],[3.9,8.9],[-8.4,4.2],[7.9,-3.1],[-7.7,3.4],[3.3,7.8],[-3.5,-8.7],[8.8,-3.6]]
// MMW has ST in the east and H2 in the south. The two of one colour of waymark
// share the gap between their marks. Before the lightning the ranged stand out.
const mmwSeats=[[0,-5.9],[5.9,0],[-5.9,0],[0,5.9],[-4.2,4.2],[4.2,4.2],[-4.2,-4.2],[4.2,-4.2]]
const mmwWide=[[0,-5.9],[5.9,0],[-13.9,0],[0,14.3],[-4.2,4.2],[4.2,4.2],[-10,-9.6],[9.6,-9.6]]
const mmwSpread=[[-2.3,-5.5],[5.5,-2.1],[-14.8,6.1],[6,14.5],[-5.5,2.4],[2,5],[-6,-14.9],[15.2,-5.8]]
const mmwPairs=[[-2.1,-5.2],[5.1,-2],[-7,2.8],[2.8,7],[-5,2.3],[1.8,5],[-3.1,-7.4],[7.1,-2.8]]
const startsOf=k=>isMmw(k)?mmwSeats:seats
const firstSeats=(k,v,wide)=>isMmw(k)?v?mmwSeats:mmwWide:wide?wideSeats:seats
const cycloneWidth=23,eightWays=seq(8).map(n=>n*45)
function cyclone(s,k,v,from,wide){
 const [a,b,c,d]=[from,from+2,from+4,from+6],home=firstSeats(k,v,wide),mmw=isMmw(k)
 const glowFrom=from-(wide?7.7:7.2),apart=mmw?v?mmwPairs:mmwSpread:v?pairSeats:spreadSeats
 wear(s,'王',glowFrom,b,v)
 const cone={from:'王',area:['cone',cycloneWidth,40]}
 s.hit({t:a,kind:'spread',lead:2.4,...cone,toward:all,d:hurt('暴風破')})
 s.move(a+.1,b-.15,apart)
 // The second set repeats the first. Then the whole set turns half a step.
 s.hit({t:b,...cone,b:eightWays,lead:1.9,d:hurt('暴風破')})
 if(v)s.hit({t:b,kind:'stack',on:support,area:['c',6],lead:2.4,need:2,d:hurt('罪炎','','兩人分攤')})
 else s.hit({t:b,kind:'spread',on:all,area:['c',6],lead:2.4,d:hurt('罪雷')})
 s.move(b+.1,c-.2,home)
 s.hit({t:c,...cone,b:eightWays.map(x=>x+22.5),lead:1.9})
 s.move(c+.1,d-.2,mmw?apart:swaySeats)
 s.hit({t:d,...cone,b:eightWays,lead:1.9})
 s.pill(glowFrom,b,v?'紅色　兩兩分攤':'藍色　八人分散',0,'yellow')
 s.say(glowFrom,a,'八方站好').say(a,b,mmw?v?'走進同色場標之間，兩兩分攤':'走進同色場標之間，補遠往外':v?'離開原本的方向，兩兩分攤':'順時針半格，八人分散').say(b,c,'回到場標方向').say(c,d+.3,'再走到兩個方向之間')
}
// The floor takes another colour for a while. It lies under everything, and the
// waymarks are drawn again so that they keep theirs.
const floorTint=(s,k,from,to,ink,strength)=>s.art(from,to,now=>circle(O,20*unit,'none',0,ink,+(strength*Math.min(ramp(now,from,from+.6),1-ramp(now,to-.6,to))).toFixed(3))+markSets.all[isMmw(k)?1:0].map(([x,z],i)=>waymark(markOrder[i],x,z)).join(''),'floor')
const frost=[63.9,75.5,'#ccd6de',.46],brightIce=[192.5,252.5,'#c4ebff',.42],timeWater='#12a79b'
scenes.cyclone=(k,v)=>{
 const s=script(firstSeats(k,v))
 s.foe('王',{r:5,face:0,color:'#ff8f6b'})
 cyclone(s,k,v,14.6)
 s.hit({t:24.4,kind:'bust',on:0,area:['c',2],ids:[0],ok:[0],lead:3,d:hurt('連鎖爆印銘刻','T')})
 timed(s,24.6,27,0,4166,[24.6,16])
 s.pill(24.6,40.6,'連鎖爆印　'+whoHas([0]),4166,'red')
 s.say(20.9,24.4,'MT 開減傷')
 return s
}
// The eight images outside the wall. Three of them raise their blades, here in
// the north-east, the south and the west, so north-west and south-east are safe.
const imageAt=a=>pol(a,22.4),raised=[45,180,270]
const searchSeats=[[0,-18.2],[12.6,-12.6],[-18.1,0],[18.3,0],[-12.9,12.9],[12.8,12.9],[-12.9,-12.9],[0,18]]
const mmwSearch=[[0,-17.4],[12.3,-12.3],[-17.6,0],[0,17.3],[-12.5,12.3],[12.3,12.3],[-12.5,-12.3],[17.6,0]]
scenes.utopia=(k,v)=>{
 const mmw=isMmw(k),s=script(mmw?mmwSearch:searchSeats)
 s.foe('王',{r:5,face:0,color:'#ff8f6b',to:36.2}).foe('回',{label:'王',r:5,face:0,color:'#ff8f6b',from:48.9})
 wear(s,'王',31.2,36.2,v)
 timed(s,27,40.6,0,4166,[24.6,16])
 for(const n of seq(8)){
  const a=n*45,up=raised.includes(a)
  s.foe('影'+a,{label:'影',r:5,at:imageAt(a),face:a+180,color:'#8fa2b8',from:37,to:up?40.6:52,dim:.7})
  if(up)s.foe('劍'+a,{label:'劍',r:5,at:imageAt(a),face:a+180,color:'#ff5a5a',from:40.6,to:52,nose:true})
 }
 s.hit({t:40.6,kind:'bust',on:[0,1],area:['c',10],ids:[0,1],ok:[0,1],lead:3,d:hurt('爆印','T')})
 // Whoever is under a raised blade walks in, then the ones across from them.
 if(mmw)s.move(37.2,39.5,{0:[1.6,-17.4],1:[11,-13.3],6:[-13.5,-11]}).move(41.6,43.2,{1:pol(45,10),2:pol(270,10),3:pol(180,10)}).move(43.4,45.2,{0:pol(0,10),4:pol(225,10),7:pol(90,10)})
 else s.move(37.2,38.4,{0:[1.6,-18.1]}).move(41.6,43.2,{1:[5.4,-5.2],2:[-6.7,0],7:[0,6.6]}).move(43.4,45.2,{0:[0,-7.2],4:[-5.1,5.1],3:[6.8,0]})
 const [near,far]=mmw?[pol(315,12.5),pol(135,12.5)]:[[-12.5,-12.5],[12.5,12.5]]
 // MMW draws the two sides with the safe line running from north to south.
 const lined=Object.fromEntries(Object.entries({0:[0,-19.1],6:[-6.1,-18.2],4:[6,-18.2],2:[0,-12.5],1:[0,19.4],3:[0,12.5],5:[-6.1,18.3],7:[6,18.3]}).map(([i,p])=>[i,turn(p,-45)]))
 s.move(45.6,49.4,v?{...sameSpot(teamMT,near),...sameSpot(teamST,far)}:mmw?lined:{0:[-13.4,-13.7],4:[-9.3,-17],6:[-16.4,-9.4],2:[-9.6,-9.5],1:[13.5,13.6],5:[9.4,16.9],7:[16.9,9.5],3:[9.5,9.6]})
 if(v)s.hit({t:50.4,kind:'stack',on:[2,3],area:['c',6],lead:3,need:4,d:hurt('罪大火焰','','四人分攤')})
 else s.hit({t:50.4,kind:'spread',on:all,area:['c',5],lead:3,d:hurt('罪大雷電')})
 raised.forEach((a,n)=>s.hit({t:50.5,from:[imageAt(a)],b:a+180,area:['rect',46,16],lead:4.6,d:n?null:deadly('爆破領域')}))
 s.pill(31.2,50.4,v?'紅色　四人分攤':'藍色　八人分散',0,'yellow')
 s.pill(24.6,40.6,'連鎖爆印　'+whoHas([0]),4166,'red')
 s.say(31.2,36.2,'記住王的顏色').say(36.2,40.6,'貼場邊，看自己方位的分身').say(40.6,43.3,'分身舉劍，往場中走').say(43.3,45.6,'對面有人進場，也跟著進場').say(45.6,50.6,'留在場邊的兩人就是安全方位')
 return s
}
scenes.cyclone2=(k,v)=>{
 const s=script(firstSeats(k,v,true))
 s.foe('王',{r:5,face:0,color:'#ff8f6b',to:64.6})
 s.foe('影',{r:5,at:[0,-12],face:180,color:'#c9a0ff',from:55.6,to:64.6})
 // His colour belongs to the next mechanic: it tells which haloes are the large ones.
 wear(s,'影',56.8,63.8,()=>!shownVariant(data.find(it=>it.id==='halos')))
 cyclone(s,k,v,56.6,true)
 s.pill(56.8,62.8,'看北邊分身的顏色',0,'yellow')
 return s
}
// Four red and four blue haloes. The Burnt Strike from north to south pushes
// everyone to the side of the small ones.
const haloSpots=[0,45,90,135,180,225,270,315]
scenes.halos=(k,v)=>{
 const side=v?-1:1,flip=p=>[p[0]*side,p[1]],group=v?[[0,2,1,4],[3,5,6,7]]:[support,dealers],prey=v?[2,3]:[2,4]
 // First everyone takes the nearer end. Tanks and healers gather in the north
 // only after the lightning, once the marks show who goes where.
 const mmw=isMmw(k),northern=mmw?[0,1,6,7]:[0,2,6,7]
 const s=script(all.map(i=>northern.includes(i)?mmw?[0,-17]:[.2,-12.7]:mmw?[0,17]:[.3,12.6]))
 if(mmw)s.move(64.2,66.3,all.map(i=>[7.1*side,northern.includes(i)?-13.5:13.5]))
 s.foe('王',{r:5,face:0,color:'#ff8f6b',from:80,to:1e9})
 const isBig=a=>v?[45,90,135,180].includes(a):[0,225,270,315].includes(a),isRed=a=>[0,225,270,315].includes(a)
 s.art(63.8,75,()=>haloSpots.map(a=>{const c=isRed(a)?'#ff4a3c':'#5478ff',p=px(pol(a,15));return circle(p,5*unit,c,3,c,.45)}).join(''))
 for(const [t,wide,from] of [[64.8,10,4],[66.5,20,1.8]])s.hit({t,from:[pol(270,23)],b:90,area:['rect',46,wide],lead:from,color:'#8c7bff',d:hurt(wide===10?'燃燒擊':'雷燃爆')})
 s.mark(65.4,78.6,prey,1051)
 // Four reflections outside: two swing the Burnt Strikes, two hold the prey on a
 // burning chain until bubbles lock them, then rush at them.
 s.foe('北影',{label:'影',at:[0,-23],face:180,color:'#ff8a5c',to:76}).foe('西影',{label:'影',at:[-23,0],face:90,color:'#8fa8ff',to:76})
 const hunters=[['東南影',[16,16],315],['西南影',[-16,16],45]]
 hunters.forEach(([key,at,face],n)=>s.foe(key,{label:'影',at,face,color:'#ff8a5c',from:65,to:79.4}).link(66.5,75.5,key,prey[n],'fire'))
 s.mark(75.5,78.6,prey,2304)
 const [wait,step,land]=(mmw?[[[7.1,-7],[7.1,7]],[[1.4,-6.8],[1.4,6.8]],[[16.4,-6.8],[16.4,6.8]]]:[[[8.1,-6],[8.4,7.4]],[[2.2,-6.6],[2.2,8]],[[17.2,-7],[17.2,8.2]]]).map(list=>list.map(flip))
 const go=(from,to,spots,push)=>s.move(from,to,{...sameSpot(group[0],spots[0]),...sameSpot(group[1],spots[1])},push)
 go(66.7,70.5,wait)
 s.hit({t:70.8,from:[[0,-23]],b:180,area:['rect',46,10],lead:4,d:hurt('燃燒擊')})
 go(70.95,72.3,step)
 s.hit({t:72.8,kind:'push',from:O,lead:2})
 go(72.8,73.5,land,true)
 hunters.forEach(([key,at],n)=>{const p=land[n],far=gapOf(at,p);s.fly(key,78.2,78.6,far>3?between(at,p,1-3/far):at,bearing(at,p))})
 for(const big of [true,false])s.hit({t:74.9,at:haloSpots.filter(a=>isBig(a)===big).map(a=>pol(a,15)),area:['c',big?10:5],lead:3.6,color:v===big?'#5478ff':'#ff4a3c',d:big?deadly('光炎'):null})
 s.hit({t:78.6,kind:'stack',on:prey,area:['c',6],lead:3.2,need:4,d:hurt('罪炎','','四人分攤')})
 s.hit({t:86,kind:'raid',d:hurt('光焰圓光','','附帶持續傷害')})
 s.pill(63.8,75,v?'藍圈大，去西側':'紅圈大，去東側',0,'yellow')
 s.pill(65.4,78.6,'獵物　'+whoHas(prey),1051,'red')
 s.say(62.8,66.6,'就近去南北兩端，躲東西向的雷').say(66.6,70.8,v?'H1、H2 都是獵物，H2 和 D1 對調':'坦補去北、輸出去南，在小圈那側等').say(70.8,73.4,'第一下打完再走進去，被推向場邊').say(73.4,78.6,'兩組各自分攤獵物').say(81,86,'全體攻擊')
 return s
}
// The order of the four lines. 0 to 7 stand for the roles as everywhere.
const lineOrder=[3,5,4,6]
scenes.faith=(k,v)=>{
 const pattern=['雷雷火火','火雷火雷','火火火火','雷雷雷雷'][v],mmw=isMmw(k)
 const row=[2,3,0,1,4,5,6,7],spots=[]
 row.forEach((i,n)=>spots[i]=mmw?[n<4?-5:5,[-5.2,-2,2,5.3][n%4]]:[[-9.3,-6.6,-3.9,-1.4,1.4,3.9,6.6,9.2][n],5.8])
 const s=script(spots),free=row.filter(i=>!lineOrder.includes(i))
 s.foe('王',{r:5,face:mmw?0:180,color:'#ff8f6b'})
 // Places are written for the second line's side, the east or the south. The
 // other side is the same turned half around the boss, or its mirror image.
 const near=mmw?5:6.3,outer=mmw?7.3:9.4,axis=mmw?90:0
 const place=(side,[out,across])=>mmw?turn([side?out:-out,side?across:-across],90):[side?out:-out,across]
 const linked=[92.3,95.4,98,100.5],lock=[102.2,105.2,107.5,109.9],hit=[105.5,108.4,110.8,113.3]
 const from=[O,pol(315,20.5),pol(0,20.5),pol(45,20.5)]
 lineOrder.forEach((i,n)=>{
  const fire=pattern[n]==='火',side=n%2,key=n?'影'+n:'王'
  if(n)s.foe(key,{label:'影',r:5,at:from[n],face:[0,135,180,225][n],color:fire?'#ff8a5c':'#8fa8ff',from:linked[n]-1.1,to:hit[n]+1.7})
  s.link(linked[n],lock[n],key,i,fire?'fire':'blue')
  s.move(linked[n]+.35,linked[n]+3.4,{[i]:place(side,[n>1?outer:near,0])})
  wear(s,key,linked[n]-(n?1:.1),hit[n],fire)
  s.pill(linked[n],hit[n],'第 '+(n+1)+' 條'+(fire?'火線':'雷線')+'　'+whoHas([i]),0,fire?'red':'blue')
 })
 // MMW has the first of the two on the left, facing the boss.
 const outside=fire=>mmw?fire?[[7.3,.8],[7.3,-.8]]:[[5,2.1],[5,-2.1]]:fire?[[10.6,-.8],[10.6,.8]]:[[6.3,-3.2],[6.3,3.2]]
 const helpers=side=>free.slice(side*2,side*2+2)
 const stand=(go,by,n)=>s.move(go,by,placesOf(helpers(n%2),outside(pattern[n]==='火').map(p=>place(n%2,p))))
 stand(101,103.5,0);stand(101,103.5,1)
 for(const n of [2,3]){
  // The two on a line change places as soon as the first of them is done.
  const side=n%2,go=[106,109][side]
  s.move(go,go+1.2,{[lineOrder[n]]:place(side,[near,0]),[lineOrder[n-2]]:place(side,[outer,0])})
  stand(go,go+1.4,n)
 }
 lineOrder.forEach((i,n)=>{
  const side=n%2,mates=[lineOrder[(n+2)%4],...helpers(side)]
  if(pattern[n]==='火')s.hit({t:hit[n],kind:'stack',from:i,b:(side?90:270)+axis,area:['cone',90,40],lead:2.6,need:4,ids:[i,...mates],d:hurt('罪冰焰','','至少三人分攤')})
  else s.hit({t:hit[n],kind:'spread',from:i,toward:mates,area:['cone',120,40],lead:2.6,need:2,color:'#8fa8ff',d:hurt('弓形衝波')})
 })
 s.hit({t:121.3,kind:'raid',d:hurt('光焰圓光','','附帶持續傷害')})
 const [one,two]=mmw?['北','南']:['西','東']
 s.say(88,92.4,mmw?'東西兩側各排一列':'王南側由西到東排一列').say(92.4,100.6,'單數線去'+one+'，雙數線去'+two).say(100.6,103.6,'沒線的前兩人去'+one+'，後兩人去'+two)
 hit.forEach((t,n)=>s.say(n?hit[n-1]:103.6,t,'第 '+(n+1)+' 條　'+(pattern[n]==='火'?'火，疊在外側分攤':'雷，三人分三個方向')))
 s.say(116.3,121.4,'全體攻擊')
 return s
}
// Three towers on one side, 36 degrees apart. Here they are in the west and need
// one, three and two players from north to south.
const towerSpots=[[-13,-9.6],[-16.3,0],[-13,9.6]]
scenes.towers=(k,v)=>{
 const mmw=isMmw(k),s=script(startsOf(k)),who=coverOf('towers')
 s.foe('王',{r:5,face:0,color:'#ff8f6b'})
 wear(s,'王',134.8,143.1,v)
 s.hit({t:129.9,kind:'bust',on:who,area:['c',2],ids:[who],ok:[who],lead:3,d:hurt('連鎖爆印銘刻','T')})
 timed(s,129.9,145.6,who,4166,[129.6,16])
 const crews=[[2],[3,4,5],[7,6]],spots=mmw?[[[-12.7,-10]],[[-16.4,0],[-14.4,-1.3],[-14.4,1.3]],[[-12.7,9.9],[-10.7,9.9]]]:[[[-13,-9.5]],[[-16.4,0],[-14.7,-1.2],[-14.7,1.5]],[[-13.4,9.9],[-11.3,8.9]]]
 const tanks=x=>mmw?{0:[x,-7.1],1:[x,6.5]}:{0:[x,-7.6],1:[x,6.6]}
 crews.forEach((ids,n)=>s.hit({t:145.1,kind:'tower',at:towerSpots[n],area:['c',4],lead:10.5,need:ids.length,ids,d:n?null:hurt('爆炸')}))
 // Everyone first goes to the line, on the side of their own tower.
 const lane=[[[-7.4,-9.5]],[[-8.6,0],[-7.1,-1.4],[-7.1,1.2]],[[-7.6,9.9],[-6.9,8.8]]]
 s.move(135.2,139.4,{...tanks(6.8),...Object.assign({},...crews.map((ids,n)=>placesOf(ids,lane[n])))})
 s.hit({t:141.3,from:[[0,-23]],b:180,area:['rect',46,10],lead:4,color:v?undefined:'#8c7bff',d:hurt('燃燒擊')})
 if(v){
  const step=[[[-.9,-9.5]],[[-.9,0],[-.7,-1.3],[-.7,1.5]],[[-.9,9.9],[-.7,8.8]]],pushed=list=>list.map(([x,y])=>[x-15,y])
  s.move(141.45,142.7,{...tanks(.9),...Object.assign({},...crews.map((ids,n)=>placesOf(ids,step[n])))})
  s.hit({t:143.1,kind:'push',from:O,lead:1.8})
  s.move(143.1,143.8,{...tanks(15.9),...Object.assign({},...crews.map((ids,n)=>placesOf(ids,pushed(step[n]))))},true)
 }else{
  s.move(139.6,142,{...tanks(mmw?15.1:15.6),...Object.assign({},...crews.map((ids,n)=>placesOf(ids,spots[n])))})
  s.hit({t:143.1,from:[[0,-23]],b:180,area:['rect',46,20],lead:1.8,color:'#8c7bff',d:hurt('雷燃爆')})
 }
 s.hit({t:145.6,kind:'bust',on:[0,1],area:['c',10],ids:[0,1],ok:[0,1],lead:3,d:hurt('爆印','T')})
 s.pill(129.6,145.6,'連鎖爆印　'+whoHas([who]),4166,'red').pill(134.8,143.4,v?'紅色　擊退進塔':'藍色　直接進塔',0,'yellow')
 s.say(124.9,130,roles[who]+' 吃死刑').say(134.8,139.6,'看塔的人數，D1、D2、D3 從北補').say(139.6,143.1,v?'第一下打完再走進中線':'直接進塔').say(143.1,145.7,'踩塔，兩坦在對側')
 return s.fall(killTime('towers'),'王')
}
// Phase 2. The reflection of the Oracle is 影, the Usurper herself 王.
const ice='#8fd8ff'
const lilyDust=[[.2,-8.3],[.2,9.6],[-8.4,0],[9.2,.1],[-5.8,6],[5.8,6.1],[-6.2,-5.6],[6,-5.6]]
const dustSeats=k=>isMmw(k)?mmwSeats:lilyDust
scenes.slap=(k,v)=>{
 const s=script(startsOf(k)),who=coverOf('slap')
 s.foe('王',{r:6,face:0,color:ice})
 s.fly('王',24.5,25.3,[0,5],0)
 s.foe('影',{r:6,face:0,color:'#c9a0ff',from:28.6})
 s.hit({t:15.3,kind:'bust',on:who,area:['c',2],ids:[who],ok:[who],lead:3,d:hurt('四劍斬 第 1 下','T','附加物理受傷加重')})
 s.hit({t:19.4,kind:'bust',on:who,area:['c',2],ids:[who],ok:[who],lead:2.5,d:hurt('四劍斬 第 2 下','T')})
 s.move(24.5,28,dustSeats(k))
 s.pill(15.3,24.5,'物理受傷加重　'+whoHas([who]),4162,'red')
 s.say(10.3,19.5,roles[who]+' 連吃兩下').say(19.5,24.5,'解掉受傷加重').say(24.5,29.4,'站回八方')
 return s
}
// The first icicles fall in the north and the south. Nobody may be marked there,
// so when tanks and healers are marked, everyone turns.
const firstIcicles=[[0,-16],[0,16]],markedOf=v=>v%2?support:dealers
const ringOf=(k,v)=>isMmw(k)?v%2?[315,45,225,135,270,180,0,90]:[0,90,270,180,225,135,315,45]:[0,180,270,90,225,135,315,45].map(a=>a+(v%2?45:0))
scenes.dust=(k,v)=>{
 const axe=v<2,marked=markedOf(v),angles=ringOf(k,v),s=script(dustSeats(k)),free=all.filter(i=>!marked.includes(i))
 s.foe('王',{r:6,at:[0,5],face:0,color:ice,to:39}).foe('影',{r:6,face:0,color:'#c9a0ff'})
 s.hit({t:35.9,kind:'raid',d:hurt('鑽石星塵')})
 s.mark(39,47.2,marked,'blue')
 const mmw=isMmw(k),out=all.map(i=>pol(angles[i],marked.includes(i)?axe?mmw?19.5:19.2:3.4:axe?mmw?16.5:17.5:mmw?.8:1.5))
 s.move(39.6,42.6,out)
 s.hit({t:44.6,from:'影',area:axe?['c',16]:['d',4,20],lead:6,d:deadly(axe?'闊斧迴旋踢':'鐮形迴旋踢')})
 s.hit({t:45.5,kind:'spread',from:'影',toward:free,area:['cone',30,40],lead:.9,d:hurt('光之海嘯')})
 s.move(45.6,axe?47.45:46.9,axe?placesOf(free,free.map(i=>pol(angles[i],4.8))):placesOf(marked,marked.map(i=>pol(angles[i],8.05))))
 s.hit({t:47.2,kind:'spread',on:marked,area:['c',5],lead:3,color:'#7fc4ff',d:hurt('冰石')})
 s.hit({t:47.6,at:firstIcicles,area:['c',10],lead:9,color:ice,d:deadly('冰柱衝擊')})
 s.pill(39,47.6,axe?'闊斧　踢場中':'鐮形　踢外圈',0,'yellow')
 s.pill(39,47.2,v%2?'冰石　坦補 4 人':'冰石　輸出 4 人',0,'sky')
 s.say(29.4,36,'基本散開，開減傷').say(36,39,'等招式和點名').say(39,44.6,(v%2?mmw?'同色場標對調，':'全隊順時針轉 45°，':'')+(axe?'貼到場邊':'貼到場中')).say(44.6,47.8,axe?'沒點名的往場中進':'點名的往外走')
 return s
}
// Where the two groups run after the needles: the four stacks, where they stop,
// and the places in front of and behind the reflection, which jumps to `at`.
// MMW draws all four with the reflection in the north. `near` is the group next
// to the reflection, the first on the way round.
const mmwWalks={
 quarter:[[17.9,0],[16.8,5.8],[14,10.8],[9.6,14.7]],
 near:[[14.1,-9.3],[14.4,-1],[11.7,6.6],[7,12]],
 far:[[-14.3,9.2],[-14.8,.9],[-12.4,-6.8],[-7.5,-12.9]],
 same:[[4.3,-17.1],[9.7,-9.8],[12.7,-1.8],[10.4,7]]
}
const across=list=>list.map(([x,y])=>[-x,-y]),flipped=list=>list.map(([x,y])=>[-x,y])
const trail=(k,v)=>{
 const at=[90,315,45,0][v]
 if(isMmw(k)){
  const {quarter,near,far,same}=mmwWalks,front=v===3?[6,14.8]:pol(at+180,16),back=pol(at,16)
  const [mt,st]=[[across(quarter),quarter],[near,far],[flipped(near),flipped(far)],[same,across(same)]][v].map(list=>list.map(p=>turn(p,at)))
  return {at,mt,st,stop:v===3?[front,[-6.1,-14.9]]:v?[front,back]:[back,front],front,back}
 }
 const walk=list=>list.map(a=>pol(a,16.6)),both=list=>({mt:walk(list),st:walk(list.map(a=>a+180))})
 if(v===0)return {at,...both([0,22,39,54]),stop:[[17.2,-.4],[-17.2,0]],front:[-17.2,0],back:[17.2,-.4]}
 if(v===1)return {at,...both([8,42,73,104]),stop:[[11.2,13.4],[-12.3,-12.4]],front:[11.2,13.4],back:[-12.3,-12.4]}
 if(v===3)return {at,...both([4,30,62,94]),stop:[[10.7,12],[-9.2,-14.2]],front:[7,12],back:[-.8,-15.8]}
 return {at,mt:walk([0,-21,-43,-57]),st:walk([180,201,223,237]),stop:[[-16.7,-1],[-16.7,-1]],front:[-16.7,-1],back:[12.5,-9.8]}
}
const holyAt=[55.45,57,58.6,60.15],holyFade=n=>67.1+1.57*n
scenes.holy=(k,v)=>{
 const before=shownVariant(data.find(it=>it.id==='dust')),axe=before<2,marked=markedOf(before),ring=ringOf(k,before),way=trail(k,v)
 const wait=[[0,-3.6],[0,3.6]],s=script(all.map(i=>teamMT.includes(i)?wait[0]:wait[1]))
 s.foe('影',{r:6,face:0,color:'#c9a0ff'}).fly('影',48.2,48.9,pol(way.at,10),way.at+180)
 s.foe('王',{r:6,face:0,color:ice,from:48.8,to:54.5}).foe('本',{label:'王',r:6,at:pol(way.at-90,20),face:way.at+90,color:ice,from:56.6})
 s.hit({t:51.5,kind:'push',ids:all,from:O,lead:3,d:hurt('極樂冰柱')})
 s.team(51.5,52.2,teamMT,[0,-15.6]);s.segments.forEach((list,i)=>teamMT.includes(i)&&(list.at(-1).push=true))
 s.team(51.5,52.2,teamST,[0,15.6]);s.segments.forEach((list,i)=>teamST.includes(i)&&(list.at(-1).push=true))
 s.team(52.3,54,teamMT,[0,-17.6]).team(52.3,54,teamST,[0,17.6])
 s.hit({t:51.6,at:[45,135,225,315].map(a=>pol(a,16)),area:['c',10],lead:4,color:ice,d:deadly('冰柱衝擊')})
 const stones=marked.map(i=>pol(ring[i],axe?19.2:8.05))
 s.hit({t:54.2,at:stones,area:['c',5],lead:5,color:'#7fc4ff',d:deadly('冰針')})
 s.hit({t:54.2,from:stones,b:[0,45],area:['cross',40,5],lead:5,color:'#7fc4ff'})
 s.hit({t:55.5,at:[[16,0],[-16,0]],area:['c',10],lead:3.9,color:ice})
 holyAt.forEach((t,n)=>{
  const go=n?holyAt[n-1]+.03:54.3
  s.team(go,t-.05,teamMT,way.mt[n]).team(go,t-.05,teamST,way.st[n])
  s.hit({t,kind:'stack',on:[2,3],area:['c',6],lead:n?1.5:3,need:4,stay:holyFade(n)-t,grace:2.6,stain:'#7fc4ff',d:hurt('罪神聖','','四人分攤')})
 })
 s.team(60.2,62.6,teamMT,way.stop[0]).team(60.2,62.6,teamST,way.stop[1])
 s.hit({t:63.9,kind:'gaze',from:'本',lead:5})
 s.pill(48.9,64.2,'鏡像在'+['東','西北','東北','北'][v],0,'yellow')
 s.pill(52.5,60.2,'罪神聖　'+whoHas([2,3]),0,'sky')
 s.pill(63.9,72.6,'冰面　'+whoHas(all),911,'blue')
 s.say(47.8,51.5,'兩組對準第一批冰柱').say(51.5,54.3,'停在場邊，看鏡像在哪').say(54.3,60.2,v===0||v===2&&!isMmw(k)?'慢慢繞，放四個冰圈':'跑快一點，放四個冰圈').say(60.2,64.2,'背對場邊的王')
 floorTint(s,k,...frost)
 return s
}
scenes.twin=(k,v)=>{
 const case_=shownVariant(data.find(it=>it.id==='holy')),way=trail(k,case_),s=script([]),R=pol(way.at,10)
 s.foe('影',{r:6,at:R,face:way.at+180,color:'#c9a0ff',to:76.8})
 s.foe('本',{label:'王',r:6,at:pol(way.at-90,20),face:way.at+90,color:ice,to:66.9}).foe('王',{r:6,face:0,color:ice,from:75.8})
 // The puddles of the four stacks are still melting.
 s.art(64.2,71.9,now=>holyAt.map((t,n)=>now<holyFade(n)?[way.mt,way.st].map(list=>circle(px(list[n]),6*unit,'#7fc4ff',1.4,'#7fc4ff',.35)).join(''):'').join(''))
 // Who stands behind the reflection may slide over at once. The Japanese guide
 // does so only where the groups are not right behind it.
 const mmw=isMmw(k),over=mmw?[teamMT,teamST,teamST,teamST][case_]:case_===3?all:[]
 if(over.length)s.move(64.7,66.4,sameSpot(over,way.front),true)
 const inFront=i=>mmw||case_===3||case_===2||(case_===0?teamST:teamMT).includes(i)
 const first=v?way.front:way.back,second=v?way.back:way.front
 s.move(67.5,69.2,sameSpot(all.filter(i=>inFront(i)!==!!v),first),true)
 const swing=(t,wide,lead)=>s.hit({t,from:R,b:way.at+(wide?180:0),area:wide?['cone',270,40]:['cone',90,40],lead,d:deadly(v?'閒寂的雙劍技':'靜寂的雙劍技')})
 swing(70.5,!v,3.5);swing(72.6,!!v,2)
 s.move(70.7,72.4,allTo(second),true)
 const spot=pol(bearing(O,second),7)
 s.move(76.4,79.5,allTo(spot))
 s.hit({t:83.3,kind:'stack',from:O,toward:0,area:['rect',60,6],lead:5,need:8,d:hurt('神聖射線','','八人分攤')})
 s.pill(63.9,72.6,'冰面　'+whoHas(all),911,'blue').pill(66.9,72.6,v?'閒寂　先砍後方':'靜寂　先砍前方',0,'yellow').pill(78.3,83.3,'神聖射線　全員分攤',0,'sky')
 s.say(64.2,66.9,mmw?'背後的一組滑到正對面':case_===3?'滑到鏡像正對面':'等讀條，不要亂動').say(66.9,70.5,v?'滑到鏡像正面':'滑到鏡像背後').say(70.5,72.9,v?'再滑到背後':'再滑到正面').say(76.2,83.4,'八人排成一直線')
 floorTint(s,k,...frost)
 return s
}
// A ring of light over her head with one sphere on it, or four, going round.
const spheres=(s,from,to,many)=>s.art(from,to,now=>{
 const [x,y]=px(foeAt(s,'王',now).at),ring='<ellipse cx="'+x+'" cy="'+(y-74)+'" rx="48" ry="13"',balls=seq(many?4:1).map(n=>n*90+35+now*40).map(a=>[x+48*Math.sin(a*Math.PI/180),y-74+13*Math.cos(a*Math.PI/180)]).sort((a,b)=>a[1]-b[1])
 return ring+' fill="none" stroke="#ffc45c" stroke-width="7" opacity=".5" filter="url(#glow)"/>'+ring+' fill="none" stroke="#fff3d0" stroke-width="2.6"/>'+balls.map(q=>circle(q,13,'#ffb02e',6,'none',.6,'filter="url(#glow)"')+circle(q,10.5,'#a8620c',2,'#fffaf0')+g(q,'<path d="M-10 -2.6 Q0 2.4 10 -2.6 M-8.6 4.4 Q0 8.6 8.6 4.4" fill="none" stroke="#d68a1c" stroke-width="2.6"/>')).join('')
},'over')
scenes.mirror=(k,v)=>{
 const s=script([]),blue=[-20,0],reds=[[14.1,14.1],[-14.1,14.1]],near=[0,1,4,5],far=[2,3,6,7],mmw=isMmw(k)
 s.foe('王',{r:6,face:0,color:ice})
 s.foe('藍',{label:'藍白鏡',at:blue,face:90,color:'#9fd0ff',from:95.1,to:109}).foe('紅',{label:'紅鏡',at:reds[0],face:315,color:'#ff6a7c',from:95.1,to:119}).foe('紅二',{label:'紅鏡',at:reds[1],face:45,color:'#ff6a7c',from:95.1,to:119})
 s.fly('王',98.4,100.9,[mmw?7.8:7.5,0],90)
 if(mmw)s.move(95.6,100.6,{0:[14.2,-2.1],2:[-19.5,2.8],6:[-17.8,2],7:[-17.8,-2],3:[-19.5,-2.8]}).move(98.4,103,{1:[10,2],4:[8.1,-2.5],5:[8.1,2.6]}).move(101.3,103.4,{0:[10,-2.1]})
 else s.move(95.6,100.6,{0:[15.8,0],2:[-18.9,-3.6],6:[-17.5,-2.2],7:[-17.6,2.7],3:[-18.9,3.6]}).move(98.4,103,{1:[7.8,2.8],4:[10.1,-1],5:[10,1.7]}).move(101.3,103.4,{0:[7.8,-2.3]})
 s.hit({t:107.1,from:'王',area:['d',4,20],lead:6,d:deadly('鐮形迴旋踢')})
 s.hit({t:107.2,from:'藍',area:['d',4,20],lead:6})
 s.hit({t:107.9,kind:'spread',from:'王',toward:near,area:['cone',30,40],lead:4,d:hurt('光之海嘯')})
 s.hit({t:107.9,kind:'spread',from:'藍',toward:far,area:['cone',30,40],lead:4})
 // The dealer next to the other red mirror aims at the middle instead: D2 here
 // and D3 there.
 s.move(108.1,113,mmw?{0:[15.7,11.9],4:[13.8,11.6],5:[11.9,11.8],1:[10.6,15.9],2:[-11,15.8],6:[-11.9,11.8],7:[-13.9,11.1],3:[-15.1,12.3]}
  :{0:[16.1,11.1],4:[13.6,10.9],5:[11.9,12],1:[11.5,15.9],2:[-16.2,11.1],6:[-13.8,11.1],7:[-11.9,12.4],3:[-11.9,15.7]})
 s.fly('王',109,111.4,mmw?[8.6,7]:[10.8,3.9],mmw?135:180)
 s.hit({t:117.2,from:['紅','紅二'],area:['d',4,20],lead:10,d:deadly('連鎖反射：鐮形迴旋踢')})
 s.hit({t:118,kind:'spread',from:'紅',toward:near,area:['cone',30,40],lead:5,d:hurt('光之海嘯')})
 s.hit({t:118,kind:'spread',from:'紅二',toward:far,area:['cone',30,40],lead:5})
 spheres(s,118.3,123.4,!v)
 const both=(a,b,p)=>({[a]:p,[b]:p})
 const pairs=mmw?{...both(0,4,[7.9,.5]),...both(1,5,[2.7,8.6]),...both(2,6,[-2.5,6.5]),...both(3,7,[-11.6,11.3])}
  :{...both(0,4,[15.7,3.7]),...both(1,5,[9.6,12.4]),...both(2,6,[-5.2,3.7]),...both(3,7,[-4.5,13.6])}
 const apart=mmw?{0:[13.7,6.5],1:[9.9,12.6],4:[6.1,1.6],5:[1.9,9.6],2:[-10.5,4.2],3:[-5.4,9],6:[-17,7.2],7:[-11.8,14.7]}
  :{0:[16.1,6.3],1:[10.9,14.5],4:[9.2,1.4],5:[3.8,9],2:[-5.2,3.7],3:[-4.5,13.6],6:[-15.5,4.1],7:[-12.1,13.4]}
 s.move(118.6,121.9,v?pairs:apart)
 if(v)s.hit({t:123.3,kind:'stack',on:support,area:['c',5],lead:4.6,need:2,d:hurt('強放逐','','兩人分攤')})
 else s.hit({t:123.3,kind:'spread',on:all,area:['c',5],lead:4.6,d:hurt('分裂強放逐')})
 s.pill(118.3,123.4,v?'一顆光球　兩兩分攤':'四顆光球　八人分散',0,'yellow')
 s.say(84,95.1,'等鏡子出現').say(95.1,101.2,'坦近去藍白鏡對面，補遠去鏡子旁').say(101.2,108,'貼近，各引一道扇形').say(108,118.2,'坦近去近的紅鏡，補遠去另一面').say(118.2,126.4,v?'兩兩分攤':'八人分散')
 return s
}
// Everything both ways of doing Light Rampant differ in: the ring they start in,
// the towers of the six on the chain, the walk of the two others and the places
// where the groups meet.
const rampantWays={
 star:{ring:[[3.1,-7.5],[7.3,-3.1],[-7.5,-3.1],[-3.1,-7.4],[-7.4,3.1],[-3.1,7.5],[3.1,7.4],[7.4,3.1]],
  chain:[3,1,7,6,5,4],towers:[[-15.7,-10.5],[0,19],[16.3,-10.4],[-16.4,10.6],[0,-19],[16.3,10.5]],heavy:[5,6],
  puddles:{0:[[-2.5,3.2],[-8.1,7.9],[-12.8,2.4],[-11.8,-5.4],[-6.4,-11.3]],2:[[2.2,-2.6],[7.8,-8.4],[11.6,-2.6],[11.7,5],[7,10.6]]},
  sides:[[0,3,5,7],[1,2,4,6]],meet:[[11.8,-14.9],[-4.1,16.7]],next:[[2.6,-17.1],[-12.4,10.9]],
  via:{3:[[-4.2,-18.7],[5,-18]],5:[[5,-18]]},late:{0:[[5,-17.4],[11.8,-14.9]]}},
 nine:{ring:[0,90,270,180,225,135,315,45].map(a=>pol(a,6.4)),
  chain:[7,1,5,3,4,6],towers:[[.2,18.2],[-16,-9],[16,-9],[-16,9],[16,9],[0,-18.5]],heavy:[3,4],
  puddles:{2:[[-8,0],[-5.6,-5.6],[0,-8.1],[5.9,-9.7],[11.8,-11.3]],0:[[8,0],[5.6,5.6],[0,8.1],[-5.9,9.7],[-11.8,11.3]]},
  sides:[[0,1,3,6],[2,4,5,7]],meet:[[-18,-3.8],[18,-3.8]],next:[[-18.6,2.6],[18.6,2.6]],
  via:{6:[pol(318,18.4)],7:[pol(132,18.4)]},late:{}}
}
const hammerAt=n=>140.7+1.56*n,hammerFade=n=>151.4+1.55*n
const silverOrb=([x,y])=>circle([x,y],12,'#fff',2,'#aab4c4',.95)+circle([x-3.5,y-3.5],4,'none',0,'#f6faff',.9)
const towerSix=[0,60,120,180,240,300].map(a=>pol(a,16)),centreFour=[1,3,4,5]
scenes.rampant=(k,v)=>{
 const way=rampantWays[isMmw(k)?'nine':'star'],mmw=isMmw(k),{chain,sides,puddles}=way,s=script(way.ring)
 s.foe('王',{r:6,face:0,color:ice,to:136})
 s.hit({t:132.7,kind:'raid',d:hurt('光之失控')})
 chain.forEach((i,n)=>s.link(133.7,152.7,i,chain[(n+1)%6],'chain'))
 timed(s,133.7,143.7,chain,4157,[133.7,10]);timed(s,143.7,152.7,chain,4158,[143.7,9]);timed(s,133.7,149.8,way.heavy,4159,[133.7,16])
 s.mark(133.7,147,[0,2],'blue')
 s.move(134.6,140,placesOf(chain,way.towers))
 for(const i of [0,2])puddles[i].forEach((p,n)=>s.move(n?hammerAt(n-1)+.05:134.6,n?hammerAt(n)-.05:137,{[i]:p}))
 for(let n=0;n<5;n++)s.hit({t:hammerAt(n),on:[0,2],ok:[0,2],area:['c',6],lead:n?1.5:3,color:'#ff8fd0',stay:hammerFade(n)-hammerAt(n),grace:1.6,stain:'#7fc4ff',d:hurt('光流侵蝕')})
 s.hit({t:144,kind:'tower',at:towerSix,area:['c',4],lead:8.1,need:1,d:hurt('侵蝕光','','加一層過量光')})
 // After the towers both groups gather, going round what is left on the floor.
 const walk=(i,go,by,stops)=>{let from=placeAt(s,i,go),t=go;const far=stops.reduce((sum,p,n)=>sum+gapOf(n?stops[n-1]:from,p),0);for(const p of stops){const end=t+(by-go)*gapOf(from,p)/far;s.move(t,end,{[i]:p});t=placeAt(s,i,end)&&Math.min(end,t+gapOf(from,p)/runSpeed);from=p}}
 sides.forEach((ids,n)=>ids.forEach(i=>{
  if(chain.includes(i))walk(i,144.15,149.6,[...(way.via[i]||[]),way.meet[n]])
  else walk(i,hammerAt(4)+.05,149.6,way.late[i]||[way.meet[n]])
 }))
 s.hit({t:149.8,kind:'stack',on:way.heavy,area:['c',5],lead:4,need:4,d:hurt('光爆','','四人分攤，加一層過量光')})
 // A silver ball comes down on every tower, and lands as it goes off.
 s.art(139,143.8,now=>towerSix.map(p=>{const [x,y]=px(p);return silverOrb([x,y-70*Math.max(0,143.7-now)/4.7])}).join(''))
 const orbs=(odd,from,cast,t)=>{
  const spots=towerSix.filter((_,n)=>n%2===odd)
  s.art(from,t,()=>spots.map(p=>silverOrb(px(p))).join(''))
  s.hit({t,at:spots,area:['c',11],lead:t-cast,d:deadly('爆炸')})
 }
 orbs(0,144.4,147.2,152.2);orbs(1,147.2,150.2,155.2)
 if(!mmw)s.team(152.35,153.4,sides[0],[8.6,-15.8])
 sides.forEach((ids,n)=>s.team(mmw||n?152.35:153.4,154.9,ids,way.next[n]))
 s.hit({t:158.8,kind:'tower',at:O,area:['c',4],lead:8.7,need:4,ids:centreFour,d:hurt('侵蝕光','','加一層過量光')})
 const middle=placesOf(centreFour,[[-1.3,.5],[1.1,-1],[.9,1],[-.8,-1.2]])
 s.move(155.35,158.5,{...middle,...(mmw?{0:[0,-12.1],6:[-8.2,-8.4]}:{0:[.6,-8.2],6:[-5.4,-5.8],7:[6.7,-5.2]})})
 // The last puddle still covers D4's own place, or MT's.
 s.move(hammerFade(4)+.05,mmw?160.5:158.6,mmw?{7:[8.2,-8.4]}:{0:[-3.2,-7.5]})
 // H1 goes home round a puddle in MMW's way.
 const [bend,seat]=mmw?[[0,10],[-11.7,0]]:[[-10.6,5],[-7.6,0]],half=155.35+gapOf(way.next[1],bend)/runSpeed
 s.move(155.35,half,{2:bend}).move(half,half+gapOf(bend,seat)/runSpeed,{2:seat})
 // The stack at 149.8 was the last thing to renew their two layers.
 timed(s,155.4,158.8,centreFour,2257,[149.8,36],false,2)
 s.pill(133.7,143.7,'無盡光之鎖　'+whoHas(chain),4157)
 s.pill(143.7,152.7,'無盡光之束縛　'+whoHas(chain),4158,'red')
 s.pill(133.7,147,'光流侵蝕　'+whoHas([0,2]),0,'sky')
 s.pill(133.7,149.8,'強光之兆　'+whoHas(way.heavy),4159,'yellow')
 s.pill(149.8,158.8,statusIcon(2257,2)+'過量光 2 層　'+whoHas(centreFour))
 s.say(126.4,133.7,mmw?'八方站好':'坦補在北、輸出在南，圍成一圈').say(133.7,144,mmw?'從 MT 順時針數放圈的人，去自己的塔':'順時針數連線的人，去自己的塔').say(144,149.9,mmw?'去正西和正東集合':'去北偏東和南偏西集合').say(149.9,152.3,'原地等第一批爆炸').say(152.3,155.3,'走進去躲第二批').say(155.3,158.9,'兩層的四人進中央塔')
 return s
}
const mmwMarks=[[0,-12.1],[11.1,0],[-11.7,0],[0,11.6],[-8.2,8.2],[8,8.7],[-8.2,-8.4],[8.2,-8.4]]
const ready=k=>isMmw(k)?[[0,-5.9],[5.9,0],[-4.2,4.2],[4.2,4.2],[-5.9,0],[0,5.9],[-4.2,-4.2],[4.2,-4.2]]:[[0,-5.7],[-.1,5.9],[-4.1,4.1],[4.7,-4.1],[-5.8,.1],[6,.1],[-4,-4.2],[4.7,3.7]]
scenes.banish2=(k,v)=>{
 const mmw=isMmw(k),clock=mmw?mmwMarks:[[.2,-8],[-.1,7.4],[-7.8,0],[8,-.2],[-5.6,5.5],[5.7,5.7],[-5.6,-5.8],[5.9,-5.6]]
 const pairs=mmw?{6:clock[0],7:clock[1],5:clock[3],4:clock[2],0:clock[0],1:clock[1],2:clock[2],3:clock[3]}:{0:[-7.7,-7.7],6:[-7.7,-7.7],3:[6.9,-7.1],7:[6.9,-7.1],1:[6.5,8],5:[6.5,8],2:[-7.2,6.8],4:[-7.2,6.8]}
 const s=script(v?all.map(i=>pairs[i]):clock)
 s.foe('王',{r:6,face:0,color:ice,from:155.5})
 spheres(s,157.4,162,!v)
 if(v)s.hit({t:161.9,kind:'stack',on:support,area:['c',5],lead:3,need:2,d:hurt('強放逐','','兩人分攤')})
 else s.hit({t:161.9,kind:'spread',on:all,area:['c',5],lead:3,d:hurt('分裂強放逐')})
 s.move(162.1,164.5,clock)
 s.hit({t:170.8,kind:'spread',from:O,toward:all,area:['cone',60,40],lead:5,need:1,d:hurt('光之海嘯','','加一層過量光')})
 s.hit({t:190.1,kind:'raid',lead:5,d:hurt('絕對零度','','血量高於 20% 就全滅')})
 s.move(180.4,184,ready(k))
 s.pill(158.9,162,v?'一顆光球　兩兩分攤':'四顆光球　八人分散',0,'yellow')
 s.say(158.9,162,v?'兩兩分攤':'八人分散').say(162,170.9,'回到八方，各吃一道扇形').say(180.1,190.6,'靠近場中，換成打水晶的位置')
 return s
}
// Crystals of Light stand on the cardinals, those of Darkness in between. Their
// distances come from the MMW picture.
scenes.crystal=(k,v)=>{
 const starts=ready(k),s=script(starts),mmw=isMmw(k)
 const lights=[[0,0],[mmw?1:5,90],[mmw?5:1,180],[4,270]],darks=[[mmw?7:3,45],[mmw?3:7,135],[2,225],[6,315]]
 s.foe('王',{r:6,face:0,color:ice,to:193.5}).foe('冰',{label:'冰晶',r:5,color:'#bfe8ff',from:211.4,to:255.7})
 for(const [i,a] of lights)s.foe('光'+i,{label:'光',at:pol(a,15.9),color:'#f4fbff',from:211.4,to:240})
 for(const [i,a] of darks)s.foe('暗'+i,{label:'暗',at:pol(a,8.6),color:'#a06cff',from:211.4,to:255.7})
 s.hit({t:192.4,kind:'push',ids:all,from:O,lead:2.2,d:hurt('寒波','','擊退並凍結')})
 s.move(192.4,193.1,starts.map(p=>pol(bearing(O,p),gapOf(O,p)+10)),true)
 const spin4=(list,p)=>Object.fromEntries(list.map(([i,a])=>[i,turn(p,a)]))
 s.move(197,200,{...spin4(lights,[0,mmw?-17.9:-10.1]),...spin4(darks,[0,mmw?-10.6:-12.4])})
 // Both kinds take aim 3.3 seconds before they land. Bait, then change sides.
 // The MMW places left of the crystal and the last one follow its text only.
 const [A,B,C,D]=mmw?[[-3.7,-17.3],[3.7,-17.3],[-6.8,-14.2],[0,-8.5]]:[[3.6,-17],[-3.6,-17.6],[2.9,-12.6],[-3.3,-12]]
 const [a,b]=mmw?[pol(355,10.8),pol(5,10.8)]:[turn([9.7,-7.6],-45),turn([6.6,-10.1],-45)]
 ;[[216,220,A],[222.3,225.1,B],[225.5,228.3,A],[228.7,231.4,B],[232,234.7,A],[235.3,237.9,C],[238.4,240.4,D]].forEach(([go,by,p])=>s.move(go,by,spin4(lights,p)))
 ;[[216,220,a],[221.3,224.2,b],[226.4,229.4,a],[231.6,234.5,b],[236.8,239.7,a],[242,245,b],[247.4,250.3,a]].forEach(([go,by,p])=>s.move(go,by,spin4(darks,p)))
 ;[225.4,228.6,231.8,234.9].forEach(t=>s.hit({t,on:lights.map(([i])=>i),area:['c',7],lock:t-3.3,lead:3.3,color:'#ffd9a0',d:hurt('嚴冬風暴')}))
 ;[231.8,234.9,238.1].forEach(t=>s.hit({t,on:lights.map(([i])=>i),ok:lights.map(([i])=>i),area:['c',4],lead:.8,quiet:true,color:'#7fc4ff',stain:'#7fc4ff',stay:24,grace:1.8,d:hurt('嚴冬射線','','留在地上')}))
 for(const [i] of lights)s.link(228.6,239.6,'光'+i,i,'white')
 ;[224.4,229.6,234.7,239.9,245.2,250.5].forEach((t,n)=>darks.forEach(([i],m)=>s.hit({t,from:'暗'+i,toward:i,area:['cone',20,50],lock:t-3.3,lead:3.3,color:'#b98cff',d:m?null:hurt('罪大暴雪')})))
 s.pill(228.6,239.6,'光水晶連線　'+whoHas(lights.map(([i])=>i)),0,'sky')
 s.say(190.6,193,'靠近場中等擊退').say(193,211.4,'站到自己的水晶旁').say(211.4,221,'打自己這區的光水晶').say(221,231.8,'左右交替引圓形和扇形').say(231.8,240,'連線的坦近把圈放在外面').say(240,256,'打場中，扇形照樣引')
 floorTint(s,k,...brightIce)
 return s
}
// Phase 3. The Oracle is 巫. Everyone has an hourglass of their own; the lone
// yellow line is drawn in the north.
const oracle='#c9a0ff'
// The two lines this fight has of its own: hourglasses made quick or slow.
linkStyle.quick=(p,q)=>tether(p,q,'#ffd75a')
linkStyle.slow=(p,q)=>tether(p,q,'#b46bff')
scenes.hell=()=>{
 const s=script(all.map(()=>[0,3.5]))
 s.foe('巫',{r:6,at:[0,10],face:0,color:oracle,from:14.3}).fly('巫',21.2,21.4,O,0)
 s.hit({t:18.3,kind:'raid',lead:4,d:hurt('地獄審判','','全員剩 1')})
 s.say(0,14.3,'上護盾和持續恢復').say(14.3,18.3,'減傷無效').say(18.3,22.4,'馬上補滿')
 return s
}
const glassOf={5:0,6:45,7:90,2:135,3:180,0:225,1:270,4:315},glassSpin={0:1,45:1,90:1,135:1,180:1,225:-1,270:-1,315:-1}
const glassAt=a=>pol(a,9.5)
// The first beam leaves 67.5 degrees off, so the sweep ends as far on the other
// side. Whoever baits it stands on that line.
const baitAt=i=>{const a=glassOf[i];return plus(glassAt(a),pol(a-67.5*glassSpin[a],1.5))}
scenes.relativity=(k,v)=>{
 const s=script(all.map(()=>O)),of=(ids,r)=>Object.fromEntries(ids.map(i=>[i,pol(glassOf[i],r)]))
 const short=v?[4,6]:[3,4,6],mid=[1,7],long=v?[0,2,5]:[0,2],cold=v?3:5
 const waves=[[44.2,short,1],[54.3,mid,4],[64.3,long,3]]
 s.foe('巫',{r:6,face:0,color:oracle})
 s.hit({t:32.4,kind:'raid',lead:5,d:hurt('時間壓縮・絕')})
 for(const [i,a] of Object.entries(glassOf)){
  const turn=[0,135,225].includes(a)?0:[90,270].includes(a)?2:1,first=[49.4,59.4,70.4][turn],way=glassSpin[a]
  s.foe('漏'+a,{label:'漏',at:glassAt(a),color:turn===0?'#ffd75a':turn===2?'#c58bff':'#8fd8a8',from:33,to:84.5})
  if(turn!==1)s.link(36.4,41.5,'漏'+a,'巫',turn?'slow':'quick')
  s.art(first-4.6,first,now=>{const p=px(glassAt(a));return arrow(p,way)})
  for(let n=0;n<10;n++)s.hit({t:first+n,from:[glassAt(a)],b:a+way*(15*n-67.5),area:['rect',34,5],lead:n?.95:3,ok:n?[]:[+i],color:'#ffb45c',quiet:n>0||+i!==[5,3,7][turn],d:n||+i!==[5,3,7][turn]?null:hurt('罪熔毀','','沙漏旁一人')})
 }
 // Debuffs: everyone has two or three at a time, too many for the crowd in the
 // middle. There only the next one to go off is shown, elsewhere the rewind too.
 waves.forEach(([t,ids,holy],n)=>{for(const [who,icon] of [[holy,2454],[ids,2455]])timed(s,33.2,t,who,icon,[33.2,11+10*n],true)})
 timed(s,33.2,54.3,cold,2462,[33.2,21],true)
 const free=(out,now)=>all.filter(i=>out.includes(i)||i!==cold&&!waves.some(([t,ids,holy])=>t>now&&(holy===i||ids.includes(i))))
 const rewind=[[44.3,49.4,all],[49.4,54.3,free(mid,50)],[54.3,59.4,all],[59.4,64.4,free(long,60)],[64.4,70.5,mid],[70.5,73.2,all]]
 for(const i of all){
  const late=[0,2,5].includes(i),wait=late?26:16,set=33.2+wait,icon=i===7?2461:late?2456:2460
  for(const [from,to,ids] of rewind)if(ids.includes(i)){
   if(from<set)s.mark(from,Math.min(to,set),i,2464)
   if(to>set)s.mark(Math.max(from,set),to,i,2452)
  }
  s.timer(33.2,wait,i,2464,true).timer(set,40-wait,i,2452)
  s.mark(64.4,70.5,i,icon).mark(73.2,76.2,i,icon).timer(33.2,43,i,icon)
 }
 s.move(37,40,of(all,6))
 const fires=(go,[t,ids,holy])=>{
  const rest=all.filter(i=>!ids.includes(i))
  s.move(go,t-.15,{...of(ids,17.8),...of(rest,1.1)})
  s.hit({t,kind:'spread',on:ids,area:['c',8],lead:4,d:hurt('黑暗大火焰')})
  s.hit({t,kind:'stack',on:holy,area:['c',6],lead:4,need:rest.length,ids:rest,d:hurt('黑暗神聖','','五人以上分攤')})
 }
 s.hit({t:54.3,on:cold,area:['d',2.5,12],lead:3,color:'#8fd8ff',d:deadly('黑暗大暴雪')})
 const recorded={...of([1,3,4,6],8.4),...of([0,2,5,7],1.1)}
 fires(40.6,waves[0])
 // The yellow hourglasses, while five are recorded.
 s.move(44.35,49.2,{...of([1,3,4,6],8.4),...of([7],1.1),0:baitAt(0),2:baitAt(2),5:baitAt(5)})
 fires(49.5,waves[1])
 // Those without a line, while the other three are recorded.
 s.move(54.4,59.2,{...of([0,1,2,5,7],1.1),3:baitAt(3),4:baitAt(4),6:baitAt(6)})
 fires(59.5,waves[2])
 // The purple ones.
 s.move(64.4,68.5,{...of(long,1.1),1:baitAt(1),7:baitAt(7)})
 s.move(70.45,72.8,of(mid,1.1))
 s.move(73.2,73.8,recorded,true)
 for(const i of [0,2,5])s.hit({t:76.2,kind:'gaze',from:i,lead:2.4})
 s.hit({t:76.2,kind:'spread',on:[1,3,4,6],area:['c',6],lead:2.4,color:'#b98cff',d:hurt('暗炎噴發')})
 s.hit({t:76.2,kind:'stack',on:7,area:['c',6],lead:2.4,need:4,ids:[0,2,5,7],color:'#6fb7ff',d:hurt('黑暗大水花','','四人分攤')})
 s.move(76.6,79.5,allTo(O))
 s.hit({t:80.1,kind:'stack',on:0,area:['c',6],lead:3,need:8,d:hurt('破盾一擊','','八人分攤')})
 s.hit({t:88.5,kind:'raid',lead:5,d:hurt('脈衝星震波')})
 s.pill(33.2,44.2,'短火　'+whoHas(short),2455,'red')
 s.pill(33.2,54.3,'中火　'+whoHas(mid),2455,'red')
 s.pill(33.2,64.3,'長火　'+whoHas(long),2455,'red')
 s.pill(33.2,54.3,'黑暗大暴雪　'+whoHas([cold]),2462,'blue')
 s.pill(33.2,64.3,'黑暗神聖　'+whoHas(waves.map(([,,i])=>i)),2454,'yellow')
 // The rest goes up when the map shows it over the players, or it would be ten at once.
 s.pill(44.3,49.2,'延遲詠唱：回返　'+whoHas([1,3,4,6,7]),2464,'sky')
 s.pill(49.5,59.2,'延遲詠唱：回返　'+whoHas([0,2,5]),2464,'sky')
 s.pill(59.2,73.2,'回返　'+whoHas(all),2452,'sky')
 s.pill(64.4,76.2,'暗炎噴發　'+whoHas([1,3,4,6]),2460,'violet')
 s.pill(64.4,76.2,'黑暗大水花　'+whoHas([7]),2461,'blue')
 s.pill(64.4,76.2,'暗影之眼　'+whoHas([0,2,5]),2456,'red')
 s.say(22.4,32.5,'全體攻擊').say(32.5,40.4,'單獨的黃線當作北').say(40.4,44.3,'短火去場邊，其他人場中分攤').say(44.3,49.5,'黃線沙漏三人引，短回返記錄').say(49.5,54.4,'中火去場邊，其他人靠緊').say(54.4,59.5,'短火引沙漏，長回返記錄').say(59.5,64.4,'長火去場邊').say(64.4,70.5,'兩名中火引紫線沙漏').say(70.5,76.3,'面向場外等回返').say(76.3,80.2,'場中集合分攤').say(83.5,88.6,'全體攻擊')
 floorTint(s,k,35,84.5,timeWater,.4)
 return s
}
// Which way an hourglass turns, as an arc around it.
const arrow=([x,y],way)=>{
 const r=17,at=a=>{const [p,q]=pt(a,r);return [x+p,y+q]},[a,b]=way>0?[-130,130]:[130,-130],[c,d]=[at(a),at(b)],e=at(b-way*24),f=pt(b-way*22,r+6),g2=pt(b-way*22,r-6)
 return '<path d="M'+c+'A'+r+' '+r+' 0 1 '+(way>0?1:0)+' '+e+'" fill="none" stroke="#ffe08a" stroke-width="3" opacity=".9"/><path d="M'+d+'L'+[x+f[0],y+f[1]]+'L'+[x+g2[0],y+g2[1]]+'Z" fill="#ffe08a" opacity=".9"/>'
}
scenes.halo=()=>{
 const s=script([[0,-9],[0,-9],...Array(6).fill([0,9])])
 s.foe('巫',{r:6,face:0,color:oracle})
 s.hit({t:96.8,kind:'bust',from:'巫',toward:0,area:['cone',90,40],ids:[0,1],ok:[0,1],lead:5,d:hurt('黑色光環','T','兩坦分攤')})
 s.say(89.5,96.9,'坦克在北，其他人在南')
 return s
}
// Apocalypse. The lights start in the west and the east and go clockwise. The
// waters are H1 H2, ST D3 and MT D4, so one player of each group changes over.
const lightAt=n=>[270+45*n,90+45*n].map(a=>pol(a,14)),waveAt=n=>135.2+2*n
const waters=[[2,3],[1,6],[0,7]]
const apoWays=[
 {box:[[-2,-9.5],[-5.3,-8.4],[-3,-12.9],[-6.3,-11.6],[1.5,7.3],[4.8,5.9],[2.8,10.7],[6.1,9]],
  swap:{2:[4.7,10.7],4:[-2.8,-9.3],0:[-6.7,-6.8],1:[-5.8,-13.3],3:[-10.2,-10.8],5:[1.4,6.8],6:[5.6,3.9],7:[8.8,7.9]},
  left:[0,1,3,4],right:[2,5,6,7],pool:[[-5.6,-8.4],[4.5,9.3]],
  apart:[[-5.8,-3.1],[-2.8,-16.1],[4.7,16.1],[-11.3,-11.7],[1.9,-8.1],[0,8],[8.3,3.8],[13.7,11]],
  spots:[[0,10.1],[-16.8,10.1],[16.6,-10.4],[-10.5,16],[-7.5,7.2],[7.5,-7.9],[0,-10.5],[10.5,-16]],
  rim:{1:225,3:225,2:45,7:45},ring:[[-2.5,2.2],[2.5,-2.2]],side:1},
 {box:[[-7,-2],[-7,2],[-11,-2],[-11,2],[7,2],[7,-2],[11,2],[11,-2]],
  swap:{3:[7,-2],5:[-11,2]},
  left:[0,1,2,5],right:[3,4,6,7],pool:[[-9,0],[9,0]],
  apart:[[-4.7,-6.6],[-4.7,5.5],[-15.4,-8.4],[5.4,-6.6],[5,5.4],[-15.7,7.2],[16.2,6.8],[16,-8.6]],
  spots:[[0,-10],[7.2,-7.4],[15.5,-9.7],[-7.2,7.4],[0,10.2],[9.7,-15.4],[-15.5,9.7],[-9.7,15.4]],
  rim:{2:45,5:45,6:225,7:225},ring:[[2.5,-2.2],[-2.5,2.2]],side:-1}]
scenes.apocalypse=k=>{
 const mmw=isMmw(k),way=apoWays[mmw?1:0],{left,right}=way,bait=coverOf('apocalypse'),s=script(way.box),groupsOf=(a,b)=>({...sameSpot(left,a),...sameSpot(right,b)})
 // `side` is south for the Japanese example and north for MMW.
 const land=[0,9.4*way.side],edge=[0,17.6*way.side],nudge=way.side*.5
 s.foe('巫',{r:6,face:0,color:oracle}).fly('巫',126,126.4,way.apart[2],0).fly('巫',129.4,129.6,O,0).fly('巫',145.6,146,land,way.side>0?180:0)
 waters.forEach((ids,n)=>timed(s,114.8,[124.8,143.7,152.8][n],ids,2461,[114.8,[10,29,38][n]],true))
 s.move(115.1,119.3,way.swap)
 s.move(119.5,121.5,groupsOf(...way.pool))
 // The lights: the middle and two opposite ones first, then on round the floor.
 s.art(121.4,135.2,now=>{
  const spots=[O,...seq(4).flatMap(n=>now>121.4+1.6*n?lightAt(n):[])],lit=ramp(now,121.4,122)
  return spots.map((p,n)=>circle(px(p),n<3?12+1.5*Math.sin(now*5):8,'#fff',0,'#f4fbff',lit*(n<3?.95:.6))).join('')+(now<129.4?[0,180].map(a=>{const p=px(pol(270+a+45*Math.min(3,(now-121.4)/1.6),14));return circle(p,6,'#fff',2,'#fff',.9)}).join(''):'')
 })
 const pool=(n,t,lead)=>s.hit({t,kind:'stack',on:waters[n],area:['c',6],lead,need:4,color:'#6fb7ff',d:hurt('黑暗大水花 第 '+(n+1)+' 次','','四人分攤')})
 pool(0,124.8,3.4)
 s.move(124.82,126.28,way.apart)
 s.hit({t:126.3,kind:'spread',on:2,area:['c',5],lead:1.4,d:hurt('碎靈一擊','','隨機一人')})
 // MMW: the tank who baits later spreads at the mark across from the lights.
 const spots=way.spots.slice()
 if(mmw&&bait)[spots[0],spots[1]]=[spots[1],spots[0]]
 s.move(127.5,133,spots)
 for(let n=0;n<6;n++)s.hit({t:waveAt(n),at:[...(n<2?[O]:[]),...[n,n-1,n-2].filter(m=>m>=0).flatMap(lightAt)],area:['c',9],lead:n?1.7:3,color:'#bfe0ff',d:n?null:deadly('啟示')})
 s.hit({t:137.9,kind:'spread',on:all,area:['c',6],lead:4,color:'#b98cff',d:hurt('暗炎噴發')})
 // Those at the rim first step onto the line between two explosions.
 const ring=groupsOf(...way.ring),rim=Object.keys(way.rim).map(Number)
 s.move(138,141,Object.fromEntries(all.filter(i=>!rim.includes(i)).map(i=>[i,ring[i]])))
 s.move(138,139.1,Object.fromEntries(rim.map(i=>[i,pol(way.rim[i],15)]))).move(139.1,141.15,Object.fromEntries(rim.map(i=>[i,ring[i]])))
 pool(1,143.7,4)
 const turnIn=mmw?[[-1.5,-.8],[1.5,.8]]:[[2.3,-2.3],[-2.2,2.2]],stay=groupsOf(...turnIn);delete stay[bait]
 s.move(143.75,144.27,{[bait]:[0,5*way.side]}).move(143.8,145.6,stay).move(144.27,145.97,{[bait]:edge})
 s.hit({t:146,kind:'bust',on:bait,area:['c',8],ids:[bait],ok:[bait],lead:4,d:hurt('暗夜舞蹈','T','跳最遠的人')})
 // Behind the boss, a little to either side: then the push goes back inside.
 const close=[[nudge,land[1]-1.8*way.side],[-nudge,land[1]-1.8*way.side]],pushed=close.map(p=>{const b=bearing(land,p),d=pol(b,21);return plus(p,d)})
 s.move(146.2,148.5,groupsOf(...close))
 s.hit({t:148.9,kind:'push',ids:all,from:'巫',lead:2.4,d:hurt('暗夜舞蹈','','擊退 21')})
 s.move(148.9,149.7,groupsOf(...pushed),true)
 s.move(149.8,152.5,groupsOf([6*way.side,.9*way.side],[-6*way.side,.9*way.side]))
 pool(2,152.8,3)
 s.hit({t:158.2,kind:'raid',lead:5,d:hurt('脈衝星震波')})
 waters.forEach((ids,n)=>s.pill(114.8,[124.8,143.7,152.8][n],'第 '+(n+1)+' 次水　'+whoHas(ids),2461,'blue'))
 s.pill(121.4,138,'東西先亮，順時針轉',0,'yellow')
 s.pill(132.9,137.9,'暗炎噴發　'+whoHas(all),0,'violet')
 s.say(97.5,114.8,mmw?'坦補在西、輸出在東，排成方形':'坦補北偏西、輸出南偏東，排成方形').say(114.8,119.4,'同組秒數相同就換一人').say(119.4,124.9,'分攤第一次水，記住亮光').say(124.9,126.4,'散開躲跳躍').say(126.4,138,mmw?roles[bait]+'、D1 垂直，其他人順著再走一格':'最先亮的方位，逆著轉向退 45°').say(138,143.8,'回場中，兩組分攤第二次水').say(143.8,146.1,roles[bait]+' 到場邊引導').say(146.1,149,'靠近王的背後，往場中擊退').say(149,153,'王的左後和右後分攤').say(153,158.3,'全體攻擊')
 return s
}
// Phase 4. The Usurper is 濕 and the Oracle 巫. The crystal in the north must
// not be hit, so every place keeps clear of it.
const usurper='#9fdcff'
const crystalFoe=(s,from=-1e9)=>s.foe('晶',{label:'碎片',at:[0,-16],color:'#7fd6c8',from}).art(from,1e9,()=>circle(px([0,-16]),3.5*unit,'#7fd6c8',2,'#7fd6c8',.35))
const lapse=(s,t,lead=3)=>s.hit({t,kind:'raid',lead,d:hurt('忘卻的此岸')})
scenes.fragment=k=>{
 const mmw=isMmw(k),s=script(all.map(()=>[0,0]))
 crystalFoe(s,8.4)
 s.foe('濕',{r:6.1,at:[0,-9],face:180,color:usurper}).foe('巫',{r:7,at:[5,0],face:90,color:oracle,from:25.4})
 const near=mmw?[0,1]:all,rest=all.filter(i=>!near.includes(i)),spots=[[7.1,-7.1],...(rest.length?[[-7.1,-7.1]]:[])]
 s.move(9,11.5,{...sameSpot(near,spots[0]),...sameSpot(rest,spots[1])})
 s.move(20.2,21.95,{...allTo([0,3]),0:[0,1]})
 s.hit({t:22.1,at:spots,area:['c',4],lead:1.9,stay:5.1,d:deadly('天光輪迴')})
 s.fly('濕',22,23.5,[0,-5],180)
 lapse(s,24.6)
 s.move(25.5,27.2,{1:[11,0]})
 s.say(0,8.5,'兩坦拿濕婆仇恨前兩名').say(8.5,20.2,mmw?'兩坦東北，其他人西北':'八人同一點集合').say(20.2,24.7,'翅膀展開就離開').say(25.4,28,'ST 接暗之巫女')
 return s
}
// Darklit Dragonsong. The linked four take the towers. `seats` runs west then
// east in the north, then the same in the south; so does `bait`.
const darkWays=[
 {rows:[[3.5,-7],[9.2,-4.9],[-9.3,-4.9],[-3.6,-7],[-9.3,5.9],[-3.6,8.4],[3.5,8.4],[9.2,5.9]],
  seats:[[2,1,4,6],[2,6,4,1],[2,4,1,6]],bait:[3,0,5,7],early:[0,0,0],
  tower:[[-1.5,-9],[1.5,-9],[-1.5,9],[1.5,9]],cone:[[-3.46,-2],[3.46,-2],[-3.46,2],[3.46,2]],
  apart:[[-3.4,-7.8],[3.4,-7.8],[-3.9,8.8],[3.9,8.8],[-9.3,-3.9],[9.3,-3.9],[-8.9,3.1],[8.9,3.1]],
  pool:[[-5.6,-7.8],[-5.9,7]],far:[-17.4,.7]},
 {rows:[[-5.7,-7.9],[-1.6,-7.9],[2.4,-7.9],[6.4,-7.9],[-5.7,9.5],[-1.6,9.5],[2.4,9.5],[6.4,9.5]],
  seats:[[1,2,4,6],[4,2,1,6],[1,4,2,6]],bait:[0,3,5,7],early:[1,1,0],
  tower:[[-1.3,-9],[1.3,-9],[-1.3,9.9],[1.3,9.9]],cone:[[-2.3,-1.25],[2.3,-1.25],[-2.3,1.25],[2.3,1.25]],
  apart:[[-6.2,-6.6],[6.2,-6.6],[-5.4,11.6],[5.4,11.6],[-13.4,-2],[13.4,-2],[-13.2,7],[13.2,7]],
  pool:[[-6.9,-7.6],[-7,8]],far:[-18.8,-.7]}]
const darkLinks=(w,e,p,q)=>[[[w,p],[w,q],[e,p],[e,q]],[[w,e],[w,p],[e,q],[p,q]],[[w,e],[p,q],[w,q],[e,p]]]
scenes.darklit=(k,v)=>{
 const mmw=isMmw(k),way=darkWays[k],s=script([]),[w,e,p,q]=way.seats[0],seats=way.seats[v],linked=[w,e,p,q],who=coverOf('darklit')
 crystalFoe(s)
 s.foe('濕',{r:6.1,at:[0,-5],face:180,color:usurper}).fly('濕',28,28.2,O,0)
 s.foe('巫',{r:7,at:[5,0],face:90,color:oracle}).fly('巫',28,28.2,[0,5],180)
 s.move(28.4,32,way.rows)
 s.hit({t:34.1,kind:'raid',lead:5,d:hurt('光與暗的龍詩')})
 for(const [a,b] of darkLinks(w,e,p,q)[v])s.link(34.9,55.9,a,b)
 timed(s,34.9,41.9,linked,2253,[34.9,7]);timed(s,41.9,55.9,linked,2255,[41.9,14]);timed(s,34.3,53.3,[0,2],2461,[34.3,19])
 // Two of the linked four change places when the shape is not crossed.
 const moved=[w,e,p,q].filter((i,n)=>seats[n]!==i),place=i=>way.rows[linked[seats.indexOf(i)]]
 if(moved.length)s.move(35.2,38.3,Object.fromEntries(moved.map(i=>[i,place(i)])))
 // The two waters, H1 and MT here, have to end up in different halves. MMW
 // changes over before the baits, the Japanese guide after Spirit Taker.
 const [nw,ne,sw,se]=way.bait,bait=way.early[v]?[sw,ne,nw,se]:[nw,ne,sw,se]
 if(way.early[v])s.move(38.5,41.3,{[nw]:way.rows[sw],[sw]:way.rows[nw]})
 s.move(41.6,44.4,{...placesOf(seats,way.tower),...placesOf(bait,way.cone)})
 s.hit({t:45.3,kind:'tower',at:[[0,-8],[0,8]],area:['c',4],lead:10.4,need:2,ids:linked,d:hurt('侵蝕光','','兩人踩塔')})
 s.hit({t:46.2,kind:'spread',from:'濕',toward:bait,area:['cone',60,40],lead:1.5,ok:bait,color:'#bfe8ff',d:hurt('光之波動')})
 const apart={...placesOf(seats,way.apart.slice(0,4)),...placesOf(bait,way.apart.slice(4))}
 s.move(46.35,48.4,apart)
 // She jumps at one player and stops seven yalms short.
 const goal=apart[6],far=gapOf([0,5],goal),lands=far>7?between([0,5],goal,1-7/far):[0,5]
 s.fly('巫',48.3,48.6,lands,bearing(lands,goal))
 s.hit({t:48.7,kind:'spread',on:6,area:['c',5],lead:2,d:hurt('碎靈一擊','','隨機一人')})
 const late=!mmw,north=[seats[0],seats[1],bait[0],late?bait[3]:bait[1]],south=[seats[2],seats[3],bait[2],late?bait[1]:bait[3]]
 s.move(49,53.1,{...sameSpot(north,way.pool[0]),...sameSpot(south,way.pool[1])})
 // Her wings are white and do not glow: the one over the half that is hit is raised
 // high from the start of the cast, the other one hangs low. She looks south.
 s.art(48.3,53.5,now=>wingAura(px(O),180,1,'ice',now,'rest')+wingAura(px(O),180,-1,'ice',now,now<48.6?'rest':'raised'),'over')
 s.hit({t:53.3,from:[[10,20]],area:['rect',40,20],lead:3.4,color:'#bfe8ff',d:deadly('神聖之翼')})
 s.hit({t:53.3,kind:'stack',on:[0,2],area:['c',6],lead:3.4,need:4,color:'#6fb7ff',d:hurt('黑暗大水花','','四人分攤')})
 // Somber Dance: the far one, then the near one.
 s.move(53.5,55.9,{[who]:way.far})
 s.hit({t:56.9,kind:'bust',on:who,area:['c',8],ids:[who],ok:[who],lead:3,d:hurt('真夜舞蹈','T','第一下打最遠的人')})
 s.fly('巫',56.9,57.2,[-10.7,0],270)
 s.hit({t:60.2,kind:'bust',on:who,area:['c',8],ids:[who],ok:[who],lead:2.9,d:hurt('真夜舞蹈','T','第二下打最近的人')})
 lapse(s,63.6)
 s.pill(34.9,41.9,'光之鎖　'+whoHas(linked),2253)
 s.pill(41.9,55.9,'光之束縛　'+whoHas(linked),2255,'red')
 s.pill(34.3,53.3,'黑暗大水花　'+whoHas([0,2]),2461,'blue')
 s.pill(34.9,38.4,['線已交叉　不用換','方形　兩人對調','沙漏形　兩人對調'][v],0,'yellow').pill(48.8,53.4,'東側翅膀　去西側',0,'yellow')
 if(way.early[v])s.link(38.6,41.2,nw,sw,'swap')
 s.say(28,34.2,mmw?'MT ST H1 H2 在北，D1 D2 D3 D4 在南':'H1 H2 MT ST 在北，D1 D2 D3 D4 在南').say(34.9,38.4,v?'連線的兩人對調':'線已經交叉，不用換').say(38.4,41.4,way.early[v]?'兩份水都在北，MT 和 D2 對調':mmw?'水已經分在南北':'兩份水都在北，先記住').say(41.4,46.3,'連線踩塔，其他人引導扇形').say(46.3,48.8,'原本的方位往外散開').say(48.8,53.4,late?'MT 和 D4 對調，南北各自分攤':'安全半場，南北各自分攤').say(53.4,57,roles[who]+' 到場邊引導').say(57,60.3,roles[who]+' 再吃第二下').say(60.3,64.5,'回場中，全體攻擊')
 return s
}
// Four blows from each boss on whoever it hates most, then one for everybody.
function akhMorn(s,mmw,at,lone){
 s.fly('濕',at-9.3,at-9,[-5,0],mmw?90:lone?90:270).fly('巫',at-9.3,at-9,[5,0],mmw?270:lone?90:270)
 const alone=lone?1:0,far=[lone?10.5:-10.5,0]
 s.move(at-8.6,at-4.5,mmw?{...sameSpot(teamMT,[-5,0]),...sameSpot(teamST,[5,0])}:{...allTo(O),[alone]:far})
 for(let n=0;n<4;n++){
  const t=at-3.2+n,d=n?null:hurt('死亡輪迴','','四下')
  if(mmw)s.hit({t,kind:'stack',on:[0,1],area:['c',4],lead:n?.9:4,need:4,d})
  else s.hit({t,kind:'stack',on:1-alone,area:['c',4],lead:n?.9:4,need:7,ids:all.filter(i=>i!==alone),d}).hit({t,kind:'bust',on:alone,area:['c',4],ids:[alone],ok:[alone],lead:n?.9:4,d:n?null:hurt('死亡輪迴','T','四下，單吃')})
 }
}
const mornAfah=(s,t)=>s.move(t-6,t-3.5,allTo(O)).hit({t,kind:'stack',on:0,area:['c',4],lead:4,need:8,d:hurt('無盡頓悟','','八人分攤')})
scenes.morn=k=>{
 const mmw=isMmw(k),s=script([])
 crystalFoe(s)
 s.foe('濕',{r:6.1,color:usurper,face:0}).foe('巫',{r:7,at:[-10.7,0],face:270,color:oracle})
 akhMorn(s,mmw,74,false)
 mornAfah(s,80)
 s.say(64.5,74,mmw?'MT 組在西，ST 組在東':'MT 單吃濕婆，其他七人分攤暗之巫女').say(74,80.1,'場中八人分攤').say(80.1,85.5,'調整兩王血量')
 return s
}
// Crystallize Time. West and east change places with the purple line: `m` turns
// the first case into the second. The waves always come from the east, then the
// north, so whatever answers them is not mirrored.
const lampAt=a=>pol(a,11)
const crystalWays=[
 {ice:[0,3],near:[-13,-1],far:[13,-1],aero:[12,14.3],eruption:[-12,-15.5],blue:[12,14.3],push:[9,16.4],inner:[7.9,14.7],
  farPath:[[110.6,113.2,[5,-18.3]]],hug:[-6.8,17.9],bump:[8,8.5],
  drop:{0:[-4.5,-11.1],1:[4.5,-11.1],rest:[0,-4.9]},
  apart:[[-10,-16],[9.5,-15.3],[-9.1,0],[9.3,0],[-7,7.4],[7,7.4],[-7,-7.8],[7,-7.8]]},
 {ice:[3,0],near:[-12.8,0],far:[12.8,0],aero:[12.6,14.2],eruption:[-12.4,-14.5],blue:[13.8,12],push:[9.5,16.2],inner:[8.4,14.5],
  farPath:[[110.6,111.6,[19,2.4]],[113.15,114.1,[18.6,-5]]],hug:[-7.2,17.8],bump:[7.7,10],
  drop:{0:[7.6,-11.2],1:[11.6,-7.1],MT:[5.5,-8.5],ST:[8.4,-6.1]},
  apart:[[12.2,-15],[16.9,-6.7],[.5,-.2],[7.2,-6.6],[-7,-5.8],[17.3,2.6],[-5.8,6.6],[7.7,7.3]]}]
scenes.crystallize=(k,v)=>{
 const mmw=isMmw(k),way=crystalWays[k],s=script([]),m=v?-1:1,f=([x,y])=>[x*m,y]
 // West and east of the drawing for the first case.
 const [iceW,iceE]=way.ice,[aeroW,aeroE]=[1,5]
 const near=v?iceE:iceW,far=v?iceW:iceE,crowd=v?aeroW:aeroE,lone=v?aeroE:aeroW,eruption=2,blues=[4,6,7]
 // Who of the blue ones takes which white circle, and when.
 const picks=[eruption,4,7,6],takes=[122,122.75,123.4,124.3]
 crystalFoe(s)
 s.foe('濕',{r:6.1,at:[-5,0],face:mmw?90:270,color:usurper,to:98.5}).foe('巫',{r:7,at:[5,0],face:270,color:oracle,to:116}).fly('巫',98.6,99,O,180)
 s.hit({t:95.5,kind:'raid',lead:10,d:hurt('時間結晶')})
 const purple=v?[60,240]:[120,300],lamps=[[107.5,[0,180],'#ffd75a','quick'],[113.1,v?[120,300]:[60,240],'#dfe9f5'],[118,purple,'#b46bff','slow']]
 for(const [t,angles,color,style] of lamps){
  for(const a of angles){
   s.foe('漏'+a,{label:'漏',at:lampAt(a),color,from:98.5,to:t+.4})
   // It stays where it is, used up, until the arena turns back.
   s.foe('空'+a,{label:'漏',at:lampAt(a),color:'#8a94a8',from:t+.4,to:147,dim:.28})
   if(style)s.link(99.8,105,'漏'+a,'巫',style)
  }
  s.hit({t,at:angles.map(lampAt),area:['c',12],lead:3,color:'#ff9d5c',d:deadly('巨漩渦')})
 }
 lapse(s,101.6)
 // A claw or a fang goes as soon as its head or its circle is taken, long before
 // its time is up. The rewind is shown after that.
 timed(s,96.5,110.7,[near,far],3263,[96.5,17],true);timed(s,96.5,114.9,[crowd,lone],3263,[96.5,40],true)
 picks.forEach((i,n)=>timed(s,96.5,takes[n],i,3264,[96.5,40]))
 for(const i of all)timed(s,picks.includes(i)?takes[picks.indexOf(i)]:115,129.5,i,4208,[96.5,33])
 for(const [ids,icon,seconds] of [[4,2461,12],[[near,far,6],2462,14],[[crowd,lone],2463,14],[eruption,2460,14],[7,2454,17]])timed(s,96.5,96.5+seconds,ids,icon,[96.5,seconds],true)
 timed(s,129.5,136.5,all,2452,[129.5,7])
 // Places
 s.move(102.2,105.4,{[near]:f(way.near),[far]:f(way.far),[eruption]:f(way.eruption),[crowd]:f(way.aero),[lone]:f([-way.aero[0],way.aero[1]]),...sameSpot(blues,f(way.blue))})
 s.hit({t:108.5,kind:'stack',on:4,area:['c',6],lead:3.4,need:4,color:'#6fb7ff',d:hurt('黑暗大水花','','四人分攤')})
 // The dragon heads, from the north down both sides.
 for(const side of [-1,1]){
  const key='龍'+side,at=(a,r)=>{const [x,y]=pol(a,r);return [x*side,y]},[bx,by]=way.bump,end=bearing(O,[bx,by]),r2=Math.hypot(bx,by),first=side*m<0?way.near:way.far,a1=bearing(O,[Math.abs(first[0]),first[1]]),r1=Math.hypot(...first)
  s.foe(key,{label:'龍',at:at(8,11.5),color:'#ff7a6a',from:104.4,to:115.3})
  const steps=8
  for(let n=1;n<=steps;n++)s.fly(key,104.6+5.9*(n-1)/steps,104.6+5.9*n/steps,at(8+(a1-8)*n/steps,11.5+(r1-11.5)*n/steps))
  for(let n=1;n<=steps;n++)s.fly(key,110.9+4*(n-1)/steps,110.9+4*n/steps,at(a1+(end-a1)*n/steps,r1+(r2-r1)*n/steps))
 }
 s.move(107.6,109.6,{[crowd]:f(way.push),[lone]:f([-way.push[0],way.push[1]]),...sameSpot(blues,f(way.inner))})
 s.hit({t:110.5,on:[near,far,6],area:['d',2.5,12],lead:3,color:'#8fd8ff',d:deadly('黑暗大暴雪')})
 s.hit({t:110.5,kind:'spread',on:eruption,area:['c',6],lead:3,color:'#b98cff',d:hurt('暗炎噴發')})
 s.hit({t:110.5,kind:'bust',on:[crowd,lone],area:['c',15],lead:3,color:'#9fe8b0',ids:[crowd,lone,...blues],ok:[crowd,lone,...blues],d:hurt('黑暗大勁風','','擊退 30')})
 s.hit({t:110.7,kind:'spread',on:[near,far],area:['c',12],lead:.8,ok:[near,far],color:'#ff7a6a',d:hurt('聖龍氣息','','撞龍頭')})
 // The wind sends the blue ones thirty yalms along the line from its bearer.
 const from=f(way.push),inner=f(way.inner),over=30/gapOf(from,inner),pushed=[inner[0]+(inner[0]-from[0])*over,inner[1]+(inner[1]-from[1])*over]
 s.move(110.5,111.3,sameSpot(blues,pushed),true)
 const pool=f(way.eruption)
 s.move(110.8,113.2,{[near]:pool,[lone]:f(way.hug)})
 for(const [go,by,p] of way.farPath.slice(0,1))s.move(go,by,{[far]:f(p)})
 s.move(111.35,113,sameSpot(blues,pool))
 s.hit({t:113.5,kind:'stack',on:7,area:['c',6],lead:2.5,need:5,d:hurt('黑暗神聖','','五人分攤')})
 for(const [go,by,p] of way.farPath.slice(1))s.move(go,by,{[far]:f(p)})
 // The second pair of heads
 s.move(113.2,114.75,{[crowd]:f(way.bump),[lone]:f([-way.bump[0],way.bump[1]])})
 s.hit({t:114.9,kind:'spread',on:[crowd,lone],area:['c',12],lead:1,ok:[crowd,lone],color:'#ff7a6a',d:hurt('聖龍氣息','','撞龍頭')})
 const north=[near,far,eruption,...blues],top=mmw?[-.9,-14.8]:[-1.3,-16],low=[-2.2,17.2]
 s.move(mmw?114.15:113.6,117.1,{[far]:top}).move(113.7,116.7,sameSpot([near,eruption,...blues],top)).move(115,116.8,sameSpot([crowd,lone],low))
 // White circles, left where the heads were struck.
 const circles=[[Math.abs(way.far[0]),way.far[1]],way.bump,[-way.bump[0],way.bump[1]],[way.near[0],way.near[1]]]
 circles.forEach((p,n)=>s.art(n===0||n===3?110.8:115,takes[n],now=>{const [x,y]=px(p);return circle([x,y],15+1.2*Math.sin(now*5),'#fff',2.4,'#eaf6ff',.5)+txt([x,y],n+1,'#fff',14)}))
 // The waves: four from the east, then four from the north.
 for(let n=0;n<4;n++)s.hit({t:116.9+2.1*n,from:[[15-10*n,20]],area:['rect',40,10],lead:n?2:3,color:'#ffe9a8',d:n?null:deadly('光之巨浪')})
 for(let n=0;n<4;n++)s.hit({t:123.2+2.1*n,from:[[-20,-15+10*n]],b:90,area:['rect',40,10],lead:n?2:3,color:'#ffe9a8',d:n?null:deadly('光之巨浪')})
 s.foe('東',{label:'濕',at:[22.4,0],color:usurper,from:115,to:117.9,dim:.8}).foe('北',{label:'濕',at:[0,-22.4],color:usurper,from:121.4,to:124.2,dim:.8})
 const hold=[.9,1.9]
 s.move(119.1,121.9,{[picks[0]]:circles[0],[near]:hold,[far]:hold,[crowd]:hold,[lone]:hold}).move(119.1,121.15,{[picks[2]]:[1,-1.6],[picks[3]]:[1,-1.6]})
 s.move(119.1,122.7,{[picks[1]]:circles[1]})
 s.move(121.2,123.3,{[picks[2]]:circles[2]}).move(121.25,122.5,{[picks[3]]:[-7.5,1]})
 s.move(122.1,124.4,{[picks[0]]:[5,1.9]}).move(122.85,124.6,{[picks[1]]:[3.5,2.2]})
 s.move(123.3,124.1,{[picks[3]]:circles[3]}).move(123.5,125,{[picks[2]]:[-2,2.2]}).move(124.35,125.2,{[picks[3]]:[-8,1.9]})
 const {drop}=way,record=mmw?{...sameSpot(teamMT,drop.MT),...sameSpot(teamST,drop.ST),0:drop[0],1:drop[1]}:{...allTo(drop.rest),0:drop[0],1:drop[1]}
 s.move(125.4,127.2,Object.fromEntries(all.map(i=>[i,mid([0,-1.5],record[i],.35)]))).move(127.5,129.2,record)
 s.hit({t:127.4,kind:'raid',lead:3,d:hurt('寂滅')})
 // The rewind spots stay marked until everybody is back.
 s.art(129.4,137,()=>[...new Set(all.map(i=>record[i].join()))].map(p=>circle(px(p.split(',').map(Number)),13,'#8fe0ff',2,'none',.8)).join(''))
 s.foe('主',{label:'巫',r:7,at:[0,-6],face:180,color:oracle,from:129.6,to:137.5}).foe('翼',{label:'濕',r:6.1,face:0,color:usurper,from:130.5})
 s.move(129.6,132.5,way.apart)
 const goal=way.apart[3],gap=gapOf([0,-6],goal)
 s.fly('主',132.6,132.9,gap>7?between([0,-6],goal,1-7/gap):[0,-6],bearing([0,-6],goal))
 s.hit({t:133,kind:'spread',on:3,area:['c',5],lead:3,d:hurt('碎靈一擊','','隨機一人')})
 s.move(136.4,137,record,true)
 s.hit({t:138.6,kind:'push',ids:all,from:[[17,0]],lead:4.6,d:hurt('神聖之翼','','擊退 20，前四人易傷')})
 const shift=(place,by)=>Object.fromEntries(all.map(i=>[i,plus(place[i],by)])),once=mmw?shift(record,[-20,0]):record
 if(mmw)s.move(138.6,139.3,once,true)
 s.hit({t:143.2,kind:'push',ids:all,from:[[0,-17]],lead:4,d:hurt('神聖之翼','','擊退 20，前四人易傷')})
 s.move(143.2,143.9,shift(once,[0,20]),true)
 s.pill(96.5,110.7,'紅冰　'+whoHas([iceW,iceE]),3263,'red')
 s.pill(96.5,114.9,'紅風　'+whoHas([aeroW,aeroE]),3263,'red')
 s.pill(96.5,takes[3],'聖龍牙　'+whoHas(picks),3264,'blue')
 s.pill(96.5,108.5,'黑暗大水花　'+whoHas([4]),2461,'blue')
 s.pill(96.5,110.5,'暗炎噴發　'+whoHas([eruption]),2460,'violet')
 s.pill(96.5,110.5,'黑暗大暴雪　'+whoHas([near,far,6]),2462,'sky')
 s.pill(96.5,113.5,'黑暗神聖　'+whoHas([7]),2454,'yellow')
 // Everybody has the rewind from the start. It goes up once the rest is done, as on the map.
 s.pill(115,129.5,'延遲詠唱：回返　'+whoHas(all),4208,'sky')
 s.pill(129.5,136.5,'回返　'+whoHas(all),2452,'sky')
 s.pill(116.9,129.4,'巨浪先東後北',0,'yellow').pill(136.4,143.2,'神聖之翼先東後北',0,'yellow')
 s.say(85.5,95.6,'全體攻擊').say(98.5,102,'看狀態和紫線').say(102,108.6,'紅冰東西、紅風南邊斜角、藍色看紫線').say(108.6,111,'紅冰等龍頭，藍色貼著紅風對準對角').say(111,113.6,'紫線北端五人分攤').say(113.6,116.9,'紅風撞龍頭，其他人到正北').say(116.9,119.1,'等第二條巨浪落下').say(119.1,125.3,'藍色踩白圈，穿過巨浪').say(125.3,127.5,'往北穿過第二組').say(127.5,129.5,mmw?'面朝東北，MT 組左、ST 組右':'面朝正北，坦克左右前，其他人在後').say(129.5,133.1,'散開，離碎片遠一點').say(133.1,137,'原地等回返').say(137,139,mmw?'吃第一下，被推到西側':'全員防擊退，擋第一下').say(139,144,'吃第二下')
 floorTint(s,k,97.5,146.5,timeWater,.4)
 return s
}
scenes.morn2=k=>{
 const mmw=isMmw(k),s=script([])
 crystalFoe(s)
 s.foe('濕',{r:6.1,face:0,color:usurper}).foe('巫',{r:7,at:[5,0],face:270,color:oracle,from:147.3})
 akhMorn(s,mmw,156.6,true)
 lapse(s,160.5,4)
 mornAfah(s,162.5)
 s.say(144,156.5,mmw?'MT 組在西，ST 組在東':'ST 單吃暗之巫女，其他七人分攤濕婆').say(156.5,160.6,'場中集合，全體攻擊').say(160.6,162.6,'八人分攤').say(162.6,176,'輸出')
 for(const a of [0,60,120,180,240,300])s.foe('空'+a,{label:'漏',at:lampAt(a),color:'#8a94a8',to:147,dim:.28})
 floorTint(s,k,97.5,146.5,timeWater,.4)
 return s.fall(killTime('morn2'),'濕','巫')
}
// Phase 5. Pandora is 潘. Every part repeats later in the phase, so each is a
// function of the second it starts at.
const pandora='#e7b8ff',lightInk='#ffe6a0',darkInk='#a873ff',bandLight='#d5e9ff',bandDark='#ff62b4'
const pandoraFoe=(s,face=180)=>s.foe('潘',{r:7,face,color:pandora})
// Three pairs of lines: the side each lies on, its distance from the middle and
// what it sends towards the middle.
const bladePairs=[[[90,10,1],[45,5,1]],[[0,2.93,0],[315,5,1]],[[270,10,0],[225,15,0]]]
// Eleven yalms from both lines of a pair, then nine once the second row is over.
const bladeSteps=[[-1,7.5],[1,6.65],[.4,8.05],[-.4,6.05],[1,6.65],[-1,7.5]]
const bandArrow=([x,y],way,ink)=>'<path d="M0,-11L9,-1H4V10H-4V-1H-9Z" transform="translate('+x+' '+y+') rotate('+way+')" fill="#1b2233" fill-opacity=".55" stroke="'+ink+'" stroke-width="2"/>'
function fulgent(s,cast,first,morn,rot){
 const at=p=>turn(p,rot)
 s.hit({t:cast,kind:'raid',lead:6,d:hurt('光塵之劍')})
 s.art(cast+.6,first+4,now=>bladePairs.map((pair,g)=>now>=first+4*g?'':pair.map(([a,d,light])=>{
  const p=at(pol(a,d)),along=pt(a+rot+90,30),lit=now>=first+4*g-7,w=lit?4.5+Math.sin(now*6):2.4,q=[p[0]-along[0],p[1]-along[1]],r=[p[0]+along[0],p[1]+along[1]],n=pt(a+rot,.28)
  const row=(sign,ink)=>line(px([q[0]+n[0]*sign,q[1]+n[1]*sign]),px([r[0]+n[0]*sign,r[1]+n[1]*sign]),ink,w,lit?.95:.5)
  return row(1,light?darkInk:lightInk)+row(-1,light?lightInk:darkInk)
 }).join('')).join(''))
 bladePairs.forEach((pair,g)=>pair.forEach(([a,d,light])=>{
  for(const side of [-1,1])for(let n=0;n<8;n++){
   const near=d+side*5*n
   if(Math.abs(near)>=20&&near*side>0||first+4*g+2*n>morn+1)break
   const ink=(side<0)===!!light
   s.hit({t:first+4*g+2*n,from:[at(pol(a,near))],b:a+rot+(side<0?180:0),area:['rect',5,80],lead:n?1.9:g?3.9:4,color:ink?bandLight:bandDark,quiet:n>0,d:n?null:deadly(ink?'光之波動':'暗之波動')})
  }
  // The arrows on the first band of a line, pointing the way it goes on.
  for(const side of [-1,1]){
   const way=a+rot+(side<0?180:0),t=first+4*g,ink=(side<0)===!!light?bandLight:bandDark,mid=at(pol(a,d+side*2.5)),along=pt(a+rot+90,1)
   s.art(t-(g?3.9:4),t,()=>[-12,-4,4,12].map(u=>[mid[0]+along[0]*u,mid[1]+along[1]*u]).filter(p=>Math.hypot(...p)<18.5).map(p=>bandArrow(px(p),way,ink)).join(''))
  }
 }))
 const go=[cast+1,first+2.05,first+4.05,first+6.05,first+8.05,first+10.05]
 bladeSteps.forEach((p,n)=>s.move(go[n],go[n]+(n?1.5:3.5),allTo(at(p))))
 // Two groups, on the boss's ring and to either side of where they were.
 // The eastern group waits for the band that passes its place at fourteen.
 s.move(first+12.1,morn-1.6,sameSpot(teamMT,at([-5,4.9]))).move(first+14.05,morn-.6,sameSpot(teamST,at([5,4.9])))
 s.pill(morn-3.6,morn,'死亡輪迴　左右各 1 人',0,'sky')
 s.hit({t:morn,kind:'stack',on:[0,1],area:['c',4],lead:3.6,need:4,d:hurt('死亡輪迴','','四人分攤')})
}
const wings=(s,from,to,lit=()=>false)=>s.art(from,to,now=>{
 const {at,face}=foeAt(s,'潘',now),p=px(at)
 return [[-1,'light','white',true],[1,'dark','black',false]].map(([hand,glow,plain,bright])=>lit(now,bright)?[1,wingAura(p,face,hand,glow,now)]:[0,wingAura(p,face,hand,plain,now,'rest')]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')
},'over')
// The first tower is south, the second north-east, the third north-west. The
// first list is light first and safe in the east, the second the other way.
const wingPlaces=[
 [{MT:[0,-8.9],ST:[10.7,6.7],H:[1.8,6.5],near:[5.9,-3.9],far:[5.9,-3.9],MT2:[0,-1.8],ST2:[7.9,5],H2:[9.5,-6],near2:[5.9,-5.7],far2:[-6,-5.6]},
  {MT:[0,-8.9],ST:[-1.7,.6],H:[-1.5,7.3],near:[-8.1,-4.3],far:[-8.1,-4.3],MT2:[0,-12.4],ST2:[-5.6,3.2],H2:[-9.5,-6.3],near2:[-6.3,-5.7],far2:[5.8,-5.7]}],
 [{MT:[0,-7.2],ST:[13.9,10.2],H:[2.5,6.3],near:[6.9,-1.8],far:[6.1,3.3],MT2:[0,-.9],ST2:[6.3,3.4],H2:[0,-7.4],near2:[4.6,-5.7],far2:[-4.7,-5.8]},
  {MT:[0,-7.2],ST:[-.5,.3],H:[-2.4,6.3],near:[-6.6,-1.8],far:[-5.8,3.3],MT2:[0,-16.9],ST2:[-6.1,3.5],H2:[0,-7.4],near2:[-4.4,-5.7],far2:[4.5,-5.8]}]]
function paradise(s,k,v,at){
 const w=wingPlaces[k][v],spots=n=>({0:w['MT'+n],1:w['ST'+n],...sameSpot([2,3],w['H'+n]),...sameSpot([4,5],w['far'+n]),...sameSpot([6,7],w['near'+n])})
 const towers=[[0,7],[6.06,-3.5],[-6.06,-3.5]],falls=[at+10.4,at+13.9,at+17.4]
 s.move(at-3,at-.5,allTo([0,1]))
 s.move(at+1.1,at+3,{0:w.MT,2:[0,6.6],3:[0,6.6]})
 towers.forEach((p,n)=>s.hit({t:falls[n],kind:'tower',at:p,area:['c',3],lead:9.5,need:2,ids:n?(n===1)===!v?[6,7]:[4,5]:[2,3],d:hurt('爆炸','','第 '+(n+1)+' 座塔，兩人踩')}))
 s.move(at+5,at+8.2,spots(''))
 // One wing of hers is white, the left, the other black. Both flare up as the towers are
 // called. Then the one that goes first burns until it hits, the second with its hit.
 const light=!v
 wings(s,at-1,at+17.5,(now,bright)=>now>at-.7&&now<at+.8||(bright===light?now>at+3.3&&now<at+10.2:now>at+13.3&&now<at+14.3))
 const cone=(t,who,light,lead)=>{
  const target=who?w.ST2:w.MT
  s.hit({t,kind:'bust',from:O,b:bearing(O,target)+(light?-67.5:67.5),area:['cone',225,40],ids:[who],ok:[who],lead,color:light?lightInk:darkInk,d:hurt('光與暗的孤翼','T','扇形')})
 }
 const tie=(t,who,light,lead)=>s.hit({t,kind:'bust',on:who,area:['c',4],ids:[who],ok:[who],lead,color:light?lightInk:darkInk,d:hurt('光與暗的孤翼','T',light?'線，打最遠的人':'線，打最近的人')}).link(t-lead,t+.2,'潘',who,light?'quick':'slow')
 cone(at+10.1,0,light,4);tie(at+10.8,1,light,4)
 s.move(at+10.45,at+13.4,{2:w.H2,3:w.H2,4:w.far2,5:w.far2,6:w.near2,7:w.near2})
 s.move(at+10.85,at+13.4,{0:w.MT2,1:w.ST2})
 cone(at+13.9,1,!light,3.4);tie(at+14.6,0,!light,3.4)
 s.pill(at+3.2,at+10.1,light?'先光　右手邊安全':'先暗　左手邊安全',0,light?'yellow':'violet').pill(at+10.1,at+14,light?'後暗　左手邊安全':'後光　右手邊安全',0,light?'violet':'yellow')
 s.fly('潘',at+3.2,at+3.6,O,0).fly('潘',at+10.9,at+11.3,O,bearing(O,w.ST2))
}
// Who waits where, front to back, as the four rounds go by.
const strikeRows=[
 [[[0,4,6,2],[1,5,7,3]],[[4,6,2,1],[5,7,3,0]],[[6,2,1,5],[7,3,0,4]],[[2,1,5,7],[3,0,4,6]]],
 [[[0,4,6,2],[1,5,7,3]],[[4,1,6,2],[5,0,7,3]],[[6,1,5,2],[7,0,4,3]],[[2,1,5,7],[3,0,4,6]]]]
const strikeSpots=[[[4.6,4.6],[5.7,5.7],[7.2,7.2],[8.7,8.7]],[[4.3,4.1],[6,6],[7,6.9],[7.8,7.8]]]
function strikes(s,k,at){
 const rows=strikeRows[k],place=n=>Object.fromEntries(rows[n].flatMap((row,side)=>row.map((i,m)=>[i,[strikeSpots[k][m][0]*(side?1:-1),strikeSpots[k][m][1]]])))
 const lines=[[225,'#ffd24a','光'],[135,'#e25cff','暗']]
 // The golden beam leaves on the side of the white wing, the purple one under the black.
 wings(s,at-8,at+17)
 rows.forEach((row,n)=>{
  const t=at+4.6*n
  s.move(n?t-1.8:at-8.5,n?t-.25:at-3,place(n))
  lines.forEach(([b,color,word],side)=>{
   s.hit({t,kind:'stack',from:O,b,area:['rect',30,6],lead:n?1.7:4,need:4,ids:row[side],color,d:hurt(n?word+'之重波動':'星靈之劍','','四人分攤')})
   s.hit({t:t+2.7,from:O,b,area:['rect',30,6],lead:2.1,color,d:n?null:deadly(word+'之重波動'),quiet:n>0})
  })
  // Whoever was in front has to change sides before the next round.
  s.pill(t,t+(n<3?4.6:2.7),'光屬性耐性大幅降低　'+whoHas([row[0][0]]),4164,'yellow')
  s.pill(t,t+(n<3?4.6:2.7),'暗屬性耐性大幅降低　'+whoHas([row[1][0]]),3323,'violet')
  s.move(t+.1,t+1.6,{...sameSpot(rows[Math.min(3,n+1)][0],[-1.5,7.6]),...sameSpot(rows[Math.min(3,n+1)][1],[1.5,7.6])})
 })
}
const strikeOrder=['坦克擋','D1 D2 擋','D3 D4 擋','補師擋']
scenes.blade=()=>{
 const s=script(all.map(()=>[0,3]))
 pandoraFoe(s)
 fulgent(s,11.2,22.4,38.2,0)
 s.say(0,11.3,'全體攻擊').say(11.3,15.4,'地上出現六條線').say(15.4,24.4,'找最先亮的兩條，在夾角外面等').say(24.4,26.4,'炸過就往前一步').say(26.4,28.4,'往鈍角那側退一點').say(28.4,30.4,'炸過就往前一步').say(30.4,32.4,'往鈍角那側退一點').say(32.4,34.5,'炸過就往前一步').say(34.5,39.5,'MT 組左、ST 組右')
 return s
}
scenes.wings=(k,v)=>{
 const s=script([]),mmw=isMmw(k)
 pandoraFoe(s)
 paradise(s,k,v,46.4)
 s.say(39.5,47.3,'場中集合').say(47.3,50.6,'MT 到塔的正對面，補師進塔').say(50.6,56.9,v?'D3 D4 西側的塔，ST 貼近王':'D3 D4 東側的塔，ST 拉遠').say(56.9,60.4,(v?'D1 D2 跑去東側的塔':'D1 D2 跑去西側的塔')+'，坦克換手').say(60.4,64.5,'等最後一座塔')
 return s
}
scenes.strikes=k=>{
 const s=script([])
 pandoraFoe(s,0)
 strikes(s,k,77.8)
 strikeOrder.forEach((word,n)=>s.say(n?77.95+4.6*(n-1)+2.8:64.5,77.95+4.6*n,word).say(77.95+4.6*n,77.95+4.6*n+2.8,n<3?'躲進中間，擋過的換邊':'躲進中間'))
 return s
}
scenes.box=()=>{
 const s=script([])
 pandoraFoe(s,0)
 s.move(95.5,98,allTo([0,5]))
 s.hit({t:112.1,kind:'raid',lead:6,d:hurt('潘朵拉魔盒','','要坦克極限技 3')})
 s.say(95,112.2,'坦克準備極限技')
 return s
}
scenes.finale=k=>{
 const s=script([])
 pandoraFoe(s,0)
 s.fly('潘',113,113.4,O,270)
 fulgent(s,124.2,135.3,151.1,90)
 paradise(s,k,1,163.4)
 s.fly('潘',182,182.4,O,0)
 strikes(s,k,189.6)
 s.fly('潘',207.5,207.9,O,90)
 fulgent(s,214.7,225.7,241.7,270)
 s.move(243,246,allTo(O))
 s.say(117,124.3,'全體攻擊').say(124.3,147,'找最先亮的兩條，穿三次').say(147,152.5,'MT 組左、ST 組右').say(152.5,167.5,'看第一座塔').say(167.5,182,'先暗後光，D3 D4 先去西側的塔').say(182,206,'坦克、近戰、遠程、補師輪流擋').say(206,214.8,'全體攻擊').say(214.8,237.5,'找最先亮的兩條，穿三次').say(237.5,242,'MT 組左、ST 組右').say(242,272,'全力輸出')
 return s.fall(killTime('finale'),'潘')
}
