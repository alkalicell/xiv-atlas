// Yalms: x east, y south, zero in the middle. Where each place comes from stands
// in sites/dmu/POSITIONS.md. The order of the seats is that of the roles.
// Unmitigated damage has not been collected yet, so every hit says 0.
const placesOf=(ids,spots)=>Object.fromEntries(ids.map((i,n)=>[i,spots[n]]))
const sameSpot=(ids,p)=>Object.fromEntries(ids.map(i=>[i,p]))
const allTo=p=>all.map(()=>p)
const teamMT=[0,2,4,6],teamST=[1,3,5,7],support=[0,1,2,3],dealers=[4,5,6,7]
const namesList=ids=>ids.map(i=>roles[i]).join(' ')
// What the corner of the picture lists: the debuffs, lines and marks that somebody has to
// deal with, from the moment they appear. One or two players go by name, more by number.
const whoHas=ids=>ids.length===8?'全員':ids.length<3?namesList([...ids].sort((a,b)=>a-b)):(ids.every(i=>i<4)?'坦補 ':ids.every(i=>i>3)?'輸出 ':'')+ids.length+' 人'
const given=(s,from,to,name,ids,status=0,style='',todo='')=>ids.length?s.pill(from,to,name+'　'+whoHas(ids)+(todo&&'，'+todo),status,style):s
const flipX=([x,y])=>[-x,y],flipY=([x,y])=>[x,-y],halfTurn=([x,y])=>[-x,-y]
const hurt=(name,role='',note='')=>[name,0,role,note]
const deadly=name=>[name,99,'','即死級']
const addAutos=()=>{}
// The name of the skill next to the tank who is invulnerable, around these hits. In
// P3 it stands beside them, since the cast bar of the boss is above.
const immune=(s,who,first,last=first,[dx,dy]=[0,-38])=>s.art(first-3,last+.6,now=>{
 if(!showInvuln)return ''
 const [x,y]=drawnAt(s,who,now)
 return '<g data-invuln="'+who+'">'+tag([x+dx,y+dy],roles[who]+' '+skillOf(who),gold)+'</g>'
},'over')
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
// What the boss himself shows, after pictures of the fight: two rings turn around
// him, each with two orbs. The colour of a ring is the element. A blue orb says that
// it is real, a red one with a question mark that it is false.
const ringInk={火:['#ff9a2e','#fff0b0'],冰:['#8fe9ff','#f4feff'],雷:['#9a4dff','#e6c9ff']}
const orbArt=(p,real,size=24)=>circle(p,size*.56,real?'#7cc4ff':'#ff4a3d',5,'none',.45,'filter="url(#glow)"')+sprite('assets/orb-'+(real?'true':'false')+'.png',p[0]-size/2,p[1]-size/2,size,size)
// A stroke that swells from nothing up to the orb at its end.
function swoosh(r,start,turn,width){
 const out=[],back=[]
 for(let n=0;n<=18;n++){
  const u=n/18,a=(start+turn*u)*Math.PI/180,w=width*Math.sin(Math.PI*Math.min(.86,u*.86+.02))
  out.push([Math.cos(a)*(r+w/2),Math.sin(a)*(r+w/2)]);back.unshift([Math.cos(a)*(r-w/2),Math.sin(a)*(r-w/2)])
 }
 return 'M'+out.concat(back).map(q=>q.map(x=>x.toFixed(1)).join(' ')).join('L')+'Z'
}
// Small flames, shards or sparks along the ring, so that its element shows without colour.
const ringBits={
 火:(r,a,w)=>'<path transform="rotate('+a+') translate('+(r+3)+' 0)" d="M-1 7Q'+(5+w*.5)+' 5 '+(5+w)+' -7Q'+(2+w*.3)+' -2 -1 -4Z"/>',
 冰:(r,a)=>'<path transform="rotate('+a+') translate('+(r+4)+' 0)" d="M0 -3L8 0L0 3L-3 0Z"/>',
 雷:(r,a,w)=>'<path transform="rotate('+a+') translate('+r+' 0)" d="M-4 -8L'+(4+w)+' -2L'+(-3-w)+' 2L4 8" fill="none" stroke-width="1.8"/>'
}
function magicRing(p,name,real,r,now,way){
 const [ink,light]=ringInk[name],spin=now*46*way,bits=seq(10).map(n=>ringBits[name](r,n*36+(name==='冰'?0:7*Math.sin(now*5+n*2)),2*Math.sin(now*9+n*2.3))).join('')
 const arcs=w=>swoosh(r,10,158,w)+swoosh(r,190,158,w)
 return g(p,circle(O,r,ink,7,'none',.3,'filter="url(#glow)"')+circle(O,r,ink,1.6,'none',.75)+
  '<g transform="rotate('+spin.toFixed(1)+')'+(way<0?' scale(1 -1)':'')+'"><path d="'+arcs(9)+'" fill="'+ink+'"/><path d="'+arcs(4)+'" fill="'+light+'"/><g fill="'+light+'" stroke="'+light+'" stroke-width=".6" stroke-linejoin="round" opacity=".9">'+bits+'</g></g>')+
  [168,348].map(a=>orbArt(plus(p,[Math.cos((spin+a*way)*Math.PI/180)*r,Math.sin((spin+a*way)*Math.PI/180)*r]),real)).join('')
}
// The list in the lower left corner gives the names to the rings. The upper one holds
// the title and the hits.
const orbs=(s,from,to,list)=>{
 const rings=list.filter(([name])=>ringInk[name])
 if(rings.length)s.art(from,to,now=>rings.map(([name,real],n)=>magicRing(px(foeAt(s,'王',now).at),name,real,rings.length>1?[54,37][n]:46,now,n?-1:1)).join(''))
 return s.art(from,to,()=>list.map(([name,real],n)=>sprite('assets/orb-'+(real?'true':'false')+'.png',-238,184+(n-list.length+1)*36,32,32)+txt([-179+7.5*(name.length-1),200+(n-list.length+1)*36],name+(real?'　真':'　假'),real?'#9fd0ff':'#ff9a8f',15)).join(''),'over')
}
// Chaos and the newborn one have two orbs beside them while they cast: blue when it
// is real, red with a question mark when it is false.
const casterOrbs=(s,from,to,who,real)=>s.art(from,to,now=>{
 const [x,y]=px(foeAt(s,who,now).at).map(n=>Math.max(-212,Math.min(212,n))),sway=1.5*Math.sin(now*3)
 return circle([x,y],30,real?'#5aa8ff':'#ff4a3d',6,'none',.35,'filter="url(#glow)"')+[-1,1].map(side=>orbArt([x+side*33,y+8+side*sway],real,24)).join('')
},'over')
// His wings, seen from above. Those in `lit` glow white with a pink edge, the others
// stay grey. -1 is his left.
const wings=(s,from,to,lit)=>s.art(from,to,now=>{
 const {at,face}=foeAt(s,'王',now)
 return [-1,1].map(side=>lit.includes(side)?wingAura(px(at),face,side,['#ffffff','#ff6fae','#ffd9ec'],now):wingAura(px(at),face,side,['#cfc8bd','#6f665c','#efeae2'],now,'raised')).join('')
},'over')
// The statue: a ball of light on the side that is struck, purple on its left and
// yellow on its right, and an eye, purple to look away from, yellow with a question
// mark to look at.
function statueBall(p,purple,now){
 const [ink,light]=purple?['#5b3dff','#cdb8ff']:['#ffb400','#fff3a0'],r=23+1.5*Math.sin(now*6)
 return g(p,circle(O,r+5,ink,10,ink,.5,'filter="url(#glow)"')+circle(O,r,light,1.6,ink,.95)+circle([0,0],r*.62,'none',0,light,.6,'filter="url(#glow)"')+circle(O,r*.34,'none',0,'#fff',.95)+
  '<g fill="none" stroke="'+light+'" stroke-width="1.8" stroke-linejoin="round">'+seq(5).map(n=>'<path transform="rotate('+(n*72+now*50).toFixed(1)+')" d="M'+(r*.4).toFixed(1)+' 0L'+(r*.68).toFixed(1)+' -4L'+(r*.8).toFixed(1)+' 3L'+(r*1.22).toFixed(1)+' -2"/>').join('')+'</g>')
}
function statueEye(p,away,now){
 const [ink,light,core]=away?['#8a2be2','#e7c8ff','#fff']:['#ffc21f','#fff2b0','#ffdf6a'],beat=1+.04*Math.sin(now*5)
 const lid='M-46 0Q-20 -25 0 -25Q20 -25 46 0Q20 25 0 25Q-20 25 -46 0Z'
 return g(p,'<g transform="scale('+beat.toFixed(3)+')"><path d="'+lid+'" fill="'+ink+'" stroke="'+ink+'" stroke-width="9" opacity=".55" filter="url(#glow)"/><path d="'+lid+'" fill="'+(away?'#3a0d63':'#a86400')+'" stroke="'+light+'" stroke-width="2"/>'+
  circle(O,18,light,1.6,ink)+(away?circle(O,10,'none',0,core,.95)+circle(O,14,light,1.2,'none',.8):'<text y="12" font-size="36" font-family="Georgia, serif" font-weight="700" fill="#e0322c" stroke="#fff2b0" stroke-width="2.4" paint-order="stroke" text-anchor="middle">?</text>')+'</g>')
}
const ice='#8fd8ff',volt='#b98cff',flame='#ff8a4c'
// The ice takes two of the four quarters, here the north-east and south-west.
const iceFan=(s,t)=>s.hit({t,from:O,b:[45,225],area:['cone',90,40],lead:4.2,color:ice,d:deadly('擴大大冰封')})
// The lightning takes two of four stripes of 10. Here they run from the
// north-west to the south-east, or the other way with `turned`.
const stripes=(s,t,turned=false)=>s.hit({t,at:turned?[[3.54,3.54],[-10.6,-10.6]]:[[3.54,-3.54],[-10.6,10.6]],b:turned?45:135,area:['strip',40,10],lead:4.2,color:volt,d:deadly('劈啪啪大雷電')})
// Who has the trap at each of the three passes: one tank or healer, one dealer.
const trapHolders=[[0,5],[3,6],[2,7]]
const trap=5078
// Debuffs that count down in the game, with the seconds they show there. `got` is when
// the player got it, where that is before this mechanic. The seconds are those of two
// kills, see sites/dmu/POSITIONS.md. What has no time there has none here.
const counts=(s,from,to,ids,icon,seconds,got=from)=>s.mark(from,to,ids,icon).timer(got,seconds,ids,icon)
const trapTimes=[[5,44.7],[68,50.1],[49,118.8]]
const trapNote=(s,from,to,round)=>given(s,from,to,'連環環陷阱',trapHolders[round],trap)
const holdsTrap=(s,from,to,round)=>counts(s,from,to,trapHolders[round],trap,...trapTimes[round])
// 大雷電 leaves the tank open to lightning for 4 seconds. The second one comes after 3,
// so for a tank who takes both the seconds start again.
const shocked=(s,t,[a,b])=>{counts(s,t+.1,t+(a===b?3.1:4.06),a,2998,4);counts(s,t+3.1,t+7.06,b,2998,4)}
// Four share it. The other three are pushed over, a second after the hit.
function passTrap(s,t,round){
 const held=trapHolders[round]
 s.hit({t,kind:'stack',on:held,area:['c',6],lead:3,need:4,d:hurt('連環環陷阱','','四人分攤，傳給其中一人')})
 for(const h of held)s.hit({t:t+1.2,kind:'push',from:placeAt(s,h,t),lead:1,quiet:true})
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
 if(invulnTank('ruin')===0){
  s.hit({t:18.7,kind:'bust',...cone,lead:3,toward:0,ids:[0],ok:[0],d:hurt('惡狠狠大毀滅 第 2 下','T')})
  immune(s,0,15.6,18.7)
  return s.say(0,10.6,'其他人在王的南側集合').say(10.6,15.6,'MT 開無敵').say(15.6,18.8,'ST 挑釁，第二下也打 MT').say(18.8,25,'準備分左右')
 }
 s.move(15.7,17.6,{0:[7.4,-3.2]}).move(15.7,18.2,{1:[0,-6.5]})
 s.hit({t:18.7,kind:'bust',...cone,lead:3,toward:1,ids:[1],ok:[1],d:hurt('惡狠狠大毀滅 第 2 下','T')})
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
 s.hit({t:35.1,kind:'push',from:[0,-20],ids:linked,lead:3,d:hurt('波動彈')})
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
 counts(s,42.6,46.56,struckBy,2941,4)
 s.move(42.7,44.6,Object.fromEntries(struckBy.map(i=>[i,[lane[i][0],8]])))
 s.move(43.2,45.8,placesOf(rest,struckBy.map(i=>lane[i])))
 s.hit({t:46,kind:'tower',at:struckBy.map(i=>lane[i]),area:['c',4],lead:3,need:1,d:hurt('爆炸')})
 holdsTrap(s,44.7,49.7,0);holdsTrap(s,50.3,57,1)
 const [out,inner]=mmw?[8.8,6.1]:[8.4,4.7]
 s.move(46.1,49.4,all.map(i=>[(west(i)?-1:1)*(trapHolders[0].includes(i)?out:inner),0]))
 passTrap(s,49.7,0)
 orbs(s,48.7,53.9,[['冰',1],['雷',!v]])
 s.move(51.75,53.5,all.map(i=>placeAt(s,i,51.75)[0]>0?[5,6.5]:[-6.5,-5]))
 iceFan(s,53.7);stripes(s,53.7)
 given(s,29.3,35.1,'神像連線',linked,0,'yellow').pill(32.4,38.4,v?'火是假的，分攤':'火是真的，分散',0,v?'red':'blue')
 given(s,42.6,46,'魔法受傷加重',struckBy,2941,'red','不能踩塔')
 trapNote(s,44.7,49.7,0);trapNote(s,50.3,57,1)
 s.say(25,29.3,'坦補在西，輸出在東').say(29.3,32.4,swapped?'坦補去東側等推，輸出去西側':'被連的四人往北站').say(32.4,35.1,'看冰和火的真假').say(35.1,38.4,v?'進安全區，四人疊好':'進安全區分散').say(38.4,42.6,'回場中排成一排').say(42.6,46.1,'沒被打到的照順序補塔').say(46.1,49.8,'四人一組分攤陷阱').say(49.8,53.8,'去最近的安全區').say(53.8,57,'補血，準備全體攻擊')
 return s
}
function hyperdrive(s,at,first,who=0){
 s.hit({t:at,kind:'raid',d:hurt('制裁之光')})
 first.forEach((t,n)=>s.hit({t,kind:'bust',on:who,area:['c',5],ids:[who],ok:[who],lead:n?1.8:2.6,d:n?null:hurt('超驅動','T','連續三下')}))
 return s
}
const tankAlone=[[-.1,-6.5],[-3.1,3.4],[2.9,3.4],[4.2,4.8],[-.1,3.4],[-1.4,5.4],[1.4,6.4],[-3.4,6]]
scenes.hyper=()=>{
 const s=kefka(script(tankAlone))
 holdsTrap(s,57,72,1)
 hyperdrive(s,62.7,[65.8,67.8,69.8])
 s.say(57,62.7,'全體攻擊，開減傷').say(62.7,69.9,'MT 在北，其他人離他 5 公尺以上').say(69.9,72,'準備第二次神像')
 return s
}
scenes.hyper2=()=>{
 const who=invulnTank('hyper2'),s=kefka(script(who?[tankAlone[1],tankAlone[0],...tankAlone.slice(2)]:tankAlone))
 holdsTrap(s,125,142,2)
 hyperdrive(s,132.4,[135.6,137.7,139.7],who);immune(s,who,135.6,139.7)
 s.say(125,132.4,'全體攻擊，開減傷').say(132.4,139.8,roles[who]+' 在北，其他人離他 5 公尺以上').say(139.8,142,'準備看箭頭')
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
 // The tank who is invulnerable takes both cones. Otherwise each takes one.
 const alone=invulnTank('image2'),tank=alone??0,other=1-tank,next=alone??1
 const way=isMmw(k)?['four','corners','jp'][wayOf('image2',k)]:'jp',plan=gatherings[way]
 const s=graven(kefka(script(plan.wait)),['頭','手']),first=v?support:dealers
 const heads=[first,all.filter(i=>!first.includes(i))]
 holdsTrap(s,72,118.1,1);holdsTrap(s,118.8,125,2)
 const pools=[]
 const need=way==='jp'?8:way==='four'?4:2
 // One round: the four on the head drop circles, the four on the hand rocks.
 function round(n,from,go,drop,rock,leave){
  const heavy=heads[n],thrown=heads[1-n],spots=plan.drop[n]
  for(const i of heavy)s.link(from,drop,'神頭',i,'red')
  for(const i of thrown)s.link(from,rock,'神手',i,'volt')
  given(s,from,drop,'重力彈',heavy,0,'red');given(s,from,rock,'岩石彈',thrown,0,'yellow')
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
  s.art(t-5.2,t,now=>statueBall(px([side*9,-20]),side<0,now),'over')
  s.pill(t-5.2,t,side<0?'左側發光，去右半場':'右側發光，去左半場',0,'yellow')
  s.hit({t,from:O,b:side<0?270:90,area:['cone',180,40],lead:3,color:side<0?'#b45cff':'#ffd84d',d:deadly(side<0?'重力波':'撲殺的神氣')})
 }
 const side=v?1:-1,safe=([x,y])=>[-side*x,y]
 orbs(s,82.1,87.3,[['冰',1]]);iceFan(s,87.1)
 round(0,80.1,82.7,87.2,91.2,blocks=>walkRound(s,91.3,96.6,{[tank]:[.1,-8.4],[other]:safe([2.6,2.9]),2:safe([4.8,1.2]),3:safe([5.6,2.8]),4:safe([8.9,-.7]),5:safe([8.2,1.4]),6:safe([10.4,-.2]),7:safe([9.8,1.9])},blocks))
 const cone={from:'王',area:['cone',120,40]}
 s.hit({t:97.1,kind:'bust',...cone,toward:tank,ids:[tank],ok:[tank],lead:4.5,d:hurt('惡狠狠大毀滅 第 1 下','T')})
 if(alone===undefined)s.move(97.2,99.6,{0:safe([6.3,-1.9])}).move(97.2,99.6,{1:safe([.9,-7])})
 else{
  s.move(97.2,99.6,{[tank]:safe([.9,-7])})
  immune(s,tank,97.1,100.2)
 }
 s.hit({t:100.2,kind:'bust',...cone,toward:next,ids:[next],ok:[next],lead:3,d:hurt('惡狠狠大毀滅 第 2 下','T')})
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
 trapNote(s,109.8,118.1,1);trapNote(s,118.8,125,2)
 const where=way==='jp'?['八人在南側疊好','八人在北側疊好']:way==='four'?['MT 組在北、ST 組在南，各四人疊好','往場中靠一步，各四人疊好']:['去最近的安全斜角，兩人一組','往場中靠一步，兩人一組']
 s.say(72,80.1,way==='jp'?'全員到王的南側':way==='four'?'MT 組在北，ST 組在南':'兩人一組站四方').say(80.1,82.6,'看連的是頭還是手').say(82.6,87.3,where[0]).say(87.3,91.3,'連手的去放岩石彈，其他人回場中').say(91.3,97.2,'神像哪邊發光，就去另一邊').say(97.2,101.2,alone===undefined?'ST 接第二下':roles[other]+' 挑釁，第二下也打 '+roles[tank]).say(101.2,105.9,where[1]).say(105.9,109.9,'連手的去放岩石彈，其他人回場中').say(109.9,114.5,'再躲一次半場').say(114.5,118.2,way==='jp'?'坦補在西，輸出在東':'坦補在北，輸出在南').say(118.2,121,'進紫圈踩掉').say(121,125,way==='jp'?'補滿血量':'把剩下的紫圈也踩掉')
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
const arrowStatus=[{上:5079,下:5080,右:5081,左:5082},{上:4876,下:4877,右:4878,左:4879}]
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
 holdsTrap(s,142,167.8,2)
 own.forEach(([a,b],i)=>{counts(s,152.4,159.4,i,arrowStatus[0][a],7);counts(s,152.4,162.4,i,arrowStatus[1][b],10)})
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
 counts(s,174,180,asleep,4894,6);counts(s,174,180,dazed,1283,6)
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
 given(s,152.4,162.4,'同向箭頭',same,0,'yellow');given(s,152.4,162.4,'異向箭頭',same===support?dealers:support,0,'yellow')
 trapNote(s,162.4,167.8,2)
 given(s,163.7,180,'混亂',dazed,1283,'red');given(s,163.7,180,'睡眠',asleep,4894,'blue')
 s.say(142,151.8,'集合等箭頭').say(151.8,159.4,'左邊那支先到時間，先去放').say(159.4,162.5,'換到旁邊放第二支').say(162.5,167.9,'分兩組傳陷阱，別踩傳送陣').say(167.9,173.5,'照自己的位置站開').say(173.5,180.1,'混亂的人踩著傳送陣繞場').say(180.1,180.4,'站起來')
 return s
}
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
 s.art(181.3,186.3,now=>statueEye(px([v?-5:5,-17.1]),!v,now),'over')
 // statueEye draws the eye, so this hit shows no sign of its own.
 s.hit({t:186.3,kind:'gaze',from:v?'神頭':'神手',lead:0,d:v?null:hurt('懶惰的神氣')})
 if(v)s.hit({t:187.1,kind:'stack',on:[2,5],area:['c',6],lead:3.4,need:4,color:gold,d:hurt('呼啦啦大火焰','','四人分攤')})
 else s.hit({t:187.1,kind:'spread',on:all,area:['c',5],lead:3.4,color:flame,d:hurt('呼啦啦大火焰')})
 s.pill(181.3,187.1,v?'火是假的，分攤':'火是真的，分散',0,v?'red':'blue').pill(181.3,186.3,v?'黃色眼睛，面對神像':'紫色眼睛，背對神像',0,'yellow')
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
// Two rows wear their signs above and below, two files to the left and right.
const signBeside=(way,i,n)=>{
 if(way==='signs')return [(i<4?-1:1)*(27+24*n),0]
 if(way==='numbers')return [18*n-9,i<4?-24:24,.7]
 return [0,i%4<2?-28:28]
}
// Three copies of him come out with the dash. They stand close around him, look the
// same way, kick with him and go about two seconds later. The side on which each one
// stands is not certain, so it is the side of the player it jumped at.
const copies=(s,end,kick,face,targets)=>s.art(end+.3,kick+2.3,now=>{
 const fade=ramp(now,end+.3,end+.8)*(1-ramp(now,kick+1.9,kick+2.3)),turned=now<kick-5.6?0:1
 return '<g opacity="'+(.92*fade).toFixed(2)+'">'+targets.map(b=>g(px(pol(b,3.3)),circle(O,14.5,'#ff9bd0',1.6,'#371726')+'<path d="M-5 -16L0 -23L5 -16Z" fill="#ff9bd0"/>',turned?face:b)).join('')+targets.map(b=>txt(px(pol(b,3.3)),'分身','#ffe6f2',11.5)).join('')+'</g>'
},'over')
// The rounds from `a` to `b`, counted from zero.
function forsaken(s,k,v,a,b,begin){
 const leave=n=>Math.max(begin+.05,spellAt[n-1]+.15)
 const plan=forsakenPlan(k,v),{way,R,list,turnsOf}=plan
 // Everyone's mark, from the moment it appears until its tower.
 for(const group of ['A','B'])turnsOf[group].forEach((n,turnNo)=>{
  const from=turnNo?spellAt[turnsOf[group][turnNo-1]]+.25:35.4,to=spellAt[n]
  const ids=group==='A'?plan.A:plan.B
  // Until the line breaks up, the first sign and the second lie beside the rows.
  const wear=(since,i,sign,n)=>since<38.4?s.mark(since,39.4,i,sign,0,signBeside(way,i,n)).mark(39.4,to,i,sign):s.mark(since,to,i,sign)
  ids.forEach((i,m)=>wear(from,i,R[group][turnNo][m],0))
  // Marks that the team puts on: circle attack, fan bind, stack ignore.
  const waits=n-(turnNo?turnsOf[group][turnNo-1]:-1)>2||way==='signs'
  if(waits&&(way==='numbers'||way==='signs'||way==='jp'&&turnNo===3)){
   const lead=list[n].byMark
   for(const mark of ['扇','圈','攤'])lead[mark].forEach((i,m)=>wear(from+1.6,i,signNames[mark]+(m+1+(way==='signs'&&lead[mark].length===1&&mark!=='攤'?2:0)),1))
  }
 })
 // The corner lists everyone's first mark, then those of whoever steps in next.
 const told=(from,to,marks)=>{for(const [mark,name,style] of [['攤','分攤','yellow'],['扇','扇形','blue'],['圈','圓形','red']])given(s,from,to,name,marks(mark),0,style)}
 if(!a)told(35.4,39.4,mark=>['A','B'].flatMap(group=>plan[group].filter((i,m)=>R[group][0][m]===mark)))
 for(let n=a;n<=b;n++){
  const {odd,axis,ids,has,to,byMark}=list[n],at=i=>inFrame(to[i],axis),goal=Object.fromEntries(all.map(i=>[i,at(i)]))
  if(odd&&n){
   // The end before this round decides where the kick goes.
   const past=R.past[n/2-1],kick=kickAt[n/2-1],wait=inFrame([0,past?-7.6:7],axis)
   s.move(leave(n),kick-5.6,allTo(wait))
   s.fly('王',kick-6,kick-5.3,undefined,axis+(past?0:180))
   s.move(kick-4.7,kick-.4,goal)
   s.hit({t:kick,from:'王',b:axis+180,area:['cone',180,40],lead:4.7,color:past?'#c58bff':'#ffb35c',d:deadly('消滅之腳')})
   s.pill(endAt[n/2-1]-6,kick,past?'過去，打背面':'未來，打正面',0,past?'sky':'yellow')
  }else s.move(n?leave(n):38.4,(n?endAt[(n-1)/2]:soakAt[n])-.6,goal)
  told(n?Math.max(begin,spellAt[n-1]+.25):39.4,spellAt[n],mark=>byMark[mark])
  s.hit({t:soakAt[n],kind:'tower',at:towerPair.map(p=>inFrame(p,axis)),area:['c',4],lead:n?6.5:8,need:2,d:hurt('光之波動','','兩人踩')})
  const spots=all.map(at),near=i=>all.filter(j=>j!==i).sort((x,y)=>gapOf(spots[i],spots[x])-gapOf(spots[i],spots[y]))[0]
  for(const i of byMark.攤)s.hit({t:spellAt[n],kind:'stack',on:i,area:['c',5],lead:2.6,need:3,color:gold,d:hurt('詠唱危機・驅動','','三人分攤')})
  for(const i of byMark.圈)s.hit({t:spellAt[n],kind:'spread',on:i,area:['c',5],lead:2.6,color:flame,d:hurt('詠唱危機・散碎')})
  for(const i of byMark.扇)s.hit({t:spellAt[n],kind:'bust',from:spots[i],toward:near(i),ids:[near(i)],ok:[near(i),i],area:['cone',90,40],lead:2.6,color:'#7fd0ff',d:hurt('詠唱危機・波動','','打最近的人')})
  if(!odd){
   const four=[...all].sort((x,y)=>Math.hypot(...spots[x])-Math.hypot(...spots[y])).slice(0,4),e=(n-1)/2
   s.hit({t:endAt[e]+.3,kind:'spread',on:four,area:['c',5],lead:4,color:'#ff8fc8',d:hurt(R.past[e]?'過去終結':'未來終結','','最近的四人')})
   for(const i of four)s.link(endAt[e]-1.2,endAt[e]+.3,'王',i,'line')
   const next=list[n+1]
   copies(s,endAt[e],next?kickAt[e]:132.1,next?next.axis+(R.past[e]?0:180):0,four.slice(1).map(i=>angleOf(spots[i])))
  }
 }
 return plan
}
scenes.embrace=()=>{
 const s=script([[-6.7,3.3],[-2.6,3.3],[-6.7,6.2],[-2.6,6.2],[2.6,3.3],[6.7,3.2],[2.6,6.2],[6.7,6.2]])
 kefka(s)
 s.move(12,16.5,{0:[-.5,-6.1],1:[.4,-6.1],2:[-3.2,6.6],3:[-.6,7.4],4:[1.6,5.4],5:[4.6,4.6],6:[2.2,7.8],7:[5.6,7.4]})
 s.hit({t:20.1,kind:'stack',on:0,ids:[0,1],area:['c',5],lead:4.8,need:2,color:'#ff9bd0',d:hurt('終末雙腕','T','兩坦分攤')})
 s.say(8,15.1,'兩坦到王的北側疊好').say(15.1,20.2,'其他人離坦克 5 公尺以上').say(20.2,24,'準備看記號')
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
 // The floor is still golden at first and turns dark after the blast.
 const half=20.1*unit
 s.art(24,39.5,now=>'<g opacity="'+(1-ramp(now,38.9,39.5)).toFixed(2)+'">'+sprite('assets/p2.jpg',-half,-half,2*half,2*half)+circle(O,20*unit,'none',0,'#000715',.4)+markSets.all[isMmw(k)?1:0].map(([x,z],i)=>waymark(markOrder[i],x,z)).join('')+'</g>')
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
 s.pill(114.7,132.1,past?'過去，打背面':'未來，打正面',0,past?'sky':'yellow')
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
  return '<path d="M'+c.map(p=>px(p).map(x=>x.toFixed(1)).join(' ')).join('L')+'Z" fill="#ffd84d" fill-opacity=".2" stroke="#ffe48a" stroke-width="1.8"/>'+circle(px(o),10,'#ffe48a',1.6,'#0a1220')+txt(px(o),String(n+1),'#ffe48a',13)
 }).join('')))
 C.waves.forEach((names,n)=>s.hit({t:165.2+2*n,at:names.flatMap(name=>trineSpots[name]),area:['c',6],lead:n?1.8:2.6,color:'#ffc23d',d:n?null:deadly('異三角')}))
 // The wing that glows is struck. Both glow before the two tank hits.
 wings(s,154.4,159.4,[-side]);wings(s,165.5,169.5,[-1,1])
 s.hit({t:159.4,from:O,b:side>0?270:90,area:['cone',180,40],lead:4,color:'#c58bff',d:deadly('破壞之翼')})
 s.move(154.6,157.6,allTo([side*2.6,1]))
 s.move(159.5,162,allTo([0,1.6]))
 s.move(165.3,168.9,all.map(i=>i===0?C.tank.near:i===1?C.tank.far:rest))
 s.hit({t:169.5,kind:'bust',on:0,ids:[0],ok:[0],area:['c',7],lead:3.4,color:'#ff8fc8',d:hurt('破壞之翼','T','最近的人')})
 s.hit({t:169.5,kind:'bust',on:1,ids:[1],ok:[1],area:['c',7],lead:3.4,color:'#ff8fc8',d:hurt('破壞之翼','T','最遠的人')})
 s.move(169.8,175.8,{0:[-.5,-6.1],1:[.4,-6.1],2:[-3.2,6.6],3:[-.6,7.4],4:[1.6,5.4],5:[4.6,4.6],6:[2.2,7.8],7:[5.6,7.4]})
 s.hit({t:176.7,kind:'stack',on:0,ids:[0,1],area:['c',5],lead:4.8,need:2,color:'#ff9bd0',d:hurt('終末雙腕','T','兩坦分攤')})
 s.pill(154.4,159.5,side>0?'左翼發光，去右半場':'右翼發光，去左半場',0,'yellow')
 s.say(143,153.2,'集合在王腳下').say(153.2,159.5,'記住第 1 批三個，躲發光的半場').say(159.5,165.3,'回場中，等第 1 批炸完').say(165.3,169.6,'坦克去'+(v?'西北':'北')+'，其他人去'+C.where[mmw?1:0]).say(169.6,176.8,'兩坦回王的北側疊好').say(176.8,180,'把王打到 0%')
 return s.fall(killTime('trine'),'王')
}

