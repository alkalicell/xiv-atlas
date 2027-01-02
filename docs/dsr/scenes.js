// A status that counts down in the game: its icon, and the seconds the game puts
// on it. `end` is for one that is taken off early. Every mechanic it reaches into
// has the same line, so `t` may lie before the mechanic. The seconds are those of
// public kills, see POSITIONS.md. What has no countdown there uses `mark` alone.
const lasting=(s,t,seconds,ids,status,end=t+seconds)=>s.mark(t,end,ids,status).timer(t,seconds,ids,status)
// Top right of the map: a debuff, a mark or a line that somebody has to deal with, from
// the moment it is there until it is dealt with. Three or more are counted, not named.
const named=ids=>ids.length===8?'全員':ids.length>2?ids.length+' 人':ids.map(i=>roles[i]).join(' ')
const notice=(s,from,to,what,ids,status=0,style='')=>s.pill(from,to,what+'　'+named(ids),status,style)
// Pixel art for what the bosses wear and hold, in the style of the home page. Shapes
// with many angles or frames are painted cell by cell, the rest is written out in rows.
// Every picture is made once, so a frame only picks one. Angles run clockwise from up.
const pixelShape=(w,h,f)=>seq(h).map(y=>seq(w).map(x=>f(x-(w-1)/2,y-(h-1)/2)||'.').join(''))
const halves=rows=>rows.map(r=>r+[...r].reverse().join('').slice(1))
const beat=(now,rate,count)=>((Math.floor(now*rate+1e-6)%count)+count)%count
// How far along and beside a ray from a point a cell lies.
const along=(x,y,angle,ox=0,oy=0)=>{const a=angle*Math.PI/180,u=x-ox,v=y-oy;return [u*Math.sin(a)-v*Math.cos(a),u*Math.cos(a)+v*Math.sin(a)]}
const ballRows=(r,inside)=>pixelShape(2*Math.ceil(r)+1,2*Math.ceil(r)+1,(x,y)=>{
 const d=Math.hypot(x,y),low=(x+y)/r
 if(d>r)return
 if(Math.hypot(x+r*.36,y+r*.36)<Math.max(.8,r*.22))return 'W'
 if(d<r-1&&inside&&inside(x/r,y/r,r))return 'I'
 return low<-.55?'L':low<.5?'M':'D'
})
// The eye of the king and of the dragon: dark red slit, white point, pink and violet rays.
const eyeFrames=seq(3).map(n=>pixelShape(33,25,(x,y)=>{
 const X=Math.abs(x),lid=5.6*(1-Math.pow(X/11.6,1.7))
 if(X<11.6&&Math.abs(y)<lid+.45){
  if(Math.hypot(x,y)<1.6)return 'W'
  if(Math.hypot(x,y)<2.6)return 'P'
  const inner=4*(1-Math.pow(X/8.6,1.6))
  return X<8.6&&Math.abs(y)<inner?(y<-1?'R':'r'):X<10&&Math.abs(y)<lid-.9?'K':'E'
 }
 for(let m=0;m<12;m++){
  const a=m*30+(m%2?4:-6),[t,s]=along(x,y,a),long=[11.5,9.6,13.5][(m+n)%3]+(Math.abs(Math.sin(a*Math.PI/180))>.8?3:0)
  if(t>5&&t<long&&Math.abs(s)<(t>long-3?.5:.95))return m%2?'V':'Q'
 }
}))
const eyePalette={W:'#ffffff',P:'#ffb0bc',R:'#c3122b',r:'#7c0a1c',K:'#16020a',E:'#ff3350',V:'#9a6bff',Q:'#ff5cae'}
// Glass balls in three sizes, yellow with dark gold clouds or blue with white lightning.
const orbSizes=[3.4,5.1,6.8]
const orbRows={
 yellow:orbSizes.map(r=>seq(2).map(n=>ballRows(r,(u,v)=>Math.sin(5.2*u+1.2*n)+Math.cos(5.6*v-2*u+.7*n)>.95))),
 blue:orbSizes.map(r=>seq(3).map(n=>ballRows(r,(u,v,R)=>[0,120,240].some(a=>{const q=(a+n*40)*Math.PI/180,p=(l,b)=>[l*Math.sin(q)+b*Math.cos(q),-l*Math.cos(q)+b*Math.sin(q)];return offLine(u,v,[p(0,0),p(.35,.2),p(.5,-.14),p(.9,.1)])<.62/R}))))
}
const orbPalette={yellow:{W:'#ffffff',L:'#fff0a0',M:'#f0bd2c',D:'#b57b14',I:'#8a5a08'},blue:{W:'#ffffff',L:'#7fc4ff',M:'#2a5fe0',D:'#152f94',I:'#e6f6ff'}}
// A lit mouth: pink red fire that rises, or a white blue ball in violet sparks.
const redFrames=seq(4).map(n=>pixelShape(19,25,(x,y)=>{
 const base=8,q=n*Math.PI/2
 const in_=(cx,h,w,m)=>{const u=(base-y)/h;return u>=0&&u<=1&&Math.abs(x-cx-1.3*Math.sin(q+m+u*3)*u)<w*Math.pow(1-u,.6)}
 const d=Math.hypot(x,y-5.5)
 if(d<2.2)return 'W'
 if(d<3.9||in_(0,10+Math.sin(q),2.1,1))return 'L'
 if(d<5.4||in_(-3,13+Math.sin(q+1),2.4,0)||in_(2.6,15+Math.sin(q+2),2.5,2))return 'M'
 if(d<6.8||in_(-6,13+2*Math.sin(q+3),2.2,1)||in_(0,19+1.5*Math.sin(q),2.9,3)||in_(5.6,15+2*Math.sin(q+4),2.3,2))return 'D'
}))
const redPalette={W:'#fff3f5',L:'#ffb3c2',M:'#ff4a75',D:'#c8103c'}
const whiteFrames=seq(3).map(n=>pixelShape(27,27,(x,y)=>{
 const d=Math.hypot(x,y)
 if(d<4)return 'W'
 if(d<6)return 'L'
 if(d<7.3)return 'B'
 for(let m=0;m<6;m++){const p=(b,r)=>{const a=(m*60+n*22+b)*Math.PI/180;return [r*Math.sin(a),-r*Math.cos(a)]};if(offLine(x,y,[p(0,6.5),p(16,8.6),p(-8,9.8),p(10,12.6)])<.62)return m%2?'V':'U'}
 if(d<8.3&&(Math.floor(Math.atan2(y,x)*6/Math.PI+n*2)&1))return 'V'
}))
const whitePalette={W:'#ffffff',L:'#c3dcff',B:'#7d9bff',V:'#b25cff',U:'#d59bff'}
// Hraesvelgr. One wing is wrapped in teal light and sheds motes, the other stays dark.
// All three are drawn looking up, the wing is the right one. It leans forward, because
// the dragon stands at the edge of the map and whatever is behind him is cut off.
const wingFrames=seq(3).map(n=>pixelShape(41,37,(x,y)=>{
 const ox=-19,oy=11
 for(const [a,long,wide] of [[34,24,2.9],[48,30,3.4],[61,35,3.7],[73,37,3.8],[85,35,3.6],[96,28,3]].reverse()){
  const [t,s]=along(x,y,a,ox,oy),bend=s-2.4*Math.sin(Math.min(1,t/long)*Math.PI)*.6,half=wide*Math.min(1,t/8+.25)*Math.sqrt(Math.max(0,1-Math.pow(t/long,4)))
  if(t>0&&t<long&&Math.abs(bend)<half)return Math.abs(bend)<.55&&t>4&&t<long-3?'V':bend>half-1.1?'D':bend<-half+1.2?'L':'M'
 }
 const [t]=along(x,y,90,ox,oy),d=Math.hypot(x-ox-18,(y-oy+9)*1.15)
 if(t>3&&d<22&&y<oy+6&&roughly(Math.round(x)*12.9+Math.round(y)*78.2+n*37.7)>.94)return 'N'
}))
const litPalette={L:'#a8fff0',M:'#35d9c6',D:'#12958c',V:'#f1fffc',N:'#7dffe9'},darkPalette={L:'#6b7280',M:'#454b57',D:'#2b2f39',V:'#878f9e'}
const darkWing=wingFrames[0].map(r=>r.replace(/N/g,'.'))
const loweredRows=halves(['.........LM','........LMM','........KMM','.h.....LMMM','hH.....LMMM','hH....LMMMM','hHh...LMMMM','hHH..LMEEMM','.hHh.LMMEEM','.hHHLMMMMMM','..hHHMMMMMD','...hHHMMMDD','..LL.DMMMMM','.LMMDLMMMMD','.LMD.DMMMDD','......DMMMM','......LDDDD','......LMMMM','......LDDDD','......LMMMM','......LDDDD','.....LMMMMM','.....LDDDDD','.....LMMMMM','.....LDDDDD'])
const raisedRows=halves(['.W..W..W......','.W..W..W......','.WW.W.WW......','..WMMMW......L','..LMMMD.....LM','..LMMMD....LMM','...LMMD...LMMM','...LMMMD..LDDD','....LMMMDLMMMM','....LMMMMLDDDD','.....DMMMMMMMM','......DDMLDDDD','.........MMMMM','.........LDDDD'])
const dragonPalette={L:'#aab4c6',M:'#747e92',D:'#474f60',H:'#d6cfb8',h:'#8d8570',E:'#7ff6ff',K:'#12161f',W:'#eef3fb'}
// The king's sword: pillars of fire around him, or two fans of ice blades.
const pillarFrames=seq(4).map(n=>pixelShape(11,31,(x,y)=>{
 const u=(14-y)/29,q=n*Math.PI/2,mid=1.25*Math.sin(u*9-q),half=u>.72?3.3*(1-u)/.28:3.3-.5*Math.sin(u*14-q)
 if(y>13&&Math.abs(x)<5)return Math.abs(x)<3?'Y':'O'
 const d=Math.abs(x-mid)
 return u<0||u>1||d>half?'':d<half*.28&&u<.8?'W':d<half*.52?'Y':d<half*.78?'O':'R'
}))
const firePalette={W:'#fff7c4',Y:'#ffc83a',O:'#ff8420',R:'#d8300c'}
const iceRows=pixelShape(31,31,(x,y)=>{
 for(const [a,long,wide] of [[158,19,2.6],[140,24,3],[122,27,3.2],[105,27,3.1],[88,23,2.7]]){
  const [t,s]=along(x,y,a,-14,-9),half=wide*Math.min(t/(long*.35),(long-t)/(long*.5),1)
  if(t>0&&t<long&&Math.abs(s)<half)return s>half-.75&&half>1.2?'E':Math.abs(s)<.55?'W':s<0?'L':'M'
 }
})
const icePalette={W:'#ffffff',L:'#a9ecff',M:'#4fc0f2',E:'#1a5f9f'}
// One sword for the four directions and one for the corners between them.
const bladeRows=slant=>pixelShape(slant?25:9,slant?25:27,(x,y)=>{
 const [t,s]=slant?along(x,y,45,-11,11):[13-y,x],S=Math.abs(s),n=slant?1.05:1
 if(t<5)return t>-.5&&S<.75*n?'B':''
 if(t<7)return S<4.2?(s<0?'G':'g'):''
 return t<26.6&&S<(t>23.4?(26.6-t)*.55:1.75*n)?(s<-.6?'L':s<.6?'W':'S'):''
})
const swordShapes=[bladeRows(false),bladeRows(true)]
const swordPalette={rest:{W:'#c9cfdd',L:'#aeb6c8',S:'#6f7890',G:'#8a73b8',g:'#55437c',B:'#3a2c55'},told:{W:'#ffffff',L:'#f0dcff',S:'#c48bff',G:'#ffd35c',g:'#b57b22',B:'#5b4a78'}}
const gripRows=['.LMLM.','LMLMLM','LMLMLM','MMMMMD','.MMMD.','..MD..']
const gripPalette={L:'#cfc4e6',M:'#756a8f',D:'#443b5a'}
const heldSword=(p,angle,told,reach)=>{const n=((Math.round(angle/45)%8)+8)%8;return pixelArt(plus(p,pt(n*45,reach)).map(Math.round),swordShapes[n%2],swordPalette[told?'told':'rest'],{turn:(n-n%2)*45,outline:told?'#9a3fff':true})}
// The spear of the Fury, its point to the west, white light where it strikes.
const spearRows=['......LLL......................','...LLLWWWL..G..................','.LLWWWWWWWLGGG.................','LWWWWWWWWWSSGGGLLLLLLLLLLLLLLLL','.SSSSSSSSSDGGG.DDDDDDDDDDDDDDDD','...DDDSSSD..G..................','......DDD......................']
const spearPalette={W:'#ffffff',L:'#e3d6ff',S:'#b39be6',D:'#7a62b8',G:'#ffd35c'}
const strikeRows=seq(2).map(n=>pixelShape(9,9,(x,y)=>{const X=Math.abs(x),Y=Math.abs(y);return X+Y<2?'W':n?(X===Y&&X<4?'L':''):(X<1||Y<1)&&X+Y<5?'L':''}))
// A comet that has landed, and a rift in space.
const rockRows=['...LLLM...','..LLMMMMM.','.LLMMMDMMD','LLMMMDMMMD','LMMDMMMDDD','MMDMMMMMDD','MMMMMDMDDD','.MMDMMDDD.','..DDDDDD..']
const rockPalette={L:'#8d95a1',M:'#565d69',D:'#2e333c'}
const riftFrames=seq(2).map(n=>pixelShape(9,9,(x,y)=>{const d=Math.hypot(x,y),a=Math.atan2(y,x);return d>4.6?'':d>3.3?'P':d>2.2?(Math.floor(a*4/Math.PI+n+8)&1?'L':'V'):d<.8?'L':'K'}))
const riftPalette={P:'#b57bff',V:'#5b2f9e',L:'#ead6ff',K:'#0b0416'}
const riftArt=(p,now)=>pixelArt(px(p),riftFrames[beat(now,3,2)],riftPalette)
const emberRows=ballRows(3.9),emberPalette={W:'#fff0e0',L:'#ff9a72',M:'#d83038',D:'#8e1226'}
// From each eye a dark red stream winds to the man between them. Drawn for the left one.
const streamFrames=seq(4).map(n=>pixelShape(34,11,(x,y)=>{
 const u=(x+17)/34,swell=Math.sin(Math.PI*u),q=n*Math.PI/2,one=3*swell*Math.sin(u*7-q),two=3.2*swell*Math.sin(u*7-q+2.4)
 return Math.abs(y-one)<.6?'R':Math.abs(y-one)<1.7?'M':Math.abs(y-two)<.6?'M':Math.abs(y-two)<1.6?'K':''
}))
const streamPalette={R:'#a81c3c',M:'#64091f',K:'#25040d'}
// Passage of Arms: wings of light towards those behind him, in three steps of opening.
const armsRows=[.35,.7,1].map(open=>pixelShape(33,57,(x,y)=>{
 const ox=15
 for(const [count,long,wide,near] of [[7,15,1.9,true],[11,27,1.75,false]])for(let m=0;m<count;m++){
  const k=(m-(count-1)/2)/((count-1)/2),[t,s]=along(x,y,270+72*k*open,ox,0),L=long*(.84+.16*Math.abs(k)),half=wide*Math.min(1,t/(L*.55))*Math.sqrt(Math.max(0,1-Math.pow(t/L,5)))
  if(t>6&&t<L&&Math.abs(s)<half)return near?(Math.abs(s)<.6?'W':'L'):Math.abs(s)<.6?'L':s<0?'M':'D'
 }
}))
const armsPalette={W:'#ffffff',L:'#d6f1ff',M:'#8fc9ee',D:'#5b97c9'}
// Phase 1. The two knights and Charibert.
const at8=(...p)=>p
// The name of the skill next to a tank who is invulnerable, around these hits.
const immune=(s,who,first,last=first,[dx,dy]=[0,-30])=>s.art(first-3,last+.6,now=>{
 if(!partyAxis)return ''
 const [x,y]=drawnAt(s,who,now)
 return '<g data-invuln="'+who+'">'+tag([x+dx,y+dy],skillOf(who),gold)+'</g>'
},'over')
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
const showTears=(s,k,from,to=1e9,only)=>s.art(from,to,now=>tearsOf(k).filter((p,n)=>!only||only(n)).map(p=>riftArt(p,now)).join(''))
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
 s.aim('騎',17.8,String(victim)).aim('騎',taken,String(tied)).aim('騎',29.2,String(other))
 s.move(18.4,taken,{[tied]:[0,1.9]}).move(taken+.3,21.6,{[tied]:[0,-4.8]})
 // The bash knocks him off his feet for six seconds. The stack is done before
 // that, and the other tank goes north first.
 lasting(s,23.2,6,tied,3165)
 s.move(28.4,30.2,{[other]:bothNorth()[other]}).move(29.3,30.3,{[tied]:bothNorth()[tied]})
 s.hit({t:23.2,from:'戰',area:['d',6,40],lead:5,d:['無維空間',99,'','即死級']})
 // The knight charges at him, eight yalms wide.
 s.hit({t:23.2,kind:'bust',from:'騎',toward:tied,area:['rect',6.6,8],ids:[tied],lead:1.6,ok:[tied],d:['聖盾猛擊',40,'T','擊倒 6 秒']})
 for(let n=0;n<6;n++)s.hit({t:26.2+n*.46,kind:'bust',from:'騎',b:0,area:['cone',90,16],lead:n?.3:2.9,ok:[tied],quiet:n>0,d:n?null:['聖光劍舞',25,'T','連砍 6 次，每刀']})
 s.mark(23.3,28.2,2,'stack')
 s.hit({t:28.2,kind:'stack',on:2,area:['c',4],lead:4.9,need:7,ids:share,d:['蒼天熾焰',35,'','七人分攤後每人']})
 immune(s,tied,23.2,28.6)
 notice(s,17.8,taken,'連線',[victim],0,'yellow');notice(s,taken,23.2,'連線',[tied],0,'yellow');notice(s,23.3,28.2,'分攤點名',[2],0,'sky')
 s.say(17.8,20.2,'騎士隨機連一人，'+roles[tied]+' 從北側過去接走').say(20.2,23.2,roles[tied]+' 帶線回北側，其他人不動').say(23.2,28.4,roles[tied]+' 倒地吃扇形，其他人分攤').say(28.4,31,roles[other]+' 也去北側，兩王統一朝北').say(6,10,'全體攻擊')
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
 s.mark(38.5,44.8,one,'wave').mark(45.5,51.8,two,'wave')
 s.move(39.2,43.6,{...line(one,sides[0]),...Object.fromEntries(two.map(i=>[i,[0,4.5*back]]))})
 const beam=(t,ids,rest,dir)=>{
  s.hit({t,kind:'spread',from:O,toward:ids,area:['rect',34,8],lead:4.6,ok:ids,each:1,d:['多維空間斬（直線）',48]})
  s.hit({t,kind:'stack',from:O,b:dir,area:['cone',120,40],lead:4.6,need:4,ids:rest,d:['多維空間斬（扇形）',38,'','四人分攤後每人']})
 }
 beam(44.8,one,two,back>0?180:0)
 // Both shapes raise magic damage taken, just short of the second round.
 lasting(s,44.8,4,all,2941);lasting(s,51.8,4,all,2941)
 s.move(45.3,50,{...line(two,sides[1]),...Object.fromEntries(one.map(i=>[i,[0,-4.5*back]]))})
 beam(51.8,two,one,back>0?0:180)
 showTears(s,k,44.8,51.8,n=>k===2?n>3:n<4);showTears(s,k,51.8)
 // The marked four step back to Grinnaux on their own side, and nobody gathers
 // before Adelphel is back at the wall. Only then does everyone
 // run to the far side of Grinnaux from him.
 s.team(52.5,54.1,two,[0,4.5*back])
 s.foe('騎落',{...landed,label:'騎'}).team(55.2,56.9,all,acrossFromHim)
 notice(s,38.5,44.8,'第一批點名',one,0,'yellow');notice(s,45.5,51.8,'第二批點名',two,0,'yellow')
 s.say(38.5,44.8,k===2?'點名去南，其他人在北分攤':'點名去北，其他人在南分攤').say(45.5,51.8,k===2?'點名去北，其他人在南分攤':'點名去南，其他人在北分攤').say(52.2,54.6,'先回王身邊，等騎士出現在場邊').say(54.6,57,'騎士出現，到他的對側集合')
 return s
}
// Adelphel lands in the east, dashes north first, then crosses the room.
const dashStops=[[22,0],[0,-22],[0,22],[-22,0],[22,0]]
const dashTimes=[63,64,65.1,66.2]
const flareTimes=[65.3,65.7,66,66.5,66.8,67.1,67.5,67.8,68.6,68.9,69.3]
const flareSpots=()=>{
 const [a,b,c,d,e]=dashStops,f=7.5/22,scale=(p,n)=>[p[0]*n,p[1]*n]
 return [a,mid(a,b),b,scale(b,f),scale(c,f),c,mid(c,d),d,scale(d,f),scale(e,f),e]
}
const leafTip=[-12,-9]
const executed=[1.5,-11.3]
// Where the two knights are led after that: one tank past the middle to the
// south, the other to the south-east.
const dashEnd=k=>crowd([0,3],{[k?1:0]:[0,6],[k?0:1]:[4.45,4.45]})
scenes.dash=k=>{
 const s=script(crowd(acrossFromHim))
 s.foe('戰',{r:4,at:O,color:'#ff8a5c'}).foe('騎',landed)
 hold(s,k,'戰').aim('騎',-1e9,270)
 showTears(s,k,50)
 s.hit({t:59.8,kind:'push',from:O,lead:4,resist:true})
 s.hit({t:60.8,kind:'raid',d:['至聖',46]})
 dashTimes.forEach((t,n)=>{
  const [a,b]=[dashStops[n],dashStops[n+1]]
  s.fly('騎',t-.25,t,b).aim('騎',t-.9,bearing(a,b))
  s.hit({t,from:[a],b:bearing(a,b),area:['rect',gapOf(a,b),6],lead:1.1,d:['光芒劍',99,'','即死級']})
 })
 flareSpots().forEach((p,n)=>s.hit({t:flareTimes[n],at:p,area:['c',9],lead:2.2,color:'#ffe27a',d:n?null:['明光散裂',60,'','附加傷害降低']}))
 // First straight away from Adelphel, which pulls Grinnaux out of the middle.
 // Once the first dash shows its side, up to the tip of the carpet's leaf there.
 s.team(60.2,62.3,all,[-11.5,0]).team(63.4,65.3,all,leafTip)
 // Grinnaux runs after his tank, there and back. For the way back the tank runs
 // through him and past the middle, so that he stops in the middle.
 const [hisTank,other]=[k?0:1,k?1:0]
 s.chase('戰',60.9,90)
 // Adelphel comes down on the tank who holds him. The other one has already
 // spent the invulnerability on the bladedance.
 s.team(66.2,68.5,[other],executed)
 s.fly('騎',68,68.6,executed).aim('騎',68,String(other))
 s.hit({t:68.7,kind:'bust',on:other,area:['c',5],lead:1.8,ok:[other],ids:[other],d:['處刑',190,'T']})
 immune(s,other,68.7)
 // Everyone goes to Adelphel to interrupt him, while Grinnaux is taken back to
 // the middle. Adelphel follows as soon as he is interrupted.
 const others=all.filter(i=>i!==hisTank&&i!==other)
 s.team(69.4,71.2,others,[-4.2,-10.4]).move(69.2,70.3,{[other]:[1.5,-15.6]}).move(69.4,72.6,{[hisTank]:dashEnd(k)[hisTank]})
 s.chase('騎',73.8,90).move(73.9,77,{[other]:[0,6]}).team(73.9,76.4,others,[0,3])
 s.say(55.8,59.8,'防擊退，避開黑洞').say(60,62.4,'先往騎士對側拉，把戰士帶過去').say(62.4,66.2,'看第一次衝刺往哪側，到那側的花紋尖角').say(66.2,68.8,roles[other]+' 離開人群吃處刑').say(69.2,72,roles[hisTank]+' 穿過戰士，把他拉回場中').say(72,73.8,(k?'ST':'MT')+' 打斷至聖祥光').say(73.8,77,roles[other]+' 也把騎士拉回場中')
 return s
}
// ○ D1 D2, × MT H1, △ H2 D3, □ ST D4 in this example.
const symbolOf=['×','□','×','△','○','○','△','□']
const symbolAngles=k=>{const a=[0,45,180,k===2?135:315,270,90,k===2?315:135,225];return a}
scenes.symbols=k=>{
 const s=script(dashEnd(k))
 s.foe('戰',{r:4,at:O,face:315,color:'#ff8a5c'}).foe('騎',{r:4,at:[.2,-.4],face:180,color:'#9fc0ff'})
 hold(s,k,'騎','戰')
 showTears(s,k,50)
 const angles=symbolAngles(k)
 // Both run after their own tanks once the chains throw everyone out. To bring
 // them back each tank runs through his knight and past the middle, waits for
 // him to arrive, and only then goes to the north side to turn him.
 const [hers,his]=[k?1:0,k?0:1],past=(from,to,far)=>plus(to,pol(bearing(from,to),far))
 s.chase('騎',76,81).chase('騎',86,98).chase('戰',86,98)
 s.move(81.4,83.6,angles.map(a=>pol(a,3.2)))
 all.forEach(i=>s.mark(80.8,86.6,i,symbolOf[i]))
 for(const [a,b] of [[0,2],[1,7],[3,6],[4,5]])s.link(84.8,86.42,a,b,'chain')
 s.hit({t:85.9,kind:'push',from:'戰',lead:4})
 s.move(85.9,86.6,angles.map(a=>pol(a,19.2)),true)
 s.move(86.7,87.2,angles.map(a=>pol(a,a%90?21:20)))
 s.hit({t:88.5,kind:'spread',on:all,area:['c',10],lead:1.8,d:['天火',45]})
 lasting(s,88.5,3,all,2902)
 s.team(88.8,92.3,[2,3,4,5,6,7],southStack)
 s.move(88.8,92.4,{[his]:pol(angles[his]+180,6.3)}).move(93.2,94.8,{[his]:bothNorth()[his]})
 s.move(92.1,96,{[hers]:past(pol(angles[hers],14),[0,-3],6.3)})
 s.pill(80.8,86.6,'○×△□ 各 2 人',0,'sky');notice(s,84.8,86.42,'烈焰鏈',all,769)
 s.say(80.9,85.9,'照圖形圍王，不開防擊退').say(85.9,88.5,'再往外一步，確認鎖鏈斷開').say(90.1,92.1,'D3 打斷至聖祥光').say(92.1,96.4,'坦克把王拉回場中，再穿到北側')
 return s
}
scenes.finish=(k,v)=>{
 const s=script(crowd(southStack,bothNorth()))
 s.foe('戰',{r:4,at:O,color:'#ff8a5c'}).foe('騎',{r:4,at:[0,-3],face:0,color:'#9fc0ff'})
 hold(s,k,'騎','戰')
 showTears(s,k,50)
 if(v)s.move(99.7,101.5,crowd([0,8.4],bothNorth(-8.4)))
 s.hit({t:102.1,kind:'raid',d:['至聖',46]})
 s.hit({t:104.2,from:'戰',area:v?['c',6]:['d',6,40],lead:5,d:[v?'全維空間':'無維空間',99,'','即死級']})
 if(v)s.move(104.5,106.5,crowd(southStack,bothNorth()))
 s.hit({t:122.2,kind:'raid',d:['至聖',46]})
 s.say(99.2,104.2,v?'全維空間，離開戰士':'無維空間，貼住戰士').say(109.3,113.3,(k===2?'ST':'MT')+' 打斷至聖祥光').say(114,125,'壓平兩王血量，同時擊破')
 return s.fall(killTime('finish'),'騎','戰')
}
// The small ring around Grinnaux. Charibert stands south of him, as in game. The
// guides count from Charibert, so their left is east here and their right is west.
const prison=[-11,0],prisonReach=10
const wingOrder=k=>k===1?[[2,3],[6,7],[4,5],[0,1]]:[[2,3],[4,5],[6,7],[0,1]]
// Where each pair in turn leaves its two mines, from the middle of the ring. For
// the first two guides as in recordings, for the third as in its pictures.
const mineSpots=k=>[[[7.2,0],[-7.2,.5],[7.1,-.2],[0,6.9]],[[-7,-1],[6.5,-2],[-6.2,2],[2,6.6]],[[7,3.1],[-6.5,4.5],[8,2.8],[-6.2,5.8]]][k]
// Passage of Arms: wings of light that open from a knight towards those behind
// him. Only for the look. They open to one of the four sides.
const armsWings=(at,toward,open)=>open<.1?'':'<g data-arms="true" pointer-events="none">'+pixelArt(plus(px(at),pt(toward,45)).map(Math.round),armsRows[open<.5?0:open<.95?1:2],armsPalette,{turn:toward-270})+'</g>'
// The spear pierces him from the east, its point in white light. Its icon sits on the
// shaft, so that he is still seen beside it.
const spearLook=now=>pixelArt([46,0],spearRows,spearPalette)+pixelArt(O,strikeRows[beat(now,5,2)],spearPalette,{outline:false})+
 circle([60,0],14,'#e9d9ff',2.4,'#5b1c35')+'<text x="60" y="5.6" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">槍</text>'
