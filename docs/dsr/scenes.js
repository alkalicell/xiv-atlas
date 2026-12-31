// Phase 1. The two knights and Charibert.
const at8=(...p)=>p
const crowd=(p,except={})=>all.map(i=>except[i]||p)
const asLeft=crowd(stay)
// Which corner of a square room a ray from the middle reaches.
const toWall=(p,half=22)=>{const m=Math.max(Math.abs(p[0]),Math.abs(p[1]));return [p[0]*half/m,p[1]*half/m]}
const vaultMark=(k,name)=>{const [x,z]=markSets.vault[k][markNames.indexOf(name)];return [x-100,z-100]}
const vaultMarks=(k,names)=>[...names].map(n=>vaultMark(k,n)).sort((a,b)=>a[0]-b[0])
const vaultNorth=['ABCD','4AB2','4A1B'],vaultSouth=['1234','C3D1','2C3D']
const northMarks=k=>all.slice(0,8).map(n=>markNames[n]).map(n=>vaultMark(k,n)).filter(p=>p[1]<0).sort((a,b)=>a[0]-b[0])
const southMarks=k=>markNames.map(n=>vaultMark(k,n)).filter(p=>p[1]>0).sort((a,b)=>a[0]-b[0])
const slashPairs=[[4,6,2,1],[0,3,5,7]]
const tearsOf=k=>[...northMarks(k),...southMarks(k)].map(p=>toWall(p))
const showTears=(s,k,from,to=1e9,only)=>s.art(from,to,()=>tearsOf(k).filter((p,n)=>!only||only(n)).map(p=>g(px(p),circle(O,13,'#b57bff',2,'#0b0416',.95)+circle(O,7,'#e9d3ff',1,'none',.7))).join(''))
const knights=(s,places={})=>{
 s.foe('戰',{r:4,at:[0,.5],color:'#ff8a5c',...places['戰']})
 s.foe('騎',{r:4,at:[0,-2.5],color:'#9fc0ff',...places['騎']})
 return s
}
// Who holds which knight. They follow and face their own tank.
// Until the bladedance is over only Grinnaux's tank, who takes it, stands north.
// The other tank is in the stack in the south. From then on both hold the
// knights from the north, so both face away from the stack.
const southStack=[0,4.2],bothNorth=(y=-5.3)=>({0:[-1.5,y],1:[1.5,y]})
const tankOf={'騎':k=>k?'1':'0','戰':k=>k?'0':'1'}
const hold=(s,k,...names)=>{for(const name of names)s.aim(name,-1e9,tankOf[name](k));return s}
scenes.open=k=>{
 const tied=k?0:1,other=1-tied
 // Both knights start in the north and run at their tanks. The tanks wait south
 // of the middle, so the knights stop in the middle. Only then does the one who
 // takes the bladedance run through them to the north side.
 const s=script(crowd([0,9.6],{[tied]:[-2.6,6.2],[other]:[3,3]}))
 knights(s,{'騎':{at:[-8,-17]},'戰':{at:[8,-17]}})
 hold(s,k,'騎','戰').chase('騎',1.3,6).chase('戰',1.3,6)
 const share=all.filter(i=>i!==tied),victim=7
 s.move(3.5,5.4,{[tied]:[0,-5.3]}).team(3.9,5.4,share,southStack)
 s.say(0,3.4,'全隊在南側等，兩王追到場中').say(3.4,5.8,'只有 '+roles[tied]+' 穿到北側，其他人留在南側')
 s.hit({t:10,kind:'raid',d:['至聖',46]})
 // The tether starts on anyone in the stack, and the knight turns to them. The
 // tank comes over from the north, takes the line in front of the stack, and
 // leads the knight's sword back north. Nobody else moves.
 const taken=19.6
 s.link(17.8,taken,'騎',victim,'line').link(taken,22.9,'騎',tied,'line')
 s.aim('騎',17.8,String(victim)).aim('騎',taken,String(tied)).aim('騎',28.4,String(other))
 s.move(18.4,taken,{[tied]:[0,1.9]}).move(taken+.3,21.6,{[tied]:[0,-4.8]})
 // The stack is done: the other tank goes north as well.
 s.move(28.5,30.3,bothNorth())
 s.hit({t:23.2,from:'戰',area:['d',6,40],lead:5,d:['無維空間',99,'','即死級']})
 s.hit({t:23.2,kind:'bust',on:tied,area:['c',2],ids:[tied],lead:3,ok:[tied],d:['聖盾猛擊',40,'T']})
 for(let n=0;n<7;n++)s.hit({t:25.3+n*.4,kind:'bust',from:'騎',b:0,area:['cone',90,16],lead:n?.3:2.1,ok:[tied],quiet:n>0,d:n?null:['聖光劍舞',25,'T','連砍 7 次，每刀']})
 s.mark(23.3,28.2,2,'stack')
 s.hit({t:28.2,kind:'stack',on:2,area:['c',4],lead:4.9,need:7,ids:share,d:['蒼天熾焰',35,'','七人分攤後每人']})
 s.pill(17.8,23.2,roles[tied]+(k===1?' 去接線':' 去接線，開無敵'),0,'yellow').pill(23.3,28.2,'七人分攤',0,'sky')
 s.say(17.8,20.2,'騎士隨機連一人，'+roles[tied]+' 從北側過去接走').say(20.2,23.2,roles[tied]+' 帶線回北側，其他人不動').say(23.2,28.2,roles[tied]+' 吃扇形，其他人分攤').say(28.4,31,roles[other]+' 也去北側，兩王統一朝北').say(6,10,'全體攻擊')
 return s
}
// Adelphel comes back at one of the four cardinal walls, here in the east.
const landed={r:4,at:[22,0],face:270,color:'#9fc0ff',from:54.6},acrossFromHim=[-4.6,0]
scenes.slash=k=>{
 const s=script(crowd(southStack,bothNorth()))
 knights(s,{'騎':{to:38.4}})
 // Once in the middle Grinnaux stops looking at anyone until both lines are out.
 hold(s,k,'騎','戰').aim('戰',37,0).aim('戰',52.6,tankOf['戰'](k)).fly('戰',35.6,36.5,O)
 const [one,two]=slashPairs,sides=k===2?[southMarks(k),northMarks(k)]:[northMarks(k),southMarks(k)]
 const line=(ids,spots)=>Object.fromEntries([...ids].map((i,n)=>[i,spots[n]]))
 const back=k===2?-1:1
 s.mark(38.5,44.8,one,'wave').mark(45.6,51.9,two,'wave')
 s.move(39.2,43.6,{...line(one,sides[0]),...Object.fromEntries(two.map(i=>[i,[0,4.5*back]]))})
 const beam=(t,ids,rest,dir)=>{
  s.hit({t,kind:'spread',from:O,toward:ids,area:['rect',34,8],lead:4.6,ok:ids,each:1,d:['多維空間斬（直線）',48]})
  s.hit({t,kind:'stack',from:O,b:dir,area:['cone',120,40],lead:4.6,need:4,ids:rest,d:['多維空間斬（扇形）',38,'','四人分攤後每人']})
 }
 beam(44.8,one,two,back>0?180:0)
 s.move(45.3,50,{...line(two,sides[1]),...Object.fromEntries(one.map(i=>[i,[0,-4.5*back]]))})
 beam(51.9,two,one,back>0?0:180)
 showTears(s,k,44.8,51.9,n=>k===2?n>3:n<4);showTears(s,k,51.9)
 // The marked four step back to Grinnaux on their own side, and nobody gathers
 // before Adelphel is back at the wall. Only then does everyone
 // run to the far side of Grinnaux from him.
 s.team(52.5,54.1,two,[0,4.5*back])
 s.foe('騎落',{...landed,label:'騎'}).team(55.2,56.9,all,acrossFromHim)
 s.pill(38.5,44.8,'第一批 '+one.map(i=>roles[i]).join(' '),0,'yellow').pill(45.6,51.9,'第二批 '+two.map(i=>roles[i]).join(' '),0,'yellow')
 s.say(38.5,44.8,k===2?'點名去南，其他人在北分攤':'點名去北，其他人在南分攤').say(45.6,51.9,k===2?'點名去北，其他人在南分攤':'點名去南，其他人在北分攤').say(52.2,54.6,'先回王身邊，等騎士出現在場邊').say(54.6,57,'騎士出現，到他的對側集合')
 return s
}
// Adelphel lands in the east, dashes north first, then crosses the room.
const dashStops=[[22,0],[0,-22],[0,22],[-22,0],[22,0]]
const dashTimes=[63.4,64.7,66,67.3]
const flareSpots=()=>{
 const [a,b,c,d,e]=dashStops,f=7.5/22,scale=(p,n)=>[p[0]*n,p[1]*n]
 return [a,mid(a,b),b,scale(b,f),scale(c,f),c,mid(c,d),d,scale(d,f),scale(e,f),e]
}
const leafTip=[-12,-9]
// After the execution: everyone beside Adelphel, his tank on the far side.
const dashEnd=(k,before)=>crowd([-5.6,-11.4],{[k?1:0]:[3.4,-13.6],[k?0:1]:before?leafTip:[4.45,4.45]})
scenes.dash=k=>{
 const s=script(crowd(acrossFromHim))
 s.foe('戰',{r:4,at:O,color:'#ff8a5c'}).foe('騎',landed)
 hold(s,k,'戰').aim('騎',-1e9,270)
 showTears(s,k,50)
 s.hit({t:59.8,kind:'push',from:O,lead:4,resist:true})
 s.hit({t:60.9,kind:'raid',d:['至聖',46]})
 dashTimes.forEach((t,n)=>{
  const [a,b]=[dashStops[n],dashStops[n+1]]
  s.fly('騎',t-.25,t,b).aim('騎',t-.9,bearing(a,b))
  s.hit({t,from:[a],b:bearing(a,b),area:['rect',gapOf(a,b),6],lead:1.1,d:['光芒劍',99,'','即死級']})
 })
 flareSpots().forEach((p,n)=>s.hit({t:64.6+n*.5,at:p,area:['c',9],lead:2.4,color:'#ffe27a',d:n?null:['明光散裂',60,'','附加傷害降低']}))
 // First straight away from Adelphel, which pulls Grinnaux out of the middle.
 // Once the first dash shows its side, up to the tip of the carpet's leaf there.
 s.team(60.2,62.3,all,[-11.5,0]).team(62.9,65,all,leafTip)
 // Grinnaux runs after his tank, there and back. For the way back the tank runs
 // through him and past the middle, so that he stops in the middle.
 const [hisTank,other]=[k?0:1,k?1:0]
 s.chase('戰',60.9,90)
 // Adelphel comes down on the tank who holds him. The other one has already
 // spent the invulnerability on the bladedance.
 s.team(66.7,68.6,[other],[-2,-12])
 s.fly('騎',68.4,69,[-1,-12.5]).aim('騎',68.4,String(other))
 s.mark(67.3,69.1,other,'wave')
 s.hit({t:69.1,kind:'bust',on:other,area:['c',5],lead:1.8,ok:[other],ids:[other],d:['處刑',190,'T']})
 s.move(69.6,72.4,dashEnd(k,true)).move(73.6,76.6,{[hisTank]:dashEnd(k)[hisTank]})
 s.pill(55.8,59.8,'開防擊退',0,'sky').pill(72.4,74.4,(k?'ST':'MT')+' 打斷',0,'yellow')
 s.say(55.8,59.8,'防擊退，避開黑洞').say(60,62.4,'先往騎士對側拉，把戰士帶過去').say(62.4,66.7,'看第一次衝刺往哪側，到那側的花紋尖角').say(66.7,69.1,roles[other]+' 離開人群吃處刑').say(72.4,74.4,'打斷至聖祥光').say(74.4,77,roles[hisTank]+' 穿過戰士，把他拉回場中')
 return s
}
// ○ D1 D2, × MT H1, △ H2 D3, □ ST D4 in this example.
const symbolOf=['×','□','×','△','○','○','△','□']
const symbolAngles=k=>{const a=[0,45,180,k===2?135:315,270,90,k===2?315:135,225];return a}
scenes.symbols=k=>{
 const s=script(dashEnd(k))
 s.foe('戰',{r:4,at:O,face:315,color:'#ff8a5c'}).foe('騎',{r:4,at:[-1,-12.5],face:200,color:'#9fc0ff'})
 hold(s,k,'騎','戰')
 showTears(s,k,50)
 const angles=symbolAngles(k)
 // Both run after their own tanks once the chains throw everyone out. To bring
 // them back each tank runs through his knight and past the middle, waits for
 // him to arrive, and only then goes to the north side to turn him.
 const [hers,his]=[k?1:0,k?0:1],past=(from,to,far)=>plus(to,pol(bearing(from,to),far))
 s.chase('騎',77.2,81.2).chase('騎',86.9,98).chase('戰',86.9,98)
 s.team(77.4,79.8,all,[0,3])
 s.move(81.6,84,angles.map(a=>pol(a,3.2)))
 all.forEach(i=>s.mark(81.2,88.2,i,symbolOf[i]))
 for(const [a,b] of [[0,2],[1,7],[3,6],[4,5]])s.link(83,86.62,a,b,'chain')
 s.hit({t:86.2,kind:'push',from:'戰',lead:4})
 s.move(86.2,86.8,angles.map(a=>pol(a,19.2)),true)
 s.move(86.9,87.5,angles.map(a=>pol(a,a%90?21.5:20.4)))
 s.hit({t:88.2,kind:'spread',on:all,area:['c',10],lead:1.8,d:['天火',45]})
 s.team(88.5,92,[2,3,4,5,6,7],southStack)
 s.move(88.5,92.2,{[his]:pol(angles[his]+180,6.3)}).move(93.2,94.8,{[his]:bothNorth()[his]})
 s.move(91,94.8,{[hers]:past(pol(angles[hers],14),[0,-3],6.3)})
 s.pill(81.2,86.2,'同圖形在對角',0,'sky').pill(89.8,91.8,'D3 打斷',0,'yellow')
 s.say(81.3,86.2,'照圖形圍王，不開防擊退').say(86.2,88.2,'再往外一步，確認鎖鏈斷開').say(89.8,91.8,'打斷至聖祥光').say(91.8,95,'坦克把王拉回場中，再穿到北側')
 return s
}
scenes.finish=(k,v)=>{
 const s=script(crowd(southStack,bothNorth()))
 s.foe('戰',{r:4,at:O,color:'#ff8a5c'}).foe('騎',{r:4,at:[0,-3],face:0,color:'#9fc0ff'})
 hold(s,k,'騎','戰')
 showTears(s,k,50)
 if(v)s.move(98.4,101.5,crowd([0,7.4],bothNorth(-7.4)))
 s.hit({t:102.2,kind:'raid',d:['至聖',46]})
 s.hit({t:104.2,from:'戰',area:v?['c',6]:['d',6,40],lead:6,d:[v?'全維空間':'無維空間',99,'','即死級']})
 if(v)s.move(104.5,106.5,crowd(southStack,bothNorth()))
 s.hit({t:122.2,kind:'raid',d:['至聖',46]})
 s.pill(109.3,111.3,(k===2?'ST':'MT')+' 打斷',0,'yellow')
 s.say(98.2,104.2,v?'全維空間，離開戰士':'無維空間，貼住戰士').say(109.3,113.3,'打斷至聖祥光').say(114,125,'壓平兩王血量，同時擊破')
 return s
}
// The small ring around Grinnaux. Charibert stands south of him, as in game. The
// guides count from Charibert, so their left is east here and their right is west.
const prison=[-11,0],prisonReach=9.7
const wingOrder=k=>k===1?[[2,3],[6,7],[4,5],[0,1]]:[[2,3],[4,5],[6,7],[0,1]]
const mineSpots=k=>k===1?[[-7.4,1],[7.4,1],[-6.4,5.4],[2.4,7.8]]:[[7,2.6],[-7,2.6],[7,2.6],[-7,2.6]]
function vaultWings(k,start,rescue=false){
 const boss=plus(prison,[0,5]),home=plus(prison,[0,-1.2])
 const s=script(crowd(home))
 s.art(-1e9,1e9,()=>'<path fill-rule="evenodd" d="M-260 -260H260V260H-260Z M'+px(plus(prison,[-prisonReach,0]))+' a'+prisonReach*unit+' '+prisonReach*unit+' 0 1 0 '+2*prisonReach*unit+' 0 a'+prisonReach*unit+' '+prisonReach*unit+' 0 1 0 '+-2*prisonReach*unit+' 0Z" fill="#1a0b32" fill-opacity=".72"/>'+circle(px(prison),prisonReach*unit,'#c77bff',3.4,'none',.95)+circle(px(prison),prisonReach*unit-4,'#f1dcff',1,'none',.7))
 s.foe('戰',{at:prison,color:'#ff8a5c',dim:.75}).foe('法',{r:4,at:boss,color:'#ffb27a',face:0,from:start+.4})
 const order=wingOrder(k),mines=mineSpots(k),hit=n=>start+15.9+5*n+(n?0:0)
 // Haurchefant holds the middle of the hall. The spear comes at him from the east.
 s.foe('友',{at:O,color:'#7fd6ff',from:start+7,to:start+(rescue?1e9:38)})
 s.link(start+10,start+(rescue?40.5:37),[22,0],'友','white')
 for(let n=0;n<13;n++)s.hit({t:start+11+n*2,kind:'raid',quiet:true,color:'#8ab8ff',d:n?null:['衝擊波',6,'','每次，約每 2 秒一次']})
 order.forEach((pair,n)=>{
  const t=hit(n)
  s.move(t-(n?4.2:3.4),t-1.2,{[pair[0]]:plus(boss,[2.2,1.8]),[pair[1]]:plus(boss,[-2.2,1.8])})
  s.hit({t,kind:'spread',from:'法',toward:pair,area:['cone',30,18],lead:2.6,ok:pair,ids:pair,each:1,d:['光翼閃',42]})
  s.mark(t,t+5.4,pair,2661)
  const drop=plus(prison,mines[n])
  s.move(t+.5,t+3.6,{[pair[0]]:plus(drop,[.4,0]),[pair[1]]:plus(drop,[-.4,0])})
  s.hit({t:t+7.9,at:drop,area:['c',3],lead:2.5,color:'#fff1a8',d:n?null:['蒼天刻印',80,'','地雷，兩顆']})
  s.move(t+5.5,t+7.3,{[pair[0]]:home,[pair[1]]:home})
 })
 s.hit({t:start+35.9,kind:'raid',d:['純潔心靈',66]})
 const names=order.map(p=>p.map(i=>roles[i]).join(' '))
 names.forEach((x,n)=>s.pill(hit(n)-4.2,hit(n),'引導 '+x,0,'yellow'))
 names.forEach((x,n)=>s.pill(hit(n),hit(n)+5.4,'放地雷 '+x,2661,'sky'))
 s.say(start,start+10,rescue?'看到奧爾什方就開 TLB3':'集合，別走出圈').say(start+10,start+31,'一組引導，上一組放地雷').say(start+31,start+36,'沙里貝爾壓到 30% 以下').say(start+36,start+40,'坦克離開地雷')
 return s
}
scenes.wings=k=>vaultWings(k,132)
// Phase 2 and the attacks King Thordan keeps in phase 5.
const teamMT=[0,2,4,6],teamST=[1,3,5,7]
const swap=(ids,a,b)=>ids.map(i=>i===a?b:i===b?a:i)
const places=(ids,spots)=>Object.fromEntries(ids.map((i,n)=>[i,spots[n]]))
const thordan=(s,o={})=>s.foe('王',{r:5,color:'#e3a6ff',...o})
const mightHits=(s,times,who,face)=>times.forEach((t,n)=>s.hit({t,kind:'bust',from:'王',b:face,area:['cone',60,40],lead:n?1.4:2,ok:[who],ids:[who],d:n?null:['阿斯卡隆之威',62,'T','每刀，共三刀']}))
scenes.mercy=k=>{
 // The pull: all eight come from the south and MT runs past him to turn him.
 const s=script(crowd([0,12],{0:[0,10]}))
 thordan(s,{at:O}).aim('王',-1e9,'0')
 const pack=all.slice(1)
 s.team(-5.4,-2.4,[0],[0,-6.2])
 s.team(-3.4,-1,pack,[0,4.6])
 s.hit({t:4.6,from:'王',toward:all,lock:3,lead:2.2,area:['cone',30,50],d:['阿斯卡隆之仁・隱秘',99,'','即死級扇形']})
 s.move(3.05,4.4,{...Object.fromEntries(pack.map(i=>[i,[-4.6,3]])),0:[-4.4,-4.6]})
 mightHits(s,[6.2,7.8,9.4],0,316)
 s.hit({t:13.3,kind:'raid',d:['圓桌騎士',52]})
 s.move(9.8,12,crowd([-3,3.4],{0:[0,-6]}))
 s.say(0,3,'背後疊好引導').say(3,5,'往旁邊走開').say(5,9.6,'MT 吃三連斬').say(11,13.3,'全體攻擊')
 return s
}
// The north sector frame. Every spot is turned to where the safe area lies.
const lanceSpread=k=>k===1?{T:[0,-20],H:[0,-13.3],A:[-6.8,-19],B:[6.8,-19]}:{T:[0,-20],H:[0,-13.3],A:[6.8,-19],B:[-6.8,-19]}
scenes.lance=(k,v)=>{
 // The near group shares its side with Guerrique.
 const axis=v?0:315,mtNorth=!(v&&k===1),spots=lanceSpread(k)
 const s=script(crowd([-3,3.4],{0:[0,-6]}))
 thordan(s,{at:O,to:42.4}).aim('王',-1e9,'0').aim('王',20.4,0)
 s.hit({t:22.8,kind:'raid',quiet:true,lead:0})
 const near=mtNorth?teamMT:teamST,far=mtNorth?teamST:teamMT
 const slot=(ids,base)=>places(ids,[spots.T,spots.H,spots.A,spots.B].map(p=>turn(p,base)))
 for(const [n,a] of [45,90,135].entries())s.foe('龍'+(n+1),{label:'龍',at:pol(axis+a+(n===1?180:0),21.5),face:axis+a+(n===1?0:180),color:'#7fd6ff',from:24.5,to:34,nose:true})
 s.foe('斧',{at:pol(axis,7.1),color:'#ffb27a',from:24.5,to:42})
 s.move(25.6,30.6,{...slot(near,axis),...slot(far,axis+180)})
 ;[45,90,135].forEach((a,n)=>s.hit({t:33,from:[pol(axis+a+(n===1?180:0),23)],b:axis+a+(n===1?0:180),area:['rect',46,16],lead:5,d:n?null:['螺旋刺',99,'','即死級']}))
 s.hit({t:32.7,kind:'spread',on:all,area:['c',5],lead:4,d:['百雷',44]})
 for(let n=0;n<5;n++)s.hit({t:33+1.9*n,from:'斧',area:n?['d',6*n,6*n+6]:['c',6],lead:n?1.9:5,d:n?null:['沉重衝擊',99,'','即死級']})
 // Near group: over the ring that has just gone off, then into the middle.
 const N=p=>turn(p,axis),S=p=>turn(p,axis+180)
 const pull=(ids,go,by,p)=>s.move(go,by,Object.fromEntries(ids.map((i,n)=>[i,p])))
 s.move(33.1,34.6,{[near[1]]:N([0,-11.2]),[near[2]]:N([spots.A[0]/8,-20.2]),[near[3]]:N([spots.B[0]/8,-20.2])})
 pull(near,35,37.9,N([0,-3.2]))
 pull(far,33.1,34.8,S([0,-9.2]));pull(far,35,36.4,S([0,-3.2]))
 s.hit({t:39.7,from:'王',toward:all,lock:38.1,lead:2.2,area:['cone',30,50],d:['阿斯卡隆之仁・隱秘',99,'','即死級扇形']})
 s.team(38.15,39.5,near,N([-5,-3])).team(38.15,39.5,far,N([-5,3]))
 // Part two counts from Thordan: opposite the two knights.
 const north=v?90:0,R=p=>turn(p,north)
 s.foe('騎1',{label:'騎',at:R([-8.5,5.3]),color:'#9fc0ff',from:35.2,face:north,to:54}).foe('騎2',{label:'騎',at:R([8.5,5.3]),color:'#9fc0ff',from:35.2,face:north,to:54})
 s.foe('主',{label:'王',at:R([0,-22.6]),face:north+180,color:'#e3a6ff',from:42.4,to:52.5})
 const blueOnes=[4,7,3],trio=[2,5,6]
 const bearings=[-96,96,180]
 s.mark(41.2,49,blueOnes,'blue')
 s.team(39.9,41.2,all,O)
 blueOnes.forEach((i,n)=>{
  if(n<2)s.move(42.6,44.7,{[i]:R([n?9.5:-9.5,10.6])}).move(44.4,47.9,{[i]:R(pol(bearings[n],19.6))})
  else s.move(42.6,46.5,{[i]:R([0,19.6])})
 })
 s.move(42.6,45.4,places(trio,[R([-3.4,-17.8]),R([0,-17.4]),R([3.4,-17.8])]))
 s.move(46.4,47.6,places(trio,[R([0,-19.3]),R([0,-19.3]),R([0,-19.3])]))
 const cross=k>0
 s.move(42.6,44.6,{0:R([-5,-9.5]),1:R([5,-9.5])})
 s.move(44.8,47.7,{0:R([cross?5.4:-5.4,-19]),1:R([cross?-5.4:5.4,-19])})
 // The knights tie two of the three who run north. Both tanks wait on the way
 // and take the lines as they come past.
 s.link(42.6,44.8,'騎1',trio[0],'volt').link(42.6,44.8,'騎2',trio[2],'volt').link(44.8,49.4,'騎1',0,'volt').link(44.8,49.4,'騎2',1,'volt')
 const holes=[[1,16.7],[1,9.2]].flatMap(([,r])=>[45,135,225,315].map(a=>R(pol(a,r))))
 s.hit({t:48.1,at:holes,area:['c',9],lead:5,color:'#8d5bd8',d:['空間破碎',99,'','即死級']})
 s.hit({t:48.1,kind:'stack',at:R([0,-19.3]),area:['c',8],lead:4.5,need:5,ids:[0,1,...trio],d:['邪龍魔炎',52,'','五人分攤後每人']})
 s.hit({t:49,kind:'spread',on:blueOnes,area:['c',24],lead:5,color:'#4d8dff',d:['穿天',58,'','被別人的圈打中即死']})
 s.hit({t:49.4,kind:'bust',on:[0,1],area:['c',2],ids:[0,1],ok:[0,1],lead:2,d:['聖盾猛擊',48,'T']})
 for(const [n,key] of ['騎1','騎2'].entries()){
  const end=R([(n?1:-1)*(cross?-1:1)*5.4,-19]),from=R([n?8.5:-8.5,5.3])
  s.fly(key,49.1,49.4,mid(from,end,.94),bearing(from,end))
  for(let j=0;j<6;j++)s.hit({t:50.6+j*.4,kind:'bust',from:[mid(from,end,.94)],b:bearing(from,end),area:['cone',90,16],lead:j?.3:1.2,ids:[n],ok:[n],quiet:j>0,d:n||j?null:['聖光劍舞',28,'T','連砍 7 次，每刀']})
 }
 const towers=[-45,0,45,-90,90,180].map(a=>R(pol(a,13)))
 s.hit({t:52.8,kind:'tower',at:towers,area:['c',3],lead:9,d:['信仰',42]})
 s.move(49.45,51.4,{...places(trio,towers.slice(0,3)),...places(blueOnes,towers.slice(3))})
 s.pill(24.5,33,'三衝鋒　兩塊安全區',0,'sky').pill(41.2,49,'穿天 '+blueOnes.map(i=>roles[i]).join(' '),0,'blue').pill(42.6,49.4,'MT ST 接走兩條線',0,'yellow')
 s.say(24.5,33,'各組去安全區散開').say(33,38.1,'踩進剛炸過的圈').say(38.1,40,'往旁邊閃扇形').say(41.2,48.1,'騎神那側是北').say(49.4,52.8,'一人一座塔')
 return s
}
scenes.heel=k=>{
 const s=script(crowd([0,4.6],{0:[-2,-5.6],1:[2,-5.6]})),solo=k===0
 const first=k===0?1:0,second=k===0?1:1
 thordan(s,{at:O}).aim('王',-1e9,'0').aim('王',63,String(first)).aim('王',71.4,String(second))
 s.hit({t:61,kind:'raid',d:['古代大地槌',72]})
 s.move(63,65,{[first]:[0,-6.4],[1-first]:[4.2,-2]})
 s.hit({t:71.2,kind:'bust',on:first,area:['c',2],ids:[first],ok:[first],lead:3.6,d:['天踵',230,'T']})
 if(!solo)s.move(71.4,73,{1:[0,-6.4],0:[4.4,1]})
 mightHits(s,[74.4,76,77.7],second,0)
 if(solo)s.move(71.4,73,{0:[4.4,1.6]})
 s.pill(66,71.2,solo?'ST 無敵':'MT 吃天踵',0,'yellow')
 if(!solo)s.pill(71.2,78,'ST 挑釁',0,'sky')
 s.say(55,61,'團減與護盾').say(67.2,71.2,solo?'ST 開無敵':'吃完換坦').say(71.4,78,'三連斬')
 return s
}
// Zephirin stands south-east. Sword 1 is on H2 and sword 2 on D3 here.
scenes.staff=(k,v)=>{
 const s=script(crowd([-6,0],Object.fromEntries(teamST.map(i=>[i,[6,0]]))))
 const cw=v?-1:1,opposite=315,behind=135
 thordan(s,{at:O,to:91.8}).aim('王',-1e9,'1').aim('王',88.7,null)
 s.foe('主',{label:'王',at:pol(opposite,22.4),face:135,color:'#e3a6ff',from:95,to:104}).foe('眼',{at:pol(45,22.4),face:225,color:'#ff5468',from:95,to:104})
 s.hit({t:81.6,kind:'raid',free:true,quiet:true})
 s.hits.pop()
 const swords=k===1?[teamST,teamMT]:[swap(swap(teamMT,2,3),6,7),swap(swap(teamST,2,3),6,7)]
 s.mark(94.5,105.8,3,'1',gold).mark(94.5,107.6,6,'2','#ff8d6a')
 s.foe('黑',{at:pol(behind,12.5),face:315,color:'#c7a6ff',from:94,to:109})
 s.foe('騎1',{label:'騎',at:[-5,0],face:v?180:0,color:'#9fc0ff',from:94,to:109,nose:true}).foe('騎2',{label:'騎',at:[5,0],face:v?0:180,color:'#9fc0ff',from:94,to:109,nose:true})
 const spot=(base,d)=>pol(base+cw*d,20)
 s.move(89,91,crowd([-9,0],Object.fromEntries(teamST.map(i=>[i,[9,0]]))))
 s.team(95.6,100.8,swords[0],spot(opposite,15)).team(95.6,100.8,swords[1],spot(behind,15))
 const go=v?106:103.4
 s.team(go,go+1.6,swords[0],spot(opposite,33.3)).team(go,go+1.6,swords[1],spot(behind,33.3))
 const run=(key,start,first)=>{
  const stops=[start,pol(first,21),pol(first+cw*112.5,21),pol(first+cw*225,21)]
  ;[101,103.4,105.8].forEach((t,n)=>{
   s.fly(key,t-.25,t,stops[n+1],bearing(stops[n],stops[n+1]))
   s.hit({t,from:[stops[n]],b:bearing(stops[n],stops[n+1]),area:['rect',gapOf(stops[n],stops[n+1]),6],lead:n?1.2:3,d:n||key==='騎2'?null:['光芒劍',99,'','即死級']})
   const balls=n?[1/3,2/3,1]:[0,.5,1]
   balls.forEach((u,j)=>s.hit({t:[102.5,105.1,107.7][n]+j*.4,at:mid(stops[n],stops[n+1],u),area:['c',9],lead:2,color:'#ffe27a',quiet:true,d:n||j||key==='騎2'?null:['明光散裂',60,'','附加傷害降低']}))
  })
 }
 run('騎1',[-5,0],v?180:0);run('騎2',[5,0],v?0:180)
 ;[102.2,104,105.8,107.6].forEach((t,n)=>{
  const target=n%2?6:3,ids=swords[n%2]
  s.fly('黑',t-.3,t,null)
  s.foes['黑'].keys.pop()
  s.foes['黑'].keys.push([t-.35,t,mid(placeAt(s,target,t),O,.12),0])
  s.hit({t,kind:'stack',on:target,area:['c',6],lead:n?1.7:4,need:4,ids,d:n?null:['神聖裂斬',36,'','四人分攤後每人，跳越遠越輕']})
 })
 s.hit({t:102.4,kind:'gaze',from:['主','眼'],lead:5})
 s.pill(94.5,105.8,'1 刀 H2',0,'yellow').pill(94.5,107.6,'2 刀 D3',0,'red').pill(97.4,102.4,'背對騎神與龍眼',0,'violet')
 s.say(89,94.5,'兩組分開等').say(94.5,101,'看刀數與黑騎').say(101,102.4,'面向場外').say(102.5,108.6,'光球炸完，'+(v?'逆':'順')+'時針移動')
 return s
}
// Eight towers of this example: four sectors, then the two inner ones.
const cometTowers={outer:[[330],[120],[180,150],[300,240]],inner:[45,315]}
const cometOut=18.2,cometRun=19.6
scenes.comet=(k,v)=>{
 const base=k===1?[[0,4],[3,7],[1,5],[2,6]]:[[0,6],[3,5],[1,7],[2,4]]
 const comets=v?[2,3]:[2,1],sectors=base.map(p=>p.slice())
 const trade=(a,b,whole)=>{const x=sectors[a],y=sectors[b];if(whole){sectors[a]=y;sectors[b]=x}else{const t=x[0];x[0]=y[0];y[0]=t}}
 if(!v)trade(0,3,k===1)
 else if(k!==1){trade(0,3);trade(1,2)}
 const s=script(asLeft),spot=n=>pol(90*n,10)
 const line=pairs=>Object.fromEntries(pairs.flatMap((ids,n)=>ids.map((i,j)=>[i,pol(90*n,j?(n<2?7.6:12.4):10)])))
 thordan(s,{at:O,face:180,from:109.2,to:113})
 s.foe('主',{label:'王',at:[0,-22.6],face:180,color:'#e3a6ff',from:113})
 s.move(109.2,114.4,line(base)).move(114.6,118.6,line(sectors))
 s.mark(113.5,134.2,comets,562)
 s.foe('法',{at:[4,0],color:'#ffb27a',from:113,to:124}).foe('戰',{at:O,color:'#ff8a5c',from:120.5,to:135.5,r:4})
 s.hit({t:119.8,at:[45,135,225,315].map(a=>pol(a,12)),area:['c',7],lead:4,stay:12.5,grace:.4,stain:'#ff6a3a',d:['蒼天火刑',99,'','火圈留在原地']})
 s.hit({t:119.8,at:O,area:['d',15,40],lead:4,color:'#ff9b52'})
 s.hit({t:119.8,kind:'stack',on:sectors.map(p=>p[0]),area:['c',7],lead:3.6,stay:12.5,grace:1.9,stain:'#58c8ff',need:2,d:['嚴冬風暴',44,'','兩人分攤後每人，冰圈留在原地']})
 const taken={},prefer=(n)=>{
  const list=cometTowers.outer[n]
  if(n!==3)return list
  return k===0?list:[list[1],list[0]]
 }
 sectors.forEach(([a,b],n)=>{
  const [first,second]=prefer(n)
  taken[a]=[first,cometOut]
  taken[b]=second?[second,cometOut]:[cometTowers.inner[n===0?0:1],6.1]
 })
 s.hit({t:121.9,kind:'tower',at:[...cometTowers.outer.flat().map(a=>pol(a,18)),...cometTowers.inner.map(a=>pol(a,6.1))],area:['c',3],lead:7.5,d:['信仰',42]})
 // Out through their own ice and along the edge, never across the fire.
 sectors.forEach((ids,n)=>ids.forEach(i=>{
  const [a,r]=taken[i],side=Math.sign(((a-90*n+540)%360)-180)
  if(r<10)return s.move(119.85,121.7,{[i]:pol(a,4.6)})
  if(side)s.move(119.85,120.8,{[i]:pol(90*n+side*11,16.6)})
  s.move(side?120.8:119.85,121.8,{[i]:pol(a,18.4)})
 }))
 // Second towers: comet roles on the cardinals, the others clockwise of their ice.
 const goal={}
 sectors.forEach(([a,b],n)=>{goal[a]=90*n;goal[b]=90*n+45})
 const runners=comets,opposite=n=>{const n0=sectors.findIndex(p=>p.includes(n));return 90*((n0+2)%4)}
 const arcTo=(i,from,to,go,by,r,back)=>{
  const sweep=((to-from)%360+360)%360-(back?360:0),parts=Math.max(1,Math.ceil(Math.abs(sweep)/15))
  for(let n=1;n<=parts;n++)s.move(go+(by-go)*(n-1)/parts,go+(by-go)*n/parts,{[i]:pol(from+sweep*n/parts,r)})
 }
 const drops=seq(7).map(n=>125.6+1.4*n)
 for(const i of runners)arcTo(i,taken[i][0],opposite(i),122.1,133.9,cometRun)
 const comet=drops.flatMap(t=>runners.map(i=>[t,placeAt(s,i,t)]))
 for(const i of all){
  const [a,r]=taken[i]
  if(runners.includes(i))continue
  if(r<10){s.move(123,125,{[i]:pol(goal[i],2)});continue}
  // The others leave as soon as the way is clear and stop inside the next
  // tower, off its middle if a comet will fall there. With no room left they
  // wait at the rim beside it and step in after the last comet.
  const ahead=((goal[i]-a)%360+360)%360,way=ahead>180?ahead-360:ahead,runs=[]
  for(const far of [19.5,20.6])for(const n of seq(50))for(const off of [0,2,-2,4,-4,6,-6,7,-7])runs.push({go:122.3+n/5,sweep:way+off,far})
  const run=runs.find(({go,sweep,far})=>{
   const by=go+Math.abs(sweep)*Math.PI/180*far/5.6
   return by<131&&comet.every(([t,p])=>gapOf(p,go>t?pol(a,18.4):pol(a+sweep*(by>go?Math.min(1,(t-go)/(by-go)):1),far))>3.45)
  })
  if(!run)throw Error('No clear way past the comets for '+roles[i])
  arcTo(i,a,a+run.sweep,run.go,run.go+Math.abs(run.sweep)*Math.PI/180*run.far/5.6,run.far,run.sweep<0)
  if(run.far>20)s.move(132.7,134.4,{[i]:pol(goal[i],18.6)})
 }
 drops.forEach((t,n)=>s.hit({t,kind:'spread',on:runners,area:['c',3.4],lead:1.2,free:true,color:'#ff9a3d',d:n?null:['神聖隕星',30,'','每顆，共七顆']}))
 for(let n=0;n<7;n++)for(const i of runners){const t=125.6+1.4*n,p=placeAt(s,i,t);s.art(t,136,()=>g(px(p),circle(O,9,'#ffb066',1.8,'#3a1c0b',.95)+circle([-2,-2],3,'none',0,'#ffdf9d',.9)))}
 s.cometSpots=runners.flatMap(i=>seq(7).map(n=>placeAt(s,i,125.6+1.4*n)))
 s.hit({t:132.3,kind:'push',from:'戰',lead:4})
 const inside=all.filter(i=>taken[i][1]<10)
 s.move(132.3,132.95,Object.fromEntries(inside.map(i=>[i,pol(goal[i],18)])),true)
 s.hit({t:135.2,kind:'tower',at:seq(8).map(n=>pol(45*n,18)),area:['c',3],lead:9,d:['信仰',42]})
 s.pill(113.5,125,'彗星 '+comets.map(i=>roles[i]).join(' '),562,'yellow').pill(128.3,132.3,'外圈開防擊退',0,'sky')
 s.say(109,113.5,'兩人一組去正點').say(113.5,119.8,k===1&&v?'彗星在 B、D 相對，不換位':'彗星換到 A、C').say(119.9,121.9,'踩第一次塔').say(122.2,128.3,'彗星順時針跑').say(128.3,132.3,'對準自己的塔').say(132.3,135.2,'八方塔')
 return s
}
scenes.finale=(k,v)=>{
 const s=script(crowd([0,-12.6]))
 thordan(s,{at:[0,-19],face:180})
 s.hit({t:156.1,kind:'raid',d:['萬物終結',88]})
 // MT leads him to the middle, so everyone else is behind him.
 s.aim('王',-1e9,180).aim('王',160.5,'0').aim('王',168,180).chase('王',160.5,165.4)
 const swing=(start,side)=>{
  // His right hand is clockwise of his nose.
  const w=side?-1:1
  ;[60*w,-60*w,180].forEach((a,n)=>s.hit({t:start+.8+n,from:'王',b:180+a,off:a,area:['cone',120,40],lead:n?1.6:3.6,d:n||start>170?null:['奮力一揮',30,'','附加傷害降低三分鐘']}))
 }
 const near=(deg)=>plus([0,-5],pol(deg,4.4)),w=v?-1:1
 s.team(161.4,163.5,[0],[0,2.3]).team(163,164.6,all.slice(1),near(0)).team(165.6,167.2,all,near(180+w*128)).team(169.3,170,all,near(180+w*112)).team(171.4,172.6,all,near(0)).team(174.1,175.7,all,near(180-w*128)).team(177.8,178.5,all,near(180-w*112))
 swing(168.4,v);swing(176.9,!v)
 s.pill(165.4,169.2,'先'+(v?'左':'右'),0,'yellow').pill(173.9,177.7,'先'+(v?'右':'左'),0,'yellow')
 s.say(150,156.1,'團減與護盾').say(161,165.4,'MT 帶王往南，其他人站背後').say(165.4,169.2,'站王背後').say(169.2,171.2,'走進第一刀的位置').say(177.7,179.7,'走進第一刀的位置').say(182,188,'狂暴前擊破')
 return s
}
// Phase 3. Everyone stacks north of Nidhogg; towers land west, east and south.
const nidhogg=(s,o={})=>s.foe('邪',{r:8,color:'#ff6a86',at:O,face:0,...o})
const clone=(s,key,at,from,to,face=0)=>s.foe(key,{label:'影',at,face,color:'#b48cff',from,to})
// A clone lances the closest player: it aims when the cast begins.
const lances=(s,t,keys,first)=>keys.forEach((key,n)=>{
 const at=s.foes[key].keys[0][2],near=all.map(i=>[gapOf(placeAt(s,i,t-4.5),at),i]).sort((a,b)=>a[0]-b[0])[0][1]
 s.hit({t,from:key,toward:near,lock:t-4.5,lead:4.5,area:['rect',62,8],d:n||!first?null:['武神槍',90,'','三發各朝最近的人']})
 s.foes[key].keys.push([t-4.5,t-4.5,null,bearing(at,placeAt(s,near,t-4.5))])
})
scenes.dive=(k,v)=>{
 const ones=[4,5,2],twos=[0,1],threes=[6,7,3],spots=[[-7,0],[7,0],[0,7]],high=[[-7,-9],[7,-9]]
 const north=[0,-9],inner=[0,-5.4],out=n=>spots[n].map(x=>x/7*9.6),deep=n=>spots[n].map(x=>x/7*5),beyond=n=>spots[n].map(x=>x/7*11.4)
 const s=script(crowd(O,{0:[0,-5.4]}))
 // He lands facing south, takes MT, and holds one direction through all three rounds.
 nidhogg(s,{from:0}).aim('邪',-1e9,180).aim('邪',3,'0').aim('邪',15.4,0).aim('邪',60,'0')
 s.hit({t:2.3,kind:'raid',d:['滅絕之詩',95]})
 s.move(2.5,5,crowd([0,8.6],{0:[0,-9.4]}))
 // Numbers come up, then the arrows.
 // Rows are staggered so that nobody's tag or debuffs cover a neighbour.
 const wait=k===2?[[-7,4.6],[7,4.6],[0,11.6]]:k===1?[[-4.6,-6.2],[4.6,-6.2],[0,-10.6]]:[[-4.2,-13.6],[4.2,-13.6],[0,-9]]
 s.move(16.2,20.6,{...places(ones,spots),...places(twos,[[-8.2,k?-10.6:-9],[8.2,k?-10.6:-9]]),...places(threes,wait)})
 const west=k===2?2756:2757,east=k===2?2757:2756
 const ends=[30.4,40.3,51.3]
 // A number stays until its owner has jumped. The tags name everyone's tower:
 // the side they stand on, which is also the side they soak on.
 ;[[ones,3004,'西東南'],[twos,3005,'西東'],[threes,3006,'西東南']].forEach(([ids,icon,sides],n)=>{
  s.mark(15.6,ends[n],ids,icon)
  ids.forEach((i,j)=>s.tag(15.6,65.2,i,sides[j]+(n+1)))
 })
 ;[ones,threes].forEach((ids,n)=>[west,east,2755].forEach((icon,j)=>s.mark(20.6,ends[n?2:0],ids[j],icon)))
 s.mark(20.6,ends[1],twos,2755)
 const jump=(t,ids,at)=>{
  s.hit({t,kind:'spread',on:ids,area:['c',5],lead:4,color:'#c58bff',d:t>31?null:['黑暗高跳',46,'','擊退範圍內的其他人']})
  // Arrow towers land on the far side: west and east trade places.
  if(at===spots)s.link(t-4,t,ids[0],spots[1],'way').link(t-4,t,ids[1],spots[0],'way')
 }
 const soak=(t,ids,at)=>s.hit({t,kind:'tower',at,area:['c',5],lead:6.4,ids,d:t>37?null:['黑暗龍炎衝',52]})
 // Out for the claw, in for the tail.
 const wheels=(t,tailFirst)=>[[t,tailFirst],[t+3.1,!tailFirst]].forEach(([at,tail],n)=>s.hit({t:at,at:O,area:tail?['d',8,40]:['c',8],lead:n?3:3.6,color:tail?'#ff7fb0':undefined,d:t>40?null:[tail?'邪尾大迴旋':'銳牙大迴旋',99,'','即死級']}))
 const ringed=(tail)=>tail?deep:out
 s.move(25,29.8,{...Object.fromEntries([...twos,...threes].map(i=>[i,north]))})
 jump(30.4,ones,spots)
 s.hit({t:30.5,kind:'stack',at:north,area:['c',6],lead:4,need:5,ids:[...twos,...threes],d:['暴君之瞳',60,'','五人分攤後每人']})
 wheels(33.9,v);soak(36.9,threes,spots)
 threes.forEach((i,n)=>s.move(30.7,33.8,{[i]:ringed(v)(n)}).move(34.05,36.6,{[i]:ringed(!v)(n)}).move(37.15,39.3,{[i]:beyond(n)}).move(39.7,42.2,{[i]:turn(spots[n],n===1?28:-28).map(x=>x*1.25)}).move(44.1,47,{[i]:spots[n]}))
 const pack=v?inner:north,late=v?north:inner
 s.team(30.7,33.8,ones,pack).team(30.7,33.8,twos,pack).team(34.05,36.4,[...ones,...twos],late)
 spots.forEach((p,n)=>clone(s,'影'+n,p,36.9,45))
 lances(s,44,['影0','影1','影2'],true)
 s.team(37.2,38.4,[ones[0],ones[1],ones[2]],north)
 s.move(37.2,39.9,places(twos,high))
 jump(40.3,twos,high);soak(46.9,ones.slice(0,2),high)
 s.team(40.6,42.2,twos,north)
 s.move(44.3,46.5,places(ones.slice(0,2),high))
 high.forEach((p,n)=>clone(s,'影'+(3+n),p,46.9,55))
 s.move(47.1,48.9,places(ones.slice(0,2),high.map(p=>[p[0]*1.45,p[1]*1.35])))
 lances(s,54,['影3','影4'])
 s.team(49.6,51.6,ones.slice(0,2),north)
 jump(51.3,threes,spots)
 s.hit({t:52,kind:'stack',at:north,area:['c',6],lead:4,need:5,ids:[...twos,...ones]})
 wheels(55.4,!v);soak(57.9,[twos[0],twos[1],ones[2]],spots)
 const last=[twos[0],twos[1],ones[2]]
 last.forEach((i,n)=>s.move(52.2,55.3,{[i]:ringed(!v)(n)}).move(55.5,57.8,{[i]:ringed(v)(n)}).move(58.6,60.3,{[i]:beyond(n)}).move(60.7,63.6,{[i]:turn(spots[n],n===1?28:-28).map(x=>x*1.25)}))
 const rest=[ones[0],ones[1],...threes]
 s.team(52.2,55.3,rest,v?north:inner).team(55.5,58,rest,v?inner:north).team(58.7,60,rest,north)
 spots.forEach((p,n)=>clone(s,'影'+(5+n),p,57.9,66))
 lances(s,65,['影5','影6','影7'])
 const first=v?'尾牙連旋　先月環':'牙尾連旋　先鋼鐵',second=v?'牙尾連旋　先鋼鐵':'尾牙連旋　先月環'
 s.pill(22.6,37,first,0,'yellow').pill(44.1,58.5,second,0,'yellow')
 s.say(0,2.3,'護盾與減傷').say(15.5,22.6,'照號碼站好').say(22.6,30.5,'1 號放塔，其他人分攤').say(30.6,36.9,'3 號踩塔').say(37,39.5,'3 號往外引導').say(39.5,46.9,'2 號放塔，1 號去踩').say(46.9,49.5,'1 號往外引導').say(49.6,52,'3 號放塔，其他人分攤').say(52.1,57.9,'2 號和南側 1 號踩塔').say(58,60.5,'往外引導').say(60.5,65,'躲開武神槍')
 return s
}
// Corner order: north-west, then clockwise.
const corners=[[-8.5,-8.5],[8.5,-8.5],[8.5,8.5],[-8.5,8.5]]
const cornerPairs=[[0,6],[1,7],[5,3],[4,2]]
const outside=(n,x=11)=>corners[n].map(c=>Math.sign(c)*x),insideOf=(n,x=6)=>corners[n].map(c=>Math.sign(c)*x)
scenes.fourtower=(k,v)=>{
 const need=v?[3,2,1,2]:[1,3,1,3]
 const s=script(crowd([0,-9],{0:turn([-8.75,0],-28),1:turn([8.75,0],28),2:turn([0,8.75],-28)}))
 nidhogg(s).aim('邪',-1e9,'0').aim('邪',66.8,'7').aim('邪',70.8,'0')
 cornerPairs.forEach(([near,far],n)=>s.move(65.6,69.4,{[near]:outside(n,9.8),[far]:outside(n,11.6)}))
 s.hit({t:70.6,from:'邪',toward:7,lock:67,lead:3.4,area:['cone',90,13],d:['騰龍槍',99,'','90° 扇形']})
 // The melee player of a one-man tower looks clockwise, back, then across.
 const free=need.map(n=>n-2),where=[0,1,2,3]
 need.forEach((n,at)=>{if(n===1)where[at]=[1,3,2].map(d=>(at+d)%4).find(t=>free[t]>0&&free[t]--)})
 cornerPairs.forEach(([near,far],n)=>{
  const at=where[n],crowdHere=where.filter(x=>x===at).length,order=where.slice(0,n).filter(x=>x===at).length
  const side=crowdHere>1?(order?1.8:-1.8):0,base=insideOf(at,6.6)
  s.move(72.4,76.7,{[near]:plus(base,[side*Math.sign(corners[at][0]),-side*Math.sign(corners[at][1])]),[far]:outside(n,10.9)})
 })
 s.hit({t:77,kind:'tower',at:[corners[0]],need:need[0],area:['c',5],lead:5,d:['黑暗龍炎衝',56]})
 for(const n of [1,2,3])s.hit({t:77,kind:'tower',at:[corners[n]],need:need[n],area:['c',5],lead:5})
 const label=['西北','東北','東南','西南']
 s.pill(72,77,need.map((n,i)=>label[i]+' '+n).join('　'),0,'yellow')
 s.say(65.2,70.6,'兩人一組，躲開騰龍槍').say(72,77,'只要一人的塔，近戰離開補位')
 return s
}
scenes.soul=k=>{
 // Everyone is still where the last tower left them.
 const s=script(all.map(i=>{if(entry)return null;const n=cornerPairs.findIndex(p=>p.includes(i));return cornerPairs[n][0]===i?insideOf(n,6.6):outside(n,10.9)}))
 nidhogg(s).aim('邪',-1e9,'0').aim('邪',104.7,180)
 corners.forEach((p,n)=>clone(s,'影'+n,p,77,86.5))
 // Nobody carries a tether to a tank. The tied player runs outwards so the line
 // is long enough to cut, and each tank steps into it. The clone's line already
 // spans the north side.
 const along=(a,b,yalms)=>{const d=gapOf(a,b);return [0,1].map(n=>a[n]+(b[n]-a[n])/d*yalms)}
 const start=teamAt(s,77.4),west=start[5][1]<0,pulled=west?[-14,-.6]:[2,12],mtAt=along(O,pulled,3.8),stTakes=along(corners[0],start[7],13)
 s.link(77.4,78.8,'影0',7,'fire').link(78.8,84,'影0',1,'fire').link(77.4,79.7,'邪',5,'fire').link(79.7,84,'邪',0,'fire')
 s.move(77.6,79.7,{0:mtAt}).move(77.6,78.8,{1:stTakes}).move(78.8,80.9,{1:k===2?plus(mtAt,[3.2,-.6]):insideOf(0,8.2)})
 // The clones aim outwards as long as the other melee player is out of the way.
 s.move(77.5,79.4,{4:[-2,12],5:pulled})
 s.move(79.8,83,{2:[-1,14],3:[1,14],6:west?[-14,3.4]:k===2?[-14,1]:[-14,3],7:[14,0]})
 lances(s,84,['影1','影2','影3'])
 const both=[0,1]
 s.hit({t:84,kind:'bust',on:0,area:['c',5],ids:k===2?both:[0],ok:k===2?both:[0],lead:4.4,d:['追魂砲',250,'T',k===2?'雙坦重疊，都要無敵':'每名坦克各一發']})
 s.hit({t:84,kind:'bust',on:1,area:['c',5],ids:k===2?both:[1],ok:k===2?both:[1],lead:4.4})
 s.move(85.4,90,crowd([0,-9],{0:[0,9.4]}))
 s.move(103,106.4,{0:[-9.6,-2]})
 s.hit({t:108.5,from:'邪',b:180,area:['cone',90,13],lead:3.4})
 s.move(109.4,112,{0:[0,9.4]})
 s.pill(77.4,84,k===2?'MT、ST 都到王腳下':'MT 王腳下　ST 分身腳下',0,'red')
 s.say(77.4,79.7,'被連的人往外拉線，雙坦去切').say(79.7,84,'躲開武神槍').say(88,105,'普攻五次').say(104.9,108.5,'離開王的南側').say(109.9,120.9,'狂暴前擊破')
 return s
}
// Phase 4. The blue eye floats west, the red one east.
const eyeW=[-10.3,0],eyeE=[10.3,0]
const eyes=s=>s.foe('藍',{r:4,at:eyeW,color:'#59b4ff'}).foe('紅',{r:4,at:eyeE,color:'#ff4d6a'}).aim('藍',-1e9,'0').aim('紅',-1e9,'1')
// Red and blue lines. Two people who touch trade colours.
function bind(s,red,trades,from,to){
 let own=all.map(i=>red.includes(i)?'red':'blue'),since=all.map(()=>from)
 const close=(i,t)=>{s.link(since[i],t,own[i]==='red'?'紅':'藍',i,own[i]);s.mark(since[i],t,i,own[i]==='red'?2775:2776)}
 for(const [t,a,b] of trades){
  for(const i of [a,b])close(i,t)
  ;[own[a],own[b]]=[own[b],own[a]];since[a]=since[b]=t
  s.mark(t,t+3,[a,b],2777)
 }
 all.forEach(i=>close(i,to))
 return own
}
const orb=(s,at,from,pop,steps,color)=>s.art(from,pop,now=>{
 const u=Math.min(2,Math.floor((now-from)/steps+1e-6)),r=[8,12.5,17.5][u]
 return g(px(at),circle(O,r+3+Math.sin(now*4),color,1.4,'none',.5)+circle(O,r,'#fff6d6',1.6,color,.92)+circle([-r*.3,-r*.35],r*.26,'none',0,'#ffffff',.75))
},'over')
scenes.eyes=k=>{
 const s=script(crowd([0,10]))
 eyes(s)
 s.foe('爪',{at:O,color:'#ff9b6b',from:2.9}).foe('友',{at:[-3.2,1.4],color:'#7fd6ff',from:0,to:6}).foe('冰',{at:[3.2,1.4],color:'#c9efff',from:0,to:6})
 s.link(1,3,'友',3,'white').link(1,3,'冰',4,'white')
 s.hit({t:10.2,kind:'raid',d:['苦悶怒嚎',58,'','之後流血 6 秒']})
 const col=k===2?{4:-6,0:-2,2:2,5:6,7:-6,1:-2,3:2,6:6}:{0:-6,4:-2,5:2,2:6,1:-6,6:-2,7:2,3:6}
 const home=i=>[[0,2,4,5].includes(i)?-5:5,col[i]]
 s.move(12,15,Object.fromEntries(all.map(i=>[i,home(i)])))
 const reds=k===2?[0,1,2,3]:[4,5,6,7],wrong=k===2?[2,7]:[1,5]
 const start=all.filter(i=>reds.includes(i)!==wrong.includes(i)),swapAt=20.8
 // The two with the wrong colour meet in the middle.
 s.move(19.2,20.6,{[wrong[0]]:[-.5,0],[wrong[1]]:[.5,0]}).move(21.2,22.8,{[wrong[0]]:home(wrong[0]),[wrong[1]]:home(wrong[1])})
 const yellow=k===2?[[0,2],[1,3]]:[[4,5],[6,7]],blue=k===2?[4,5,7,6]:[0,2,1,3]
 const spots=[[-10.3,-6.2],[-10.3,6.2],[10.3,-6.2],[10.3,6.2]],far=[[-16.4,0],[16.4,0]]
 yellow.forEach((ids,n)=>s.move(23.4,25.9,{[ids[0]]:plus(far[n],[0,-1.2]),[ids[1]]:plus(far[n],[0,1.2])}))
 far.forEach(p=>orb(s,p,18.8,26.4,3,'#e8b92f'));spots.forEach(p=>orb(s,p,18.8,32.4,6,'#3d73ff'))
 s.hit({t:26.4,kind:'stack',at:far,area:['c',6],lead:3,need:2,ids:reds,d:['火光災禍',62,'','兩人分攤後每人']})
 const meet=blue.map((i,n)=>[i,yellow[n>>1][n%2],plus(spots[n],[n<2?-3.6:3.6,n%2?-1:1])])
 meet.forEach(([a,b,p],n)=>s.move(26.8,28.1,{[a]:p,[b]:plus(p,[n<2?-.7:.7,0])}))
 const trades=[[swapAt,...wrong],...meet.map(([a,b],n)=>[28.4+n%2*.3,a,b])]
 bind(s,start,trades,18.6,33.6)
 s.move(29.4,31.6,places(blue,spots))
 meet.forEach(([,b],n)=>s.move(29.4,31,{[b]:[n<2?-18.4:18.4,n%2?1.6:-1.6]}))
 s.hit({t:32.4,kind:'spread',at:spots,area:['c',6],lead:3,color:'#5b9dff',d:['耀星',58]})
 s.pill(18.8,27.8,'黃球　變大兩次再撞',0,'yellow').pill(26.4,32.4,'藍球　變大兩次再撞',0,'blue')
 s.say(0,3,'疊好拿加護').say(3.2,10.2,'減傷與補血').say(18.6,23,(k===2?'坦補':'DPS ')+'拿紅線，錯的去場中換').say(23,26.4,'兩人撞黃球').say(26.5,29.4,'換色').say(29.4,32.4,'一人撞一顆藍球')
 return s
}
scenes.mirage=k=>{
 const hub=[-10.3,0],at=[[-16,-5.8],[-4.6,-5.8],[-4.6,5.8],[-16,5.8]]
 const outer=k===0?[0,1,3,2]:k===1?[0,1,2,3]:[4,7,6,5],inner=all.filter(i=>!outer.includes(i))
 const s=script(all.map(i=>outer.includes(i)?at[outer.indexOf(i)]:hub))
 eyes(s)
 const hits=[45.5,50.6,55.7,60.8],targets=[[0,2],[1,3],[0,1],[2,3]]
 // Who goes to which corner after each dive.
 const seat=outer.slice(),trades=[]
 const relief=[k===2?[2,3]:[4,5],k===2?[1,0]:[6,7],null]
 let firstHit
 hits.forEach((t,n)=>{
  const [a,b]=targets[n],down=[seat[a],seat[b]]
  s.hit({t,kind:'spread',on:down,area:['c',4],lead:2.6,color:'#ff7fb0',d:n?null:['幻象衝',56]})
  s.mark(t,Math.min(t+10,78),down,3131)
  if(!n)firstHit=down
  if(n===3)return
  const fresh=relief[n]||firstHit
  ;[a,b].forEach((c,j)=>{
   const i=fresh[j],old=seat[c]
   s.move(t+.7,t+2,{[i]:plus(at[c],[c%3?-.8:.8,0])}).move(t+2.5,t+4,{[old]:hub}).move(t+2.6,t+3,{[i]:at[c]})
   trades.push([t+2.2,i,old]);seat[c]=i
  })
  s.say(t,t+4,down.map(i=>roles[i]).join('、')+' 換給 '+fresh.map(i=>roles[i]).join('、'))
 })
 bind(s,outer,trades,36,72)
 s.hit({t:70.6,kind:'raid',d:['憤怒波動',70,'','兩隻眼都在會加倍']})
 s.move(62,66,crowd(hub))
 s.say(36,45.4,'紅線站四角，藍線疊中央').say(60.8,66,'第四次不用換').say(66,70.6,'先打倒一隻眼').say(71,78,'兩隻眼都要倒')
 return s
}
scenes.rescue=k=>{
 const s=vaultWings(k,100,true)
 s.foe('槍',{at:[4,0],color:'#e9d9ff',from:109.6,to:152})
 s.pill(107,110,'坦克 TLB3',0,'yellow').pill(142,152,'擊破長槍',0,'red')
 s.say(141,152,'貫穿讀完前打掉長槍')
 return s
}
// Phase 5. The white dragon marks north in the first set, Guerrique in the second.
const lines5=k=>k===0?[0,1,4,5,6,7,2,3]:all
scenes.wrath=(k,v)=>{
 const order=k===2?[0,2,4,5,7]:[0,4,5,7,2],blue=1,tied=[6,3],thunder=[order[1],order[3]],dive=order[2]
 const warrior=v?[0,9]:[0,-9],mage=v?[0,-9]:[0,9],side=v?1:-1
 const s=script(crowd([0,-6],{0:[0,6.4]}))
 thordan(s,{at:O,to:32.2}).aim('王',-1e9,'0')
 s.foe('王0',{label:'王',at:O,face:180,color:'#e3a6ff',from:40.9,to:46.8})
 s.hit({t:21.8,kind:'raid',d:['圓桌騎士',52]})
 s.foe('白',{label:'龍',at:[0,-22.8],face:180,color:'#e8f4ff',from:32.8,to:41.2,nose:true})
 s.foe('騎1',{label:'騎',at:pol(330,22.8),face:150,color:'#7fd6ff',from:32.8,to:41.2}).foe('騎2',{label:'騎',at:pol(30,22.8),face:210,color:'#7fd6ff',from:32.8,to:41.2})
 s.mark(34,40.8,blue,'blue')
 s.link(34,40.8,'騎1',tied[1],'volt').link(34,40.8,'騎2',tied[0],'volt')
 const row=[56,73,90,107,124]
 s.move(33.6,38.6,{[blue]:pol(300,20),[tied[0]]:pol(205,20),[tied[1]]:pol(155,20),...places(order,row.map(a=>pol(a,20)))})
 s.mark(38.4,54.4,thunder,2833)
 s.hit({t:40.8,from:'白',b:180,area:['rect',60,10],lead:5,d:['旋風衝',99,'','即死級']})
 s.hit({t:40.8,from:['騎1','騎2'],toward:tied,kind:'aoe',ok:tied,area:['rect',50,16],lead:5,color:'#ffe45c',free:true,d:['螺旋槍',56,'','離得越遠越輕']})
 s.hits.pop()
 s.hit({t:40.8,kind:'spread',from:'騎1',toward:tied[1],area:['rect',50,16],lead:5,color:'#ffe45c',d:['螺旋槍',56,'','離得越遠越輕']})
 s.hit({t:40.8,kind:'spread',from:'騎2',toward:tied[0],area:['rect',50,16],lead:5,color:'#ffe45c'})
 s.hit({t:40.8,kind:'spread',on:blue,area:['c',24],lead:5,color:'#4d8dff',d:['穿天',58,'','被別人的圈打中即死']})
 s.hit({t:40.8,kind:'spread',on:all,area:['c',1.6],lead:1.4,stay:7,grace:.75,stain:'#2fd58c',color:'#2fd58c',d:['旋風',99,'','踩到會被擊飛']})
 s.foe('戰',{at:warrior,color:'#ff8a5c',from:36,to:55.4}).foe('法',{at:mage,color:'#ffb27a',from:36,to:55.4})
 // Everyone fans out: west side turns clockwise, the marked one runs to the mage.
 const west=[325,265,215],eastAt=[35,70,105,140],rest=order.filter(i=>i!==dive)
 s.mark(40.6,54,dive,'green')
 s.move(40.9,45.9,{[blue]:pol(west[0],17),[tied[0]]:pol(west[1],17),[tied[1]]:pol(west[2],17),[dive]:mage.map(x=>x/9*19.6),...places(rest,eastAt.map(a=>pol(a,17)))})
 s.hit({t:46.2,kind:'spread',from:O,toward:all,area:['cone',30,50],lead:3,color:'#ffb27a',d:['阿斯卡隆之仁・揭示',58,'','被別人的扇形打中會倒下']})
 const pool=v?rest[0]:rest[3],pyre=tied[0],group=plus(warrior,[0,-side*4.6]),flip=p=>[p[0],p[1]*-side]
 const free=all.filter(i=>![pool,pyre,...thunder].includes(i))
 s.mark(46.2,51.9,pool,'fire').mark(46.2,52.2,pyre,'fire')
 s.move(46.4,51.8,{[pool]:flip([14,1])})
 for(let n=0;n<5;n++)s.hit({t:47.1+1.2*n,kind:'spread',on:pool,area:['c',6],lead:1.3,stay:14,grace:14,stain:'#ff6a3a',d:n?null:['蒼天火液',40,'','連續五次，火圈留在原地']})
 s.move(47.4,52.2,{[pyre]:flip([-14,1])})
 for(let n=0;n<4;n++)s.hit({t:[51.1,52.7,54.2,55.7][n],on:pyre,lock:47.6+1.53*n,ok:[pyre],kind:'aoe',area:['c',8],lead:3.5,d:n?null:['聖壇火光',70,'','連續四次，慢一點爆']})
 s.move(46.5,50.6,{[thunder[0]]:plus(warrior,[-3.7,side*4]),[thunder[1]]:plus(warrior,[3.7,side*4])})
 s.team(46.5,50.4,free,group)
 s.move(52.25,54.25,{[pyre]:group}).move(51.95,54.25,{[pool]:group})
 s.hit({t:54.1,from:O,b:v?0:180,area:['cone',90,40],lead:3,color:'#5fd0a0',d:['潔白俯衝',99,'','朝綠點那側']})
 s.hit({t:54.3,from:'戰',area:['d',6,40],lead:4.5,d:['無維空間',99,'','即死級']})
 s.hit({t:54.4,kind:'spread',on:thunder,area:['c',5],lead:3,color:'#c8a2ff',d:['雷光鏈',62]})
 s.pill(34,40.8,'藍點 '+roles[blue]+'　連線 '+tied.map(i=>roles[i]).join(' '),0,'blue').pill(38.4,54.4,'雷翼 '+thunder.map(i=>roles[i]).join(' '),2833,'violet').pill(40.6,46.2,'俯衝 '+roles[dive],0,'green').pill(46.2,52.2,'火圈 '+roles[pool]+'　'+roles[pyre],0,'red')
 s.say(0,21.8,'MT 朝南，準備全體攻擊').say(24.9,32,'團減').say(32.8,40.8,'白龍是北，貼場邊就位').say(40.9,46.2,'離開旋風，八方散開').say(46.3,52,'火圈放外周').say(52,54.4,'鑽進戰士腳下')
 return s
}
// Quaga, the buster and three cleaves. Phase 2 has its own copy in place.
function heelPart(s,quaga,heel,cuts){
 s.hit({t:quaga,kind:'raid',d:['古代大地槌',72]})
 s.move(heel-9,heel-6,{0:[0,-6.4],1:[4.2,-2]})
 s.hit({t:heel,kind:'bust',on:0,area:['c',2],ids:[0],ok:[0],lead:3.6,d:['天踵',230,'T']})
 s.move(heel+.2,heel+1.8,{1:[0,-6.4],0:[4.4,1]}).aim('王',heel+.2,'1')
 mightHits(s,cuts,1,0)
 s.pill(heel-5,heel,'MT 吃天踵',0,'yellow').pill(heel,cuts[2]+.4,'ST 挑釁，或 MT 無敵吃完',0,'sky')
 s.say(quaga-6,quaga,'團減與護盾').say(heel-4,heel,'吃完換坦').say(heel+.2,cuts[2],'三連斬')
}
scenes.heel5=k=>{
 const s=script(crowd([0,-4.4]))
 thordan(s,{at:O}).aim('王',-1e9,'0')
 s.art(0,65.2,()=>[[15,5],[16,7],[15.6,6],[16.4,6.4]].map(p=>circle(px(p),6*unit,'#ff9b52',1.2,'#ff6a3a',.16)).join(''))
 s.move(56,59.6,crowd([0,4.6],{0:[0,-6.4]}))
 heelPart(s,61.4,71.8,[75,76.6,78.2])
 s.hit({t:82.1,kind:'raid',d:['圓桌騎士',52]})
 return s
}
scenes.death=(k,v)=>{
 const spin=v?90:0,R=(x,y)=>turn([x,y],spin),row=lines5(k)
 const dooms=[1,4,5,7].map(n=>row[n]),clean=[0,2,3,6].map(n=>row[n])
 const s=script(crowd([0,4.6],{0:[0,-6]}))
 thordan(s,{at:O,to:92.3}).aim('王',-1e9,'0')
 s.foe('主',{label:'王',at:pol(315+spin,22.6),face:135+spin,color:'#e3a6ff',from:97,to:121}).foe('眼',{at:pol(135+spin,22.6),face:315+spin,color:'#ff5468',from:97,to:121})
 s.foe('斧',{at:R(0,-7),face:180+spin,color:'#ffb27a',from:92.6,to:112})
 s.move(92.8,95.4,Object.fromEntries(row.map((i,n)=>[i,R(-10.5+3*n,.6)])))
 s.mark(96.2,122.6,dooms,2976)
 s.move(96.7,97.6,{...Object.fromEntries(dooms.map(i=>[i,R(-10.5+3*row.indexOf(i),-2.6)])),...Object.fromEntries(clean.map(i=>[i,R(-10.5+3*row.indexOf(i),3.6)]))})
 const N=[R(-10.25,-17.6),R(10.25,-17.6)],S=[R(-10.25,17.6),R(10.25,17.6)],far=[R(-20.2,0),R(20.2,0)],near=[R(-13.4,0),R(13.4,0)]
 const top=k===0?clean:dooms,low=k===0?dooms:clean
 s.move(98.2,102.8,{[dooms[0]]:near[0],[dooms[3]]:near[1],[clean[0]]:far[0],[clean[3]]:far[1],[top[1]]:N[0],[top[2]]:N[1],[low[1]]:S[0],[low[2]]:S[1]})
 s.foe('黑龍',{label:'龍',at:R(0,23),face:spin,color:'#8f9bb8',from:97,to:107}).foe('龍1',{label:'龍',at:R(-16.2,16.2),face:45+spin,color:'#e8f4ff',from:97,to:107}).foe('槍',{at:R(16.2,16.2),face:315+spin,color:'#c7a6ff',from:97,to:107})
 s.hit({t:106.3,from:[R(0,24)],b:spin,area:['rect',48,20],lead:5,d:['漆黑俯衝',99,'','即死級']})
 s.hit({t:106.3,from:[R(-17.5,17.5)],b:45+spin,area:['rect',50,10],lead:5,d:['旋風衝',99,'','即死級']})
 s.hit({t:106.3,from:[R(17.5,17.5)],b:315+spin,area:['rect',50,10],lead:5})
 for(let n=0;n<5;n++)s.hit({t:104.4+1.9*n,from:'斧',area:n?['d',6*n,6*n+6]:['c',6],lead:n?1.9:5,d:n?null:['沉重衝擊',99,'','即死級']})
 s.hit({t:106.4,kind:'spread',on:all,area:['c',5],lead:4,d:['百雷',44]})
 s.hit({t:106.3,kind:'spread',on:[N[0],N[1]].map((_,n)=>top[n+1]),area:['c',1.6],lead:1.2,stay:6,grace:1.1,color:'#2fd58c',stain:'#2fd58c'})
 const wings=[far[0],far[1],...(k===0?N:S)].map((p,n)=>n>1?p.map(x=>x*.98):p)
 s.art(106.3,123.4,()=>wings.map(p=>circle(px(p),4*unit,'#ffffff',2.6,'#dfe9ff',.42)).join(''))
 // Near players step into the ring that has just gone off. The far south pair waits one more.
 s.move(106.5,108,{[top[1]]:R(-7,-12.4),[top[2]]:R(7,-12.4),[dooms[0]]:R(-7.6,-1),[dooms[3]]:R(7.6,-1)})
 s.move(106.5,107.9,{[clean[0]]:R(-20,4.2),[clean[3]]:R(20,4.2)})
 s.move(108.25,109.9,{[clean[0]]:R(-12.4,3),[clean[3]]:R(12.4,3)})
 s.move(107,108,{[low[1]]:R(-8.6,15.6),[low[2]]:R(8.6,15.6)}).move(108.25,109.9,{[low[1]]:R(-5,8.4),[low[2]]:R(5,8.4)})
 s.foe('戰',{r:4,at:O,color:'#ff8a5c',from:109.5}).foe('法',{at:R(0,-9),color:'#ffb27a',from:109.5})
 // Doom 1 and 4 stay wide and take the circles.
 const y=k===0?1:-1
 s.move(110.2,113.2,{[dooms[0]]:R(-7.4,0),[dooms[3]]:R(7.4,0),[dooms[1]]:R(-3.2,-3.6*y),[dooms[2]]:R(3.2,-3.6*y),...places(clean,[-5.4,-1.8,1.8,5.4].map(x=>R(x,4.8*y)))})
 const shapes={[dooms[0]]:'○',[dooms[3]]:'○',[clean[0]]:'×',[clean[2]]:'×',[dooms[1]]:k===0?'△':'□',[dooms[2]]:k===0?'□':'△'}
 shapes[clean[1]]='△';shapes[clean[3]]='□'
 for(const i of all)s.mark(113.6,121.4,i,shapes[i])
 // A clean partner stands across from the doomed one with the same shape.
 const angle={[dooms[0]]:270,[dooms[3]]:90,[clean[0]]:0,[clean[2]]:180,[dooms[1]]:k===0?315:225,[dooms[2]]:k===0?45:135}
 const partner=i=>[dooms[1],dooms[2]].find(d=>shapes[d]===shapes[i])
 for(const i of [clean[1],clean[3]])angle[i]=(angle[partner(i)]+180)%360
 const at=(i,r)=>pol(angle[i]+spin,r)
 s.move(114.2,116.6,all.map(i=>at(i,3.4)))
 const pairs=[[dooms[0],dooms[3]],[clean[0],clean[2]],[clean[1],partner(clean[1])],[clean[3],partner(clean[3])]]
 pairs.forEach(([a,b])=>s.link(115.4,119.95,a,b,'chain'))
 s.hit({t:119.5,kind:'push',from:'戰',lead:4}).hit({t:119.5,kind:'gaze',from:['主','眼'],lead:6})
 s.move(119.5,120.1,all.map(i=>at(i,19)),true)
 s.move(120.2,120.7,all.map(i=>at(i,20)))
 s.hit({t:121.4,kind:'spread',on:all,area:['c',10],lead:1.8,d:['天火',45]})
 s.move(121.5,122.4,{[dooms[1]]:wings[2],[dooms[2]]:wings[3]})
 s.pill(96.2,122.6,'死亡宣告 '+dooms.map(i=>roles[i]).join(' '),2976,'violet').pill(113.6,119.5,'○ 死宣　× 無職',0,'sky').pill(111.5,119.5,'背對騎神與龍眼',0,'red')
 s.say(85.2,89.2,'團減').say(92.6,96.2,'面向戰士排一列').say(96.3,106.3,'死宣與無職各去四個位置').say(106.4,110,'離開旋風，進場中').say(110,113.6,'兩側死宣站遠一點').say(113.7,119.5,'照圖形圍好').say(120.1,121.4,'拉斷鎖鏈').say(121.5,123.7,'死宣踩白圈')
 return s
}
scenes.meteors=k=>{
 const lb=k===1?180:0,spots=seq(8).map(n=>45*n),left=k===1?315:225,right=k===1?45:135
 const team=[[0,lb+180,11],[1,lb+180,12.6],[4,270,10.6],[5,90,10.6],[6,right,11],[2,left,11],[3,right,12.6],[7,lb,3]]
 const s=script(asLeft)
 spots.forEach(a=>{
  // The limit break covers three circles, the rest fall one after another.
  const near=angleGap(a,lb)<=45,order=[90,270,right,left,lb+180].map(x=>x%360)
  s.foe('隕'+a,{label:'隕',at:pol(a,15),color:'#ff9a3d',from:123.8,to:near?129.5:131+1.6*order.indexOf(a)})
 })
 const mage=7
 s.move(124,131,Object.fromEntries(team.map(([i,a,r])=>[i,pol(a,r)])))
 s.move(131,133.4,{4:pol(left,10),5:pol(right,10)}).move(134.6,137.4,{4:pol(lb+180,11),5:pol(lb+180,11),6:pol(lb+180,10),2:pol(lb+180,9)})
 s.art(127.2,129.5,now=>g(px(pol(lb,15)),circle(O,8*unit*Math.min(1,(now-127.2)/1.2),'#ffd27a',3,'#ff8a3c',.4)))
 s.hit({t:139.4,kind:'raid',quiet:true,lead:0});s.hits.pop()
 thordan(s,{at:O,from:141}).aim('王',-1e9,'0')
 s.move(139.8,143.4,crowd([0,4.6],{0:[0,-6.4]}))
 heelPart(s,149.1,159.3,[162.4,164,165.6])
 s.pill(123.7,139.4,'流星魔紋 8 個',0,'red').pill(127,129.5,roles[mage]+' LB2',0,'yellow').pill(170.5,176.5,'壓到 3% 停手',0,'red')
 s.say(123.7,139.4,'隕石落下前全部打掉').say(170.5,176.5,'不要殺死他')
 return s
}
// Phase 6. Nidhogg holds the west edge, Hraesvelgr the east.
const nidAt=[-22,0],hraeAt=[22,0]
const nidStyle={label:'邪',r:19,color:'#b07bff'},hraeStyle={label:'聖',r:19,color:'#e8f4ff'}
const dragons=(s,a={},b={})=>s.foe('邪',{...nidStyle,at:nidAt,face:90,...a}).foe('聖',{...hraeStyle,at:hraeAt,face:270,...b})
const teamSpots=(up,down)=>all.map(i=>teamMT.includes(i)?up:down)
// Whoever holds the vow meets the next in line; everyone else keeps clear.
function passVow(s,go,t,holder,next,at,away){
 // By default the others stop nine yalms out on the side they come from. A
 // tank who is not part of it goes back to his own dragon.
 const clear=i=>{const p=placeAt(s,i,go),d=gapOf(p,at)||1;return plus(at,[(p[0]-at[0])/d*9,(p[1]-at[1])/d*9])}
 s.move(go,t-.4,Object.fromEntries(all.map(i=>[i,i===holder?plus(at,[-.7,0]):i===next?plus(at,[.7,0]):away?away(i):i<2?[i?7.4:-9,i?5.6:0]:clear(i)])))
 s.hit({t,kind:'stack',at,area:['c',5],lead:3.4,need:2,ids:[holder,next],color:'#c77bff',d:['滅殺的誓言',36,'','剛好兩人分攤']})
}
const vowPill=(s,from,to,holder,next)=>s.mark(from,to,holder,2896).pill(from,to,'毒 '+roles[holder]+' → '+roles[next],2896,'violet')
const vowPath=k=>k===1?[7,0,1,4,5]:[7,0,1,4,6]
const breathPose=(s,t,ends)=>{
 s.hit({t:t-.1,at:O,area:['d',20,35],lead:6.6,color:'#bfe6ff',d:['暴雪環',99,'','即死級']})
}
// Tank half of a breath: both mouths lit is a shared hit, one lit is a solo.
function breathTanks(s,t,both,lit,solo){
 if(both){
  s.move(t-6.8,t-3,{0:[-.8,-2.2],1:[.8,-2.2]})
  s.hit({t,kind:'stack',at:[0,-2.2],area:['c',6],lead:5,need:2,ids:[0,1],color:'#ff4d5e',d:['神聖吐息・黑暗吐息',95,'T','兩人分攤後每人']})
 }else{
  const target=lit==='邪'?1:0
  s.move(t-6.8,t-3,{0:solo[0],1:solo[1]})
  s.hit({t,kind:'bust',on:target,area:['c',15],lead:5,ids:[target],ok:[target],d:['交錯吐息',170,'T','沒發光那隻的坦克']})
  s.hit({t,from:lit,b:lit==='邪'?90:270,area:['cone',30,50],lead:5,color:lit==='邪'?'#b07bff':'#e8f4ff',d:[lit==='邪'?'黑暗吐息':'神聖吐息',99,'','正面扇形，即死級']})
 }
 s.pill(t-7,t,both?'兩隻發光　場中分攤':lit+'龍發光　'+roles[lit==='邪'?1:0]+' 單吃',0,'red')
}
scenes.breath1=(k,v)=>{
 const s=script(all.map(i=>teamMT.includes(i)?[-5,0]:[5,0]))
 dragons(s,{from:17},{from:17})
 // [stays, moves] for the middle, lower left and lower right.
 const pairs=k===2?[[7,6],[2,4],[3,5]]:k===0?[[4,5],[2,6],[7,3]]:[[4,5],[2,6],[3,7]]
 const spots=[[0,7.8],[-5.9,17.2],[5.9,17.2]],step=[[0,2.4],[-.6,-2.8],[.6,-2.8]]
 const moverA=pairs[0][1],moverB=pairs[1][1]
 s.move(22,28,{...Object.fromEntries(pairs.flatMap(([a,b],n)=>[[a,spots[n]],[b,plus(spots[n],step[n])]])),0:[-6,-9],1:[6,-9]})
 const fire=[pairs[1][0],moverB,pairs[2][0]],ice=[pairs[0][0],moverA,pairs[2][1]]
 fire.forEach(i=>s.link(28.7,35.8,'邪',i,'fire'));ice.forEach(i=>s.link(28.7,35.8,'聖',i,'blue'))
 // Two pairs share one colour: their movers trade.
 s.move(30.4,32.8,{[moverA]:spots[1],[moverB]:spots[0]}).move(31.4,32.4,{[pairs[2][1]]:spots[2]})
 breathTanks(s,35.8,!v,'邪',[[-10,-12.8],[10.6,-12.8]])
 breathPose(s,35.8)
 s.hit({t:35.8,kind:'spread',from:'邪',toward:fire,area:['cone',20,60],lead:4.6,need:2,color:'#ff7a45',d:['烈焰吐息',58,'','越近越痛，被冰打中才會抵銷']})
 s.hit({t:35.8,kind:'spread',from:'聖',toward:ice,area:['cone',20,60],lead:4.6,need:2,color:'#5b9dff',d:['冰寒吐息',58,'','越近越痛，被火打中才會抵銷']})
 s.pill(28.7,35.8,'一冰一火疊好',0,'sky')
 s.say(17.3,28.6,'MT 組打邪龍，ST 組打聖龍').say(28.7,30.4,'看隊友的線是不是同色').say(30.4,33,roles[moverA]+' 和 '+roles[moverB]+' 交換').say(33,35.8,'站穩，別擋到別組')
 return s
}
scenes.akhafah=k=>{
 const pairs=k===2?[[7,6],[2,4],[3,5]]:k===0?[[4,5],[2,6],[7,3]]:[[4,5],[2,6],[3,7]],spots=[[0,7.8],[-5.9,17.2],[5.9,17.2]]
 const s=script(all.map(i=>i<2?[i?.8:-.8,-2.2]:spots[pairs.findIndex(p=>p.includes(i))]))
 dragons(s)
 const vow=vowPath(k)
 s.move(36.5,41,{2:[-1.6,1.4],3:[1.6,1.4],4:[-9,-9],5:[9,-9],6:[-10,9],7:[10,9]})
 s.hit({t:43,kind:'spread',on:vow[0],area:['c',5],lead:2.6,color:'#c77bff',d:['滅殺的誓言',30,'','之後每 3 秒 3000，補量大減']})
 vowPill(s,43,55,vow[0],vow[1])
 s.move(43.6,47,teamSpots([0,-6],[0,6]))
 s.hit({t:54.5,kind:'stack',on:[2,3],area:['c',4],lead:6,need:4,d:['無盡輪迴',68,'','四人分攤後每人']})
 s.pill(46.3,54.5,'兩龍血量差 3% 以內',0,'yellow')
 s.say(36.4,43,'輸出離開場中，各自散開').say(43.4,46.2,'記住下一棒').say(46.3,54.5,'MT 組北、ST 組南分攤')
 return s
}
// Tanks take the two plumes, the far pair or the near pair.
const plumes=(s,t)=>[0,1].forEach(i=>s.hit({t,kind:'bust',on:i,area:['c',10],lead:5,ids:[i],ok:[i],color:'#8fe0ff',d:i?null:['神聖之羽',105,'T','雙坦各一發']}))
const wingHit=(s,t,north)=>s.hit({t,from:[[22,north?-11:11]],b:270,area:['rect',50,22],lead:6,color:'#bfe6ff',d:['神聖之翼',99,'','即死級']})
scenes.wings1=(k,v)=>{
 const s=script(teamSpots([0,-6],[0,6])),vow=vowPath(k)
 dragons(s,{to:58.3})
 s.foe('邪外',{...nidStyle,r:0,label:'邪',at:[11,-23],face:180,from:59.8,to:69.2,nose:true})
 s.foe('邪2',{...nidStyle,at:nidAt,face:90,from:71.9})
 // The north-west quarter is safe here.
 const edge=-15.6,middle=-3.6,far=!v,x=far?-19.6:-2.4
 const mt=k===1?middle:edge,st=k===1?edge:middle
 s.move(61.5,65.6,{...Object.fromEntries(all.slice(2).map(i=>[i,far?[-4.4,-9.6]:[-19.2,-9.6]])),0:[x,mt],1:[x,st]})
 wingHit(s,68.2,false)
 s.hit({t:68.5,from:'邪外',b:180,area:['rect',80,22],lead:6,color:'#c77bff',d:['邪炎俯衝',99,'','即死級']})
 plumes(s,68.3)
 vowPill(s,55,77,vow[0],vow[1])
 passVow(s,69,77,vow[0],vow[1],O)
 s.pill(59.9,68.4,far?'抬頭　坦克遠、人群近':'低頭　坦克近、人群遠',0,'yellow')
 s.say(55,59.8,'先集火聖龍').say(59.9,68.5,'找四分之一安全區').say(69,77,'帶毒的人和 MT 到場中')
 return s
}
scenes.wroth=(k,v)=>{
 const s=script(asLeft),vow=vowPath(k)
 dragons(s,{},{to:83.3})
 s.foe('聖外',{...hraeStyle,r:0,at:[11,-23],face:180,from:84.6,to:93.8,nose:true}).foe('聖2',{...hraeStyle,at:hraeAt,face:270,from:99.1})
 const violet=[0,5,6,2],white=[1,7],plain=[4,3]
 s.mark(82.6,107.1,violet,2758).mark(82.6,107.1,white,2759)
 if(k){violet.forEach((i,n)=>s.mark(86.4,107.1,i,'sign-a'+(n+1)));white.forEach((i,n)=>s.mark(86.4,107.1,i,'sign-b'+(n+1)));plain.forEach((i,n)=>s.mark(86.4,107.1,i,'sign-s'+(n+1)))}
 vowPill(s,77.8,111,vow[1],vow[2])
 // Three sets of orbs: the middle, a corner, then the corner across from it.
 const orbs=[[0,0,86.6,96.6],[12.2,-12.2,88.9,98.6],[-12.2,12.2,92,101.6]]
 orbs.forEach(([x,y,from,t],n)=>{
  const at=[[-5.8,-5.8],[5.8,0],[0,5.8]].map(p=>[x+p[0],y+p[1]])
  s.art(from,t,now=>at.map(p=>g(px(p),circle(O,11+1.2*Math.sin(now*5+n),'#ffb27a',1.6,'#c42030',.92)+circle([-3,-3.4],3.2,'none',0,'#ffd9c0',.8)+txt([0,.5],n+1,'#fff',12))).join(''))
  s.hit({t,at,area:['cross',60,6],lead:n?2:3,d:n?null:['烈焰十字爆',99,'','三組依序爆炸']})
 })
 s.move(84.6,88.4,crowd([-15,0])).move(89.2,92.4,crowd([-19.4,18.6]))
 s.hit({t:93.3,from:'聖外',b:180,area:['rect',80,22],lead:6,color:'#e8f4ff',d:['聖力俯衝',99,'','即死級']})
 const path=[[-19.4,18.6],[-14.6,14.7],[-9.4,11.4],[-.2,10.2]],when=[93.2,94.9,96.5,98.1]
 path.forEach((p,n)=>{
  if(n)s.move(when[n-1]+(n===3?.12:.05),when[n]-.02,crowd(p))
  s.hit({t:when[n],kind:'stack',at:p,area:['c',6],lead:n?1.5:5,need:8,ids:all,stay:14,grace:n===3?1.6:1.55,stain:'#ff4a3a',d:n?null:['死亡輪迴',46,'','八人分攤後每人，共四次']})
 })
 s.move(98.4,100.6,crowd(O))
 const y=v?-14:0,z=v?3.2:2.9,put={}
 const line=k===0?{pairs:[-19.4,-11],solo:[-2,4,10,16.4]}:{pairs:[18.8,10.2],solo:[-19.4,-13,-6.6,-.4]}
 white.forEach((i,n)=>{const m=k===0?n:n;put[i]=[line.pairs[m]-.6,y];put[plain[m]]=[line.pairs[m]+.6,y]})
 violet.forEach((i,n)=>put[i]=[line.solo[n],y+(n%2?z:-z)])
 s.move(101.75,105.6,put)
 const wing=v?'燃燒之尾':'燃燒之翼'
 if(v)s.hit({t:106.2,from:[[-25,0]],b:90,area:['rect',60,16],lead:5.6,d:[wing,99,'','即死級']})
 else s.hit({t:106.2,from:[[-25,-14.6],[-25,14.6]],b:90,area:['rect',60,21],lead:5.6,d:[wing,99,'','即死級']})
 s.hit({t:107.1,kind:'spread',on:violet,area:['c',5],lead:4,color:'#c77bff',d:['復仇之炎',52,'','打到別人會擊飛並降低傷害']})
 s.hit({t:107.1,kind:'stack',on:white,area:['c',4],lead:4,need:2,ids:[...white,...plain],d:['同歸於盡之炎',52,'','兩人分攤後每人']})
 passVow(s,107.2,111,vow[1],vow[2],O,i=>v||Math.abs(put[i][0])>7.6?null:[put[i][0],-8.4])
 s.pill(82.6,107.1,'紫：分散　白＋無：分攤',2758,'red')
 s.say(77.8,87.5,'看自己的減益').say(87.5,93.2,'去離第二組火球最遠的角落').say(93.2,98.1,'沿場邊跑四次分攤').say(98.2,101.7,'回場中，等第三組火球').say(101.7,107.1,v?'中間危險，去沒火圈那側':'兩側危險，站中線').say(107.2,111,'MT 傳給 ST')
 return s
}
scenes.wings2=(k,v)=>{
 const s=script(asLeft),vow=vowPath(k)
 dragons(s)
 vowPill(s,111.8,145.1,vow[2],vow[3])
 s.move(112.2,115.6,teamSpots([0,-6],[0,6]))
 s.hit({t:123.6,kind:'stack',on:[2,3],area:['c',4],lead:6,need:4,d:['無盡輪迴',68,'','四人分攤後每人']})
 const y=v?-14.4:2.1,outerX=v?19.4:-19.4,innerX=v?6:-6,party=v?-14:17.6
 const mt=k===1?innerX:outerX,st=k===1?outerX:innerX
 s.move(129.8,134.4,{...Object.fromEntries(all.slice(2).map(i=>[i,[party,y]])),0:[k===0&&v?innerX:mt,y],1:[k===0&&v?outerX:st,y]})
 wingHit(s,136.3,!v)
 if(v)s.hit({t:136.3,from:[[-25,0]],b:90,area:['rect',60,16],lead:5.6,d:['燃燒之尾',99,'','即死級']})
 else s.hit({t:136.3,from:[[-25,-14.6],[-25,14.6]],b:90,area:['rect',60,21],lead:5.6,d:['燃燒之翼',99,'','即死級']})
 plumes(s,136.4)
 passVow(s,137.2,145.1,vow[2],vow[3],O)
 s.pill(115.4,123.6,'兩龍血量差 3% 以內',0,'yellow').pill(127.9,136.4,v?'低頭　坦克近　＋　燃燒之尾':'抬頭　坦克遠　＋　燃燒之翼',0,'yellow')
 s.say(111.8,123.6,'MT 組北、ST 組南分攤').say(127.9,136.4,v?'離開中線八米以上':'貼近中線的安全半邊').say(137,145.1,'ST 傳給 '+roles[vow[3]])
 return s
}
const breathSpots=k=>k===2?{4:[-13.4,-11.4],5:[-8.4,-17.9],2:[0,-19.2],3:[8.4,-17.9],7:[13.4,-11.4],6:[0,18.8]}:
 Object.fromEntries([[2,[0,-19.3]],[k?6:7,[8.4,-17.8]],[k?4:5,[4,-8.8]],[k?5:4,[-4,8.8]],[k?7:6,[-8.4,17.8]],[3,[0,19.3]]])