// Phase 3. Two bosses, and three crystals on three of the four corners. Wind is
// always the one in the middle. It is drawn in the north-east, and the second
// pattern swaps fire and water. Places are written for the first pattern.
const fireInk='#ff7a45',waterInk='#4fb4ff',windInk='#5fe39a'
const swapSides=([x,y])=>[-y,-x]
const crystalAt=v=>({火:v?[9.9,9.9]:[-9.9,-9.9],水:v?[-9.9,-9.9]:[9.9,9.9],風:[9.9,-9.9]})
// Who has water and who has fire. The order in which they run out is that of the list.
const elements=v=>v?[['火',[2,5]],['水',[1,6]]]:[['水',[3,4]],['火',[1,7]]]
const twoBosses=(s,chaos,exdeath,o={})=>s.foe('卡',{label:'卡奧斯',r:6,at:chaos,face:180,color:'#ff9a6a',...o}).foe('艾',{label:'艾克斯',r:3.8,at:exdeath,face:180,color:'#8fb4ff',...o})
// The frames the crystals have in the game.
const crystalShape={火:'M0 -19L19 14H-19Z',水:'M-14 -14H14V14H-14Z',風:'M0 -19L19 0L0 19L-19 0Z'}
// They appear right after 深層痛楚. Each one goes when its hit is over, wind last.
const drawCrystals=(s,v)=>{
 const ends={風:133};elements(v).forEach(([name],n)=>{ends[name]=[83.2,110.2][n]})
 return s.art(63,133,now=>Object.entries(crystalAt(v)).filter(([name])=>now<ends[name]).map(([name,p])=>{
  const ink={火:fireInk,水:waterInk,風:windInk}[name]
  return g(px(p),'<path d="'+crystalShape[name]+'" fill="'+ink+'" fill-opacity=".85" stroke="#fff" stroke-width="1.6"/>'+txt(name==='火'?[0,4]:O,name,'#0a1220',14))
 }).join(''))
}
const around=(p,ids)=>sameSpot(ids,p)
// The places for one element of 盜火. Those who hold the first one stand at its
// crystal, those with the other one wait in the middle to be pushed. `late` is
// how they stand the second time, closer to the boss in the middle.
const ownCrystal={火:{inner:[-5.5,-4.5],outer:[-12.5,-12.2],wait:[[-.7,1],[.5,-.8]]},水:{inner:[4.7,5.5],outer:[13,13.2],wait:[[3.2,2.5],[1.3,4.1]]}}
function crystalSpots(way,v,round){
 const m=v?swapSides:p=>p,sets=elements(v),[name,ids]=sets[round],fire=sets.find(([x])=>x==='火')[1],water=sets.find(([x])=>x==='水')[1]
 if(way==='jp'||way==='clock'){
  const outside=way==='jp'?[[6,[6.8,13.8]],[7,[15.8,6.4]]]:[[3,[7.9,16.5]],[2,[17,7.7]]]
  const outer=way==='jp'?[4,5]:dealers,inner=all.filter(i=>!outer.includes(i)&&!outside.some(([j])=>j===i))
  return {...around([3.4,-4.1],inner,.5),...around(way==='jp'?[13.1,-13.5]:[12.4,-13.4],outer,way==='jp'?.3:.8),...Object.fromEntries(outside.map(([i,p])=>[i,m(p)]))}
 }
 if(way==='night'){
  const rest=all.filter(i=>!fire.includes(i))
  return {...around(m([-11.7,-11.6]),rest,.6),[fire[0]]:m([-8.4,1.3]),[fire[1]]:m([1,-10.9])}
 }
 const spots=ownCrystal[name],other=name==='火'?water:fire,wind=all.filter(i=>!fire.includes(i)&&!water.includes(i))
 return {[ids[0]]:m(spots.inner),[ids[1]]:m(spots.outer),[other[0]]:m(spots.wait[0]),[other[1]]:m(spots.wait[1]),...placesOf(wind,[[12.1,-6.8],[13.4,-4],[6.7,-12.1],[3.8,-13.3]])}
}
const wayName3=k=>isMmw(k)?['night','own','clock'][wayOf('crystals',k)]:'jp'
// Two debuffs run out, then the crystal of the same element aims at the two who
// are nearest to it. In 盜火 its hit pushes the two who wait in the middle.
function burst(s,t,round,way,v){
 const [name,ids]=elements(v)[round],water=name==='水',P=()=>teamAt(s,t),near=c=>all.map(i=>[gapOf(P()[i],c),i]).sort((a,b)=>a[0]-b[0]).slice(0,2).map(([,i])=>i)
 const count=(i,r)=>all.filter(j=>gapOf(P()[i],P()[j])<=r).length
 ids.forEach((i,n)=>s.hit(water?{t,on:i,area:['d',4,10],lead:4,color:waterInk,d:n?null:deadly('混沌之水')}:{t,kind:'spread',on:i,area:['c',5],need:count(i,5),lead:4,color:fireInk,d:n?null:hurt('混沌之炎')}))
 const aimed=near(crystalAt(v)[name]),other=elements(v)[1-round][1]
 aimed.forEach((i,n)=>s.hit(water?{t:t+1,kind:'spread',on:i,area:['c',5],need:count(i,5),lead:1,color:waterInk,d:n?null:hurt('海嘯','','打離水水晶最近的兩人')}:{t:t+1,on:i,area:['d',4,10],lead:1,color:fireInk,ok:way==='own'?other:[],d:n?null:hurt('烈焰','','打離火水晶最近的兩人')}))
 counts(s,63,t,ids,water?1601:1600,t-63)
 if(way!=='own')return
 const from=P()[ids[0]]
 s.move(t+1,t+1.6,Object.fromEntries(other.map(i=>[i,pushed(P()[i],from,10)])),true)
 const wind=all.filter(i=>!ids.includes(i)&&!other.includes(i))
 for(const [n,pair] of [[wind[0],wind[1]],[wind[2],wind[3]]].entries())s.hit({t:t+2.7,kind:'stack',on:pair[0],ids:pair,area:['c',6],need:2,lead:1.6,color:windInk,d:n?null:hurt('龍捲','','兩人分攤')})
}
// The two cuts of Chaos: front and back, then the sides, or the other way round.
function implosion(s,[a,b],face,sidesFirst,o={}){
 const cut=(t,sides,lead)=>s.hit({t,from:'卡',b:[0,180].map(n=>face+n+(sides?90:0)),area:['cone',90,40],lead,color:'#ff9a6a',d:deadly(sidesFirst?'緯度聚爆':'經度聚爆')})
 cut(a,sidesFirst,4.8);cut(b,!sidesFirst,2)
 return s
}
// Everybody has a wind for 68 seconds. Being pushed the right way takes it off early.
const windOf=i=>i%2?1602:1603
const winds=(s,from,to,ids)=>{for(const i of ids)counts(s,from,to,i,windOf(i),68,63);return s}
const windNote=(s,from,to,ids,facing=true)=>{for(const [n,icon,name,way] of [[1,1602,'混沌之風','背對'],[0,1603,'混沌之逆風','面對']])given(s,from,to,name,ids.filter(i=>i%2===n),icon,'',facing?way:'');return s}
// Whom each player may hit: α for Chaos, β for Exdeath.
const bound=(s,from,to)=>given(given(s,from,to,'應戰α',[1,3,4,5],4192,'red','打卡奧斯'),from,to,'應戰β',[0,2,6,7],4194,'yellow','打艾克斯迪司').mark(from,to,[1,3,4,5],4192).mark(from,to,[0,2,6,7],4194)
const decisive=[[7.8,-5.4],[-8.7,-6.8],[5.2,4.4],[-12.1,4.6],[-8.6,6.4],[-5.2,5],[7.9,5],[10.5,4.4]]
scenes.crystals=(k,v)=>{
 const way=wayName3(k),m=v?swapSides:p=>p,night=way==='night',own=way==='own',[[one],[two]]=elements(v)
 const s=twoBosses(script(decisive),[-8.7,0],[7.8,0]);drawCrystals(s,v)
 bound(s,43.6,57.8)
 s.fly('卡',48,51,[-2,-.4]).fly('艾',48,51,[3.4,.4])
 s.move(46,50,[[3.4,-5.2],[-2,-6.8],[6,4.4],[-6,5.4],[-2.4,6],[.4,5.8],[3.6,5.4],[6.6,2.6]])
 s.hit({t:62.9,kind:'raid',lead:5,d:hurt('深層痛楚')})
 // Where Chaos is held, and the corner to which the other boss is taken for his
 // circle: away from everyone, or the crystal that goes off later.
 const hold=own?[2,-2]:night?m([-6.9,-7.2]):[7.8,-7.8],away=own?crystalAt(v)[two].map(n=>n*1.19):night?m([8.4,8.2]):[-9.4,9.5]
 const spots=crystalSpots(way,v,0),apart=plus(away,pol(angleOf(away),own?3.2:4.6)).map(n=>Math.max(-13.2,Math.min(13.2,n)))
 s.move(63.2,71.5,{...spots,0:apart})
 s.fly('卡',63.6,69,hold).fly('艾',64.4,72,away)
 s.move(75.2,81.2,{0:spots[0]})
 s.hit({t:82.2,from:away,area:['c',14.8],lead:7,color:'#b98cff',d:deadly('大雷電')})
 burst(s,82,0,way,v)
 // In 盜火 the two who are pushed by a crystal lose theirs there.
 const [early,later]=elements(v).map(([,ids])=>ids)
 winds(s,63,own?83:114,later);winds(s,63,own?110:114,early);winds(s,63,114,all.filter(i=>!early.includes(i)&&!later.includes(i)))
 elements(v).forEach(([name,ids],n)=>given(s,63,n?109:82,'混沌之'+(name==='水'?'水':'炎'),ids,name==='水'?1601:1600,name==='水'?'blue':'red'))
 windNote(s,63,own?83:82,all,own);if(own)windNote(s,86.5,110,all.filter(i=>!later.includes(i)))
 // The tank with the other boss takes two in a row and stays by himself.
 const alone=own?[7.5,7.5]:night?m([-1,-1]):[-8.7,8.2]
 const late=crystalSpots(way,v,1),pause=own?late:way==='jp'?{4:[4.4,-5.2],5:[5,-4.4],6:m([5.1,2.8]),7:m([8.1,2.6])}:{}
 const standBy=own?86.2:83.4
 s.move(standBy,89.8,{...pause,0:alone}).fly('艾',84,88.5,own?[3.8,3.8]:night?m([2.7,2.7]):away)
 shocked(s,91.3,[0,0])
 for(const [n,t] of [91.3,94.3].entries())s.hit({t,kind:'bust',on:0,ids:[0],ok:[0],area:['c',5],lead:n?2.6:5,color:'#b98cff',d:n?null:hurt('大雷電','T','連續兩下，開'+skillOf(0))})
 immune(s,0,91.3,94.3,night&&!v?[-20,-44]:night||own?[0,38]:[104,0])
 // The cuts start with the sides in the first pattern. Everyone waits where the
 // second cut goes and steps over.
 const sides=!v
 const face=own?0:night?(v?90:180):(v?315:135)
 const middle=[0,0],chaos=own?middle:hold
 if(own)s.fly('卡',86,90,middle)
 s.fly('卡',100,100.5,undefined,face)
 const safeAt=side=>{
  if(!own){
   if(night){const [tn,dps]=elements(v).find(([x])=>x==='火')[1];return side?{...around(m([-13.2,-10.9]),all.filter(i=>i!==tn&&i!==dps),.6),[tn]:m([-13.2,-3.7]),[dps]:m([-.1,-9.8])}:{...around(m([-10.5,-13]),all.filter(i=>i!==tn&&i!==dps),.6),[tn]:m([-9.6,-1]),[dps]:m([-2.2,-13.6])}}
   const outer=way==='jp'?[4,5]:dealers,far=way==='jp'?[6,7]:[3,2],inner=all.filter(i=>!outer.includes(i)&&!far.includes(i))
   return side?{...around(m([3.2,-4.1]),inner,.7),...around(m([11.8,-12.8]),outer,.5),[far[0]]:m([6.4,14.2]),[far[1]]:m([6,12])}:{...around(m([8.8,-2.6]),inner,.7),...around(m([14.4,-7]),outer,.5),[far[0]]:m([9.7,14.2]),[far[1]]:m([9.7,12])}
  }
  // Stand where you will be needed. Whoever is in the wrong quarter crosses the
  // nearest line between two of them.
  return Object.fromEntries(Object.entries(late).map(([i,p])=>{
   const [x,y]=p,vertical=Math.abs(y)>Math.abs(x),faces=face%180===0
   const inSide=faces?!vertical:vertical
   const at=inSide===side?p:x*y>0?[y,x]:[-y,-x]
   const [ax,ay]=at,wide=faces===side,less=Math.max(0,Math.abs(wide?ax:ay)-2.6),near=n=>Math.sign(n)*Math.min(less,Math.abs(n))
   return [i,wide?[ax,near(ay)]:[near(ax),ay]]
  }))
 }
 s.move(95.4,102.6,safeAt(!sides)).fly('艾',95.6,103.5,own?[3,-3]:plus(hold,m([.6,.6])))
 implosion(s,[104.9,106.9],face,sides)
 s.move(105,106.8,safeAt(sides)).move(107,108.8,late)
 burst(s,109,1,way,v)
 // D3 stands on the far side here and has to leave early for the next one.
 if(way==='clock')s.move(110.2,114,{6:[-.5,-.8]})
 s.pill(100.1,106.9,sides?'緯度，先打左右':'經度，先打前後',0,'yellow')
 const side=own?'兩個'+one+'去'+one+'水晶，兩個'+two+'在場中等':night?'兩個帶火的在場中散開，其他人去火水晶場邊':way==='jp'?'卡奧斯在風水晶，D3 D4 站水水晶兩側':'卡奧斯在風水晶，補師站水水晶兩側'
 s.say(34,43.5,'分兩組站到自己的王旁邊').say(43.5,63,'全體攻擊前補滿').say(63,75.2,side).say(75.2,82.3,'MT 放完雷電就回來').say(82.3,86.5,own?'被推開的人解掉風，其他人兩兩分攤':'站好不動').say(86.5,94.5,'MT 單獨吃兩下').say(94.5,107,'看先後，走一步躲兩下').say(107,114,own?'換兩個'+two+'去'+two+'水晶':'回到同樣的位置')
 return s
}
scenes.vacuum=(k,v)=>{
 const way=wayName3(k),m=v?swapSides:p=>p,night=way==='night',own=way==='own'
 const hold=own?[10.2,-10.2]:night?m([-6.6,-7.1]):[6.5,-7.5],group=own?[8.4,-7.6]:night?m([-3.1,-3.6]):[3.4,-4.1],bait=own?[-9.4,9.1]:night?m([12.9,12.8]):[-12.8,13.2]
 const s=twoBosses(script([]),plus(hold,night?m([-.3,-.1]):own?[-1,1]:[1,-.7]),hold);drawCrystals(s,v)
 s.move(114.1,118.6,{...around(group,all.filter(i=>i!==6),.7),6:bait})
 blasts(s,v)
 s.hit({t:124.2,kind:'near',at:bait,area:['c',20],lead:5,d:hurt('本影爆碎','','離落點越遠越輕')})
 s.fly('卡',119.3,119.8,undefined,angleOf([bait[0]-hold[0],bait[1]-hold[1]])).fly('卡',124,124.3,bait).fly('卡',126,129,m([-8.7,8.6]))
 const left=all.filter(i=>!elements(v).some(([,ids])=>ids.includes(i))),[tanks,hitters]=[left.filter(i=>i<4),left.filter(i=>i>3)]
 if(own){
  // Only the four with wind left are pushed. The other four hold their ground.
  const water=elements(v).find(([x])=>x==='水')[1],fire=elements(v).find(([x])=>x==='火')[1]
  const wait={[hitters[0]]:[5.5,-12.7],[hitters[1]]:[5.5,-8.2],[tanks[0]]:[8,-5],[tanks[1]]:[12,-5.1]},after={[hitters[0]]:[-4.4,-14.5],[hitters[1]]:[-2.5,-5.4],[tanks[0]]:[3.8,2],[tanks[1]]:[12.9,4.6]}
  const still={[water[1]]:[-3.7,-13.3],[water[0]]:[-1.9,-4.2],[fire[0]]:[3.7,3.5],[fire[1]]:[12.5,5.8]}
  s.move(119.6,125.4,{...wait,...still})
  s.hit({t:127.4,kind:'push',from:'艾',lead:4})
  s.move(127.4,128.6,after,true)
  for(const [n,pair] of [[hitters[0],water[1]],[hitters[1],water[0]],[tanks[0],fire[0]],[tanks[1],fire[1]]].entries())s.hit({t:131.3,kind:'stack',on:pair[0],ids:pair,area:['c',6],need:2,lead:3,color:windInk,d:n?null:hurt('龍捲','','兩人分攤')})
 }else{
  const landed=pushed(group,hold,10)
  s.move(119.6,124,{6:plus(group,[.7,0])})
  s.hit({t:127.4,kind:'push',from:'艾',lead:4})
  s.move(127.5,128.8,around(landed,all,.8),true)
  s.hit({t:131.3,kind:'stack',on:0,area:['c',6],need:8,lead:3,color:windInk,d:hurt('龍捲','','連續 8 下，坦克 LB3')})
 }
 winds(s,114,127.5,own?left:all)
 windNote(s,114,127.4,own?left:all)
 s.say(114,119.3,'D3 去對面引導，其他人在艾克斯迪司腳邊集合').say(119.3,124.3,'記住第一次衝鋒的起點和方向').say(124.3,127.5,own?'有風的站目標圈，沒風的開防擊退':'照自己的風轉面向').say(127.5,135,own?'兩人一組分攤':'全員疊在一起')
 return s
}
// Kefka charges along the eight directions, here from the east going round with
// the clock. Later each charge comes again, in the opposite order round the floor.
const blastFrom=v=>[v?0:90,v?-1:1]
function blasts(s,v){
 const [a,way]=blastFrom(v),at=n=>120.1+2.03*n
 s.art(117.6,136.4,now=>[...Array(8).keys()].map(n=>{
  const p=pol(a+way*45*n,20),q=pol(a+way*45*n+180,20),t=at(n),seen=now>=t-2.4
  const beam=now>=t-.5&&now<t+.6?line(px(p),px(q),'#a56bff',6*unit,.34):''
  return beam+(seen?circle(px(pol(a+way*45*n,18.6)),n?8.5:12,n?'#c9a0ff':'#ffd84d',n?1.4:2.4,'#2a1050',n?.7:1)+txt(px(pol(a+way*45*n,18.6)),String(n+1),n?'#e3d2ff':'#ffd84d',n?11:14):'')
 }).join(''))
 for(let n=0;n<8;n++)s.hit({t:at(n),kind:'raid',lead:.6,color:'#a56bff',quiet:n>0,d:n?null:hurt('究極衝擊波','','全體攻擊，連續 8 次')})
 return s
}
const dieSpot=(v,n)=>{const [a,way]=blastFrom(v);return pol(a+180-way*(45*n+22.5),17.9)}
const dieOrder=[7,5,4,1,0,3,2,6]
for(let n=1;n<9;n++)headSigns['骰'+n]=()=>'<path d="M-6 -11H6L12 0L6 11H-6L-12 0Z" fill="#241a05" stroke="#ffd84d" stroke-width="1.8"/>'+txt(O,String(n),'#ffe48a',14)
scenes.blaster=(k,v)=>{
 const way=wayName3(k),m=v?swapSides:p=>p,night=way==='night',s=twoBosses(script([]),m([-8.7,8.6]),[1,-.9]),[a,turn]=blastFrom(v)
 dieOrder.forEach((i,n)=>s.mark(135,142.2+.2*n,i,'骰'+(n+1)))
 s.move(135.1,141,Object.fromEntries(dieOrder.map((i,n)=>[i,dieSpot(v,n)])))
 s.art(135,143.9,()=>[...Array(8).keys()].map(n=>circle(px(pol(a+turn*45*n,18.6)),n?6:12,n?'#c9a0ff':'#ffd84d',n?1.4:2.4,'#2a1050',n?.6:1)+(n?'':txt(px(pol(a,18.6)),'1','#ffd84d',14))).join(''))
 dieOrder.forEach((i,n)=>s.hit({t:142.2+.2*n,kind:'bust',from:pol(a-turn*45*n,20),toward:i,ids:[i],ok:[i],area:['rect',40,6],lead:n?.5:2,color:'#a56bff',quiet:true,d:hurt('究極衝擊波')}))
 s.fly('艾',143.8,147,[9.8,-4]).fly('卡',143.8,147,[2,-1])
 s.move(143.9,148.6,{0:[12.8,-4.2],1:[2.6,-7.6],...sameSpot([2,3,4,5,6,7],[-2.4,.6])})
 s.hit({t:149.7,kind:'bust',on:0,ids:[0],ok:[0],area:['c',5],lead:5,color:'#b98cff',d:hurt('大雷電','T','MT、ST 各吃一下')})
 s.move(149.9,152.4,{0:[12.8,3.4],1:[9.8,-7.4]})
 s.hit({t:152.7,kind:'bust',on:1,ids:[1],ok:[1],area:['c',5],lead:2.6,color:'#b98cff'})
 shocked(s,149.7,[0,1])
 s.pill(135,143.8,'1 到 8 號　全員',0,'yellow')
 s.say(135,141,'照號碼貼場邊，站在兩個場標中間').say(141,143.9,'不要動').say(143.9,152.8,'其他人離艾克斯迪司遠一點').say(152.8,154,'準備再分兩組')
 return s
}