function vaultWings(k,start,rescue=false){
 const boss=plus(prison,[0,5]),home=plus(prison,[0,.6])
 const s=script(crowd(home))
 s.art(-1e9,start+33,()=>'<path fill-rule="evenodd" d="M-260 -260H260V260H-260Z M'+px(plus(prison,[-prisonReach,0]))+' a'+prisonReach*unit+' '+prisonReach*unit+' 0 1 0 '+2*prisonReach*unit+' 0 a'+prisonReach*unit+' '+prisonReach*unit+' 0 1 0 '+-2*prisonReach*unit+' 0Z" fill="#1a0b32" fill-opacity=".72"/>'+circle(px(prison),prisonReach*unit,'#c77bff',3.4,'none',.95)+circle(px(prison),prisonReach*unit-4,'#f1dcff',1,'none',.7))
 // In phase 1 both knights have just been beaten. He comes back with the prison.
 s.foe('戰',{at:prison,face:90,color:'#ff8a5c',dim:.75,from:rescue?-1e9:start+.4}).foe('法',{r:4,at:boss,color:'#ffb27a',face:90,from:start+.4})
 const order=wingOrder(k),mines=mineSpots(k),hit=n=>start+15.9+5*n
 notice(s,start+.5,start+33,'空間牢獄',all,2662,'violet')
 // Haurchefant stands in the very middle of the hall and covers the party. The
 // spear is not to be seen in phase 1. In phase 4 it can be hit two seconds after
 // the long cast, a yalm east of him. Footage: both stay until the scene changes.
 const spearAt=start+38,guardEnd=rescue?start+51.7:spearAt
 // Footage of phase 1: he runs in from the north, stands 2.7 seconds later and spreads
 // the wings a second after that. Where the run starts is outside the picture.
 const comes=start+(rescue?7:7.6),spreads=start+(rescue?7:11.3)
 s.foe('友',{at:rescue?O:[0,-20],color:'#7fd6ff',from:comes,to:guardEnd})
 if(!rescue)s.fly('友',comes,start+10.3,O,180)
 s.art(spreads,guardEnd,now=>armsWings(O,bearing(O,prison),Math.min(ramp(now,spreads,spreads+.8),1-ramp(now,guardEnd-.3,guardEnd))))
 if(rescue)s.foe('槍',{r:2,at:[1,0],color:'#e9d9ff',from:spearAt,to:guardEnd,look:spearLook})
 for(let n=0;n<(rescue?27:7);n++)s.hit({t:start+11.8+n*1.07,kind:'raid',quiet:n>0,color:'#8ab8ff',d:n?null:['衝擊波',6,'','每次，約每秒一次']})
 order.forEach((pair,n)=>{
  const t=hit(n)
  s.move(n?t-4.2:start+2,n?t-1.2:start+3.5,{[pair[0]]:plus(boss,[2.2,1.8]),[pair[1]]:plus(boss,[-2.2,1.8])})
  s.hit({t,kind:'spread',from:'法',toward:pair,area:['cone',30,18],lead:2.6,ok:pair,ids:pair,each:1,d:['光翼閃',42]})
  // The mark comes a moment after the cone and turns into the mine at zero.
  lasting(s,t+.4,5,pair,2661);lasting(s,t,18,pair,2278)
  notice(s,t+.4,t+5.4,'蒼天刻印',pair,2661,'sky')
  const drop=plus(prison,mines[n])
  s.move(t+.4,t+3.4,{[pair[0]]:plus(drop,[.4,0]),[pair[1]]:plus(drop,[-.4,0])})
  s.hit({t:t+7.7,at:drop,area:['c',3],lead:2.5,color:'#fff1a8',d:n?null:['蒼天刻印',80,'','地雷，兩顆']})
  if(n<3||!rescue)s.move(t+5.2,t+7.1,{[pair[0]]:home,[pair[1]]:home})
 })
 s.hit({t:start+35.9,kind:'raid',d:['純潔心靈',66]})
 s.say(start,start+10,rescue?'看到奧爾什方就開 TLB3':'集合，別走出圈').say(start+10,start+31,'一組引導，上一組放地雷').say(start+31,start+36,'沙里貝爾壓到 30% 以下').say(start+36,start+40,'坦克離開地雷')
 return s
}
scenes.wings=k=>vaultWings(k,132)
// Phase 2 and the attacks King Thordan keeps in phase 5.
const teamMT=[0,2,4,6],teamST=[1,3,5,7]
const swap=(ids,a,b)=>ids.map(i=>i===a?b:i===b?a:i)
const places=(ids,spots)=>Object.fromEntries(ids.map((i,n)=>[i,spots[n]]))
// The gaze of the king and of the dragon's eye: a dark red slit eye with a white
// point, in pink and violet rays. Drawn after footage.
const dragonEye=(p,now)=>'<g data-gaze="true" data-tell="dragon-eye">'+pixelArt(p,eyeFrames[beat(now,4,3)],eyePalette)+'</g>'
const thordan=(s,o={})=>s.foe('王',{r:5,color:'#e3a6ff',...o})
const mightHits=(s,times,who,face)=>times.forEach((t,n)=>s.hit({t,kind:'bust',from:'王',b:face,area:['cone',60,50],lead:n?1.4:2,ok:[who],ids:[who],d:n?null:['阿斯卡隆之威',62,'T','每刀，共三刀']}))
scenes.mercy=k=>{
 // The pull: all eight come from the south and his tank runs past him to turn him.
 const [alone]=invulnTanks('mercy',k),who=alone??0,s=script(crowd([0,12],{[who]:[0,10]}))
 thordan(s,{at:O}).aim('王',-1e9,String(who))
 const pack=all.filter(i=>i!==who)
 s.team(-5.4,-2.4,[who],[0,-6.2])
 s.team(-3.4,-1,pack,[0,4.6])
 s.hit({t:4.5,from:'王',toward:all,lock:3,lead:2.2,area:['cone',30,50],d:['阿斯卡隆之仁・隱秘',99,'','即死級扇形']})
 s.move(3.05,4.4,{...Object.fromEntries(pack.map(i=>[i,[-4.6,3]])),[who]:[-4.4,-4.6]})
 mightHits(s,[6.1,7.8,9.5],who,316)
 if(alone!==undefined)immune(s,who,6.1,9.5)
 s.move(9.8,12,crowd([-3,3.4],{[who]:[0,-6]}))
 s.say(0,3,'背後疊好引導').say(3,5,'往旁邊走開').say(5,9.6,roles[who]+' 吃三連斬').say(9.8,14,'召喚騎士，沒有傷害')
 return s
}
// The north sector frame. Every spot is turned to where the safe area lies.
const lanceSpread=k=>k===1?{T:[0,-20],H:[0,-12.8],A:[-6,-19],B:[6,-19]}:{T:[0,-20],H:[0,-12.8],A:[6,-19],B:[-6,-19]}
scenes.lance=(k,v)=>{
 // The three dragoons and Guerrique, seven yalms west, as in two recorded pulls.
 // In the first the group in the north-west is nearer to him than the other, in
 // the second both are as far.
 const dragoons=v?[135,225,90]:[0,90,225],guerrique=[-7,0]
 const axis=v?0:315,mtNorth=!(v&&k===1),spots=lanceSpread(k)
 const s=script(crowd([-3,3.4],{0:[0,-6]}))
 thordan(s,{at:O,to:42.4}).aim('王',-1e9,'0').aim('王',20.4,0)
 const near=mtNorth?teamMT:teamST,far=mtNorth?teamST:teamMT
 const slot=(ids,base)=>places(ids,[spots.T,spots.H,spots.A,spots.B].map(p=>turn(p,base)))
 for(const [n,a] of dragoons.entries())s.foe('龍'+(n+1),{label:'龍',at:pol(a,23),face:a+180,color:'#7fd6ff',from:24.5,to:33.6,nose:true})
 s.foe('斧',{at:guerrique,color:'#ffb27a',from:24.5,to:42,face:90})
 s.move(25.6,30.6,{...slot(near,axis),...slot(far,axis+180)})
 dragoons.forEach((a,n)=>s.hit({t:33.1,from:[pol(a,23)],b:a+180,area:['rect',52,16],lead:5.9,d:n?null:['螺旋刺',99,'','即死級']}))
 s.hit({t:33.3,kind:'spread',on:all,area:['c',5],lead:4,d:['百雷',44]})
 lasting(s,33.3,3,all,2998)
 for(let n=0;n<5;n++)s.hit({t:33.1+1.9*n,from:'斧',area:n?['d',6*n,6*n+6]:['c',6],lead:n?1.9:5,d:n?null:['沉重衝擊',99,'','即死級']})
 // Everyone lines up between the rings, steps over the one that has just gone
 // off, and waits at the middle to draw the cones.
 const N=p=>turn(p,axis),S=p=>turn(p,axis+180)
 s.team(33.4,35,near.filter((_,n)=>v||n!==1),N([0,v?-11.5:-17.6])).team(33.4,35,far,S([0,v?-11.5:-10.5]))
 if(!v)s.team(33.4,35,[near[1]],N([0,-6.6]))
 s.team(35.2,37.9,near,N([0,-4.6])).team(35.2,37.9,far,S([0,-4.6]))
 s.hit({t:39.8,from:'王',toward:all,lock:38.2,lead:2.2,area:['cone',30,50],d:['阿斯卡隆之仁・隱秘',99,'','即死級扇形']})
 s.team(38.25,39.6,near,N([-5,-3])).team(38.25,39.6,far,N([-5,3]))
 // Part two counts from Thordan: opposite the two knights.
 const north=v?90:0,R=p=>turn(p,north)
 const post=n=>R([n?8.66:-8.66,5])
 s.foe('騎1',{label:'騎',at:post(0),color:'#9fc0ff',from:35.2,face:north,to:56}).foe('騎2',{label:'騎',at:post(1),color:'#9fc0ff',from:35.2,face:north,to:56})
 s.foe('主',{label:'王',at:R([0,-23]),face:north+180,color:'#e3a6ff',from:41.6,to:52.7}).foe('戰',{at:R([0,15]),face:north,color:'#ff8a5c',from:40.3,to:49.8})
 const blueOnes=[4,7,3],trio=[2,5,6]
 s.mark(40.2,49.3,blueOnes,'blue')
 // Two of the marked run out sideways, a little south of him, the third behind
 // the knights. The three without a mark show which tower is theirs, then stack.
 const stackAt=R([0,-19.6])
 s.move(41.6,45.6,places(blueOnes,[R([-19.8,2]),R([19.8,2]),R([0,20])]))
 s.move(41.6,45.6,places(trio,[R([-4,-17.6]),R([0,-17.4]),R([4,-17.6])]))
 s.team(46.4,47.6,trio,stackAt)
 // Each tank waits beside a knight, takes the line as it appears and runs to
 // the stack. In two guides the lines cross there.
 const cross=k>0,tankEnd=n=>R([(n?1:-1)*(cross?-1:1)*5.6,-19.3])
 s.move(41.6,43.4,{0:R([-6.9,.6]),1:R([6.9,.6])}).move(45.3,49,{0:tankEnd(0),1:tankEnd(1)})
 s.link(44.5,45.3,'騎1',trio[0],'volt').link(44.5,45.3,'騎2',trio[2],'volt').link(45.3,49.6,'騎1',0,'volt').link(45.3,49.6,'騎2',1,'volt')
 // Grinnaux's rifts: four at nine yalms on the straight lines, four at eighteen
 // between them. They grow to nine yalms.
 const holes=[...[0,90,180,270].map(a=>R(pol(a,9))),...[45,135,225,315].map(a=>R(pol(a,18)))]
 s.art(40.3,49.3,now=>holes.map(p=>riftArt(p,now)).join(''))
 s.hit({t:49.3,at:holes,area:['c',9],lead:5,color:'#8d5bd8',d:['空間破碎',99,'','即死級']})
 s.hit({t:49.3,kind:'spread',on:blueOnes,area:['c',24],lead:5,color:'#4d8dff',d:['穿天',58,'','被別人的圈打中即死']})
 lasting(s,49.3,3,blueOnes,2941);lasting(s,49.3,6,blueOnes,2940)
 s.hit({t:49.6,kind:'stack',at:stackAt,area:['c',8],lead:4.5,need:5,ids:[0,1,...trio],d:['邪龍魔炎',52,'','五人分攤後每人']})
 for(const [n,key] of ['騎1','騎2'].entries()){
  // The charge is eight yalms wide and stops short of the tank, who falls.
  const from=post(n),end=tankEnd(n),far=gapOf(from,end),stop=mid(from,end,1-4.6/far),b=bearing(from,end)
  s.hit({t:49.6,kind:'bust',from:[from],b,area:['rect',far+.3,8],ids:[n],ok:[n],lead:2,d:n?null:['聖盾猛擊',48,'T','擊倒 6 秒']})
  lasting(s,49.6,6,n,3165)
  s.fly(key,49.6,50.2,stop,b)
  for(let j=0;j<6;j++)s.hit({t:52.6+j*.46,kind:'bust',from:[stop],b,area:['cone',90,16],lead:j?.3:2.2,ids:[n],ok:[n],quiet:j>0,d:n||j?null:['聖光劍舞',28,'T','連砍 6 次，每刀']})
 }
 const towers=[-45,0,45,-90,90,180].map(a=>R(pol(a,12)))
 s.hit({t:53,kind:'tower',at:towers,area:['c',3],lead:11,d:['信仰',42]})
 s.move(49.7,51.8,{...places(trio,towers.slice(0,3)),...places(blueOnes,towers.slice(3))})
 notice(s,40.2,49.3,'藍點',blueOnes,0,'blue').pill(44.5,49.6,'連線 2 條',0,'yellow')
 s.say(24.5,33.1,'各組去安全區散開').say(33.1,38.2,'踩進剛炸過的圈').say(38.2,40.2,'往旁邊閃扇形').say(40.2,49.3,'騎神那側是北').say(49.6,53,'一人一座塔')
 return s
}
// Who takes the buster, and the debuff he carries into the next mechanic.
// One tank takes all of it invulnerable, or ST takes over after the first hit.
const heelTank=(k,id='heel')=>invulnTanks(id,k)[0]??0,heelMark=(s,k)=>lasting(s,71.8,15,heelTank(k),3130)
scenes.heel=k=>{
 // The tanks are on the ground until 55.6.
 const s=script(crowd([0,4.6],{0:stay,1:stay})),solo=invulnTanks('heel',k).length>0
 lasting(s,49.6,6,[0,1],3165);lasting(s,49.3,6,[4,7,3],2940)
 s.move(55.6,58.8,{0:[-2,-5.6],1:[2,-5.6]})
 const first=heelTank(k),second=solo?first:1
 thordan(s,{at:O}).aim('王',-1e9,'0').aim('王',62.6,String(first)).aim('王',71.2,String(second))
 s.hit({t:60.7,kind:'raid',d:['古代大地槌',72]})
 s.move(62.6,64.4,{[first]:[0,-6.4],[1-first]:[4.2,-2]})
 s.hit({t:71,kind:'bust',on:first,area:['c',2],ids:[first],ok:[first],lead:3.6,d:['天踵',230,'T']})
 heelMark(s,k)
 if(!solo)s.move(71.4,73,{1:[0,-6.4],0:[4.4,1]})
 mightHits(s,[74.1,75.7,77.4],second,0)
 if(solo){s.move(71.4,73,{[1-first]:[4.4,1.6]});immune(s,first,71,77.4)}
 notice(s,71.8,77.8,'斬擊耐性降低',[first],3130,'yellow')
 s.say(55,60.7,'團減與護盾').say(66.9,71,solo?roles[first]+' 一個人吃完':'吃完換坦').say(71.4,78,'三連斬')
 return s
}
// Zephirin stands south-east. Sword 1 is on H2 and sword 2 on D3 here. The two
// teams take his four leaps in turn, and each leap leaves its debuff for two seconds.
const swordTeams=k=>k===1?[teamST,teamMT]:[swap(swap(teamMT,2,3),6,7),swap(swap(teamST,2,3),6,7)]
const leapMark=(s,k,n)=>lasting(s,[102.6,104.4,106.2,108][n],2,swordTeams(k)[n%2],2940)
scenes.staff=(k,v)=>{
 const s=script(crowd([-6,0],Object.fromEntries(teamST.map(i=>[i,[6,0]]))))
 const cw=v?-1:1,opposite=315,behind=135
 thordan(s,{at:O,to:91.8}).aim('王',-1e9,'1').aim('王',88.4,null)
 s.foe('主',{label:'王',at:pol(opposite,25),face:135,color:'#e3a6ff',from:95,to:108.4}).foe('眼',{at:pol(45,40),face:225,color:'#ff5468',from:95,to:104})
 const swords=swordTeams(k)
 heelMark(s,k)
 s.mark(93.9,105.5,3,'1',gold).mark(93.9,107.3,6,'2','#ff8d6a')
 s.foe('黑',{at:pol(behind,15),face:315,color:'#c7a6ff',from:94,to:109})
 s.foe('騎1',{label:'騎',at:[-5,0],face:v?180:0,color:'#9fc0ff',from:94,to:109,nose:true}).foe('騎2',{label:'騎',at:[5,0],face:v?0:180,color:'#9fc0ff',from:94,to:109,nose:true})
 const spot=(base,d)=>pol(base+cw*d,20)
 s.move(88.6,90.6,crowd([-9,0],Object.fromEntries(teamST.map(i=>[i,[9,0]]))))
 s.team(95.6,100.8,swords[0],spot(opposite,9)).team(95.6,100.8,swords[1],spot(behind,9))
 const go=v?106.25:105.3
 s.team(go,go+1.6,swords[0],spot(opposite,32)).team(go,go+1.6,swords[1],spot(behind,32))
 const run=(key,start,first)=>{
  const stops=[start,pol(first,21),pol(first+cw*112.5,21),pol(first+cw*225,21)]
  ;[102,103.6,105.1].forEach((t,n)=>{
   s.fly(key,t-.25,t,stops[n+1],bearing(stops[n],stops[n+1]))
   s.hit({t,from:[stops[n]],b:bearing(stops[n],stops[n+1]),area:['rect',gapOf(stops[n],stops[n+1]),6],lead:n?1.2:3,d:n||key==='騎2'?null:['光芒劍',99,'','即死級']})
   const balls=n?[1/3,2/3,1]:[0,.5,1]
   balls.forEach((u,j)=>s.hit({t:[104.3,105.9,107.5][n]+[0,.3,.7][j],at:mid(stops[n],stops[n+1],u),area:['c',9],lead:2,color:'#ffe27a',quiet:true,d:n||j||key==='騎2'?null:['明光散裂',60,'','附加傷害降低']}))
  })
 }
 run('騎1',[-5,0],v?180:0);run('騎2',[5,0],v?0:180)
 ;[102,103.7,105.5,107.3].forEach((t,n)=>{
  const target=n%2?6:3,ids=swords[n%2]
  s.fly('黑',t-.3,t,null)
  s.foes['黑'].keys.pop()
  s.foes['黑'].keys.push([t-.35,t,mid(placeAt(s,target,t),O,.22),0])
  s.hit({t,kind:'stack',on:target,area:['c',6],lead:n?1.7:4,need:4,ids,d:n?null:['神聖裂斬',36,'','四人分攤後每人，跳越遠越輕']})
  leapMark(s,k,n)
 })
 s.hit({t:102.2,kind:'gaze',from:['主','眼'],lead:5,sign:dragonEye})
 s.pill(93.9,105.5,'1 刀 H2',0,'yellow').pill(93.9,107.3,'2 刀 D3',0,'red').pill(97,102.2,'背對 騎神、龍眼',0,'violet')
 s.say(88.4,93.9,'兩組分開等').say(93.9,101,'看刀數與黑騎').say(101,102.4,'面向場外').say(102.5,108.6,'光球炸完，'+(v?'逆':'順')+'時針移動')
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
 // The first of a pair takes the outer tower and later the cardinal: the comet's
 // role, or in Moogle whoever runs with the comet and the damage dealers.
 if(k===1)for(const pair of sectors)if(!comets.includes(pair[0]))pair.reverse()
 const s=script(asLeft)
 const line=pairs=>Object.fromEntries(pairs.flatMap((ids,n)=>ids.map(i=>[i,pol(90*n,11)])))
 // Footage shows him at the north rim from about 110 to 119. Later shots miss that place.
 thordan(s,{at:[0,-22],face:180,from:110,to:119})
 s.move(109.2,113.6,line(base)).move(114,118.4,line(sectors))
 leapMark(s,k,3);lasting(s,112.4,23,comets,562)
 s.foe('法',{at:[0,-6],color:'#ffb27a',from:112,to:122}).foe('戰',{at:O,color:'#ff8a5c',from:126.8,to:136,r:4})
 s.hit({t:119.8,at:[45,135,225,315].map(a=>pol(a,12)),area:['c',7],lead:4,stay:12.5,grace:.4,stain:'#ff6a3a',d:['蒼天火刑',99,'','火圈留在原地']})
 s.hit({t:119.8,at:O,area:['d',15,40],lead:4,color:'#ff9b52'})
 lasting(s,120.2,3,all,2903)
 s.hit({t:120.2,kind:'stack',on:sectors.map(p=>p[0]),area:['c',7],lead:4,stay:12.5,grace:1.9,stain:'#58c8ff',need:2,d:['嚴冬風暴',44,'','兩人分攤後每人，冰圈留在原地']})
 const taken={},runners=comets,prefer=(n)=>{
  const list=cometTowers.outer[n]
  if(n!==3)return list
  return k===0?list:[list[1],list[0]]
 }
 sectors.forEach(([a,b],n)=>{
  const [first,second]=prefer(n)
  taken[a]=[first,cometOut]
  taken[b]=second?[second,cometOut]:[cometTowers.inner[n===0?0:1],6]
 })
 s.hit({t:124.4,kind:'tower',at:[...cometTowers.outer.flat().map(a=>pol(a,18)),...cometTowers.inner.map(a=>pol(a,6))],area:['c',3],lead:11.9,d:['信仰',42]})
 // Out through their own ice and along the edge, never across the fire.
 sectors.forEach((ids,n)=>ids.forEach(i=>{
  const [a,r]=taken[i],side=Math.sign(((a-90*n+540)%360)-180)
  if(r<10)return s.move(120.3,122.6,{[i]:pol(a,3.8)})
  if(side)s.move(120.3,121.3,{[i]:pol(90*n+side*10,16.4)})
  s.move(side?121.3:120.3,122.8,{[i]:pol(a,runners.includes(i)?cometRun:18.8)})
 }))
 // Second towers: the first of a pair on the cardinal, the other clockwise of their ice.
 const goal={}
 sectors.forEach(([a,b],n)=>{goal[a]=90*n;goal[b]=90*n+45})
 const opposite=n=>{const n0=sectors.findIndex(p=>p.includes(n));return 90*((n0+2)%4)}
 const arcTo=(i,from,to,go,by,r,back)=>{
  const sweep=((to-from)%360+360)%360-(back?360:0),parts=Math.max(1,Math.ceil(Math.abs(sweep)/15))
  for(let n=1;n<=parts;n++)s.move(go+(by-go)*(n-1)/parts,go+(by-go)*n/parts,{[i]:pol(from+sweep*n/parts,r)})
 }
 const drops=seq(7).map(n=>125.8+1.42*n)
 // They run the whole way without a pause.
 for(const i of runners){
  const sweep=((opposite(i)-taken[i][0])%360+360)%360
  arcTo(i,taken[i][0],opposite(i),124.5,124.5+sweep*Math.PI/180*cometRun/6,cometRun)
 }
 const comet=drops.flatMap(t=>runners.map(i=>[t,placeAt(s,i,t)]))
 for(const i of all){
  const [a,r]=taken[i]
  if(runners.includes(i))continue
  if(r<10){s.move(124.6,126.4,{[i]:pol(goal[i],2.4)});continue}
  // The others leave as soon as the way is clear and stop inside the next
  // tower, off its middle if a comet will fall there. With no room left they
  // wait at the rim beside it and step in after the last comet.
  const ahead=((goal[i]-a)%360+360)%360,way=ahead>180?ahead-360:ahead,runs=[]
  for(const far of [19.5,20.6])for(const n of seq(50))for(const off of [0,2,-2,4,-4,6,-6,7,-7])runs.push({go:124.6+n/5,sweep:way+off,far})
  const run=runs.find(({go,sweep,far})=>{
   const by=go+Math.abs(sweep)*Math.PI/180*far/5.6
   return by<133.4&&comet.every(([t,p])=>gapOf(p,go>t?pol(a,18.4):pol(a+sweep*(by>go?Math.min(1,(t-go)/(by-go)):1),far))>3.45)
  })
  if(!run)throw Error('No clear way past the comets for '+roles[i])
  arcTo(i,a,a+run.sweep,run.go,run.go+Math.max(.3,Math.abs(run.sweep)*Math.PI/180*run.far/5.6),run.far,run.sweep<0)
  if(run.far>20)s.move(135,136.4,{[i]:pol(goal[i],18.6)})
 }
 // No warning on the floor: each pair lands under the runners, and the closer
 // anyone is within twenty yalms, the harder it hits.
 drops.forEach((t,n)=>s.hit({t,kind:'near',on:runners,area:['c',20],lead:0,color:'#ff9a3d',d:n?null:['神聖隕星',30,'','每顆，共七顆，離落點越遠越輕']}))
 for(const t of drops)for(const i of runners){const p=placeAt(s,i,t);s.art(t,141,()=>pixelArt(px(p),rockRows,rockPalette))}
 s.cometSpots=runners.flatMap(i=>drops.map(t=>placeAt(s,i,t)))
 s.hit({t:134.8,kind:'push',from:'戰',lead:4})
 const inside=all.filter(i=>taken[i][1]<10)
 s.move(134.8,135.5,Object.fromEntries(inside.map(i=>[i,pol(goal[i],18.4)])),true)
 s.hit({t:137.7,kind:'tower',at:seq(8).map(n=>pol(45*n,18)),area:['c',3],lead:10.9,d:['信仰',42]})
 notice(s,112.4,135.4,'獵物',comets,562,'yellow')
 s.say(109,112.4,'兩人一組去正點').say(112.4,120.2,k===1&&v?'彗星在 B、D 相對，不換位':'彗星換到 A、C').say(120.3,124.4,'踩第一次塔').say(124.5,130.8,'彗星順時針跑').say(130.8,134.8,'對準自己的塔').say(134.8,137.7,'八方塔')
 return s
}
// Broad Swing after footage: through the cast the king holds one pose, the sword dragging
// behind his right and the left hand by his head. In its last 0.3 seconds the sword drops to
// the side that is struck first, goes up to the other shoulder and sweeps across.
// Angles run clockwise from his nose, for the right side first.
const swingPose=[[-3,135],[-.35,90],[.2,-45],[.6,90],[.8,135],[1.5,45],[1.65,-45],[1.8,-135],[2.6,180]]
const broadSword=(s,start,left)=>overFoe(s,'王',start-3,start+3.3,(p,face,now)=>{
 const at=now-start,rest=at<-.35,pose=swingPose.findLast(([t])=>t<=at+1e-6)||swingPose[0],angle=face+(rest||!left?pose[1]:-pose[1])
 return '<g data-tell="sword-'+(rest?'rest':left?'left':'right')+'">'+heldSword(p,angle,!rest,58)+(rest?pixelArt(plus(p,pt(face-90,33)).map(Math.round),gripRows,gripPalette):'')+'</g>'
})
scenes.finale=(k,v)=>{
 const s=script(crowd([0,-12.6])),swingAt=[0,-9]
 thordan(s,{at:[0,-19],face:180})
 s.hit({t:155.8,kind:'raid',d:['萬物終結',88]})
 // He leaps ahead by himself and turns back to MT, who stays where he was. The
 // others are behind him then. Both rounds are swung from that spot.
 s.aim('王',-1e9,180).fly('王',162.6,163.2,swingAt).aim('王',163.2,'0').aim('王',165.2,0)
 const swing=(start,side)=>{
  broadSword(s,start,side)
  // His right hand is clockwise of his nose.
  const w=side?-1:1
  ;[60*w,-60*w,180].forEach((a,n)=>s.hit({t:start+.8+n,from:'王',b:a,off:a,area:['cone',120,40],lead:n?1.6:3.6,d:n||start>170?null:['奮力一揮',30,'','附加傷害降低三分鐘']}))
 }
 const near=deg=>plus(swingAt,pol(deg,3.8)),w=v?-1:1
 s.team(163.3,164.6,all.slice(1),near(180)).team(165.8,167.4,all,near(w*129)).team(169.1,169.8,all,near(w*111)).team(171.2,172.4,all,near(180)).team(174.7,176,all,near(-w*129)).team(178,178.7,all,near(-w*111))
 swing(168.2,v);swing(177.1,!v)
 s.pill(165.2,169,'先'+(v?'左':'右'),0,'yellow').pill(174.1,177.9,'先'+(v?'右':'左'),0,'yellow')
 s.say(150,155.8,'團減與護盾').say(162.6,165.2,'騎神往前躍一步，其他人站背後').say(165.2,169,'站王背後').say(169,171,'走進第一刀的位置').say(174.1,177.9,'站王背後').say(177.9,179.9,'走進第一刀的位置').say(182,188,'狂暴前擊破')
 return s.fall(killTime('finale'),'王')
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
 // Numbers come up, then the arrows. The numbers have no countdown, the arrows do.
 // Rows are staggered so that nobody's tag or debuffs cover a neighbour.
 const wait=k===2?[[-7,4.6],[7,4.6],[0,11.6]]:k===1?[[-4.6,-6.2],[4.6,-6.2],[0,-10.6]]:[[-4.2,-13.6],[4.2,-13.6],[0,-9]]
 s.move(16.2,20.6,{...places(ones,spots),...places(twos,[[-8.2,k?-10.6:-9],[8.2,k?-10.6:-9]]),...places(threes,wait)})
 const west=k===2?2756:2757,east=k===2?2757:2756
 const ends=[30.3,40.3,51.3]
 // A number stays until its owner has jumped. The tags name everyone's tower:
 // the side they stand on, which is also the side they soak on.
 ;[[ones,3004,'西東南'],[twos,3005,'西東'],[threes,3006,'西東南']].forEach(([ids,icon,sides],n)=>{
  s.mark(15.6,ends[n],ids,icon)
  notice(s,15.6,ends[n],statuses[icon][0],ids,icon)
  ids.forEach((i,j)=>s.tag(15.6,65.2,i,sides[j]+(n+1)))
 })
 ;[ones,threes].forEach((ids,n)=>[west,east,2755].forEach((icon,j)=>lasting(s,21.2,n?30:9,ids[j],icon,ends[n?2:0])))
 lasting(s,21.2,19,twos,2755,ends[1])
 notice(s,21.2,ends[0],'鎖定目標',all,2755)
 // Fire resistance: twelve seconds after a jump or a tower. It is why the towers rotate.
 const burnt=(t,ids,soaked)=>{lasting(s,t,12,ids,2902);lasting(s,t,soaked?7:3,ids,2940)}
 const jump=(t,ids,at)=>{
  s.hit({t,kind:'spread',on:ids,area:['c',5],lead:4,color:'#c58bff',d:t>31?null:['黑暗高跳',46,'','擊退範圍內的其他人']})
  // Arrow towers land on the far side: west and east trade places.
  if(at===spots)s.link(t-4,t,ids[0],spots[1],'way').link(t-4,t,ids[1],spots[0],'way')
  burnt(t,ids)
 }
 const soak=(t,ids,at)=>{s.hit({t,kind:'tower',at,area:['c',5],lead:6.4,ids,d:t>37?null:['黑暗龍炎衝',52]});burnt(t,ids,true)}
 // Out for the claw, in for the tail.
 const wheels=(t,tailFirst)=>[[t,tailFirst],[t+3.1,!tailFirst]].forEach(([at,tail],n)=>s.hit({t:at,at:O,area:tail?['d',8,40]:['c',8],lead:n?3:3.6,color:tail?'#ff7fb0':undefined,d:t>40?null:[tail?'邪尾大迴旋':'銳牙大迴旋',99,'','即死級']}))
 const ringed=(tail)=>tail?deep:out
 s.move(25,29.8,{...Object.fromEntries([...twos,...threes].map(i=>[i,north]))})
 jump(30.3,ones,spots)
 s.hit({t:30.5,kind:'stack',at:north,area:['c',6],lead:4,need:5,ids:[...twos,...threes],d:['暴君之瞳',60,'','五人分攤後每人']})
 wheels(33.8,v);soak(36.9,threes,spots)
 threes.forEach((i,n)=>s.move(30.7,33.8,{[i]:ringed(v)(n)}).move(34.05,36.6,{[i]:ringed(!v)(n)}).move(37.15,39.3,{[i]:beyond(n)}).move(39.7,42.2,{[i]:turn(spots[n],n===1?28:-28).map(x=>x*1.25)}).move(44.1,47,{[i]:spots[n]}))
 const pack=v?inner:north,late=v?north:inner
 s.team(30.7,33.8,ones,pack).team(30.7,33.8,twos,pack).team(34.05,36.4,[...ones,...twos],late)
 spots.forEach((p,n)=>clone(s,'影'+n,p,36.9,45))
 lances(s,43.9,['影0','影1','影2'],true)
 s.team(37.2,38.4,[ones[0],ones[1],ones[2]],north)
 s.move(37.2,39.9,places(twos,high))
 jump(40.3,twos,high);soak(46.9,ones.slice(0,2),high)
 s.team(40.6,42.2,twos,north)
 s.move(44.3,46.5,places(ones.slice(0,2),high))
 high.forEach((p,n)=>clone(s,'影'+(3+n),p,46.9,55))
 s.move(47.1,48.9,places(ones.slice(0,2),high.map(p=>[p[0]*1.45,p[1]*1.35])))
 lances(s,53.9,['影3','影4'])
 s.team(49.6,51.6,ones.slice(0,2),north)
 jump(51.3,threes,spots)
 s.hit({t:52,kind:'stack',at:north,area:['c',6],lead:4,need:5,ids:[...twos,...ones]})
 wheels(55.4,!v);soak(57.9,[twos[0],twos[1],ones[2]],spots)
 const last=[twos[0],twos[1],ones[2]]
 last.forEach((i,n)=>s.move(52.2,55.3,{[i]:ringed(!v)(n)}).move(55.5,57.8,{[i]:ringed(v)(n)}).move(58.6,60.3,{[i]:beyond(n)}).move(60.7,63.6,{[i]:turn(spots[n],n===1?28:-28).map(x=>x*1.25)}))
 const rest=[ones[0],ones[1],...threes]
 s.team(52.2,55.3,rest,v?north:inner).team(55.5,58,rest,v?inner:north).team(58.7,60,rest,north)
 spots.forEach((p,n)=>clone(s,'影'+(5+n),p,57.9,66))
 lances(s,64.9,['影5','影6','影7'])
 const first=v?'先月環':'先鋼鐵',second=v?'先鋼鐵':'先月環'
 s.pill(22.6,37,first,0,'yellow').pill(44.1,58.5,second,0,'yellow')
 s.say(0,2.3,'護盾與減傷').say(15.5,22.6,'照號碼站好').say(22.6,30.5,'1 號放塔，其他人分攤').say(30.6,36.9,'3 號踩塔').say(37,39.5,'3 號往外引導').say(39.5,46.9,'2 號放塔，1 號去踩').say(46.9,49.5,'1 號往外引導').say(49.6,52,'3 號放塔，其他人分攤').say(52.1,57.9,'2 號和南側 1 號踩塔').say(58,60.5,'往外引導').say(60.5,65,'躲開武神槍')
 return s
}
// Corner order: north-west, then clockwise.
const corners=[[-8,-8],[8,-8],[8,8],[-8,8]]
const cornerPairs=[[0,6],[1,7],[5,3],[4,2]]
const outside=(n,x=11)=>corners[n].map(c=>Math.sign(c)*x),insideOf=(n,x=6)=>corners[n].map(c=>Math.sign(c)*x)
const lastTowers=s=>{lasting(s,77.1,12,all,2902);lasting(s,77.1,7,all,2940)}
scenes.fourtower=(k,v)=>{
 const need=v?[3,2,1,2]:[1,3,1,3]
 const s=script(crowd([0,-9],{0:turn([-8.75,0],-28),1:turn([8.75,0],28),2:turn([0,8.75],-28)}))
 lasting(s,57.9,12,[0,1,2],2902)
 nidhogg(s).aim('邪',-1e9,'0').aim('邪',66.8,'7').aim('邪',70.8,'0')
 cornerPairs.forEach(([near,far],n)=>s.move(65.9,69.7,{[near]:outside(n,9.8),[far]:outside(n,11.6)}))
 s.hit({t:70.7,from:'邪',toward:7,lock:67,lead:3.6,area:['cone',90,13],d:['騰龍槍',99,'','90° 扇形']})
 // The melee player of a one-man tower looks clockwise, back, then across.
 const free=need.map(n=>n-2),where=[0,1,2,3]
 need.forEach((n,at)=>{if(n===1)where[at]=[1,3,2].map(d=>(at+d)%4).find(t=>free[t]>0&&free[t]--)})
 cornerPairs.forEach(([near,far],n)=>{
  const at=where[n],crowdHere=where.filter(x=>x===at).length,order=where.slice(0,n).filter(x=>x===at).length
  const side=crowdHere>1?(order?1.8:-1.8):0,base=insideOf(at,6.6)
  s.move(72.4,76.7,{[near]:plus(base,[side*Math.sign(corners[at][0]),-side*Math.sign(corners[at][1])]),[far]:outside(n,10.9)})
 })
 s.hit({t:77.1,kind:'tower',at:[corners[0]],need:need[0],area:['c',5],lead:5,d:['黑暗龍炎衝',56]})
 for(const n of [1,2,3])s.hit({t:77.1,kind:'tower',at:[corners[n]],need:need[n],area:['c',5],lead:5})
 lastTowers(s)
 s.say(65.2,70.6,'兩人一組，躲開騰龍槍').say(72,77,'只要一人的塔，近戰離開補位')
 return s
}
scenes.soul=k=>{
 // Everyone is still where the last tower left them.
 const s=script(all.map(i=>{if(entry)return null;const n=cornerPairs.findIndex(p=>p.includes(i));return cornerPairs[n][0]===i?insideOf(n,6.6):outside(n,10.9)}))
 nidhogg(s).aim('邪',-1e9,'0').aim('邪',105,180).aim('邪',109.6,'0')
 corners.forEach((p,n)=>clone(s,'影'+n,p,77,86.5))
 // Nobody carries a tether to a tank. The tied player runs outwards so the line
 // is long enough to cut, and each tank steps into it. The clone's line already
 // spans the north side.
 const along=(a,b,yalms)=>{const d=gapOf(a,b);return [0,1].map(n=>a[n]+(b[n]-a[n])/d*yalms)}
 const start=teamAt(s,77.4),west=start[5][1]<0,pulled=west?[-11.4,-.6]:[1.7,10.4],mtAt=along(O,pulled,3.8),stTakes=along(corners[0],start[7],13)
 s.link(77.4,78.8,'影0',7,'fire').link(78.8,84,'影0',1,'fire').link(77.4,79.7,'邪',5,'fire').link(79.7,84,'邪',0,'fire')
 s.move(77.6,79.7,{0:mtAt}).move(77.6,78.8,{1:stTakes}).move(78.8,80.9,{1:k===2?[1.3,-2.6]:insideOf(0,8)})
 // Tuufless stacks both tanks just north of his middle.
 if(k===2)s.move(79.9,81.6,{0:[-1.3,-2.6]})
 // The clones aim outwards as long as the other melee player is out of the way.
 s.move(77.5,79.4,{4:[-1.7,10.4],5:pulled})
 s.move(79.8,83,{2:[-1.7,13.3],3:[1.7,13.3],6:west?[-11,2.8]:[-11,.6],7:[11,.6]})
 lances(s,84.1,['影1','影2','影3'])
 const both=[0,1]
 s.hit({t:84.2,kind:'bust',on:0,area:['c',5],ids:k===2?both:[0],ok:k===2?both:[0],lead:4.4,d:['追魂砲',250,'T',k===2?'雙坦重疊，都要無敵':'每名坦克各一發']})
 const safe=invulnTanks('soul',k)
 safe.forEach(i=>immune(s,i,84.2,84.2,safe.length>1&&k===2?[i?46:-46,-60]:i?[0,-30]:[0,32]))
 s.hit({t:84.2,kind:'bust',on:1,area:['c',5],ids:k===2?both:[1],ok:k===2?both:[1],lead:4.4})
 // MT holds him north, the party goes to both sides. Nobody is south for the last lance.
 s.team(85,87.8,[2,4,6],[-8.8,.8]).team(85,87.8,[1,3,5,7],[8.8,.8]).move(85,87.4,{0:[0,-9.2]})
 lastTowers(s)
 s.hit({t:108.7,from:'邪',b:180,area:['cone',90,13],lead:3.5})
 notice(s,77.4,79.7,'連線',[5,7],0,'red');notice(s,79.7,84.2,'連線',[0,1],0,'red')
 s.say(77.4,79.7,'被連的人往外拉線，雙坦去切').say(79.7,84,'躲開武神槍').say(88,105,'普攻五次').say(105,108.7,'王的南側要空出來').say(109.9,121,'狂暴前擊破')
 return s.fall(killTime('soul'),'邪')
}
// Phase 4. The blue eye floats west, the red one east.
const eyeW=[-10,0],eyeE=[10,0]
// Footage: the eyes come after a second and Estinien kneels in the very middle from the
// moment the blessings are given until both eyes fall, with a dark red stream from each.
// Kept dark and winding, so that nobody takes them for the red lines of the players.
const streams=(s,from,to)=>s.art(from,to,now=>'<g data-tell="stream">'+[eyeW,eyeE].map((e,n)=>pixelArt([px(e)[0]/2,0],streamFrames[beat(now,4,4)],streamPalette,{flip:n===1,outline:false})).join('')+'</g>')
const eyes=(s,from=-1e9)=>s.foe('藍',{r:4,at:eyeW,color:'#59b4ff',from}).foe('紅',{r:4,at:eyeE,color:'#ff4d6a',from}).aim('藍',-1e9,'0').aim('紅',-1e9,'1')
// Red and blue lines. Two people who touch trade colours.
function bind(s,red,trades,from,to){
 let own=all.map(i=>red.includes(i)?'red':'blue'),since=all.map(()=>from)
 const close=(i,t)=>{s.link(since[i],t,own[i]==='red'?'紅':'藍',i,own[i]);s.mark(since[i],t,i,own[i]==='red'?2775:2776)}
 for(const [t,a,b] of trades){
  for(const i of [a,b])close(i,t)
  ;[own[a],own[b]]=[own[b],own[a]];since[a]=since[b]=t
  lasting(s,t,3,[a,b],2777)
 }
 all.forEach(i=>close(i,to))
 return own
}
// Glass balls, yellow with dark gold clouds or deep blue with white lightning.
const orb=(s,at,from,pop,steps,yellow)=>s.art(from,pop,now=>{
 const u=Math.min(2,Math.floor((now-from)/steps+1e-6)),name=yellow?'yellow':'blue',frames=orbRows[name][u]
 return '<g data-tell="orb-'+name+'">'+pixelArt(px(at),frames[beat(now,yellow?2:5,frames.length)],orbPalette[name],{outline:yellow?'#ffe14d':'#9fdcff'})+'</g>'
},'over')
// Mirage dives: four corners around the blue eye, north-west first and clockwise.
const mirageAt=[[-14.8,-5.3],[-5.6,-5.3],[-5.6,5.8],[-14.6,5.6]]
const mirageOuter=[[0,1,3,2],[0,1,2,3],[4,7,6,5]]
// Who breaks the two yellow orbs, and who the four blue ones. Both burn.
const orbTeams=k=>k===2?[[0,1,2,3],[4,5,7,6]]:[[4,5,6,7],[0,2,1,3]]
const burntByOrbs=(s,k)=>orbTeams(k).forEach((ids,n)=>lasting(s,n?32.6:26.8,12,ids,2902))
const claws=(s,from,to)=>s.pill(from,to,'邪龍之爪　4 人',2775,'red').pill(from,to,'邪龍之牙　4 人',2776,'blue')
scenes.eyes=k=>{
 const s=script(crowd([0,10]))
 eyes(s,1);streams(s,3,1e9)
 s.foe('爪',{at:O,color:'#ff9b6b',from:2.9}).foe('友',{at:[-3,2],color:'#7fd6ff',from:0,to:3.2}).foe('冰',{at:[3,2],color:'#c9efff',from:0,to:3.2}).foe('阿',{at:[0,12],color:'#9fd8b0',from:0,to:6})
 // Haurchefant ties himself to a player, Ysayle to Alphinaud. Everyone shares both.
 s.link(0,3,'友',3,'white').link(0,3,'冰','阿','white')
 s.hit({t:10.2,kind:'raid',d:['苦悶怒嚎',58,'','之後流血 6 秒']})
 notice(s,3,10.2,'盟友的思念',all,2748);notice(s,3,10.2,'巫女的思念',all,2749);notice(s,11.7,17.7,'出血',all,2951,'red')
 lasting(s,11.7,6,all,2951)
 const col=k===2?{4:-6,0:-2,2:2,5:6,7:-6,1:-2,3:2,6:6}:{0:-6,4:-2,5:2,2:6,1:-6,6:-2,7:2,3:6}
 const home=i=>[[0,2,4,5].includes(i)?-5:5,col[i]]
 s.move(3.3,6.6,Object.fromEntries(all.map(i=>[i,home(i)])))
 const [reds,blue]=orbTeams(k),wrong=k===2?[2,7]:[1,5]
 const start=all.filter(i=>reds.includes(i)!==wrong.includes(i)),swapAt=21.4
 // The two with the wrong colour meet in the middle.
 // Whoever breaks a yellow orb goes straight there, the other returns.
 s.move(19.9,21.2,{[wrong[0]]:[-.5,0],[wrong[1]]:[.5,0]})
 wrong.filter(i=>!reds.includes(i)).forEach(i=>s.move(21.8,23.2,{[i]:home(i)}))
 const yellow=k===2?[[0,2],[1,3]]:[[4,5],[6,7]]
 const spots=[[-10,-7],[-10,7],[10,-7],[10,7]],far=[[-17,0],[17,0]],beside=[[-14.5,0],[14.5,0]]
 yellow.forEach((ids,n)=>ids.forEach((i,j)=>s.move(wrong.includes(i)?21.8:23,26.2,{[i]:plus(beside[n],[0,j?1.4:-1.4])})))
 far.forEach(p=>orb(s,p,19.4,26.8,3.05,true));spots.forEach(p=>orb(s,p,19.4,32.6,6.05,false))
 s.hit({t:26.8,kind:'stack',at:far,area:['c',6],lead:3,need:2,ids:reds,d:['火光災禍',62,'','兩人分攤後每人']})
 // The other four come over, touch, and each turns back to a blue orb.
 const side=n=>n<2?-1:1,row=n=>n%2?1.6:-1.6
 const meet=blue.map((i,n)=>[i,yellow[n>>1][n%2]])
 meet.forEach(([a,b],n)=>s.move(26.9,28.9,{[a]:[side(n)*14.7,row(n)]}).move(27.1,28.6,{[b]:[side(n)*16.4,row(n)]}))
 const trades=[[swapAt,...wrong],...meet.map(([a,b])=>[29.1,a,b])]
 bind(s,start,trades,19.4,38.4)
 s.move(29.4,31.6,places(blue,spots.map((p,n)=>[p[0]+side(n)*1.5,p[1]*.74])))
 burntByOrbs(s,k)
 s.hit({t:32.6,kind:'spread',at:spots,area:['c',6],lead:3,color:'#5b9dff',d:['耀星',58]})
 // Then everyone gathers around the blue eye.
 const outer=mirageOuter[k]
 s.move(32.9,37.4,{...places(outer,mirageAt),...crowd(eyeW,Object.fromEntries(outer.map((i,n)=>[i,mirageAt[n]])))})
 claws(s,19.4,38.4);notice(s,26.8,32.6,'火屬性耐性大幅降低',reds,2902,'yellow')
 s.say(0,3,'疊好拿加護').say(3.2,10.2,'減傷與補血').say(19.4,23,(k===2?'坦補':'DPS ')+'拿紅線，錯的去場中換').say(23,26.8,'兩人撞黃球').say(26.9,29.3,'換色').say(29.3,32.6,'一人撞一顆藍球').say(32.8,38.4,'集合到藍眼')
 return s
}
scenes.mirage=k=>{
 const hub=eyeW,at=mirageAt
 const outer=mirageOuter[k],inner=all.filter(i=>!outer.includes(i))
 const s=script(all.map(i=>outer.includes(i)?at[outer.indexOf(i)]:hub))
 eyes(s);streams(s,-1e9,killTime('mirage'));s.foe('爪',{at:O,color:'#ff9b6b',to:killTime('mirage')})
 burntByOrbs(s,k)
 const hits=[45.5,50.7,55.8,60.9],targets=[[0,2],[1,3],[0,1],[2,3]]
 // Who goes to which corner after each dive.
 const seat=outer.slice(),trades=[]
 const relief=[k===2?[2,3]:[4,5],k===2?[1,0]:[6,7],null]
 let firstHit
 hits.forEach((t,n)=>{
  const [a,b]=targets[n],down=[seat[a],seat[b]]
  s.hit({t,kind:'spread',on:down,area:['c',4],lead:2.6,color:'#ff7fb0',d:n?null:['幻象衝',56]})
  lasting(s,t,13,down,3131)
  if(!n)firstHit=down
  if(n===3)return
  // Until they have handed their red line on.
  notice(s,t,t+4,'突刺耐性降低',down,3131,'yellow')
  const fresh=relief[n]||firstHit
  ;[a,b].forEach((c,j)=>{
   const i=fresh[j],old=seat[c]
   s.move(t+.7,t+2,{[i]:plus(at[c],[c%3?-.8:.8,0])}).move(t+2.5,t+4,{[old]:hub}).move(t+2.6,t+3,{[i]:at[c]})
   trades.push([t+2.3,i,old]);seat[c]=i
  })
  s.say(t,t+4,down.map(i=>roles[i]).join('、')+' 換給 '+fresh.map(i=>roles[i]).join('、'))
 })
 bind(s,outer,trades,38.4,72)
 claws(s,38.4,60.9)
 s.hit({t:70.7,kind:'raid',d:['憤怒波動',70,'','兩隻眼都在會加倍']})
 s.move(62,66,crowd(hub))
 s.say(38.4,45.4,'紅線站四角，藍線疊中央').say(60.9,66,'第四次不用換').say(66,70.7,'先打倒一隻眼').say(71,78,'兩隻眼都要倒')
 // One eye has to go before the raid hit, but no guide says which. Both go here.
 return s.fall(killTime('mirage'),'藍','紅')
}
scenes.rescue=k=>{
 const s=vaultWings(k,100,true)
 // Straight from the last mines, and from the knight, to the spear.
 const last=wingOrder(k)[3]
 s.team(136.2,140.2,last,[.9,3.4]).team(136.8,140.4,all.filter(i=>!last.includes(i)),[.6,-3.4])
 s.say(140.7,151.7,'貫穿讀完前打掉長槍')
 return s
}
// Phase 5. The white dragon marks north in the first set, Guerrique in the second.
const lines5=k=>k===0?[0,1,4,5,6,7,2,3]:all
scenes.wrath=(k,v)=>{
 const order=k===2?[0,2,4,5,7]:[0,4,5,7,2],blue=1,tied=[6,3],thunder=[order[1],order[3]],dive=order[2]
 const warrior=v?[0,9]:[0,-9],mage=v?[0,-9]:[0,9],side=v?1:-1
 const s=script(crowd([0,-6],{0:[0,6.4]}))
 thordan(s,{at:O,to:32.2}).aim('王',-1e9,'0')
 s.foe('王0',{label:'王',at:O,face:180,color:'#e3a6ff',from:41,to:47.4})
 s.foe('白',{label:'龍',at:[0,-23],face:180,color:'#e8f4ff',from:32.8,to:41.2,nose:true})
 s.foe('騎1',{label:'騎',at:pol(330,23),face:150,color:'#7fd6ff',from:32.8,to:41.2}).foe('騎2',{label:'騎',at:pol(30,23),face:210,color:'#7fd6ff',from:32.8,to:41.2})
 s.mark(34.6,40.8,blue,'blue')
 s.link(34.6,40.8,'騎1',tied[1],'volt').link(34.6,40.8,'騎2',tied[0],'volt')
 const row=[61,74,88,105,122]
 s.move(34.8,39.6,{[blue]:pol(297,19.4),[tied[0]]:pol(205,19.6),[tied[1]]:pol(155,19.6),...places(order,row.map(a=>pol(a,17.9)))})
 lasting(s,39.4,15,thunder,2833)
 s.hit({t:40.8,from:'白',b:180,area:['rect',60,10],lead:5,d:['旋風衝',99,'','即死級']})
 s.hit({t:40.8,kind:'spread',from:'騎1',toward:tied[1],area:['rect',50,16],lead:5,color:'#ffe45c',d:['螺旋槍',56,'','離得越遠越輕']})
 s.hit({t:40.8,kind:'spread',from:'騎2',toward:tied[0],area:['rect',50,16],lead:5,color:'#ffe45c'})
 s.hit({t:40.8,kind:'spread',on:blue,area:['c',24],lead:5,color:'#4d8dff',d:['穿天',58,'','被別人的圈打中即死']})
 lasting(s,40.8,12,[blue,...tied],2941);lasting(s,40.8,3,blue,2940);lasting(s,47.1,3,all,2940)
 // Four of the eight, picked at random, leave a twister. It is gone when the cones land.
 s.hit({t:40.8,kind:'spread',on:[blue,tied[1],order[1],order[4]],area:['c',2],lead:1.4,stay:6.2,grace:.75,stain:'#2fd58c',color:'#2fd58c',d:['旋風',99,'','隨機四人腳下，踩到會被擊飛']})
 s.foe('戰',{at:warrior,face:bearing(warrior,O),color:'#ff8a5c',from:36,to:55.4}).foe('法',{at:mage,face:bearing(mage,O),color:'#ffb27a',from:36,to:55.4})
 // Everyone fans out: west side turns clockwise, the marked one runs to the mage.
 const west=[317,272,227],eastAt=[44,77,108,139],rest=order.filter(i=>i!==dive)
 s.mark(40.8,54,dive,'green')
 s.move(40.9,45.9,{[blue]:pol(west[0],17),[tied[0]]:pol(west[1],17),[tied[1]]:pol(west[2],17),[dive]:mage.map(x=>x/9*19.6),...places(rest,eastAt.map(a=>pol(a,15.4)))})
 s.hit({t:47,kind:'spread',from:O,toward:all,area:['cone',30,50],lead:3,color:'#ffb27a',d:['阿斯卡隆之仁・揭示',58,'','被別人的扇形打中會倒下']})
 const pool=v?rest[0]:rest[3],pyre=tied[0],group=plus(warrior,[0,-side*4.6]),flip=p=>[p[0],p[1]*-side]
 const free=all.filter(i=>![pool,pyre,...thunder].includes(i))
 s.mark(47,51.7,pool,'fire').mark(47,51.6,pyre,'fire')
 // The white dragon breathes on one of the east side from across the room.
 s.foe('白2',{label:'龍',at:[0,23],face:0,color:'#e8f4ff',from:45.6,to:52.6,nose:true})
 ;[[46.6,pol(v?44:139,15.4)],[49,flip([12.2,6])],[51,flip([12.8,0])]].forEach(([t,p])=>s.aim('白2',t,bearing([0,23],p)))
 s.move(48.1,51.6,{[pool]:flip([12.8,0])})
 for(let n=0;n<5;n++)s.hit({t:[47.1,48.2,49.4,50.5,51.7][n],kind:'spread',on:pool,area:['c',6],lead:1.3,stay:14,grace:14,stain:'#ff6a3a',d:n?null:['蒼天火液',40,'','連續五次，火圈留在原地']})
 s.move(47.15,51.5,{[pyre]:flip([-12.6,3.4])})
 for(let n=0;n<4;n++)s.hit({t:[51,52.5,54.1,55.6][n],on:pyre,lock:47+1.5*n,ok:[pyre],kind:'aoe',area:['c',8],lead:3.5,d:n?null:['聖壇火光',70,'','連續四次，慢一點爆']})
 s.move(47.15,50.9,{[thunder[0]]:plus(warrior,[-3.4,side*3.3]),[thunder[1]]:plus(warrior,[3.4,side*3.3])})
 s.team(47.15,50.9,free,group)
 s.move(51.55,54.1,{[pyre]:group}).move(51.75,54.1,{[pool]:group})
 // Both dragons dive at where the marked player stood when they began to cast.
 const bait=mage.map(x=>x/9*19.6),dives=[[[-23,0],'黑','黑龍','#8f9bb8',38],[[23,0],'潔','龍','#e8f4ff',46]]
 dives.forEach(([at,key,label,color,from],n)=>{
  s.foe(key,{label,at,face:bearing(at,O),color,from,to:54.4,nose:true}).aim(key,47.6,bearing(at,bait))
  s.hit({t:53.9,from:[at],b:bearing(at,bait),area:['rect',48,20],lead:3.4,color:'#5fd0a0',d:n?null:['漆黑俯衝、潔白俯衝',99,'','兩條龍從左右衝向綠點']})
 })
 s.hit({t:54.2,from:'戰',area:['d',6,40],lead:4.5,d:['無維空間',99,'','即死級']})
 s.hit({t:54.4,kind:'spread',on:thunder,area:['c',5],lead:3,color:'#c8a2ff',d:['雷光鏈',62]})
 notice(s,34.6,40.8,'藍點',[blue],0,'blue');notice(s,34.6,40.8,'連線',tied,0,'yellow');notice(s,39.4,54.4,'雷翼',thunder,2833,'violet')
 // Fire or thunder on one of these three would kill.
 notice(s,40.8,52.8,'魔法受傷加重',[blue,...tied],2941)
 notice(s,40.8,54,'綠點',[dive],0,'green');notice(s,47,51.7,'蒼天火液',[pool],0,'red');notice(s,47,51.6,'聖壇火光',[pyre],0,'red')
 s.say(0,24.9,'MT 朝南').say(32.8,40.8,'白龍是北，貼場邊就位').say(40.9,47,'離開旋風，八方散開').say(47.1,51.7,'火圈放外周').say(51.8,54.4,'鑽進戰士腳下')
 return s
}
// Quaga, the buster and three cleaves. Phase 2 has its own copy in place.
function heelPart(s,alone,quaga,heel,cuts){
 const solo=alone!==undefined,first=alone??0,second=solo?first:1
 s.hit({t:quaga,kind:'raid',d:['古代大地槌',72]})
 s.aim('王',heel-9,String(first)).move(heel-9,heel-6,{[first]:[0,-6.4],[1-first]:[4.2,-2]})
 s.hit({t:heel,kind:'bust',on:first,area:['c',2],ids:[first],ok:[first],lead:3.6,d:['天踵',230,'T']})
 lasting(s,heel+.9,15,first,3130)
 if(solo){s.move(heel+.2,heel+1.8,{[1-first]:[4.4,1]});immune(s,first,heel,cuts[2])}
 else s.move(heel+.2,heel+1.8,{1:[0,-6.4],0:[4.4,1]}).aim('王',heel+.2,'1')
 mightHits(s,cuts,second,0)
 notice(s,heel+.9,cuts[2]+.4,'斬擊耐性降低',[first],3130,'yellow')
 s.say(quaga-6,quaga,'團減與護盾').say(heel-4,heel,solo?roles[first]+' 一個人吃完':'吃完換坦').say(heel+.2,cuts[2],'三連斬')
}
scenes.heel5=k=>{
 const s=script(crowd([0,-4.4]))
 thordan(s,{at:O}).aim('王',-1e9,'0')
 s.art(0,61.2,()=>[[10.1,11.6],[10.2,11.3],[11.1,7.3],[12,3.7],[12.8,0]].map(p=>circle(px(p),6*unit,'#ff9b52',1.2,'#ff6a3a',.16)).join(''))
 s.move(56,59.6,crowd([0,4.6],{0:[0,-6.4]}))
 heelPart(s,invulnTanks('heel5',k)[0],61.2,71.6,[74.7,76.4,78.1])
 return s
}
scenes.death=(k,v)=>{
 // The three divers come from Guerrique's side or from the opposite one.
 const spin=v?90:0,diver=v?0:180,king=v?180:315,eye=v?0:135,R=(x,y)=>turn([x,y],spin),row=lines5(k)
 const dooms=[1,4,5,7].map(n=>row[n]),clean=[0,2,3,6].map(n=>row[n])
 const s=script(crowd([0,4.6],{0:[0,-6]}))
 lasting(s,72.5,15,heelTank(k,'heel5'),3130)
 thordan(s,{at:O,to:92.3}).aim('王',-1e9,'0')
 s.foe('主',{label:'王',at:pol(king+spin,25),face:king+180+spin,color:'#e3a6ff',from:97,to:121}).foe('眼',{at:pol(eye+spin,40),face:eye+180+spin,color:'#ff5468',from:97,to:121})
 s.foe('斧',{at:R(0,-9),face:180+spin,color:'#ffb27a',from:93.8,to:112.4})
 s.move(93.9,96.3,Object.fromEntries(row.map((i,n)=>[i,R(-10.5+3*n,.6)])))
 lasting(s,97,26,dooms,2976,122.8)
 s.move(97.2,98,{...Object.fromEntries(dooms.map(i=>[i,R(-10.5+3*row.indexOf(i),-2.6)])),...Object.fromEntries(clean.map(i=>[i,R(-10.5+3*row.indexOf(i),3.6)]))})
 const N=[R(-12.9,-15.1),R(12.9,-15.1)],S=[R(-12.9,15.1),R(12.9,15.1)],far=[R(-20.1,0),R(20.1,0)],near=[R(-13.2,0),R(13.2,0)]
 const top=k===0?clean:dooms,low=k===0?dooms:clean
 s.move(98.4,103,{[dooms[0]]:near[0],[dooms[3]]:near[1],[clean[0]]:far[0],[clean[3]]:far[1],[top[1]]:N[0],[top[2]]:N[1],[low[1]]:S[0],[low[2]]:S[1]})
 // Darkscale, then Zephirin and the white dragon, sixty degrees apart.
 ;[['黑龍','黑龍','#8f9bb8',48,20,'漆黑俯衝'],['槍','槍','#c7a6ff',50,10,'戰女神之槍'],['龍1','龍','#e8f4ff',60,10,'旋風衝']].forEach(([key,label,color,long,wide,name],n)=>{
  const a=diver+spin+60*n
  s.foe(key,{label,at:pol(a,23),face:a+180,color,from:97,to:107})
  s.hit({t:106.1,from:[pol(a,23)],b:a+180,area:['rect',long,wide],lead:5,d:[name,99,'','即死級']})
 })
 // The other white dragon lays the four white circles from the edge.
 s.foe('潔',{label:'龍',at:pol(diver+spin-90,23),face:diver+spin+90,color:'#e8f4ff',from:95,to:107,nose:true})
 for(let n=0;n<5;n++)s.hit({t:[104.3,106.3,108.1,110,111.9][n],from:'斧',area:n?['d',6*n,6*n+6]:['c',6],lead:n?1.9:5,d:n?null:['沉重衝擊',99,'','即死級']})
 s.hit({t:106.3,kind:'spread',on:all,area:['c',5],lead:4,d:['百雷',44]})
 s.hit({t:106.2,kind:'spread',on:[top[1],dooms[3],low[2],clean[0]],area:['c',2],lead:1.2,stay:6.2,grace:1.1,color:'#2fd58c',stain:'#2fd58c'})
 lasting(s,106.3,3,all,2998)
 const wings=[far[0],far[1],...(k===0?N:S)].map((p,n)=>n>1?p.map(x=>x*.98):p)
 s.art(106.3,124.4,now=>wings.map(p=>circle(px(p),4*unit,'#ffffff',now<116.9?1.6:2.6,'#dfe9ff',now<116.9?.14:.42)).join(''))
 // Near players step into the ring that has just gone off. The far south pair waits one more.
 s.move(106.5,108,{[top[1]]:R(-7.6,-12.4),[top[2]]:R(7.6,-12.4),[dooms[0]]:R(-8,-1.6),[dooms[3]]:R(8,-1.6)})
 s.move(106.5,107.9,{[clean[0]]:R(-20,4.2),[clean[3]]:R(20,4.2)})
 s.move(108.25,109.9,{[clean[0]]:R(-12.4,3),[clean[3]]:R(12.4,3)})
 s.move(106.5,107.6,{[low[1]]:R(-9.4,14.6),[low[2]]:R(9.4,14.6)}).move(108.15,109.9,{[low[1]]:R(-4.6,7.2),[low[2]]:R(4.6,7.2)})
 s.foe('戰',{r:4,at:O,color:'#ff8a5c',from:112.6}).foe('法',{at:R(9,0),face:270+spin,color:'#ffb27a',from:109.5})
 // Doom 1 and 4 stay wide and take the circles.
 const y=k===0?1:-1
 const inner={[dooms[0]]:R(-7.4,0),[dooms[3]]:R(7.4,0),[dooms[1]]:R(-2.6,-3.2*y),[dooms[2]]:R(2.6,-3.2*y),...places(clean,[-4.8,-1.6,1.6,4.8].map(x=>R(x,3.6*y)))}
 // The ring behind them has gone off: nobody waits for the last two.
 const early=[dooms[0],dooms[3],top[1],top[2]],walk=(from,to,who)=>s.move(from,to,Object.fromEntries(who.map(i=>[i,inner[i]])))
 walk(108.3,111.3,early);walk(110,112.4,all.filter(i=>!early.includes(i)))
 const shapes={[dooms[0]]:'○',[dooms[3]]:'○',[clean[0]]:'×',[clean[2]]:'×',[dooms[1]]:k===0?'△':'□',[dooms[2]]:k===0?'□':'△'}
 shapes[clean[1]]='△';shapes[clean[3]]='□'
 for(const i of all)s.mark(114.3,121.9,i,shapes[i])
 // A clean partner stands across from the doomed one with the same shape.
 const angle={[dooms[0]]:270,[dooms[3]]:90,[clean[0]]:0,[clean[2]]:180,[dooms[1]]:k===0?315:225,[dooms[2]]:k===0?45:135}
 const partner=i=>[dooms[1],dooms[2]].find(d=>shapes[d]===shapes[i])
 for(const i of [clean[1],clean[3]])angle[i]=(angle[partner(i)]+180)%360
 const at=(i,r)=>pol(angle[i]+spin,r)
 s.move(115,117.4,all.map(i=>at(i,3.4)))
 const pairs=[[dooms[0],dooms[3]],[clean[0],clean[2]],[clean[1],partner(clean[1])],[clean[3],partner(clean[3])]]
 pairs.forEach(([a,b])=>s.link(118.2,120.1,a,b,'chain'))
 s.hit({t:119.4,kind:'push',from:'戰',lead:4}).hit({t:119.5,kind:'gaze',from:['主','眼'],lead:6,sign:dragonEye})
 // Sixteen yalms back.
 s.move(119.4,120,all.map(i=>at(i,19.4)),true)
 s.move(120.1,120.4,all.map(i=>at(i,19.9)))
 notice(s,118.2,120.1,'烈焰鏈',all,769)
 s.hit({t:121.9,kind:'spread',on:all,area:['c',10],lead:1.8,d:['天火',45]})
 lasting(s,121.9,3,all,2902)
 s.move(122,122.7,{[dooms[1]]:wings[2],[dooms[2]]:wings[3]})
 notice(s,97,122.8,'死亡宣告',dooms,2976,'violet').pill(114.3,121.9,'○×△□ 各 2 人',0,'sky').pill(114.3,119.5,'背對 騎神、龍眼',0,'red')
 s.say(93.8,97,'面向戰士排一列').say(97.1,106.3,'死宣與無職各去四個位置').say(106.4,110,'離開旋風，進場中').say(110,114.2,'兩側死宣站遠一點').say(114.3,119.5,'照圖形圍好').say(119.6,121.9,'拉斷鎖鏈').say(122,123.7,'死宣踩白圈')
 return s
}
scenes.meteors=k=>{
 const lb=k===1?180:0,spots=seq(8).map(n=>45*n),left=k===1?315:225,right=k===1?45:135
 const team=[[0,lb+180,11],[1,lb+180,12.6],[4,270,10.6],[5,90,10.6],[6,right,11],[2,left,11],[3,right,12.6],[7,lb,3]]
 const s=script(asLeft)
 spots.forEach(a=>{
  // The limit break covers three circles, the rest fall one after another.
  const near=angleGap(a,lb)<=45,order=[90,270,right,left,lb+180].map(x=>x%360)
  s.foe('隕'+a,{label:'隕',at:pol(a,14),r:3,color:'#ff9a3d',from:123.8,to:near?129.5:131+1.6*order.indexOf(a)})
 })
 lasting(s,121.9,3,all,2902)
 s.move(124,131,Object.fromEntries(team.map(([i,a,r])=>[i,pol(a,r)])))
 s.move(131,133.4,{4:pol(left,10),5:pol(right,10)}).move(134.6,137.4,{4:pol(lb+180,11),5:pol(lb+180,11),6:pol(lb+180,10),2:pol(lb+180,9)})
 s.art(127.2,129.5,now=>g(px(pol(lb,15)),circle(O,8*unit*Math.min(1,(now-127.2)/1.2),'#ffd27a',3,'#ff8a3c',.4)))
 thordan(s,{at:O,from:138.2}).aim('王',-1e9,'0')
 s.move(137.5,141,crowd([0,4.6],{0:[0,-6.4]}))
 heelPart(s,invulnTanks('meteors',k)[0],145,155.4,[158.5,160.2,161.9])
 s.say(123.7,138.2,'隕石落下前全部打掉').say(166.4,172.4,'壓到 3% 停手，不要殺死他')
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
const vowPath=k=>k===1?[7,0,1,4,5]:[7,0,1,4,6]
// Everyone on the path has the vow for 34 seconds. At zero it goes to the next
// one, and the atonement stays for 100 seconds. The fight ends before the last.
const vowTimes=[43,77,111.1,145.2,179.2],fightEnd=201.8
const vows=(s,k)=>vowPath(k).forEach((i,n)=>{
 lasting(s,vowTimes[n],34,i,2896,Math.min(vowTimes[n]+34,fightEnd))
 if(vowTimes[n+1])lasting(s,vowTimes[n+1],100,i,2897,Math.min(vowTimes[n+1]+100,fightEnd))
})
const vowPill=(s,k,from,to,n)=>{vows(s,k);return s.pill(from,to,'滅殺的誓言　'+roles[vowPath(k)[n]]+' → '+roles[vowPath(k)[n+1]],2896,'violet')}
// Three lines of fire and three of ice.
const breathLines=(s,from,to,fire,ice)=>{notice(s,from,to,'火線',fire,0,'red');notice(s,from,to,'冰線',ice,0,'sky')}
// Each of the three pairs is hit by both breaths.
const bothBreaths=s=>{for(const status of [2902,2903])lasting(s,35.8,3,all.slice(2),status)}
const breathPose=(s,t,ends)=>{
 s.hit({t:t-.1,at:O,area:['d',20,35],lead:6.6,color:'#bfe6ff',d:['暴雪環',99,'','即死級']})
}
// How the bosses look when a mechanic is read off them, drawn after footage of the
// fight. In all of them up is where the boss faces, except fire, which rises on the screen.
const overFoe=(s,key,from,to,draw)=>s.art(from,to,now=>{const {at,face}=foeAt(s,key,now);return draw(onBoard(at),face,now)},'over')
// A lit mouth: Nidhogg's is a pink red blaze, Hraesvelgr's a white blue ball in violet sparks.
const redMouth=(p,face,now)=>'<g data-tell="mouth-red">'+pixelArt(plus(p,pt(face,45)).map(Math.round),redFrames[beat(now,7,4)],redPalette)+'</g>'
const whiteMouth=(p,face,now)=>'<g data-tell="mouth-white">'+pixelArt(plus(p,pt(face,47)).map(Math.round),whiteFrames[beat(now,8,3)],whitePalette)+'</g>'
// Hraesvelgr with one wing in teal light. Head down: the long neck and the horned head
// hang before him. Head up: only chest and claws are left to see.
const wingTell=(s,from,to,north,headUp)=>overFoe(s,'聖',from,to,(p,face,now)=>'<g data-tell="wing-'+(north?'north':'south')+' head-'+(headUp?'up':'down')+'">'+
 [-1,1].map(side=>{
  const lit=side===(north?1:-1),at=plus(plus(p,pt(face+90*side,70)),pt(face,34)).map(Math.round)
  return pixelArt(at,lit?wingFrames[beat(now,4,3)]:darkWing,lit?litPalette:darkPalette,{turn:face,flip:side<0,outline:lit?'#0b5a55':true})
 }).join('')+pixelArt(plus(p,pt(face,headUp?40:58)).map(Math.round),headUp?raisedRows:loweredRows,dragonPalette,{turn:face})+'</g>')
// The king's sword: pillars of fire around him, or two fans of ice blades.
const fireSword=(p,now)=>g(p,'<g data-tell="sword-fire">'+[[-50,-8,0],[-30,4,1],[30,4,2],[50,-8,3]].map(([x,y,n])=>pixelArt([x,y],pillarFrames[beat(now+n*.19,7,4)],firePalette)).join('')+'</g>')
const iceSword=p=>g(p,'<g data-tell="sword-ice">'+[1,-1].map(side=>pixelArt([side*55,14],iceRows,icePalette,{flip:side<0})).join('')+'</g>')
// Tank half of a breath: both mouths lit is a shared hit, one lit is a solo.
function breathTanks(s,t,both,lit,solo){
 if(both){
  s.move(t-6.8,t-3,{0:[-.8,-2.2],1:[.8,-2.2]})
  s.hit({t,kind:'stack',at:[0,-2.2],area:['c',6],lead:5,need:2,ids:[0,1],color:'#ff4d5e',d:['神聖球・暗天球',95,'T','兩人分攤後每人']})
 }else{
  const target=lit==='邪'?1:0
  s.move(t-6.8,t-3,{0:solo[0],1:solo[1]})
  s.hit({t,kind:'bust',on:target,area:['c',15],lead:5,ids:[target],ok:[target],d:['交錯吐息',170,'T','沒發光那隻的坦克']})
  s.hit({t,from:lit,b:lit==='邪'?90:270,area:['cone',30,50],lead:5,color:lit==='邪'?'#b07bff':'#e8f4ff',d:[lit==='邪'?'黑暗吐息':'神聖吐息',99,'','正面扇形，即死級']})
 }
 if(both||lit==='邪')overFoe(s,'邪',t-7,t,redMouth)
 if(both||lit==='聖')overFoe(s,'聖',t-7,t,whiteMouth)
 s.pill(t-7,t,both?'兩龍都發光':'只有'+lit+'龍發光',0,'yellow')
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
 breathTanks(s,35.8,!v,'邪',[[-12,-12.5],[12,-12.5]])
 breathPose(s,35.8)
 s.hit({t:35.8,kind:'spread',from:'邪',toward:fire,area:['cone',20,60],lead:4.6,need:2,color:'#ff7a45',d:['烈焰吐息',58,'','越近越痛，被冰打中才會抵銷']})
 s.hit({t:35.8,kind:'spread',from:'聖',toward:ice,area:['cone',20,60],lead:4.6,need:2,color:'#5b9dff',d:['冰寒吐息',58,'','越近越痛，被火打中才會抵銷']})
 bothBreaths(s)
 breathLines(s,28.7,35.8,fire,ice)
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
 vowPill(s,k,43,55,0)
 bothBreaths(s);lasting(s,36.5,10,all.slice(2),2940);lasting(s,54.3,3,all,2941)
 s.move(43.6,47,teamSpots([0,-7],[0,7]))
 s.hit({t:54.3,kind:'stack',on:[2,3],area:['c',4],lead:6,need:4,d:['無盡輪迴',68,'','四人分攤後每人']})
 notice(s,48.3,54.3,'無盡輪迴',[2,3],0,'sky')
 s.say(36.4,43,'輸出離開場中，各自散開').say(43.4,46.2,'記住下一棒').say(46.3,54.3,'MT 組北、ST 組南分攤')
 return s
}
// Tanks take the two plumes, the far pair or the near pair.
const plumes=(s,t)=>[0,1].forEach(i=>s.hit({t,kind:'bust',on:i,area:['c',10],lead:5,ids:[i],ok:[i],color:'#8fe0ff',d:i?null:['神聖之羽',105,'T','雙坦各一發']}))
const wingHit=(s,t,north)=>s.hit({t,from:[[22,north?-11:11]],b:270,area:['rect',50,22],lead:6,color:'#bfe6ff',d:['神聖之翼',99,'','即死級']})
scenes.wings1=(k,v)=>{
 const s=script(teamSpots([0,-7],[0,7])),vow=vowPath(k)
 dragons(s,{to:58.3})
 s.foe('邪外',{...nidStyle,r:0,label:'邪',at:[11,-34],face:180,from:60.6,to:69.2,nose:true})
 s.foe('邪2',{...nidStyle,at:nidAt,face:90,from:72.5})
 // The north-west quarter is safe here.
 const edge=-19.4,middle=-1.6,far=!v,x=far?-18:-2.4
 const mt=k===1?middle:edge,st=k===1?edge:middle
 s.move(61.5,65.6,{...Object.fromEntries(all.slice(2).map(i=>[i,far?[-2.8,-10.6]:[-19.6,-9]])),0:[x,mt],1:[x,st]})
 wingHit(s,68.2,false);wingTell(s,60,68.2,false,far)
 s.hit({t:68.5,from:'邪外',b:180,area:['rect',80,22],lead:6,color:'#c77bff',d:['邪炎俯衝',99,'','即死級']})
 plumes(s,68.3)
 vowPill(s,k,55,77,0)
 lasting(s,54.3,3,all,2941)
 passVow(s,69,77,vow[0],vow[1],O)
 s.pill(59.9,68.4,far?'抬頭　坦克遠':'低頭　坦克近',0,'yellow')
 s.say(55,59.8,'先集火聖龍').say(59.9,68.5,'找四分之一安全區').say(69,77,'帶毒的人和 MT 到場中')
 return s
}
scenes.wroth=(k,v)=>{
 const s=script(asLeft),vow=vowPath(k)
 dragons(s,{},{to:83.3})
 s.foe('聖外',{...hraeStyle,r:0,at:[11,-34],face:180,from:84.6,to:93.8,nose:true}).foe('聖2',{...hraeStyle,at:hraeAt,face:270,from:99.1})
 const violet=[0,5,6,2],white=[1,7],plain=[4,3]
 lasting(s,84,23,violet,2758,107.1);lasting(s,84,23,white,2759,107.1)
 // Moogle: chain and ignore of one number pair up. Tuufless: the automarker
 // gives one pair both chains and the other both ignores, edge players first.
 const solo=k===2?[6,5,2,0]:violet,signs=k===2?{1:'b1',3:'b2',7:'s1',4:'s2'}:{1:'b1',7:'b2',4:'s1',3:'s2'}
 if(k){solo.forEach((i,n)=>s.mark(86.4,107.1,i,'sign-a'+(n+1)));Object.entries(signs).forEach(([i,n])=>s.mark(86.4,107.1,+i,'sign-'+n))}
 vowPill(s,k,77,111.1,1)
 // Three sets of orbs: the middle, a corner, then the corner across from it.
 // Every set takes three rows and three columns six yalms apart.
 const orbs=[[0,0,86.6,96.6],[13,-13,88.9,98.6],[-13,13,92,101.6]],trio=[[[-6,-6],[6,0],[0,6]],[[-6,-6],[0,0],[6,6]],[[6,0],[0,-6],[-6,6]]]
 orbs.forEach(([x,y,from,t],n)=>{
  const at=trio[n].map(p=>[x+p[0],y+p[1]])
  s.art(from,t,now=>at.map(p=>pixelArt(px(p),emberRows,emberPalette,{outline:beat(now+n*.2,3,2)?'#ffd08a':'#ff8a4a'})+g(px(p),txt([0,.5],n+1,'#fff',12))).join(''))
  s.hit({t,at,area:['cross',44,6],lead:n?2:3,d:n?null:['烈焰十字爆',99,'','三組依序爆炸']})
 })
 // The first two land on the starting spot, then the party runs.
 const path=[[[-18.6,14.8],[-18.6,15.2],[-13.2,18.6],[-4.4,17.4]],[[-19.2,10],[-18.8,11.2],[-14.2,17.4],[-5.2,17]],[[-19.6,13],[-19.4,13.2],[-13.6,13.2],[-4.9,11.6]]][k],when=[93.3,95,96.5,98.1]
 s.move(84.6,88.4,crowd([-15,0])).move(89.2,92.4,crowd(path[0]))
 s.hit({t:93.3,from:'聖外',b:180,area:['rect',80,22],lead:6,color:'#e8f4ff',d:['聖力俯衝',99,'','即死級']})
 path.forEach((p,n)=>{
  if(n)s.move(n===1?94.6:when[n-1]+.03,when[n]-.02,crowd(p))
  s.hit({t:when[n],kind:'stack',at:p,area:['c',6],lead:n?1.5:5,need:8,ids:all,stay:14,grace:n?1.6:2.7,stain:'#ff4a3a',d:n?null:['死亡輪迴',46,'','八人分攤後每人，共四次']})
 })
 s.move(98.3,101.4,crowd(O))
 const y=v?-13:0,z=2,put={}
 const line=[{pairs:[[-19,1,4],[-12,7,3]],solo:[-2.8,4.3,11.2,18.2]},{pairs:[[17,1,4],[8.4,7,3]],solo:[-18.8,-13.4,-7.6,-2.2]},{pairs:[[17,7,4],[8.4,1,3]],solo:[-20,-14,-8,-1.6]}][k]
 line.pairs.forEach(([x,a,b])=>{put[a]=[x-.6,y];put[b]=[x+.6,y]})
 solo.forEach((i,n)=>put[i]=[line.solo[n],y+(n%2?z:-z)])
 s.move(101.75,105.6,put)
 const wing=v?'燃燒之尾':'燃燒之翼'
 if(v)s.hit({t:106.2,from:[[-22,0]],b:90,area:['rect',50,16],lead:5.6,d:[wing,99,'','即死級']})
 else s.hit({t:106.2,from:[[-22,-14.5],[-22,14.5]],b:90,area:['rect',50,21],lead:5.6,d:[wing,99,'','即死級']})
 s.hit({t:107.1,kind:'spread',on:violet,area:['c',5],lead:4,color:'#c77bff',d:['復仇之炎',52,'','打到別人會擊飛並降低傷害']})
 s.hit({t:107.1,kind:'stack',on:white,area:['c',4],lead:4,need:2,ids:[...white,...plain],d:['同歸於盡之炎',52,'','兩人分攤後每人']})
 lasting(s,107.1,3,[...white,...plain],2902)
 passVow(s,107.2,111.1,vow[1],vow[2],O,i=>v||Math.abs(put[i][0])>7.6?null:[put[i][0],-8.4])
 notice(s,84,107.1,'復仇之炎',violet,2758,'violet');notice(s,84,107.1,'同歸於盡之炎',white,2759,'sky')
 s.say(77.8,87.5,'看自己的減益').say(87.5,93.2,'去離第二組火球最遠的角落').say(93.2,98.1,'沿場邊跑四次分攤').say(98.2,101.7,'回場中，等第三組火球').say(101.7,107.1,v?'中間危險，去沒火圈那側':'兩側危險，站中線').say(107.2,111,'MT 傳給 ST')
 return s
}
scenes.wings2=(k,v)=>{
 const s=script(asLeft),vow=vowPath(k)
 dragons(s)
 vowPill(s,k,111.1,145.2,2)
 lasting(s,123.5,3,all,2941)
 s.move(112.2,115.6,teamSpots([0,-7],[0,7]))
 s.hit({t:123.5,kind:'stack',on:[2,3],area:['c',4],lead:6,need:4,d:['無盡輪迴',68,'','四人分攤後每人']})
 const y=v?-14.4:2.1,outerX=v?19.4:-19.4,innerX=v?3.4:-3.4,party=v?-14.4:17.6
 const mt=k===1?innerX:outerX,st=k===1?outerX:innerX
 s.move(129.8,134.4,{...Object.fromEntries(all.slice(2).map(i=>[i,[party,y]])),0:[k===0&&v?innerX:mt,y],1:[k===0&&v?outerX:st,y]})
 wingHit(s,136.4,!v);wingTell(s,128,136.4,!v,!v)
 if(v)s.hit({t:136.4,from:[[-22,0]],b:90,area:['rect',50,16],lead:5.6,d:['燃燒之尾',99,'','即死級']})
 else s.hit({t:136.4,from:[[-22,-14.5],[-22,14.5]],b:90,area:['rect',50,21],lead:5.6,d:['燃燒之翼',99,'','即死級']})
 plumes(s,136.5)
 passVow(s,137.2,145.2,vow[2],vow[3],O)
 notice(s,117.5,123.5,'無盡輪迴',[2,3],0,'sky').pill(127.9,136.4,v?'低頭　坦克近':'抬頭　坦克遠',0,'yellow')
 s.say(111.8,123.6,'MT 組北、ST 組南分攤').say(127.9,136.4,v?'離開中線八公尺以上':'貼近中線的安全半邊').say(137,145.1,'ST 傳給 '+roles[vow[3]])
 return s
}
const breathSpots=k=>k===2?{4:[-13.4,-11.4],5:[-8.4,-17.9],2:[0,-19.2],3:[8.4,-17.9],7:[13.4,-11.4],6:[0,18.8]}:
 Object.fromEntries([[2,[0,-19.3]],[k?6:7,[8.4,-17.8]],[k?4:5,[4,-8.8]],[k?5:4,[-4,8.8]],[k?7:6,[-8.4,17.8]],[3,[0,19.3]]])
// The second breath: three burn, three freeze. Eleven seconds later it gets worse,
// until the dive of the other colour ends it.
const secondBreath=(s,fire,ice)=>{
 for(const [ids,raised,low,worse] of [[fire,2898,2902,960],[ice,2899,2903,1254]]){
  lasting(s,156.1,11,ids,raised);lasting(s,156.1,3,ids,low);lasting(s,167.1,30,ids,worse,169.4)
  const style=ids===fire?'red':'sky'
  notice(s,156.1,167.1,statuses[raised][0],ids,raised,style);notice(s,167.1,169.4,statuses[worse][0],ids,worse,style)
 }
 lasting(s,156.7,10,all.slice(2),2940)
}
const chilled=k=>k===2?[4,5,2]:k===1?[3,6,5]:[3,7,4]
scenes.breath2=(k,v)=>{
 const s=script(asLeft)
 dragons(s)
 vowPill(s,k,145.2,161.2,3)
 const ice=chilled(k),fire=all.slice(2).filter(i=>!ice.includes(i))
 s.move(146.2,150.2,breathSpots(k))
 fire.forEach(i=>s.link(149,156.1,'邪',i,'fire'));ice.forEach(i=>s.link(149,156.1,'聖',i,'blue'))
 breathTanks(s,156.1,!v,'聖',k===2?[[-13.4,11.6],[13.4,11.6]]:[[-14.8,-13],[14.8,13]])
 breathPose(s,156.1)
 s.hit({t:156.1,kind:'spread',from:'邪',toward:fire,area:['cone',20,60],lead:4.6,color:'#ff7a45',d:['烈焰吐息',58,'','每人只吃自己的線']})
 s.hit({t:156.1,kind:'spread',from:'聖',toward:ice,area:['cone',20,60],lead:4.6,color:'#5b9dff',d:['冰寒吐息',58]})
 secondBreath(s,fire,ice)
 breathLines(s,149,156.1,fire,ice)
 s.team(156.4,161,all.slice(2),[0,-14]).move(156.4,161,{0:[-4.5,-14],1:[4.5,-14]})
 s.say(145.8,150.4,'去自己的固定位置').say(150.4,156.1,'線不能互相蓋到').say(156.2,161.2,'記住顏色，往北側移動')
 return s
}
scenes.cauterize=(k,v)=>{
 const s=script(crowd([0,-14],{0:[-4.5,-14],1:[4.5,-14]})),vow=vowPath(k)
 dragons(s,{to:161.2},{to:161.2})
 const ice=chilled(k),fire=all.slice(2).filter(i=>!ice.includes(i)),side=v?1:-1
 s.foe('邪外',{...nidStyle,r:0,at:[11*side,-34],face:180,from:162.4,to:169,nose:true}).foe('聖外',{...hraeStyle,r:0,at:[-11*side,-34],face:180,from:162.4,to:169,nose:true})
 secondBreath(s,fire,ice)
 vowPill(s,k,161.2,179.2,3)
 const west=side<0?[0]:[1],back=(ids,x)=>Object.fromEntries(ids.map((i,n)=>[i,[x+[-2.6,2.6,0][n],n===2?-10.4:-13]]))
 s.move(163.2,166,{0:[-11,-19.6],1:[11,-19.6],...back(ice,11*side),...back(fire,-11*side)})
 const nidTank=side<0?0:1
 lasting(s,169.4,27,nidTank,2945);lasting(s,169.4,27,1-nidTank,2946)
 s.hit({t:168.6,kind:'stack',from:'邪外',b:180,area:['rect',80,22],lead:5,need:4,ids:[nidTank,...ice],color:'#ff7a45',d:['邪炎俯衝',95,'','最前面的人傷害最高']})
 s.hit({t:168.6,kind:'stack',from:'聖外',b:180,area:['rect',80,22],lead:5,need:4,ids:[1-nidTank,...fire],color:'#8fc8ff',d:['聖力俯衝',95]})
 s.move(169.2,172.6,crowd([0,-20]))
 s.hit({t:175.6,kind:'near',at:[O,[0,25]],area:['c',20],lead:5,d:['空降',60,'','離落地點越近越痛']})
 s.foe('邪3',{...nidStyle,at:O,face:180,from:174.7}).foe('聖3',{...hraeStyle,at:[0,25],face:0,from:174.7})
 const at=[0,-20],stay=[vow[3],vow[4]]
 s.move(175.7,178,Object.fromEntries(all.map(i=>[i,i===stay[0]?plus(at,[-.7,0]):i===stay[1]?plus(at,[.7,0]):[0,-11.5]])))
 s.hit({t:179.2,kind:'stack',at,area:['c',5],lead:3,need:2,ids:stay,color:'#c77bff',d:['滅殺的誓言',36,'','剛好兩人分攤']})
 notice(s,169.4,196.4,'火傷',[nidTank],2945,'red');notice(s,169.4,196.4,'凍傷',[1-nidTank],2946,'sky')
 for(const i of invulnTanks('cauterize',k))immune(s,i,168.6,168.6,[-62,0])
 s.say(161.2,168.6,'站到相反屬性那半場').say(169,175.6,'到北側場邊').say(175.7,179.2,roles[stay[0]]+' 傳給 '+roles[stay[1]]).say(179.8,201.8,'狂暴前擊破')
 return s.fall(killTime('cauterize'),'邪3','聖3')
}
// Phase 7. The king holds the middle and looks at the tank who has him, but a
// mechanic holds him in place until its last hit. The explosions and towers
// follow the way he looked when he began to cast.
const edgeSpots=[pol(300,8),pol(60,8),pol(180,8)]
const king=(s,front=0,o={})=>s.foe('王',{label:'王',r:8,at:O,color:'#ffd68a',...o}).aim('王',-1e9,front)
const baitOrder=(k,n)=>[k?[4,5]:[2,3],k?[6,7]:[4,5],k?[2,3]:[6,7]][n%3]
// Trinity: the two swings after each mechanic, and whether he faces south then.
// The tanks take turns. After the towers both stand south, and the one who takes
// over just stays there. The last one goes to A, so the towers lie as before.
const swings=[[44.2,48.3],[68.7,72.7],[101.9,106],[123.1,127.2],[148.7,152.7],[181.9,185.9],[203.1,207.1],[229.7,233.7]]
const swingSouth=[0,1,0,0,1,0,0,0]
// After 1-1-6 the tank from the front tower takes him and stays on that side, so
// the king keeps looking north.
const southAt=(n,way)=>swingSouth[n]&&!way
const towerTeams=[[2,4,6],[3,5,7],[0,1]]
// Healers toward him, the two others beside each other, the tanks side by side.
// `six` and `two` are how far the towers' players stand from the middle.
const towerSpots=(six,two)=>{
 const at={}
 for(const [ids,deg] of [[towerTeams[0],300],[towerTeams[1],60]]){
  const side=turn([0,1.6],deg-90),mirror=deg>180?1:-1
  ids.forEach((i,j)=>at[i]=j?plus(pol(deg,six+.4),side.map(x=>x*(j===1?mirror:-mirror))):pol(deg,six-1.7))
 }
 return Object.assign(at,{0:[-1.5,two],1:[1.5,two]})
}
// 1-1-6: six front left, a tank front right, and the one who is invulnerable
// behind him. In the first round that is the one who is not next on his list.
const soloSpots=(back,six,two)=>({...places([2,3,4,5,6,7],Array(6).fill(pol(300,six))),[1-back]:pol(60,six),[back]:[0,two]})
// Where everyone waits during the swings. After the towers the six stay by theirs.
const waits=(k,n,way=0)=>{
 const south=southAt(n,way),front=n%2,west=south?front===1:k===1&&!way,far=k===1?7.6:9.4
 const rest=n%3===1&&way?places([2,3,4,5,6,7],Array(6).fill(pol(300,9.9))):n%3===1&&south?towerSpots(9.9,9):crowd(k===1?[0,12]:[0,11.4])
 return {...rest,[front]:[0,south?far:-far],[1-front]:pol(south?(west?240:120):(west?300:60),k===1?7.6:9)}
}
const under=(n,way)=>[0,southAt(n,way)?-.6:.6]
const after=(k,n,way)=>{const at=waits(k,n,way);return all.map(i=>i===baitOrder(k,n)[1]?under(n,way):at[i])}
// The debuffs of every swing so far. They come a moment after the swing, and a
// second swing of a pair adds a stack and starts the seconds anew.
function bladeMarks(s,k,id){
 const from=timing[id][0][1],to=timing[id].at(-1)[1]
 swings.forEach((pair,n)=>pair.forEach((hit,m)=>{
  const bait=baitOrder(k,n)[m],t=hit+.3
  for(const [i,status,long] of [[n%2,3136,37],[1-n%2,3135,37],[bait,3136,37],[bait,3135,37],[bait,2940,60]]){
   if(t>=to||t+long<=from)continue
   const own=s.marks.find(o=>o.i===i&&o.icon===status&&o.to>=t)
   if(own)own.to=t
   s.mark(t,t+long,i,status,own?2:1).timer(t,long,i,status)
  }
 }))
 return s
}
// Who is first and second on his list. The tanks swap while he casts the next
// mechanic, when a provoke cannot turn him. In every recording the first one of
// a pair of swings is the one named here, the provokes themselves are not in them.
const swapTimes=[18.4,50.7,75.2,108.4,129.6,155.2,188.4,209.6]
function enmity(s,id){
 const from=timing[id][0][1],to=timing[id].at(-1)[1]
 swapTimes.forEach((t,n)=>{
  const until=swapTimes[n+1]??1e9
  if(until<=from||t>=to)return
  s.tag(t,until,n%2,'一仇').tag(t,until,1-n%2,'二仇')
  if(n&&t>=from)s.say(t-.4,t+2.6,roles[n%2]+' 挑釁，變成一仇')
 })
 return s
}
// The sword colour picks the ring, just after the first hit of the mechanic.
function ascalon(s,t,fire){
 overFoe(s,'王',t-6,t,(p,face,now)=>(fire?fireSword:iceSword)(p,now))
 s.hit({t,at:O,area:fire?['c',8]:['d',8,50],lead:5.4,color:fire?'#ff5a3c':'#59b8ff',d:[fire?'阿斯卡隆之焰':'阿斯卡隆之冰',99,'','即死級']})
 s.pill(t-6,t,fire?'紅劍　圈外':'藍劍　圈內',0,fire?'red':'sky')
}
// Two swings: the tank in front, the other tank, and the closest of the rest.
function trinity(s,k,n,go,free=go,way=0){
 const [t1,t2]=swings[n],front=n%2,back=1-front,ids=baitOrder(k,n),spots=waits(k,n,way)
 s.aim('王',free,String(front))
 s.move(go,t1-.25,{...spots,[ids[0]]:under(n,way)})
 s.move(t1+.25,t2-.6,{[ids[0]]:spots[ids[0]],[ids[1]]:under(n,way)})
 ;[t1,t2].forEach((t,m)=>{
  s.hit({t,kind:'bust',on:front,area:['c',3],ids:[front],ok:[front],lead:2.4,color:'#9a6bff',d:m?null:['三劍一體',58,'T','前面坦克：暗耐性降低']})
  s.hit({t,kind:'bust',on:back,area:['c',3],ids:[back],ok:[back],lead:2.4,color:'#ffe9a0',d:m?null:['三劍一體',58,'T','另一名坦克：光耐性降低']})
  s.hit({t,kind:'bust',on:ids[m],area:['c',3],ids:[ids[m]],ok:[ids[m]],lead:2.4,color:'#ff8a5c',d:m?null:['三劍一體',56,'','最近的一人，每多一層多約 1.5 萬']})
 })
 // Whoever was hit makes room: the closest one before the second swing, the tanks by
 // trading places while he casts the next mechanic.
 for(const [tank,what,icon,style] of [[front,'暗屬性耐性降低',3136,'violet'],[back,'光屬性耐性降低',3135,'sky']]){
  notice(s,t1+.3,t2,what,[tank,ids[0]],icon,style)
  if(n<7)notice(s,t2,swapTimes[n+1],what,[tank],icon,style)
 }
 s.say(t1-3.4,t1,roles[ids[0]]+' 進中央接刀').say(t1+.1,t2,roles[ids[0]]+' 退、'+roles[ids[1]]+' 進')
 if(n<7)s.say(t2+.1,t2+1.8,'下一招讀條時 '+roles[back]+' 挑釁')
}
// Each spot fires along its arrow and both sides of it, seven yalms a step.
function exaflare(s,k,t,fire,arrows,stay){
 s.move(t-5.4,t-2,crowd(fire?[7.4,4.4]:[5.4,4]))
 const heads=arrows.flatMap((d,n)=>[d,d-90,d+90].map(b=>[edgeSpots[n],b]))
 s.art(t-5.6,t,now=>heads.map(([p,b])=>g(px(p),`<g transform="rotate(${b})"><path d="M-15,-38 L0,-53 L15,-38" fill="none" stroke="#ffe2a0" stroke-width="5" opacity="${.6+.3*Math.sin(now*6)}"/></g>`)).join(''))
 for(let n=0;n<6;n++){
  const at=n?heads.map(([p,b])=>plus(p,pol(b,7*n))).filter(p=>Math.hypot(...p)<27):edgeSpots
  if(at.length)s.hit({t:t+1.9*n,at,area:['c',6],lead:n?1.7:6,color:'#ffb14d',d:n?null:['百京火光劍',99,'','一路往外炸六次']})
 }
 ascalon(s,t+.3,fire)
 s.move(t+.35,t+1.75,crowd([0,8.2]))
 if(!stay)s.move(t+2.05,t+3.2,crowd([0,12.6]))
 s.say(t-7,t,'看劍色，靠在後方地火旁').say(t+.1,t+1.9,'進後方地火中心').say(t+1.95,t+5,stay?'兩側直向，原地不動':'再往後退一步')
}
// The first hit, a pause of about two seconds, then one after another.
const towerTime=(t,n)=>n?t+2.2+1.07*(n-1):t
function akhEdge(s,k,t,count,fire,n,way,safe){
 const last=towerTime(t,count-1),back=safe[0]??1-n%2,solo=1-back,spots=(six,two)=>way?soloSpots(back,six,two):towerSpots(six,two)
 const teams=way?[[2,3,4,5,6,7],[solo],[back]]:towerTeams
 const share=way?[['死亡輪迴劍',19,'','每下，六人分攤後每人'],['死亡輪迴劍',75,'T','每下，一名坦克單吃'],['死亡輪迴劍',142,'T','每下，一名坦克單吃背後的塔']]
  :[['死亡輪迴劍',38,'','每下，三人分攤後每人'],null,['死亡輪迴劍',62,'T','每下，雙坦分攤後每人']]
 s.move(t-5.7,t-1.6,fire?spots(9.9,9):spots(7.1,7))
 for(let n=0;n<count;n++)edgeSpots.forEach((at,m)=>s.hit({t:towerTime(t,n),kind:'tower',at,area:['c',4],lead:n>1?1:n?2:5.6,need:teams[m].length,ids:teams[m],color:m<2?'#ff5a4d':'#59b8ff',d:n?null:share[m]}))
 ascalon(s,t+.1,fire)
 s.move(t+.2,t+1.6,spots(7.1,7))
 s.say(t-6,t,way?'六人左前　'+roles[solo]+' 右前　'+roles[back]+' 背後':'H1 D1 D3 左前　H2 D2 D4 右前　雙坦背後').say(t+.1,last,'往內靠，別踏出塔')
 for(const i of safe)immune(s,i,t,last,[0,32])
}
// Behind him and to both sides of his front, `back` is the way his back looks.
// First blast, then clockwise or anticlockwise, always from across the ring.
function gigaflare(s,k,t,fire,first,clock,back){
 const order=[0,1,2].map(n=>pol((back+120*(first+n*(clock?1:2)))%360,14))
 const opposite=(p,r)=>{const d=Math.hypot(...p);return [-p[0]/d*r,-p[1]/d*r]}
 const one=opposite(order[0],fire?9.6:6.6)
 const two=k===1?plus(order[0].map(x=>x*.92),opposite(order[1],3)):opposite(order[1],10.4)
 const three=k===1?plus(order[0].map(x=>x*.92),opposite(order[2],3)):opposite(order[2],10.4)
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
 // Footage: the two eyes belong to the scene before, on the square floor. Here the
 // round floor is empty until he comes.
 king(s,0,{from:9.4,at:[0,-12]}).aim('王',9.4,180).aim('王',18.4,'0').fly('王',18.6,20.4,O)
 s.hit({t:0,kind:'raid',d:['衝擊波',42,'','之後每跳約 1.4 萬']})
 lasting(s,.3,9,all,2951)
 // MT lets him come in, then runs through him to turn him to A.
 const at=waits(k,0)
 s.move(18.8,22.6,{1:at[1]}).move(20.6,23.4,{0:at[0]})
 s.hit({t:15.7,kind:'raid',d:['異史終結',120,'','無減傷']})
 notice(s,0,9.3,'出血',all,2951,'red')
 s.say(0,9.3,'補滿，還不要上盾').say(9.8,15.7,'盾和團減全部疊上').say(16,24.8,'回滿，等龍威騎神可以選取')
 return enmity(s,'alt')
}
const inward=[135,225,0],straight=[90,180,180]
const ready=k=>{const at=waits(k,0);return crowd([0,9.6],{0:at[0],1:at[1]})}
// Every skill of every round is a mechanic of its own. They share the script of
// their kind and go on from the swings of the one before. `n` counts the pairs of
// swings, and ways.js says who shares the towers and which guide a number means.
const exaRound=(id,t,n)=>scenes[id]=(edition,v)=>{
 const k=guideOf(edition),s=script(n?after(k,n-1):ready(k));king(s)
 exaflare(s,k,t,!v,v?straight:inward,k===2&&v)
 trinity(s,k,n,t+4.3)
 return enmity(bladeMarks(s,k,id),id)
}
const akhRound=(id,t,n,count)=>scenes[id]=(edition,v)=>{
 const k=guideOf(edition),way=splitOf(id,edition),s=script(after(k,n-1)),last=towerTime(t,count-1);king(s)
 akhEdge(s,k,t,count,!v,n,way,invulnTanks(id,edition))
 trinity(s,k,n,last+.5,last+2.1,way)
 return enmity(bladeMarks(s,k,id),id)
}
const gigaRound=(id,t,n,first)=>scenes[id]=(edition,v)=>{
 const k=guideOf(edition),back=splitOf(id,edition)?180:0,s=script(after(k,n-1,splitOf(id,edition)));king(s,180-back)
 gigaflare(s,k,t,!v,first,!v,back)
 s.aim('王',t+4.3,String(n%2))
 trinity(s,k,n,t+9.3)
 return enmity(bladeMarks(s,k,id),id)
}
exaRound('exa7',35.9,0)
akhRound('akh7',56.9,1,5)
gigaRound('giga',83.7,2,0)
exaRound('exa7b',114.7,3)
akhRound('akh7b',135.8,4,6)
gigaRound('gigab',163.7,5,1)
exaRound('exa7c',194.7,6)
akhRound('akh7c',215.8,7,7)
scenes.morn7=edition=>{
 const k=guideOf(edition),s=script(after(k,7,splitOf('morn7',edition)));king(s)
 const one=[2,3,0],two=[6,7,1],near=pos=>pos.map(x=>x*.42)
 s.move(234.4,239,{...places(one,edgeSpots),...places([6,7],edgeSpots.map(near)),4:[-4.6,1.8],5:[4.6,1.8]}).move(236,240,{1:near(edgeSpots[2])})
 s.move(246.45,248.6,places(two,edgeSpots))
 ;[one,two].forEach((ids,n)=>edgeSpots.forEach((at,m)=>s.hit({t:[246.3,249.5][n],kind:'tower',at,area:['c',4],lead:n?2.6:5.6,need:1,ids:[ids[m]],d:n||m?null:['無盡頓悟劍',999,'','踩塔的人會倒下，沒人踩就全滅']})))
 s.down(246.3,one).down(249.5,two)
 s.say(234.4,246.3,'H1 左前　H2 右前　MT 背後').say(246.4,249.5,'D3 左前　D4 右前　ST 背後').say(249.6,252.6,'第三組不踩，打到最後')
 s.fall(killTime('morn7'),'王')
 return enmity(bladeMarks(s,k,'morn7'),'morn7')
}
// Auto-attacks on the phase clock: foe, name, damage, who takes it, when. The
// times and the unmitigated damage are medians of public kills. The king's
// autos in phase 7 are Trinity, which the scripts of that phase hold.
const autoAttacks={
 1:[['騎','騎士普攻',16,k=>k?1:0,[3.9,10.9,14,30.3,33.4,36.4,77.9,81,84,88.1,96.1,105.2,115.5]],
    ['戰','戰士普攻',26,k=>k?0:1,[3.9,6.9,10,13,16,27.2,30.2,33.2,36.3,62.8,65.9,68.9,71.9,75,78,81,90.1,93.2,96.2,99.2,108.3,111.3,114.3,117.4,120.4]]],
 2:[['王','騎神普攻',32,(k,t)=>heelTank(k,t>60?'heel':'mercy'),[-5.1,-2,64.9]]],
 3:[['邪','邪龍普攻',31,()=>0,[7.1,10.2,13.3,62.7,65.8,89.3,92.4,95.6,98.7,101.9]]],
 4:[['藍','龍眼普攻',17,()=>0,[7.2,10.3,12.5,22.8,26,29.1,32.3,35.4,38.6,49,52.1,55.3,58.5,61.6]],
    ['紅','龍眼普攻',17,()=>1,[7.2,10.3,12.5,22.8,26,29.1,32.3,35.4,38.6,49,52.1,55.3,58.5,61.6]]],
 5:[['王','騎神普攻',32,(k,t)=>t<60?0:heelTank(k,t<100?'heel5':'meteors'),[14.3,17.5,65.6,149.2]]],
 6:[['邪','邪龍普攻',18,()=>0,[22.4,25.6,38.8,73.8,76.9,109,112.2,140.6,143.7,146.8,159.1]],
    ['聖','聖龍普攻',18,()=>1,[22.5,25.6,38.8,41.9,73.8,76.9,80,99.8,102.9,106,109.1,112.2,140.6,143.8,146.9,159.1]]]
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