const chilled=k=>k===2?[4,5,2]:k===1?[3,6,5]:[3,7,4]
scenes.breath2=(k,v)=>{
 const vow=vowPath(k),s=script(asLeft)
 dragons(s)
 vowPill(s,145.8,161.2,vow[3],vow[4])
 const ice=chilled(k),fire=all.slice(2).filter(i=>!ice.includes(i))
 s.move(146.2,150.2,breathSpots(k))
 fire.forEach(i=>s.link(148.9,155.9,'邪',i,'fire'));ice.forEach(i=>s.link(148.9,155.9,'聖',i,'blue'))
 breathTanks(s,155.9,!v,'聖',k===2?[[-13.4,11.6],[13.4,11.6]]:[[-14.8,-13],[14.8,13]])
 breathPose(s,155.9)
 s.hit({t:155.9,kind:'spread',from:'邪',toward:fire,area:['cone',20,60],lead:4.6,color:'#ff7a45',d:['烈焰吐息',58,'','每人只吃自己的線']})
 s.hit({t:155.9,kind:'spread',from:'聖',toward:ice,area:['cone',20,60],lead:4.6,color:'#5b9dff',d:['冰寒吐息',58]})
 s.mark(155.9,161.2,fire,2898).mark(155.9,161.2,ice,2899)
 s.team(156.4,161,all.slice(2),[0,-14]).move(156.4,161,{0:[-4.5,-14],1:[4.5,-14]})
 s.say(145.8,150.4,'去自己的固定位置').say(150.4,155.9,'線不能互相蓋到').say(156,161.2,'記住顏色，往北側移動')
 return s
}
scenes.cauterize=(k,v)=>{
 const s=script(crowd([0,-14],{0:[-4.5,-14],1:[4.5,-14]})),vow=vowPath(k)
 dragons(s,{to:161.2},{to:161.2})
 const ice=chilled(k),fire=all.slice(2).filter(i=>!ice.includes(i)),side=v?1:-1
 s.foe('邪外',{...nidStyle,r:0,at:[11*side,-23],face:180,from:162.4,to:169,nose:true}).foe('聖外',{...hraeStyle,r:0,at:[-11*side,-23],face:180,from:162.4,to:169,nose:true})
 s.mark(161.2,167.9,fire,2898).mark(161.2,167.9,ice,2899).mark(167.9,168.5,fire,960).mark(167.9,168.5,ice,2658)
 vowPill(s,161.2,179.1,vow[3],vow[4])
 const west=side<0?[0]:[1],back=(ids,x)=>Object.fromEntries(ids.map((i,n)=>[i,[x+[-2.6,2.6,0][n],n===2?-10.4:-13]]))
 s.move(163.2,166,{0:[-11,-19.6],1:[11,-19.6],...back(ice,11*side),...back(fire,-11*side)})
 const nidTank=side<0?0:1
 s.hit({t:168.4,kind:'stack',from:'邪外',b:180,area:['rect',80,22],lead:5,need:4,ids:[nidTank,...ice],color:'#ff7a45',d:['邪炎俯衝',95,'','最前面的人傷害最高']})
 s.hit({t:168.4,kind:'stack',from:'聖外',b:180,area:['rect',80,22],lead:5,need:4,ids:[1-nidTank,...fire],color:'#8fc8ff',d:['聖力俯衝',95]})
 s.move(169.2,172.6,crowd([0,-20]))
 s.hit({t:175.4,kind:'near',at:[O,[0,19]],area:['c',20],lead:5,d:['空降',60,'','離落地點越近越痛']})
 s.foe('邪3',{...nidStyle,at:O,face:0,from:175.2}).foe('聖3',{...hraeStyle,at:[0,19],face:0,from:175.2})
 const at=[0,-20],stay=[vow[3],vow[4]]
 s.move(175.7,178,Object.fromEntries(all.map(i=>[i,i===stay[0]?plus(at,[-.7,0]):i===stay[1]?plus(at,[.7,0]):[0,-11.5]])))
 s.hit({t:179.1,kind:'stack',at,area:['c',5],lead:3,need:2,ids:stay,color:'#c77bff',d:['滅殺的誓言',36,'','剛好兩人分攤']})
 s.pill(161.2,168.4,'冰 → 邪龍　火 → 聖龍',2898,'sky').pill(163.4,168.4,'雙坦無敵擋最前面',0,'red')
 s.say(161.2,168.4,'站到相反屬性那半場').say(168.9,175.4,'到北側場邊').say(175.7,179.1,roles[stay[0]]+' 傳給 '+roles[stay[1]]).say(179.8,201.8,'狂暴前擊破')
 return s
}
// Phase 7. The king holds the middle and looks at the tank in front. Each cast
// begins with that tank at A.
const edgeSpots=[pol(300,8),pol(60,8),pol(180,8)],farSpots=[pol(180,14),pol(300,14),pol(60,14)]
const king=(s,front=0,o={})=>s.foe('王',{label:'王',r:8,at:O,color:'#ffd68a',...o}).aim('王',-1e9,String(front))
const baitOrder=(k,n)=>[k?[4,5]:[2,3],k?[6,7]:[4,5],k?[2,3]:[6,7]][n]
const restSpot=k=>k===1?[0,12.4]:[0,11.4]
// The sword colour picks the ring; both land with the first explosion.
function ascalon(s,t,fire){
 s.hit({t,at:O,area:fire?['c',8]:['d',8,50],lead:5.4,color:fire?'#ff5a3c':'#59b8ff',d:[fire?'阿斯卡隆之焰':'阿斯卡隆之冰',99,'','即死級']})
 s.pill(t-6,t,fire?'紅劍　目標圈外':'藍劍　目標圈內',0,fire?'red':'sky')
}
// Two swings: the tank in front, the other tank, and the closest of the rest.
function trinity(s,k,t1,t2,ids,front,go=t1-4){
 const back=1-front,spots={[front]:[0,-9.4],[back]:k===1?[-7.6,0]:pol(52,9.4)}
 if(k===1)spots[front]=[0,-7.4]
 const others=all.slice(2),rest=restSpot(k)
 s.aim('王',go,String(front))
 s.move(go,t1-.25,{...spots,...Object.fromEntries(others.map(i=>[i,i===ids[0]?[0,-.6]:rest]))})
 s.move(t1+.25,t2-.6,{[ids[0]]:rest,[ids[1]]:[0,-.6]})
 ;[t1,t2].forEach((t,n)=>{
  s.hit({t,kind:'bust',on:front,area:['c',3],ids:[front],ok:[front],lead:2.4,color:'#9a6bff',d:n?null:['三劍一體',58,'T','前面坦克：暗耐性降低']})
  s.hit({t,kind:'bust',on:back,area:['c',3],ids:[back],ok:[back],lead:2.4,color:'#ffe9a0',d:n?null:['三劍一體',58,'T','另一名坦克：光耐性降低']})
  s.hit({t,kind:'bust',on:ids[n],area:['c',3],ids:[ids[n]],ok:[ids[n]],lead:2.4,color:'#ff8a5c',d:n?null:['三劍一體',56,'','最近的一人，每多一層多約 1.5 萬']})
 })
 s.pill(t1-4,t2,'接刀 '+roles[ids[0]]+' → '+roles[ids[1]],0,'yellow').say(t1-3.4,t1,roles[ids[0]]+' 進中央接刀').say(t1+.1,t2,roles[ids[0]]+' 退、'+roles[ids[1]]+' 進').say(t2+.1,t2+3,'雙坦換位')
}
// Each spot fires along its arrow and both sides of it, seven yalms a step.
function exaflare(s,k,t,fire,arrows,stay){
 const start=fire?[7.4,4.4]:[1.6,1.5]
 s.move(t-5.4,t-2,crowd(start))
 const heads=arrows.flatMap((d,n)=>[d,d-90,d+90].map(b=>[edgeSpots[n],b]))
 s.art(t-5.6,t,now=>heads.map(([p,b])=>g(px(p),`<g transform="rotate(${b})"><path d="M-15,-38 L0,-53 L15,-38" fill="none" stroke="#ffe2a0" stroke-width="5" opacity="${.6+.3*Math.sin(now*6)}"/></g>`)).join(''))
 for(let n=0;n<6;n++){
  const at=n?heads.map(([p,b])=>plus(p,pol(b,7*n))).filter(p=>Math.hypot(...p)<27):edgeSpots
  if(at.length)s.hit({t:t+1.9*n,at,area:['c',6],lead:n?1.7:6,color:'#ffb14d',d:n?null:['百京火光劍',99,'','一路往外炸六次']})
 }
 ascalon(s,t+.2,fire)
 s.move(t+.3,t+1.75,crowd([0,8.2]))
 if(!stay)s.move(t+2.05,t+3.6,crowd([0,13.8]))
 s.say(t-7,t,'看劍色，靠在後方地火旁').say(t+.1,t+1.9,'進後方地火中心').say(t+1.95,t+5,stay?'兩側直向，原地不動':'再往後退一步')
}
function akhEdge(s,k,t,count,fire){
 const last=t+1.1*count
 const out=fire?1.24:.74,put=n=>{const at={};[[2,4,6],[3,5,7],[0,1]].forEach((ids,m)=>ids.forEach((i,j)=>at[i]=plus(edgeSpots[m].map(x=>x*n),m<2?[(j-1)*1.2*(m?1:-1),j?-.5:.9]:[j?1:-1,0])));return at}
 s.move(t-5.7,t-1.6,put(out))
 for(let n=0;n<count;n++)edgeSpots.forEach((at,m)=>s.hit({t:t+1.1*n,kind:'tower',at,area:['c',4],lead:n?1:5.6,need:m<2?3:2,ids:[[2,4,6],[3,5,7],[0,1]][m],color:m<2?'#ff5a4d':'#59b8ff',d:n?null:m===0?['死亡輪迴劍',38,'','每下，三人分攤後每人']:m===2?['死亡輪迴劍',62,'T','每下，雙坦分攤後每人']:null}))
 ascalon(s,t+.1,fire)
 s.move(t+.2,t+1.6,put(.8))
 s.pill(t-.1,last,count+' 下連續分攤',0,'red').say(t-6,t,'H1 D1 D3 左前　H2 D2 D4 右前　雙坦背後').say(t+.1,last,'往內靠，別踏出塔')
}
// First blast, then clockwise or anticlockwise, always from across the ring.
function gigaflare(s,k,t,fire,first,clock){
 const order=[0,1,2].map(n=>farSpots[(first+n*(clock?1:2))%3]),turnWay=clock?1:-1
 const opposite=(p,r)=>{const d=Math.hypot(...p);return [-p[0]/d*r,-p[1]/d*r]}
 const one=opposite(order[0],fire?9.4:6.8)
 const two=k===1?plus(order[0].map(x=>x*.92),opposite(order[1],3)):opposite(order[1],11)
 const three=k===1?plus(order[0].map(x=>x*.92),opposite(order[2],3)):opposite(order[2],11)
 s.move(t-5.7,t-2.2,crowd(one))
 order.forEach((at,n)=>{
  s.hit({t:t+4*n,kind:'near',at,area:['c',19],lead:n?4:7,color:'#ff7a3c',d:n?null:['十億火光劍',62,'','每發，圈內直接倒下']})
  s.art(t-7+2*n,t+4*n,()=>g(px(at),circle(O,17,'#ffb14d',2.4,'#40160a',.8)+txt([0,7],n+1,'#ffe2a0',20)))
 })
 ascalon(s,t+.1,fire)
 s.move(t+.35,t+3.85,crowd(two)).move(t+4.15,t+7.7,crowd(three))
 s.pill(t-5,t+8,clock?'順時針爆炸':'逆時針爆炸',0,'red').say(t-7,t,'去 1 號的正對面').say(t+.1,t+4,'去 2 號的對面').say(t+4.1,t+8,'去 3 號的對面')
}
scenes.alt=k=>{
 // He appears north of the middle and only comes in once the raid damage is done.
 const s=script(crowd([0,9.6]))
 s.foe('左眼',{label:'眼',at:[10,0],color:'#ff7a5c',to:9}).foe('右眼',{label:'眼',at:[-10,0],color:'#7fb8ff',to:9})
 king(s,0,{from:9.4,at:[0,-12]}).aim('王',9.4,180).aim('王',18.4,'0').fly('王',18.6,20.4,O)
 s.hit({t:0,kind:'raid',d:['衝擊波',42,'','之後每跳約 1.4 萬']})
 // MT lets him come in, then runs through him to turn him to A.
 s.move(18.8,22.6,{1:pol(52,9.4)}).move(20.6,23.4,{0:[0,-9.4]})
 s.hit({t:15.8,kind:'raid',d:['異史終結',120,'','無減傷']})
 s.pill(0,9.8,'持續傷害　每跳約 1.4 萬',0,'red').pill(9.8,15.8,'護盾與團減全開',0,'yellow')
 s.say(0,9.8,'補滿，還不要上盾').say(9.8,15.8,'盾和團減全部疊上').say(16,24.8,'回滿，等騎龍神可以選取')
 return s
}
const inward=[135,225,0],straight=[90,180,180],oneSide=[135,180,45]
const settled=k=>crowd([0,9.6],{0:[0,-9.4],1:pol(52,9.4)})
const after=(k,ids,front)=>all.map(i=>i<2?(k===1?(i===front?[0,-7.4]:[-7.6,0]):(i===front?[0,-9.4]:pol(52,9.4))):i===ids[1]?[0,-.6]:restSpot(k))
scenes.exa7=(k,v)=>{
 const s=script(settled(k));king(s)
 exaflare(s,k,36,!v,v?straight:inward,k===2&&v)
 trinity(s,k,44.3,48.4,baitOrder(k,0),0,40.2)
 return s
}
scenes.akh7=(k,v)=>{
 const s=script(after(k,baitOrder(k,0),0));king(s)
 akhEdge(s,k,57,5,!v)
 trinity(s,k,68.9,73,baitOrder(k,1),1,63.4)
 return s
}
scenes.giga=(k,v)=>{
 const s=script(after(k,baitOrder(k,1),1));king(s,1)
 gigaflare(s,k,83.9,!v,0,!v)
 trinity(s,k,102,106,baitOrder(k,2),0,94)
 return s
}
scenes.round2=k=>{
 const s=script(after(k,baitOrder(k,2),0));king(s)
 exaflare(s,k,114.8,false,oneSide)
 trinity(s,k,122.9,126.9,baitOrder(k,0),1,118.9)
 akhEdge(s,k,135.6,6,true)
 trinity(s,k,148.6,152.7,baitOrder(k,1),0,143)
 gigaflare(s,k,163.6,true,1,false)
 trinity(s,k,181.9,186,baitOrder(k,2),1,173)
 s.pill(135.6,142.2,k===0?'TLB3':'團減全開',0,'yellow')
 return s
}
scenes.round3=k=>{
 const s=script(after(k,baitOrder(k,2),1));king(s,1)
 exaflare(s,k,194.8,true,straight)
 trinity(s,k,202.9,206.9,baitOrder(k,0),0,198.9)
 akhEdge(s,k,215.5,7,false)
 trinity(s,k,229.6,233.7,baitOrder(k,1),1,224)
 const one=[2,3,0],two=[6,7,1],near=pos=>pos.map(x=>x*.42)
 s.move(234.4,239,{...places(one,edgeSpots),...places(two,edgeSpots.map(near)),4:[-2.6,1.6],5:[2.6,1.6]})
 s.move(246.45,248.6,places(two,edgeSpots))
 ;[one,two].forEach((ids,n)=>edgeSpots.forEach((at,m)=>s.hit({t:[246.3,249.5][n],kind:'tower',at,area:['c',4],lead:n?2.6:5.6,need:1,ids:[ids[m]],d:n||m?null:['無盡頓悟劍',999,'','踩塔的人會倒下，沒人踩就全滅']})))
 s.down(246.3,one).down(249.5,two)
 s.pill(239.6,249.5,'狂暴　每座塔犧牲一人',0,'red')
 s.say(234.4,246.3,'H1 左前　H2 右前　MT 背後').say(246.4,249.5,'D3 左前　D4 右前　ST 背後').say(249.6,252.6,'第三組不踩，打到最後')
 return s
}
// Auto-attacks on the phase clock: foe, name, damage, who takes it, when. The
// times and the unmitigated damage are medians of public kills. The king's
// autos in phase 7 are Trinity, which the scripts of that phase hold.
const autoAttacks={
 1:[['騎','騎士普攻',16,k=>k?1:0,[4.4,11.4,14.5,31.8,34.9,78.5,81.5,84.6,88.6,96.6,105.7,108.7,115.7]],
    ['戰','戰士普攻',26,k=>k?0:1,[4.4,7.5,10.5,13.5,16.6,27.5,30.5,33.7,36.8,63.3,66.4,69.4,72.4,75.5,78.5,81.5,89.6,92.6,95.7,98.7,106.8,109.8,112.8,115.8,118.8]]],
 2:[['王','騎神普攻',32,(k,t)=>t>60&&!k?1:0,[-4.3,-1.2,66.4]]],
 3:[['邪','邪龍普攻',31,()=>0,[7.9,11,14.2,63.5,66.6,90.1,93.2,96.4,99.5,102.6]]],
 4:[['藍','龍眼普攻',17,()=>0,[.8,11.2,14.4,17.5,20.6,23.8,26.9,37.4,40.5,43.6,46.8,49.9]],
    ['紅','龍眼普攻',17,()=>1,[.8,11.2,14.4,17.5,20.6,23.8,26.9,37.4,40.5,43.6,46.8,49.9]]],
 5:[['王','騎神普攻',32,()=>0,[15.1,18.2,66.4,149.9]]],
 6:[['邪','邪龍普攻',18,()=>0,[23.2,26.3,39.6,74.6,77.7,109.8,113,141.5,144.6,147.7,159.9]],
    ['聖','聖龍普攻',18,()=>1,[23.2,26.3,39.6,42.7,74.6,77.7,80.8,100.6,103.7,106.8,109.8,113,141.5,144.6,147.7,159.9]]]
}
const dragonReach=24.6
// Those between the end of the last mechanic and the end of this one.
function addAutos(s,id,k,since){
 const it=data.find(a=>a.id===id),end=timing[id].at(-1)[1]
 for(const [foe,name,amount,who,times] of autoAttacks[it.p]||[])for(const t of times)if(t>=since&&t<end){
  // A foe that left and came back has another key. In phase 6 a debuff may keep
  // a tank out of reach, and then the dragon waits.
  const i=who(k,t),from=Object.values(s.foes).find(f=>f.label===foe&&f.r&&t>=f.from&&t<f.to)
  if(!from||it.p===6&&gapOf(foeAt(s,from.key,t).at,placeAt(s,i,t))>dragonReach)continue
  s.hit({t,kind:'auto',from:from.key,ids:[i],lead:0,color:from.color,d:[name,amount,'T','每刀']})
 }
}