// The second half. Chaos stays in the middle. Kefka stands far outside and turns
// up in five places: at the first three groups of black holes, at the fourth, and
// for the last line and the towers.
const giantAt=v=>v?[225,315,315,180,0]:[135,315,0,315,270]
// His body is drawn as if he stood in the north, then turned to `deg`. `side` is -1 for
// the west, where his right hand is, and 1 for the east.
const gold2='#e3b02f',goldEdge='#6d4208'
function giantHand([x,y],side,size=1,high=0,tilt=0){
 const finger=(dx,dy,len,a)=>'<g transform="translate('+dx+' '+dy+') rotate('+a+')"><path d="M0 0V'+len+'" stroke="#4a3b34" stroke-width="8.4" stroke-linecap="round"/><path d="M0 0V'+len+'" stroke="#f4efe6" stroke-width="5.8" stroke-linecap="round"/><path d="M0 '+(len-1)+'V'+(len+4)+'" stroke="#8e1f1f" stroke-width="3.2" stroke-linecap="round"/></g>'
 const hand='<path d="M-10 -9H10L12 8Q0 15 -12 8Z" fill="#f4efe6" stroke="#4a3b34" stroke-width="1.6"/>'+finger(-9.5,7,13,9)+finger(-3.2,10,17,3)+finger(3.2,10,17,-3)+finger(9.5,7,13,-9)+finger(side*11,-3,13,side*48)+'<path d="M-12 -18H12L14 -7H-14Z" fill="'+gold2+'" stroke="'+goldEdge+'" stroke-width="1.6"/>'
 const at=px([x,y]),wrist=[at[0],at[1]-14*size],shoulder=px([side*5.4,-20]),[dx,dy]=[wrist[0]-shoulder[0],wrist[1]-shoulder[1]],len=Math.hypot(dx,dy)||1,n=[-dy/len,dx/len],edge=(q,w)=>(q[0]+n[0]*w).toFixed(1)+' '+(q[1]+n[1]*w).toFixed(1)
 const sleeve='<path d="M'+edge(shoulder,13)+'L'+edge(wrist,8*size)+'L'+edge(wrist,-8*size)+'L'+edge(shoulder,-13)+'Z" fill="'+gold2+'" stroke="'+goldEdge+'" stroke-width="1.6" stroke-linejoin="round"/>'
 const shade=high?'<ellipse cx="'+(at[0]-side*6)+'" cy="'+(at[1]+16*high)+'" rx="'+17*size+'" ry="'+14*size+'" fill="#000" opacity=".45"/>'+circle([at[0],at[1]+4],25*size,'#ff9bd0',9,'none',.75*high,'filter="url(#glow)"'):''
 return shade+sleeve+'<g transform="translate('+at[0].toFixed(1)+' '+at[1].toFixed(1)+') rotate('+tilt+') scale('+size+')">'+hand+'</g>'
}
// Where each hand rests, where the raised one is held and where the other leans.
const handRest=side=>[side*9.3,-14.2],handUp=side=>[side*11.6,-18.4],handLean=side=>[side*9,-10.6]
const blend=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]
// `slapAt` is the first of three slaps and `arm` the side of the raised hand. It comes
// down on each of them, and then the other one strikes the middle. `held` asks for the
// raised hand alone: it is outside the arena and needs the upper layer.
function giantHands(now,slapAt,arm,held){
 const rest=side=>held?'':'<g opacity=".7">'+giantHand(handRest(side),side)+'</g>'
 if(slapAt===undefined||now<slapAt-5.4||now>slapAt+3.3)return rest(-1)+rest(1)
 const keys=[[slapAt-5.4,handRest(arm),0],[slapAt-4.8,handUp(arm),1],[slapAt-.2,handUp(arm),1],[slapAt,[arm*10,-10],0],[slapAt+.4,[arm*11,-7],.6],[slapAt+.8,[arm*10,0],0],[slapAt+1.15,[arm*11,3],.6],[slapAt+1.5,[arm*10,9],0],[slapAt+2.3,handRest(arm),0],[slapAt+3.3,handRest(arm),0]]
 const other=[[slapAt-5.4,handRest(-arm),0],[slapAt-4.8,handLean(-arm),0],[slapAt+1.7,handLean(-arm),0],[slapAt+2.1,[-arm*3,-4],.8],[slapAt+2.5,[0,0],0],[slapAt+2.8,[0,0],0],[slapAt+3.3,handRest(-arm),0]]
 const draw=(list,side)=>{
  const n=Math.max(1,list.findIndex(([t])=>t>=now)),[t0,a,h0]=list[n-1],[t1,b,h1]=list[n],u=ramp(now,t0,t1),high=h0+(h1-h0)*u
  return giantHand(blend(a,b,u),side,1+.28*high,high,side*-14*high)
 }
 const outside=now<slapAt-.01
 return (held?'':draw(other,-arm))+(held===outside?draw(keys,arm):'')
}
// He throws himself flat into the arena, face down, and is up again after a second.
function giantBody(now,t){
 const u=now<t?ramp(now,t-.55,t):1-ramp(now,t+1.1,t+1.7)
 if(u<=0)return ''
 const m=unit,arm=side=>'<path d="M'+side*4.4*m+' '+-10*m+'L'+side*7.4*m+' '+-4*m+'" stroke="'+goldEdge+'" stroke-width="'+2.9*m+'" stroke-linecap="round"/><path d="M'+side*4.4*m+' '+-10*m+'L'+side*7.4*m+' '+-4*m+'" stroke="'+gold2+'" stroke-width="'+2.5*m+'" stroke-linecap="round"/>'+circle([side*7.4*m,-3*m],1.3*m,'#4a3b34',1.4,'#f4efe6')
 const stripes=seq(6).map(n=>'<path d="M'+-4.6*m+' '+(-11.5+n*1.1)*m+'H'+4.6*m+'" stroke="'+(n%2?'#c32b2b':gold2)+'" stroke-width="'+1.1*m+'"/>').join('')
 return '<g transform="translate(0 '+(-19*m*(1-u)).toFixed(1)+')" opacity="'+(.25+.75*u).toFixed(2)+'"><path d="M'+-4*m+' '+-12*m+'L'+-7*m+' '+-22*m+'H'+7*m+'L'+4*m+' '+-12*m+'Z" fill="#a51f2b" stroke="#4a0c12" stroke-width="2"/>'+arm(-1)+arm(1)+'<rect x="'+-5*m+'" y="'+-12.2*m+'" width="'+10*m+'" height="'+6.9*m+'" rx="'+2.4*m+'" fill="#c32b2b" stroke="#4a0c12" stroke-width="2"/>'+stripes+circle([0,-4*m],2.7*m,'#7a5a10',1.8,'#f0d45a')+'<path d="M0 '+-6.6*m+'V'+-1.4*m+'M'+-1.2*m+' '+-6.2*m+'Q'+-1.9*m+' '+-4*m+' '+-1.1*m+' '+-1.7*m+'M'+1.2*m+' '+-6.2*m+'Q'+1.9*m+' '+-4*m+' '+1.1*m+' '+-1.7*m+'" fill="none" stroke="#a07c1c" stroke-width="1.6"/></g>'+
  (now>=t?circle([0,-4*m],(5+9*ramp(now,t,t+1))*m,'#d8cdbb',5,'none',.6*(1-ramp(now,t,t+1))):'')
}
// What he does while he is there: slaps with `arm`, or falls at `fall`.
const giant=(s,deg,from,to,key='凱',{slapAt,arm,fall}={})=>s.foe(key,{label:'凱夫卡',at:pol(deg,21.6),face:deg+180,color:'#ff9bd0',from,to}).art(from,to,now=>{
 const lying=fall!==undefined&&now>fall-.55&&now<fall+1.7
 return g(O,lying?giantBody(now,fall):giantHands(now,slapAt,arm,false),deg)
}).art(from,to,now=>g(O,giantHands(now,slapAt,arm,true),deg),'over')
// The towers are his feet: he stands over the middle and comes down left, right,
// left, right. Each foot is up in the air before it lands.
const stompTimes={左:[318.3,320.9],右:[319.6,322.2]}
const giantFeet=(s,deg)=>s.art(311.7,323,now=>g(O,Object.entries(stompTimes).map(([name,times])=>{
 const side=name==='左'?-1:1,next=times.find(t=>t>now),last=times.findLast(t=>t<=now),up=next===undefined?0:last===undefined?ramp(now,311.7,313)*(1-ramp(now,next-.25,next)):Math.min(ramp(now,last+.25,last+.9),1-ramp(now,next-.25,next)),size=1+.3*up
 const [x,y]=px([side*10,0])
 return '<ellipse cx="'+x+'" cy="'+(y+14*up)+'" rx="'+17*size+'" ry="'+37*size+'" fill="#000" opacity=".4"/><g transform="translate('+(x+side*5*up).toFixed(1)+' '+(y-9*up).toFixed(1)+') rotate('+-side*7+') scale('+size.toFixed(3)+')"><path d="M-12 -32Q0 -42 12 -32L14 14Q13 38 0 41Q-13 38 -14 14Z" fill="#f6f1e8" stroke="#3c1414" stroke-width="2.4"/><path d="M-12 -32Q0 -42 12 -32L13 -10H-13Z" fill="#b3202c" stroke="#3c1414" stroke-width="2"/><path d="M-13.6 2H13.6M-13.8 12H13.8M-12.6 23H12.6" stroke="#b3202c" stroke-width="4"/>'+circle([0,-24],13,'#3c1414',2,'#7d1420')+'</g>'
}).join(''),deg))
// After the quake an earth crystal floats in the arena: an orange ball in a frame of
// three points, 5.4 south of the middle in every kill that shows it.
const earthCrystal=(s,from,to)=>s.art(from,to,()=>g(px([0,5.4]),'<path d="M-17 -15L-4 -9L0 -8L4 -9L17 -15L9 -1L0 17L-9 -1Z" fill="#ffb02e" fill-opacity=".25" stroke="#ffc14d" stroke-width="2" stroke-linejoin="round"/>'+circle(O,7.5,'#ffe3a0',1.4,'#e08a1a')+txt(O,'土','#2a1400',10)))
// Three hits on the half he strikes, then the middle. Seen by someone who looks
// at him: with the left half safe each role gets a fan of its own, with the right
// half safe all eight share one.
const roleGroups=[[0,1],[2,3],[4,5,6,7]]
const slapSpots=(deg,left)=>left?Object.fromEntries(roleGroups.flatMap((ids,n)=>ids.map(i=>[i,pol(deg-45*(n+1),[9.7,12.6,10][n])]))):sameSpot(all,pol(deg+90,9.7))
function slap(s,t,deg,left,o={}){
 const side=left?1:-1
 for(const [n,[at,far]] of [[45,14.1],[90,10],[135,14.1]].entries())s.hit({t:t+[0,.8,1.5][n],at:pol(deg+side*at,far),area:['c',13],lead:n?.8:5,color:'#ff9bd0',d:n?null:deadly('響亮亮耳光')})
 s.hit({t:t+2.5,at:[0,0],area:['c',6],lead:1,color:'#ff9bd0'})
 if(left)for(const [n,ids] of roleGroups.entries())s.hit({t:t+2.5,kind:'spread',from:O,toward:ids[0],area:['cone',60,40],need:ids.length,lead:1.6,d:n?null:hurt('衝擊波','','坦克、補師、輸出各一道扇形')})
 else s.hit({t:t+2.5,kind:'stack',from:O,toward:0,area:['cone',60,40],need:8,lead:1.6,d:hurt('重衝擊','','八人分攤')})
 return s.pill(t-5.4,t+2.5,left?'左半場安全，職能分散':'右半場安全，八人分攤',0,left?'red':'blue')
}
// Who has which number and who has the mud, then who takes a line in which order:
// attack 1 to 3, bind 1 to 3, ignore 1 and 2.
const quakeCases=[
 {mud:[2,5],numbers:[[2,3,7],[0,4,5],[1,6]],order:[7,2,3,5,0,4,1,6],roles:[7,3,2,4,0,5,6,1]},
 {mud:[3,5],numbers:[[1,3,6],[2,5,7],[0,4]],order:[1,6,3,5,7,2,0,4],roles:[6,1,3,7,2,5,4,0]}
]
const crustFrom=174.6,crustTimes=[72,106,139]
const holesWay=k=>isMmw(k)?['order','twice','roles'][wayOf('holes1',k)]:'jp'
const lineOrder=(k,v)=>quakeCases[v][holesWay(k)==='roles'?'roles':'order']
// Whoever has no line stands on the boss, just off his name.
const idle=[0,2.8]
const lineSigns=['sign-a1','sign-a2','sign-a3','sign-b1','sign-b2','sign-b3','sign-s1','sign-s2']
// The ones with a line, by group, going round from Kefka with the clock. In the
// first and last group one comes by itself.
const lineHoles=v=>v?[[180,0,90],[0,90,270],[90,180,270],[180,270,0]]:[[0,180,270],[90,180,270],[0,180,270],[180,270,0]]
// The other black holes lie in one of two patterns.
const holeCross=[45,135,225,315].map(a=>pol(a,8.6)).concat([[5.2,-11.7],[11.7,5.2],[-5.2,11.7],[-11.7,-5.2]])
const holeX=[0,90,180,270].map(a=>pol(a,9.1)).concat([[-5.3,-12.5],[12.5,-5.2],[5.2,12.5],[-12.4,5.2]])
const holesIn=(v,group)=>group===1?holeCross:group===2?holeX:(group===3?!v:v)?holeX:holeCross
// How often each has been struck before the group begins. Once leaves 無之侵蝕,
// twice 無之腐蝕, and the third time uses both up.
const struckBefore=[[],[2,1],[3,3,3,2,1],[3,3,3,3,3,3,2,1]]
function scars(s,order,group,from,to,plan){
 order.forEach((i,slot)=>{
  let count=struckBefore[group][slot]||0,since=from
  const crust=t=>counts(s,from,t,i,5454,crustTimes[slot<3?0:slot<6?1:2],crustFrom),had=count<3
  const until=t=>{if(count===1||count===2)s.mark(since,t,i,count===1?5452:5453);since=t}
  for(const [,t,list] of plan){
   const more=list.filter(([other])=>other===slot).length
   if(more){until(t);count+=more;if(count>2)crust(t)}
  }
  until(to)
  if(had&&count<3)crust(to)
 })
}
const holeFloor=(s,from,to,list)=>s.art(from,to,now=>list.map(p=>circle(px(p),2*unit,'#b68cff',1.6,'#14041f',.92*Math.min(1,(now-from)/.4+.05))+circle(px(p),1.1*unit,'#7d4bd0',1.2,'none',.8)).join(''))
// Take the line on the side that lies with the clock, so that it passes by the
// middle and the next one.
const besideHole=(k,hole,side=1)=>pol(hole+side*(isMmw(k)?62:75),isMmw(k)?8.5:8.2)
function blackHoles(s,k,v,group,from,to,plan,o={}){
 const inner=holesIn(v,group),blocks=inner.map(([x,y])=>[x,y,2.15]),order=lineOrder(k,v)
 holeFloor(s,from,to,inner)
 for(const hole of lineHoles(v)[group]){
  holeFloor(s,from,plan.findLast(([,,list])=>list.some(([,h])=>h===hole))[1],[pol(hole,17)])
 }
 for(const [i,sign] of order.map((i,n)=>[i,lineSigns[n]]))s.mark(from,to,i,sign)
 scars(s,order,group,from,to,plan)
 for(const [n,[start,t,list]] of plan.entries()){
  const now=list.map(([slot])=>order[slot]),spots={}
  // When three hold a line and one of them is relieved, the new one goes by name.
  const last=n?plan[n-1][2].map(([slot])=>order[slot]):[],fresh=now.filter(i=>!last.includes(i))
  given(s,start,t,'黑洞連線',[...new Set(now)],0,'yellow',now.length>2&&fresh.length===1?roles[fresh[0]]+' 接手':'')
  for(const [slot,hole,spot] of list)spots[order[slot]]=spot||besideHole(k,hole)
  // Whoever is done goes back to the middle.
  const before=n?plan[n-1][2].map(([slot])=>order[slot]):[],go=n?plan[n-1][1]+.2:start
  walkRound(s,go,Math.min(t-.8,go+(o.pace||3.6)),{...spots,...(o.stay?{}:sameSpot(before.filter(i=>!now.includes(i)),idle))},blocks)
  for(const [slot,hole] of list){
   s.link(start,t,pol(hole,17),order[slot])
   s.hit({t,kind:'bust',from:pol(hole,17),toward:order[slot],ids:[order[slot]],ok:[order[slot]],area:['rect',44,6],lead:1.4,color:'#b68cff',d:slot===list[0][0]&&hole===list[0][1]?hurt('無之波動','','每人總共要吃 3 下'):null})
  }
 }
 return s
}
scenes.quake=(k,v)=>{
 const C=quakeCases[v],s=twoBosses(script([]),[2.6,-1],[10.8,-1]),deg=giantAt(v)[0],west=[-2.4,-.4]
 s.move(154,157.2,[[15,-2],[3,-7],[11.6,5.2],[-2.6,-4.6],[-3.6,-1],[-1.6,3],[15,1.8],[8,4.4]])
 bound(s,157.8,164.9)
 s.move(158.2,163.4,{...sameSpot([1,2,3,4,5,6,7],west),0:[13.6,1.4]}).fly('卡',158.4,163,[0,0])
 for(const [n,t] of [166.9,169.9].entries())s.hit({t,kind:'bust',on:n,ids:[n],ok:[n],area:['c',5],lead:n?2.6:5,color:'#b98cff',d:n?null:hurt('大雷電','T','MT、ST 各吃一下')})
 s.move(167,169.4,{0:west,1:[11.6,-4]}).move(170,172,{1:west}).fly('艾',170.4,175,v?[-3.9,-3.1]:[3.2,0])
 s.hit({t:171.9,kind:'raid',lead:4.9,d:hurt('地震','','全員剩 1 血')})
 earthCrystal(s,172,191.1);giant(s,deg,169,191.1,'凱',{slapAt:188.3,arm:v?-1:1})
 shocked(s,166.9,[0,1])
 // The number itself does not count down, the earth does. So does the mud, unless they are healed up first.
 for(const [n,ids] of C.numbers.entries()){s.mark(crustFrom,182.4,ids,3004+n);counts(s,crustFrom,182.4,ids,5454,crustTimes[n])}
 C.mud.forEach((i,n)=>counts(s,crustFrom,[177.1,181.2][n],i,1604,14))
 s.hit({t:177.1,kind:'raid',lead:1,d:hurt('地震','','有泥土的人補滿時')}).hit({t:181.2,kind:'raid',lead:1})
 given(s,crustFrom,181.2,'混沌之泥土',C.mud,1604,'red','補滿血');given(s,crustFrom,182.4,'混沌之土 1 到 3 號',all,5454,'yellow')
 s.move(182.7,187.3,slapSpots(deg,!v))
 slap(s,188.3,deg,!v)
 return s.say(154,158,'各自貼近自己的王').say(158,170,'坦克單獨吃，其他人離遠').say(170,182.4,'兩個帶泥土的先補滿').say(182.4,191.1,'面向凱夫卡，看哪半場安全')
}
scenes.holes1=(k,v)=>{
 const s=twoBosses(script([]),[0,0],v?[-3.9,-3.1]:[3.2,0]),[a,b,c]=lineHoles(v)[0],way=holesWay(k),deg=giantAt(v)[0],order=lineOrder(k,v)
 earthCrystal(s,191.1,212);giant(s,deg,191.1,206.5)
 const middle=idle,first=order[way==='twice'?1:0],two=order[way==='twice'?0:1],corner=pol(b+45,14.1)
 // In the Japanese guide the first one stays on his side for the next line, and
 // the second one waits across from him.
 const across=way==='jp'?besideHole(k,c):middle
 walkRound(s,191.3,194.6,{...sameSpot(all.filter(i=>i!==first&&i!==two),middle),[two]:across},holesIn(v,0).map(([x,y])=>[x,y,2.15]))
 const plan=way==='twice'?[[191.4,198.2,[[1,a]]],[198.4,205.3,[[0,b,corner],[0,c,corner]]]]:[[191.4,198.2,[[0,a]]],[198.4,205.3,[[0,b,way==='jp'?besideHole(k,b,-1):null],[1,c]]]]
 blackHoles(s,k,v,0,191.1,205.5,plan)
 // One tank takes both hits next to the boss, the others keep away.
 const far=v?[-6,5.6]:[-5.4,-5.8]
 s.move(205.6,208.2,{...sameSpot(all.filter(i=>i!==1),far),1:v?[-.4,-3.1]:[4.1,.7]})
 for(const [n,t] of [208.5,211.5].entries())s.hit({t,kind:'bust',on:1,ids:[1],ok:[1],area:['c',5],lead:n?2.6:5,color:'#b98cff',d:n?null:hurt('大雷電','T','ST 連吃兩下，開'+skillOf(1))})
 immune(s,1,208.5,211.5,v?[88,0]:[50,38])
 shocked(s,208.5,[1,1])
 return s.say(191.1,198.4,way==='twice'?'攻擊 2 接第一條':'攻擊 1 接第一條').say(198.4,205.5,way==='twice'?'攻擊 1 一人接兩條':'攻擊 1 和 2 各接一條').say(205.5,212,'ST 單獨吃，其他人離開 5 公尺')
}
scenes.holes2=(k,v)=>{
 const s=twoBosses(script([]),[0,0],v?[-3.9,-3.1]:[3.2,0]),deg=giantAt(v)[1],order=lineOrder(k,v),[a,b,c]=lineHoles(v)[1]
 earthCrystal(s,212,239.2);giant(s,deg,212,232,'凱',{slapAt:218.8,arm:1})
 const face=v?270:180,back=v?[2.2,6.6]:[-1.5,-4.4]
 s.fly('卡',211.7,212,undefined,face)
 s.move(212,216,allTo(back))
 s.hit({t:216.7,from:'卡',b:[face],area:['cone',180,40],lead:4.6,color:'#ff9a6a',d:deadly('詛咒敕令')})
 s.move(216.8,220.9,slapSpots(deg,true))
 slap(s,218.8,deg,true)
 s.move(221.4,224,sameSpot(all.filter(i=>!order.slice(0,3).includes(i)),idle))
 blackHoles(s,k,v,1,221.8,239.1,[[221.9,228.7,[[0,a],[1,b],[2,c]]],[228.7,233.8,[[3,a],[1,b],[2,c]]],[233.8,238.9,[[3,a],[4,b],[2,c]]]])
 return s.say(212,216.8,'到卡奧斯背後').say(216.8,221.4,'衝到安全半場，職能分散').say(221.4,228.8,'攻擊 1、2、3 各接一條').say(228.8,233.9,'鎖鏈 1 換攻擊 1').say(233.9,239.2,'鎖鏈 2 換攻擊 2')
}
scenes.holes3=(k,v)=>{
 const s=twoBosses(script([]),[0,0],v?[-3.9,-3.1]:[3.2,0]),deg=giantAt(v)[2],order=lineOrder(k,v),[a,b,c]=lineHoles(v)[2]
 earthCrystal(s,239.2,273.5);giant(s,deg,239.2,258,'凱',{fall:245.4})
 const face=v?180:270,safe=v?[6.2,-7.6]:[12,-.6]
 s.fly('卡',239.1,239.4,undefined,face)
 s.move(239.3,243.2,allTo(safe))
 s.hit({t:243.9,from:'卡',b:[face],area:['cone',180,40],lead:4.6,color:'#ff9a6a',d:deadly('詛咒敕令')})
 s.hit({t:245.4,at:pol(deg,20),b:deg+180,area:['strip',40,16],lead:3.4,color:'#ff9bd0',d:deadly('本色出演的我')})
 const exdeath=v?[1,-3.4]:[7.8,-.3],near=v?[1.6,-6.4]:[10.6,-.4],crowd=v?[-3,5.5]:[-3,1.5]
 s.fly('艾',241,244.4,exdeath)
 s.move(245.6,249,{...sameSpot(all.filter(i=>i),crowd),0:near})
 for(const [n,t] of [249.8,252.8].entries())s.hit({t,kind:'bust',on:n,ids:[n],ok:[n],area:['c',5],lead:n?2.6:5,color:'#b98cff',d:n?null:hurt('大雷電','T','MT、ST 各吃一下')})
 shocked(s,249.8,[0,1])
 s.move(249.9,252.4,{0:crowd,1:near})
 s.move(253,256,sameSpot(all.filter(i=>!order.slice(3,6).includes(i)),idle))
 blackHoles(s,k,v,2,256.3,273.4,[[256.4,263,[[3,a],[4,b],[5,c]]],[263,268.1,[[6,a],[4,b],[5,c]]],[268.1,273.2,[[6,a],[7,b],[5,c]]]])
 return s.say(239.2,245.5,'到卡奧斯背後，同時離開中線').say(245.5,253,'MT 先吃，ST 再吃').say(253,263.1,'鎖鏈 1、2、3 各接一條').say(263.1,268.2,'禁止 1 換鎖鏈 1').say(268.2,273.5,'禁止 2 換鎖鏈 2')
}
scenes.holes4=(k,v)=>{
 const s=twoBosses(script([]),[0,0],v?[1,1.8]:[-1.3,2]),deg=giantAt(v)[3],last=giantAt(v)[4],order=lineOrder(k,v),[a,b,c]=lineHoles(v)[3],way=holesWay(k)
 earthCrystal(s,273.5,300);giant(s,deg,273.5,297,'凱',{slapAt:286.7,arm:-1});giant(s,last,297.3,333,'凱二',{fall:303.4})
 // Chaos looks at Kefka's side or away from it, half a turn between the marks.
 const face=v?45:0,sides=!!v,[wait,next]=v?[[-7.6,2.2],[-8.5,-1.9]]:[[7.5,.5],[5.5,-8.2]]
 s.fly('卡',278,279,undefined,face)
 s.move(279.5,284,allTo(wait))
 s.hit({t:284.4,kind:'raid',lead:5,d:hurt('白洞','','沒補滿會石化，低於一半會死')})
 implosion(s,[285.2,287.2],face,sides)
 s.move(285.4,287,allTo(next)).move(287.3,288.7,allTo(slapSpots(deg,false)[0]))
 slap(s,286.7,deg,false)
 const middle=idle,one=order[6],two=order[7],corner=pol(225,14.1),out=v?[11.3,-10.2]:[-5.8,-17.3]
 s.move(289.4,292,sameSpot(all.filter(i=>!(way==='twice'?[two]:[one,two]).includes(i)),middle))
 const plan=way==='twice'?[[289.7,296.6,[[7,a,corner],[7,b,corner]]],[297,303.8,[[6,c,out]]]]:[[289.7,296.6,[[6,a],[7,b]]],[297,303.8,[[7,c,out]]]]
 blackHoles(s,k,v,3,289.6,304,plan,{stay:true,pace:5.6})
 const shooter=way==='twice'?one:two,safe=v?[-9.6,5]:[-1,12]
 walkRound(s,297.4,301.2,sameSpot(all.filter(i=>i!==shooter),safe),holesIn(v,3).map(([x,y])=>[x,y,2.15]))
 s.hit({t:303.4,at:pol(last,20),b:last+180,area:['strip',40,16],lead:4.4,color:'#ff9bd0',d:deadly('本色出演的我')})
 s.pill(279.3,287.2,sides?'緯度，先打左右':'經度，先打前後',0,'yellow')
 return s.say(273.5,284.5,'補滿全員，站到安全半場').say(284.5,289.3,'走一步躲兩下，再分攤').say(289.3,296.8,way==='twice'?'禁止 2 一人接兩條':'禁止 1 和 2 各接一條').say(296.8,304.2,(way==='twice'?'禁止 1':'禁止 2')+'往場外射，其他人去另一半場')
}
// The places are written with Kefka in the north and turned to where he stands.
scenes.stomp=(k,v)=>{
 const last=giantAt(v)[4],at=p=>turn(p,last),all4=o=>Object.fromEntries(Object.entries(o).map(([i,p])=>[i,at(p)])),s=twoBosses(script([]),[0,0],v?[-3.6,1.1]:[1.1,-1.3])
 giant(s,last,304.2,307.6)
 // For the towers he stands over the middle. His name is put behind it, so
 // that it does not cover Chaos and the players.
 s.foe('凱中',{label:'凱夫卡',at:at([0,-12]),face:last+180,color:'#ff9bd0',from:307.6,to:323});giantFeet(s,last)
 const own=isMmw(k)&&wayOf('stomp',k)===1,mmw=isMmw(k)&&!own,left=[0,2,4,6],right=[1,3,5,7]
 const pairs=own?{上左:[1,3],上右:[0,2],下左:[4,6],下右:[5,7]}:{上左:[0,2],上右:[1,3],下左:[4,6],下右:[5,7]}
 // The first circle under everyone, then the second one a step away from it.
 const first=own?{...sameSpot(support,[0,-7.3]),...sameSpot(dealers,[0,7.3])}:sameSpot(all,[0,0])
 const second=mmw?{...sameSpot(support,[0,-8.5]),...sameSpot(dealers,[0,8.5])}:Object.fromEntries(Object.entries(pairs).flatMap(([where,ids])=>ids.map(i=>[i,[(where[1]==='左'?-1:1)*(own?6.7:7.6),(where[0]==='上'?-1:1)*(own?7.3:6.6)]])))
 s.move(304.4,310.4,all4(first)).move(312.7,315,all4(second))
 for(const [n,[t,spots]] of [[315.8,first],[318.8,second]].entries()){
  const places=[...new Set(Object.values(spots).map(p=>at(p).map(x=>x.toFixed(2)).join()))].map(p=>p.split(',').map(Number))
  s.hit({t,at:places,area:['c',6],lead:3,color:ice,d:n?null:hurt('大暴雪','','連續兩圈，落在自己腳下')})
 }
 // The role with the mark shares in the middle, the other one takes the towers.
 // They come down left, right, left, right. Then the two roles change over.
 const side=ids=>[ids.filter(i=>own&&i<4?i%2:!(i%2)),ids.filter(i=>own&&i<4?!(i%2):i%2)]
 const [now,then]=v?[support,dealers]:[dealers,support],[l,r]=side(then),[ll,rr]=side(now),tower={左:[-10,0],右:[10,0]}
 s.mark(313.1,318.1,now,'stack').mark(318.6,323.6,then,'stack')
 given(s,313.1,318.1,'轟擊分攤',now,0,'yellow');given(s,318.6,323.6,'轟擊分攤',then,0,'yellow')
 s.move(315.9,317.7,all4({...sameSpot(now,[0,0]),...sameSpot(l,tower.左),...sameSpot(r,tower.右)}))
 s.move(318.4,320.6,all4({...sameSpot(ll,tower.左),...sameSpot(l,[0,0])})).move(319.7,321.7,all4({...sameSpot(rr,tower.右),...sameSpot(r,[0,0])}))
 for(const [n,t] of [318.1,323.6].entries())s.hit({t,kind:'stack',at:[0,0],area:['c',6],lead:4,need:4,color:gold,d:n?null:hurt('轟擊','','同職能四人分攤，做兩次')})
 for(const [n,t] of [318.3,319.6,320.9,322.2].entries())s.hit({t,kind:'tower',at:at(n%2?tower.右:tower.左),area:['c',5],need:2,lead:n<2?3.6:2.4,d:n?null:hurt('轟隆隆跺腳','','左右各兩座，每座兩人')})
 // Nobody may stand still, and the middle bursts again.
 const ring=(ids,a,b,far)=>s.move(323.9,326,all4(sameSpot(ids,pol(a,far)))).move(326,328.8,all4(sameSpot(ids,pol(b,far))))
 ring(ll,240,205,10);ring(rr,60,25,10);ring(l,300,335,8.8);ring(r,120,155,8.8)
 s.hit({t:326.8,kind:'raid',lead:4,color:ice,d:hurt('大暴雪','','站著不動會被凍住')})
 s.hit({t:328.2,at:[0,0],area:['c',6],lead:4.8,color:'#ff9a6a',d:deadly('頂起')})
 s.pill(323.8,326.8,'大暴雪，保持移動',0,'yellow')
 return s.fall(killTime('stomp'),'卡','艾').say(304.2,312.7,own?'坦補到北、輸出到南，放第一圈':'全員在場中放第一圈').say(312.7,315.8,mmw?'坦補往上、輸出往下，放第二圈':'散到四個斜角，放第二圈').say(315.8,318.8,'有分攤的回場中，沒有的踩塔').say(318.8,323.8,'兩個職能交換').say(323.8,330,'離開場中，不要停下來')
}

// Phase 4. All three say things that are true or false. The two patterns are two
// kills: who got what, which of it was true, and where the ice and lightning fell.
const liarCases=[
 {
  // For each of the three casts: the ice, the lightning and what each orb says.
  magic:[{ice:[45,225],zap:[45,1],orbs:[['冰',0],['雷',1]],safe:[-3.5,-2.3]},{ice:[135,315],zap:[135,-1],orbs:[['冰',1],['雷',1]],safe:[2.8,-3.2]},{ice:[45,225],zap:[135,1],orbs:[['冰',0],['雷',1]],safe:[1.8,5]}],
  cross:[1,0],fire:1,water:1,
  round:[{real:1,water:[2,6],bolt:[3,5],stop:[0,1,4,7],howl:[1,4]},{real:0,water:[0,4],bolt:[1,7],stop:[2,3,5,6],howl:[2,5]}],
  // Who has to die and who must not, then who has which of the two colours.
  beyond:[1,3,5,7],white:[0,2,3,5,6,7],from:315,
  bolt:{zap:[135,1],real:1},ice:{ice:[135,315],real:0},
  release:{ice:[45,225],zap:[135,1],orbs:[['冰',1],['雷',0]]},cells:[[-3,-1.4],[1.4,3]]
 },{
  magic:[{ice:[135,315],zap:[45,1],orbs:[['冰',0],['雷',1]],safe:[-5.3,2.5]},{ice:[135,315],zap:[45,-1],orbs:[['冰',1],['雷',0]],safe:[-2,5.3]},{ice:[45,225],zap:[135,1],orbs:[['冰',1],['雷',1]],safe:[2.3,5]}],
  cross:[0,0],fire:0,water:1,
  round:[{real:0,water:[1,6],bolt:[0,7],stop:[2,3,4,5],howl:[3,4]},{real:0,water:[2,4],bolt:[3,5],stop:[0,1,6,7],howl:[1,7]}],
  beyond:[0,3,5,7],white:[0,1,3],from:270,
  bolt:{zap:[135,1],real:0},ice:{ice:[45,225],real:0},
  release:{ice:[135,315],zap:[45,1],orbs:[['冰',0],['雷',0]]},cells:[[1.4,-3],[-3,1.5]]
 }
]
const third=[15,45.2]
const threeKings=s=>kefka(s).foe('卡',{label:'卡奧斯',at:[-12.7,-12.7],face:135,color:'#ff9a6a',to:36})
const newborn=(s,deg,from,to,key='新')=>s.foe(key,{label:'新生艾克斯',at:pol(deg,20.6),face:deg+180,color:'#8fb4ff',from,to})
const iceAt=(s,t,list,o={})=>s.hit({t,from:O,b:list,area:['cone',90,40],lead:4.2,color:ice,d:deadly('擴大大冰封'),...o})
// Two stripes of ten. They run along 45 or 135 degrees, five to one side of the
// middle and fifteen to the other.
const zapAt=(s,t,[axis,side],o={})=>{const n=axis===45?[.7071,.7071]:[.7071,-.7071];return s.hit({t,at:[5,-15].map(far=>n.map(x=>x*far*side)),b:axis,area:['strip',40,10],lead:4.2,color:volt,d:deadly('劈啪啪大雷電'),...o})}
// Both have a radius of 8. When it is false they change places.
const debuffs={water:5545,bolt:5544,stop:5546,howl:5543,beyond:5464,field:454,white:5541,black:5542}
// What the two crosses and the two elements leave, and when each runs out. `stop` holds
// the bombs of one cross: those who also have its howl get the one for that same
// pressure, the other two the one for the pressure of the other cross.
const crossAt=[13.9,28.9],pressureAt=[64.9,90],howlAt=[74.1,98]
const carried=(C,n)=>{const {water,bolt,stop,howl}=C.round[n];return [[water,debuffs.water,pressureAt[n]],[bolt,debuffs.bolt,pressureAt[n]],[stop.filter(i=>howl.includes(i)),debuffs.stop,pressureAt[n]],[stop.filter(i=>!howl.includes(i)),debuffs.stop,pressureAt[1-n]],[howl,debuffs.howl,howlAt[n]]]}
// The debuffs that run out between `since` and `until`, shown from `from` on.
function carry(s,C,from,until,since=from){
 for(const n of [0,1])for(const [ids,icon,ends] of carried(C,n))if(ends>since&&ends<=until)counts(s,from,ends,ids,icon,Math.round(ends-crossAt[n]),crossAt[n])
 return s
}
// The bombs of either round come half from the first cross and half from the
// second, so when only one of the two was false both answers are right.
function pressure(s,from,t,round,C){
 const [together,apart]=round.real?[round.water,round.bolt]:[round.bolt,round.water]
 s.hit({t,kind:'stack',on:together,area:['c',8],need:3,lead:4,color:round.real?waterInk:volt,d:hurt(round.real?'死亡波紋':'死亡落雷')})
 s.hit({t,kind:'spread',on:apart,area:['c',8],lead:4,color:round.real?volt:waterInk,d:hurt(round.real?'死亡落雷':'死亡波紋')})
 const color=real=>real?'blue':'red'
 given(s,from,t,'水屬性壓縮',round.water,debuffs.water,color(round.real),round.real?'分攤':'分散')
 given(s,from,t,'叉形閃電',round.bolt,debuffs.bolt,color(round.real),round.real?'分散':'分攤')
 // Those with the howl of this cross have its bomb, the other two that of the other one.
 const n=C.round.indexOf(round),bombs=[n,1-n].map(m=>({real:C.cross[m],ids:C.round[m].stop.filter(i=>C.round[m].howl.includes(i)===(m===n))}))
 for(const real of [1,0])given(s,from,t,'加速度炸彈',bombs.filter(b=>!b.real===!real).flatMap(b=>b.ids),debuffs.stop,color(real),real?'停住':'要動')
 return s
}
// The two who have it, seen by everyone else.
function howl(s,from,t,round){
 s.hit({t,kind:'gaze',on:round.howl,lead:5,d:round.real?hurt('死亡尖叫'):null})
 return given(s,from,t,'詛咒之嚎',round.howl,debuffs.howl,round.real?'blue':'red',round.real?'背對':'看著')
}
scenes.cross=(k,v)=>{
 const C=liarCases[v],s=newborn(threeKings(script(allTo([0,-3.4]))),45,2,45.9),names=['大十字 1','大十字 2','大十字 3'],element=[['烈焰',C.fire],['海嘯',C.water]]
 for(const [n,a] of [0,15,30].entries()){
  const M=C.magic[n]
  s.move(a+(n?4.4:3),a+7.6,allTo(M.safe))
  orbs(s,a+4.5,a+9.6,[...M.orbs,...n<2?[[names[n],C.cross[n]]]:[]])
  iceAt(s,a+9.5,M.ice);zapAt(s,a+9.5,M.zap)
  if(n<2){
   orbs(s,a+9.9,a+19,[[element[n][0],element[n][1]],...a<1?[[names[n],C.cross[n]]]:[[names[n],C.cross[n]]]])
   s.hit({t:a+19,kind:'raid',lead:5,color:n?waterInk:fireInk,d:hurt(element[n][0])})
  }
  if(n<2){casterOrbs(s,a+5,a+13.9,'新',C.cross[n]);casterOrbs(s,a+10,a+19,'卡',element[n][1])}
  s.hit({t:a+13.9,kind:'raid',lead:5,color:'#8fb4ff',d:hurt('大十字')})
 }
 for(const n of [0,1])for(const [ids,icon,ends] of carried(C,n))counts(s,crossAt[n],46,ids,icon,Math.round(ends-crossAt[n]))
 // Each cross gives four kinds at once, and the element right after it is for everyone.
 for(const n of [0,1]){
  const R=C.round[n],from=crossAt[n],to=[20.9,34.6][n]
  given(s,from,to,'水屬性壓縮',R.water,debuffs.water);given(s,from,to,'叉形閃電',R.bolt,debuffs.bolt);given(s,from,to,'加速度炸彈',R.stop,debuffs.stop);given(s,from,to,'詛咒之嚎',R.howl,debuffs.howl)
 }
 given(s,20.9,28.9,'混沌之炎',all,5547);given(s,34.6,46,'混沌之水',all,5548)
 return s.say(2,9.6,'先躲冰雷，同時看另外兩隻有沒有問號').say(9.6,19.4,'記住大十字 1 和烈焰的真假').say(19.4,24.6,'躲冰雷').say(24.6,34.4,'記住大十字 2 和海嘯的真假').say(34.4,39.9,'躲冰雷').say(39.9,46,'大十字 3 的真假不用記')
}
// Where someone stands relative to the line from the newborn one to the middle:
// so far towards him, so far to the right of it.
const splitSpot=(deg,ahead,right)=>plus(pol(deg,ahead),pol(deg+90,right))
scenes.naught=(k,v)=>{
 const C=liarCases[v],s=newborn(kefka(script([])),C.from,47,66),mmw=isMmw(k),black=all.filter(i=>!C.white.includes(i)),field=all.filter(i=>!C.beyond.includes(i))
 // Those who have to die take their own colour, the others take the other one.
 // The white light lies on the left as seen from the middle in the first pattern.
 const whiteSide=v?1:-1,inWhite=i=>C.white.includes(i)===C.beyond.includes(i)
 const spots=Object.fromEntries(all.map(i=>{
  const right=inWhite(i)?whiteSide:-whiteSide
  if(!mmw)return [i,splitSpot(C.from,i<4?5:-5,2.8*right)]
  const goal=[0,i<4?-7:7],[u,w]=[pol(C.from,1),pol(C.from+90,1)],side=goal[0]*w[0]+goal[1]*w[1],along=goal[0]*u[0]+goal[1]*u[1]
  return [i,splitSpot(C.from,along*.8,Math.sign(side)===right&&Math.abs(side)>1.8?side*.8:2.4*right)]
 }))
 s.move(47.4,53.6,spots)
 const shade=(side,ink,op)=>'<g transform="rotate('+C.from+')"><rect x="'+(side>0?0:-20*unit)+'" y="'+-20*unit+'" width="'+20*unit+'" height="'+40*unit+'" fill="'+ink+'" fill-opacity="'+op+'"/></g>'
 s.art(49,56.8,()=>shade(whiteSide,'#eef2ff',.3)+shade(-whiteSide,'#1c0633',.72))
 s.hit({t:56.4,from:pol(C.from,20),b:C.from+180,area:['rect',47,2],lead:5.5,color:'#ff4058',d:deadly('生死之境')}).hit({t:56.4,kind:'raid',lead:5,color:'#c9b8ff',d:hurt('無之氾濫')})
 s.mark(46,56.4,C.white,debuffs.white).mark(46,56.4,black,debuffs.black)
 counts(s,46,56.6,C.beyond,debuffs.beyond,...third);counts(s,46,56.6,field,debuffs.field,...third)
 orbs(s,50.9,56.4,[['無之氾濫',1]])
 given(s,46,56.4,'生者之傷',C.white,debuffs.white,'','白色');given(s,46,56.4,'死者之傷',black,debuffs.black,'','黑色')
 given(s,46,56.4,'超越死亡',C.beyond,debuffs.beyond,'yellow','站同色');given(s,46,56.4,'亞拉戈領域',field,debuffs.field,'yellow','站異色')
 return s.say(46,56.6,'看有沒有問號，決定站哪一色')
}
scenes.water1=(k,v)=>{
 const C=liarCases[v],round=C.round[0],mmw=isMmw(k),s=newborn(kefka(script([])),C.from,56.6,66),apart=round.real?round.bolt:round.water
 const spread=i=>mmw?(i<4?[10,0]:[-10.3,0]):pol(C.from+(i<4?-60:240),15.5)
 s.move(57,63,{...sameSpot(support,mmw?[0,-8.8]:pol(C.from,7.6)),...sameSpot(dealers,mmw?[0,8.8]:pol(C.from+180,8)),...Object.fromEntries(apart.map(i=>[i,spread(i)]))})
 pressure(s,56.6,64.9,round,C)
 // Then the lightning, and right after it the gaze of the two.
 zapAt(s,73.2,C.bolt.zap);orbs(s,68.2,73.2,[['雷',C.bolt.real]])
 const [a,b]=round.howl
 if(mmw)s.move(65.2,70.6,{...sameSpot(all.filter(i=>i!==a&&i!==b),[-4.6,4.4]),...round.real?{[a]:[-8,4.8],[b]:[-4.8,8]}:{[a]:[-2.4,.6],[b]:[-.6,2.4]}})
 else s.move(65.2,70.6,{...sameSpot(support.filter(i=>i!==a),[-5.4,-4]),...sameSpot(dealers.filter(i=>i!==b),[4.6,6]),[a]:[-2.2,-.8],[b]:[1.7,3.2]})
 howl(s,65,74.1,round);carry(s,C,56.6,75)
 counts(s,56.6,60.2,C.beyond,debuffs.beyond,...third);counts(s,56.6,60.2,all.filter(i=>!C.beyond.includes(i)),debuffs.field,...third)
 return s.say(56.6,65.1,mmw?'坦補去 A，輸出去 C，該分散的人順時針出去':'以新生艾克斯迪司為 12 點，坦補過去、輸出到對面').say(65.1,73.3,'到王旁邊的安全區').say(73.3,75,round.real?'背對兩人':'看著兩人')
}
scenes.water2=(k,v)=>{
 const C=liarCases[v],round=C.round[1],mmw=isMmw(k),s=kefka(script([])),apart=round.real?round.bolt:round.water,middle=[0,.4]
 const flip=C.ice.ice.includes(45)?-1:1
 const spread=i=>mmw===(i<4)?[mmw?10.5:12,-1.2*flip]:[mmw?-10.5:-13,1.2*flip]
 s.move(75.2,79.8,allTo(middle))
 s.art(80.9,85.9,()=>circle(px(middle),6*unit,fireInk,1.4,'none',.5,'stroke-dasharray="4 5"'))
 s.hit({t:85.9,at:middle,area:C.fire?['c',6]:['d',6,40],lead:5,color:fireInk,d:deadly('混沌之炎')})
 s.move(C.fire?81.1:86.1,C.fire?85.2:89.5,{...sameSpot(support,[.9*flip,-9.4]),...sameSpot(dealers,[-.9*flip,9.8]),...Object.fromEntries(apart.map(i=>[i,spread(i)]))})
 s.hit({t:83.3,kind:'raid',lead:4,color:'#ff9bd0',d:hurt('撲騰騰究極')})
 // Whoever has to leave a real fire is on the way by then. Five notices cover too much of a phone.
 pressure(s,C.fire?83:81,90,round,C)
 iceAt(s,91.2,C.ice.ice);orbs(s,86.2,91.2,[['冰',C.ice.real]])
 carry(s,C,75,92.5);counts(s,75,80.9,all,5547,60,20.9)
 return given(s,75,C.fire?83:85.9,'混沌之炎',all,5547,C.fire?'blue':'red',C.fire?'落地就走':'留在原地').say(75,81,'全員在場中疊好放炎').say(81,86.1,C.fire?'立刻離開場中':'等環打完').say(86.1,92.5,'分攤或分散，同時站進安全的扇形')
}
scenes.release=(k,v)=>{
 const C=liarCases[v],round=C.round[1],mmw=isMmw(k),s=kefka(script([])),[a,b]=[...round.howl].sort((x,y)=>x-y),middle=[0,.4],R=C.release
 if(mmw)s.move(92.6,96.4,{...sameSpot(all.filter(i=>i!==a&&i!==b),[0,7.6]),...round.real?{[a]:[-2.4,10.4],[b]:[2.4,10.4]}:{[a]:[-1.8,3.4],[b]:[1.8,3.4]}})
 else s.move(92.6,96.4,{...sameSpot(support.filter(i=>i!==a),[0,-6.8]),...sameSpot(dealers.filter(i=>i!==b),[.6,7.6]),[a]:[0,-2.8],[b]:[.4,3.8]})
 howl(s,92.5,98,round);carry(s,C,92.5,118)
 s.move(98.2,102.6,allTo(middle));counts(s,92.5,103.6,all,5548,69,34.6)
 s.hit({t:108.6,at:middle,area:C.water?['d',6,40]:['c',6],lead:5,color:waterInk,d:deadly('混沌之水')})
 iceAt(s,109.4,R.ice,{lead:5});zapAt(s,109.4,R.zap,{lead:5});orbs(s,97.4,104.4,R.orbs)
 const [near,other]=C.cells
 s.move(103.8,106.6,mmw?allTo(v?other:near):{...sameSpot(support,near),...sameSpot(dealers,other)})
 for(const [n,[name,now]] of R.orbs.entries()){
  const kept=n?C.bolt.real:C.ice.real,word=x=>x?'真':'假'
  s.pill(97.4,109.4,name+'當成'+word(kept===now)+'的',0,kept===now?'blue':'red')
 }
 given(s,98,108.6,'混沌之水',all,5548,C.water?'blue':'red',C.water?'留在場中':'離開場中')
 return s.say(92.5,98.2,round.real?'背對兩人':'看著兩人').say(98.2,103.8,'全員回場中疊好放水').say(103.8,109.6,'在目標圈裡找冰和雷都打不到的地方').say(109.6,118,'把王打到 20% 以下')
}

// Phase 5. Kefka never leaves the middle. Tanks, healers and dealers each have a
// place of their own for the auto-attacks that three groups share.
const forceSpots={...sameSpot([0,1],[-.1,-7]),...sameSpot([2,3],[-5.5,4.9]),...sameSpot(dealers,[5.3,5.1])}
function forces(s,times){
 for(const [n,t] of times.entries()){
  s.hit({t,kind:'stack',on:n%2,ids:[0,1],area:['c',3],need:2,lead:2.2,color:'#ff9bd0',d:n?null:hurt('魔擊')})
  s.hit({t,kind:'stack',on:2+n%2,ids:[2,3],area:['c',5],need:2,lead:2.2,color:'#ff9bd0',d:n?null:hurt('魔擊')})
  s.hit({t,kind:'stack',on:4+n,ids:dealers,area:['c',5],need:4,lead:2.2,color:'#ff9bd0',d:n?null:hurt('魔擊')})
 }
 return s
}
const fourUltimas=(s,times)=>{for(const [n,t] of times.entries())s.hit({t,kind:'raid',lead:2,color:'#ff9bd0',d:n?null:hurt('連續究極','','全體四下')});return s}
scenes.repeater=()=>{
 const s=kefka(script(all.map(i=>forceSpots[i])))
 fourUltimas(s,[1.3,2.1,2.9,3.6]);forces(s,[6.2,9.4,12.5])
 return s.say(0,3.8,'開減傷').say(3.8,12.6,'三個職能分開站，各自分攤')
}

// Four lines, a second apart. Each covers one side of the middle and, on the far
// side, the rim. They go round with the clock or against it.
const floodCases=[
 {sides:[[45,-1],[135,1],[45,1],[135,-1]],walk:[[0,3.3],[-2.6,0],[-.5,-3.6]]},
 {sides:[[45,-1],[135,-1],[45,1],[135,1]],walk:[[3.6,.3],[.3,-3],[-3.5,-.4]]}
]
scenes.flood=(k,v)=>{
 const C=floodCases[v],s=kefka(script([])),[a,b,c]=C.walk
 s.move(12.8,15.2,allTo([0,2.8])).move(15.8,17.4,allTo(a))
 for(const [n,side] of C.sides.entries()){
  const t=19+n
  zapAt(s,t,side,{lead:4.6,color:n<2?waterInk:'#3b7299',d:n?null:hurt('洪水','','四條依序打')})
  s.hit({t:t+.02,kind:'stack',on:[2,5,3,7][n],area:['c',6],need:8,lead:.8,d:n?null:hurt('混沌洪水','','每條各點一人，八人分攤')})
 }
 const inner=([axis,side])=>pol(axis===45?(side>0?135:315):(side>0?45:225),7.4)
 s.art(14.4,22,now=>C.sides.map((side,n)=>now>=14.4+n&&now<19+n?g(px(inner(side)),circle(O,11,'#dff3ff',1.6,'#0b2a45',.95)+txt(O,n+1,'#eaf7ff',14)):'').join(''),'over')
 s.move(19.1,19.95,allTo(b)).move(20.1,20.95,allTo(c))
 return s.say(12.6,15.6,'場中集合，看哪一側先出現').say(15.6,19,'站到第 1、2 條都打不到的角落').say(19,20,'踏進剛打完的第 1 條').say(20,22.4,'再踏進第 2 條')
}

// Eight places around him. In the second round the three who were not hit stay
// close, and the three who were hit go away.
const orchestraSeats={
 jp:[[-3.8,-9],[3.7,-9.1],[-8.2,3.3],[8.6,3.4],[-3.7,9],[3.8,9.1],[-9.4,-4],[10.4,-4.2]],
 mmw:[[0,-9.2],[6.5,-6.6],[-7.6,0],[0,7.7],[-5.5,5.5],[5.4,5.4],[-5.5,-5.6],[7.7,0]]
}
const orchestraBaits={2:[-5.4,3.1],3:[5.4,3.1],6:[-5.4,-3.6],7:[5.4,-3.6]}
function orchestra(s,k,go,t,holy,carrier){
 const mmw=isMmw(k),seats=orchestraSeats[mmw?'mmw':'jp'],other=1-carrier,rest=[2,3,4,5,6,7]
 const away=i=>{const far=Math.hypot(...seats[i]);return seats[i].map(x=>x/far*12.6)}
 s.move(go,t-3.6,seats)
 s.hit({t,kind:'spread',on:[0,1],area:['c',5],lead:4.2,color:flame,d:hurt('火光','T','一仇和二仇各一圈')})
 s.hit({t,kind:'spread',on:holy,area:['c',5],lead:.6,color:'#e9ecff',d:hurt('神聖','','坦克以外隨機點三人')})
 counts(s,t+.1,t+4.06,holy,2941,4)
 s.move(t+.3,t+2.5,{...sameSpot([0,1],[0,-9.3]),...Object.fromEntries(rest.map(i=>[i,holy.includes(i)?away(i):mmw?seats[i]:orchestraBaits[i]]))})
 s.hit({t:t+3.2,kind:'stack',on:carrier,ids:[0,1],area:['c',5],need:2,lead:2.6,color:flame,d:hurt('混沌核爆','T','點一仇，兩坦分攤')})
 s.hit({t:t+3.2,kind:'spread',on:rest.filter(i=>!holy.includes(i)),area:['c',5],lead:2.6,color:'#e9ecff',d:hurt('神聖','','點離王最近的三人')})
 s.move(t+3.4,t+6.4,{[carrier]:[0,-18.9],[other]:[0,-9.1],...sameSpot(rest,[0,12.5])})
 s.hit({t:t+6.7,kind:'bust',on:carrier,ids:[carrier],ok:[0,1],area:['c',25],lead:3.2,color:flame,d:hurt('核爆擴散','T','半徑 25')})
 s.hit({t:t+6.7,kind:'bust',on:other,ids:[other],ok:[other],area:['c',6],lead:3.2,color:'#e9ecff',d:hurt('混沌神聖','T','單吃，開'+skillOf(other))});immune(s,other,t+6.7)
 given(s,t+.1,t+3.2,'魔法受傷加重',holy,2941,'red','遠離王')
 given(s,t+.6,t+6.6,'順手加個核爆',[carrier],5350,'red');given(s,t+.6,t+6.6,'順手加個神聖',[other],5351,'sky')
 counts(s,t+.6,t+6.6,carrier,5350,6);counts(s,t+.6,t+6.6,other,5351,6)
 return s.say(t-6,t,'八方站好').say(t,t+3.3,'沒被點到的三人貼著目標圈，被點到的離開').say(t+3.3,t+6.8,'其他人去 C')
}
scenes.orchestra=k=>{
 const s=kefka(script([]))
 orchestra(s,k,22.4,31.9,[3,4,5],1-invulnTank('orchestra'))
 s.move(38.9,42.2,forceSpots);forces(s,[43.2,46.3])
 return s.say(38.7,47,'回到三個職能的位置')
}

// Nine towers, three of each element next to each other, and four light up in each
// round. Whoever stands in one gets its element, on top of what they had. Each lasts
// 20 seconds: the first one is over just before the third round.
const starCases=[
 {had:{火:[2,5],雷:[4,7],冰:[0,6]},towers:{雷:[[-9.8,1.7],[-8.7,-5],[-3.4,-9.4]],冰:[[3.4,-9.4],[8.7,-5],[9.8,1.7]],火:[[6.4,7.7],[0,10],[-6.4,7.7]]},
  rounds:[[['雷',0,[2,5]],['雷',1,[1,3]],['冰',1,[4,7]],['火',1,[0,6]]],[['雷',2,[0,6]],['火',2,[1,3]],['火',0,[4,7]],['冰',2,[2,5]]],[['雷',1,[4,7]],['冰',0,[0,6]],['冰',1,[1,3]],['火',1,[2,5]]]],quake:[1,0]},
 {had:{冰:[5,6],雷:[2,3],火:[1,7]},towers:{雷:[[9.8,1.7],[8.7,-5],[3.4,-9.4]],火:[[-3.4,-9.4],[-8.7,-5],[-9.8,1.7]],冰:[[-6.4,7.7],[0,10],[6.4,7.7]]},
  rounds:[[['火',0,[0,4]],['雷',0,[1,7]],['冰',0,[2,3]],['火',2,[5,6]]],[['雷',1,[0,4]],['冰',2,[1,7]],['火',1,[2,3]],['雷',2,[5,6]]],[['冰',0,[0,4]],['火',0,[1,7]],['雷',0,[2,3]],['冰',1,[5,6]]]],quake:[0,0]}
]
const starInk={火:'#ff7a45',冰:'#8fd8ff',雷:'#c7a3ff'},starStatus={火:2902,冰:2903,雷:2998}
scenes.celestriad=(k,v)=>{
 const C=starCases[v],s=kefka(script([])),spotIn=(p,far)=>p.map(x=>x/Math.hypot(...p)*far)
 s.art(52.7,73.8,()=>Object.entries(C.towers).flatMap(([name,list])=>list.map(p=>circle(px(p),3*unit,starInk[name],1.6,starInk[name],.34)+txt(px(p),name,'#fff',12))).join(''))
 for(const [name,ids] of ['火','冰','雷'].map(name=>[name,C.had[name]])){counts(s,52.7,72.7,ids,starStatus[name],20);given(s,52.7,61.8,name+'減益',ids,starStatus[name])}
 given(s,52.7,61.8,'沒有減益',all.filter(i=>!Object.values(C.had).flat().includes(i)),0,'yellow')
 for(const [n,round] of C.rounds.entries()){
  const t=[61.8,67.8,73.8][n],quake=C.quake[n===2?1:0],far=n===1?9.95:quake?11.5:8.4,spots={}
  for(const [name,slot,ids] of round){
   const p=C.towers[name][slot]
   for(const i of ids)spots[i]=spotIn(p,far)
   s.hit({t,kind:'tower',at:p,area:['c',3],need:2,lead:6.1,color:starInk[name],d:hurt('三星的塔')})
   if(n<2)counts(s,t+.6,t+20.6,ids,starStatus[name],20)
  }
  if(n<2)for(const name of ['火','冰','雷'])given(s,t+.6,[67.8,73.8][n],name+'減益',round.filter(([x])=>x===name).flatMap(([,,ids])=>ids),starStatus[name])
  s.move(n?t-5.7:55.9,n?t-1.6:60.6,spots)
  if(n!==1)s.hit({t:n?74:61.9,from:O,area:quake?['c',10]:['d',10,40],lead:n?5:5.1,color:quake?'#d9a441':windInk,d:hurt(quake?'地槌':'龍捲風','',quake?'王腳下 10':'10 公尺外')})
 }
 const word=n=>C.quake[n]?'地槌，站外緣':'龍捲風，站內緣'
 return s.pill(56.8,62,word(0),0,'yellow').pill(69,74.1,word(1),0,'yellow').say(47,52.7,'坦克讓王留在場中').say(52.7,61.9,'看自己的減益找塔').say(61.9,67.9,'第 2 輪').say(67.9,74.1,'第 3 輪')
}

// Six waves of two rows. Every circle goes on by five and five each half second.
const wavesOf=[
 [[96.6,[[-5,-30],[-20,-15]],1],[99.1,[[30,-5],[15,-20]],-1],[101.7,[[-30,-5],[-15,-20]],1],[104.2,[[25,-10],[10,-25]],-1],[106.6,[[-10,-25],[-25,-10]],1],[109.2,[[20,-15],[5,-30]],-1]],
 [[96.7,[[-15,-20],[-30,-5]],1],[99.3,[[30,-5],[15,-20]],-1],[101.8,[[-5,-30],[-20,-15]],1],[104.3,[[25,-10],[10,-25]],-1],[106.8,[[-10,-25],[-25,-10]],1],[109.3,[[20,-15],[5,-30]],-1]]
]
const waveWalk=[
 [[93.2,95.8,[7,.1]],[100,102.4,[0,7.2]],[102.9,104.6,[-4.3,4]],[106.3,107.6,[-.3,0]],[108.8,110.4,[-5,-5]]],
 [[93.2,95.8,[0,7.4]],[99.9,102.2,[6.5,.5]],[103,104.6,[3,-3.3]],[106.2,107.2,[1.5,-2.5]],[108.9,110.4,[-5,-4]]]
]
// Nobody has a fixed place here. These are the places of one run.
const entropySpots=[[-5.7,-11.7],[.2,2.7],[8.4,-12.8],[9.8,2],[-9.5,-7.6],[-5.7,5.6],[-17.3,-2.3],[16.5,-5.4]]
// The arrows show at the rim where a row comes in.
const rowArrow=(p,east)=>g(px(p),'<g transform="rotate('+(east?135:225)+')" fill="none" stroke="#ffb27a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M-9 8L0 -1L9 8"/><path d="M-9 -1L0 -10L9 -1"/></g>')
const comesIn=([x,y],way)=>{for(let u=0;u<8;u+=.02){const p=[x+5*way*u,y+5*u];if(Math.hypot(...p)<21.6)return p}}
scenes.apoc=(k,v)=>{
 const s=kefka(script([]))
 s.move(74.6,79,forceSpots);fourUltimas(s,[83.2,84,84.8,85.5]);forces(s,[88.1,91.3])
 for(const [n,[t,from,way]] of wavesOf[v].entries()){
  const lead=n?1.4:3.9
  s.art(t-lead,t+1.6,()=>from.map(p=>rowArrow(comesIn(p,way),way>0)).join(''),'over')
  for(let u=0;u<7;u++)s.hit({t:t+.5*u,at:from.map(([x,y])=>[x+5*way*u,y+5*u]),area:['c',6],lead:u?.5:lead,color:'#ff8d3c',quiet:u>0,d:n||u?null:deadly('混沌末世')})
 }
 for(const [go,by,p] of waveWalk[v])s.move(go,by,allTo(p))
 s.move(111.4,114.5,entropySpots)
 s.hit({t:114.7,kind:'spread',on:all,area:['c',5],lead:5,color:'#d59bff',d:hurt('混沌渦旋','','每人一圈，不能重疊')})
 given(s,109.7,114.7,'混沌渦旋',all,0,'yellow','散開')
 return s.say(75,91.5,'三個職能各自分攤').say(91.5,97,'找第 1、2 波都空出來的地方').say(97,111.3,'一波經過，就順著下一波的方向平移').say(111.3,115.5,'八人散開')
}
scenes.orchestra2=k=>{
 const s=kefka(script([]))
 orchestra(s,k,115.3,123.9,[2,4,5],1-invulnTank('orchestra2'))
 s.move(130.9,134.2,forceSpots);forces(s,[135.2,138.3,141.4])
 return s.say(130.8,142,'回到三個職能的位置')
}

// Two purple circles leave a hole, a yellow one only hurts. One run of each
// country: the Japanese guide starts at marker 2, MMW at marker 4.
const endRuns={
 jp:{start:[6.9,-6.7],rounds:[{yellow:[7,-6.8],purple:[[0,0],[13.5,-13.5]],to:[7.4,7.3]},{yellow:[6.8,6.8],purple:[[-13.5,-13.5],[-13.5,13.5]],to:[-6.6,6.9],via:[1.2,9.4]},{yellow:[-7,6.8],purple:[[13.5,13.5],[0,13.5]],to:[-7.1,-6.8],via:[-9.4,1.2]},{yellow:[-6.8,-6.8],purple:[[0,-13.5],[13.5,0]],to:[6.6,-7],via:[-1.8,-9.2]}]},
 mmw:{start:[-7.2,6.9],rounds:[{yellow:[-7,6.8],purple:[[-13.5,13.5],[0,0]],to:[-7.7,-7.2]},{yellow:[-6.8,-6.8],purple:[[-13.5,-13.5],[13.5,13.5]],to:[7,-7.6],via:[-1.2,-9.6]},{yellow:[7,-6.8],purple:[[0,-13.5],[13.5,-13.5]],to:[7.3,6.6],via:[9.6,-1.6]},{yellow:[6.8,6.8],purple:[[-13.5,0],[0,13.5]],to:[-6.8,7],via:[1.4,9]}]}
}
const endAtP5=[157.7,165.9,174.1,182.2],endFrom=[152.8,160.9,169.1,177.2]
scenes.end=k=>{
 const C=endRuns[isMmw(k)?'mmw':'jp'],s=kefka(script([]))
 s.move(142,146.5,allTo(C.start))
 for(const [n,{yellow,purple,to,via}] of C.rounds.entries()){
  const go=endFrom[n]+.5,t=endAtP5[n]
  s.hit({t:endFrom[n]-.1,kind:'raid',lead:n?1:10,color:'#ff9bd0',d:n?null:hurt('遺棄末世','','第一下最痛，之後每次出圈都再打一下')})
  s.hit({t,at:purple,area:['c',8],lead:4.9,stay:189-t,stain:'#14041f',color:'#c05bff',d:n?null:deadly('遺棄末地')})
  s.hit({t,at:yellow,area:['c',8],lead:4.9,color:'#ffc24a'})
  s.hit({t:t+.02,kind:'stack',on:[2,5,3,7][n],area:['c',6],need:8,lead:4.9,d:n?null:hurt('遺棄末獄','','點一人，八人分攤')})
  given(s,t-4.9,t,'遺棄末獄',[[2,5,3,7][n]],0,'yellow','八人分攤')
  s.art(t,189,()=>purple.map(p=>circle(px(p),8*unit,'#c77bff',1.6,'#0c0218',.86)).join(''))
  if(via)s.move(go,go+1.6,allTo(via)).move(go+1.6,go+3.4,allTo(to))
  else s.move(go,go+2.8,allTo(to))
 }
 const from=isMmw(k)?'4':'2'
 return s.fall(killTime('end'),'王').say(142,152.8,'全員到 '+from+' 標疊好').say(152.8,160.8,'圈出現後，順時針到下一個數字標').say(160.8,169,'第 2 次').say(169,177.1,'看左右哪個正點沒有紫圈').say(177.1,182.4,'最後一次').say(182.4,188,'狂暴前打倒')
}
