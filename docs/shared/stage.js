// The engine for fights written as scripts. A site gives `scenes`, one script per
// mechanic, and the tables they refer to.
// Each mechanic is a script in yalms: x east, y south, zero in the middle.
// It lists where everyone walks, what lands when, and what is on the field.
// The picture, the damage list and the tests all read the same script.
const pol=(deg,r)=>pt(deg,r)
const px=p=>[p[0]*unit,p[1]*unit]
const gapOf=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const bearing=(a,b)=>angleOf([b[0]-a[0],b[1]-a[1]])
const mid=(a,b,u=.5)=>between(a,b,u)
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1]]
const turn=(p,deg)=>{const r=deg*Math.PI/180;return [p[0]*Math.cos(r)-p[1]*Math.sin(r),p[0]*Math.sin(r)+p[1]*Math.cos(r)]}
const angleGap=(a,b)=>Math.abs((a-b+540)%360-180)
const list=x=>x===undefined?[]:Array.isArray(x)?x:[x]
const isDown=(s,i,now)=>s.fallen.some(([t,ids])=>now>=t-1e-6&&ids.includes(i))
const scenes={},written=new Map()
// Within a phase a script picks everyone up where the last one left them, and
// they set off at once for their first place. A script that opens with `stay`
// leaves them there until its own first move.
const stay=null
let entry=null
function script(start){
 const s={segments:all.map(i=>{
   const from=entry?.team[i]??start[i],list=[{t0:-1e9,p0:from,t1:-1e9,p1:from}]
   if(entry&&start[i])list.push({t0:entry.at,p0:from,t1:entry.at+Math.max(.3,gapOf(from,start[i])/runSpeed),p1:start[i],walk:true})
   return list
  }),drift:entry?.drift,hits:[],foes:{},links:[],marks:[],timers:[],tags:[],says:[],pills:[],arts:[],fallen:[]}
 // A move sets off at `go` and is due at `by`. Everyone runs at normal speed,
 // or a little faster if the time is short. A push is an even slide.
 s.move=(go,by,to,push=false)=>{
  const list=Array.isArray(to)?to:all.map(i=>to[i])
  list.forEach((p,i)=>{
   if(!p)return
   const from=placeAt(s,i,go),far=gapOf(from,p)
   if(far<1e-6)return
   const t1=push?by:Math.min(by,go+far/runSpeed)
   s.segments[i].push({t0:go,p0:from,t1,p1:p,push})
  })
  return s
 }
 s.team=(go,by,ids,p)=>s.move(go,by,Object.fromEntries(ids.map(i=>[i,p])))
 s.hit=h=>{s.hits.push({lead:3,kind:'aoe',...h});return s}
 // A foe is on the field from `from` to `to`. Its keys are [go, by, place, face].
 s.foe=(key,o)=>{s.foes[key]={key,label:key,r:0,from:-1e9,to:1e9,color:'#ff7283',...o,keys:[[-1e9,-1e9,o.at||O,o.face??180]]};return s}
 s.fly=(key,go,by,at,face)=>{s.foes[key].keys.push([go,by,at,face]);return s}
 // From `t` on a foe looks at a player ('0' to '7'), in a fixed direction, or at
 // nobody (null), which leaves him as he is. A
 // foe that is aimed ignores the faces of its keys.
 s.aim=(key,t,who)=>{const aims=s.foes[key].aims??=[];aims.push([t,who]);aims.sort((a,b)=>a[0]-b[0]);return s}
 // Between these times a foe who is not casting runs after the player he is aimed at.
 s.chase=(key,from,to)=>{(s.foes[key].chases??=[]).push([from,to]);return s}
 // These foes are defeated at `t`, for bosses who are really brought down.
 s.fall=(t,...keys)=>{for(const key of keys){const foe=s.foes[key];foe.fell=t;foe.to=Math.min(foe.to,t)}return s}
 s.link=(from,to,a,b,style='line')=>{s.links.push({from,to,a,b,style});return s}
 // A sign or a status over someone. For a status `label` is the number of stacks.
 s.mark=(from,to,ids,icon,label,at)=>{for(const i of list(ids))s.marks.push({from,to,i,icon,label,at});return s}
 // The seconds a status shows in the game: given at `from` with `seconds` on it.
 // Only for a status that really counts down there. It draws nothing by itself,
 // it adds the number to the icons of `mark`, also when the icon goes early.
 // Sheets leave it out, unless the seconds tell who is first (`still`).
 s.timer=(from,seconds,ids,icon,still=false)=>{for(const i of list(ids))s.timers.push({from,to:from+seconds,i,icon,still});return s}
 // A name for the job someone has, on the upper-left corner of their tile.
 s.tag=(from,to,i,text)=>{s.tags.push({from,to,i,text});return s}
 // From `t` on these players are out of the fight.
 s.down=(t,ids)=>{s.fallen.push([t,list(ids)]);return s}
 s.say=(from,to,text)=>{s.says.push([from,to,text]);return s}
 s.pill=(from,to,text,status=0,style='')=>{s.pills.push([from,to,text,status,style]);return s}
 s.art=(from,to,draw,layer='under')=>{s.arts.push({from,to,draw,layer});return s}
 return s
}
function placeAt(s,i,t){
 const list=s.segments[i]
 let n=list.length-1
 while(n&&list[n].t0>t)n--
 const {t0,p0,t1,p1}=list[n]
 return t>=t1||t1<=t0?p1:between(p0,p1,(t-t0)/(t1-t0))
}
// A phase ends with the kill. It comes just early enough to see the boss fall.
const killTime=id=>Math.round((timing[id].at(-1)[1]-fallTime-.2)*100)/100
const fellBy=(s,key,t)=>s.foes[key]?.fell<=t
const teamAt=(s,t)=>all.map(i=>placeAt(s,i,t))
// How a boss moves in this game, as measured in kill recordings. He runs
// straight at whoever he is after, stops once that player is in reach, and stays
// there until they leave his reach. He looks at them all the time. A cast holds
// him in place, in the direction it began with. So a tank waits on the far side
// of the spot, lets him come, and then runs through him to turn him.
const turnSpeed=430,chaseSpeed=8.5,turnStep=1/30
const chaseGap=foe=>foe.r+2.3
function foeSpot(s,foe,t){
 if(foe.chases&&s.ready){
  const {lo,spots}=trackOf(s,foe),x=Math.max(0,Math.min(spots.length-1.001,(t-lo)/turnStep)),n=Math.floor(x)
  return between(spots[n],spots[n+1],x-n)
 }
 let at=foe.keys[0][2]
 for(const [go,by,to] of foe.keys){if(go>t)break;if(to)at=between(at,to,by<=go?1:ramp(t,go,by))}
 return at
}
const targetOf=(foe,t)=>(foe.aims.findLast(([from])=>from<=t+1e-6)||foe.aims[0])[1]
function lookFrom(s,foe,t,here){
 const who=targetOf(foe,t)
 if(who===null||typeof who==='number')return who
 const there=placeAt(s,+who,t)
 return gapOf(here,there)<.6?null:bearing(here,there)
}
function trackOf(s,foe){
 if(foe.track)return foe.track
 // A boss who stays between two mechanics goes on from where he stood.
 const was=s.before?.foes[foe.key],stays=was?.aims&&foe.from<=s.start&&was.to>=s.start
 const [lo,hi]=[stays?s.start:timing[s.id][0][1]-14,timing[s.id].at(-1)[1]+5]
 const casts=enemyWindows[s.p].filter(([,,,actor])=>actor===foe.key).map(([start,end,,,stop=end])=>[start,stop])
 const faces=[],spots=[],flies=foe.keys.slice(1).filter(([,,to])=>to)
 let at=stays?foeSpot(s.before,was,lo):foe.keys[0][2],walking=false,left=null,held=null,goal=null
 let face=stays?faceAt(s.before,was,lo):lookFrom(s,foe,Math.max(lo,foe.from),at)??0
 for(let t=lo;t<=hi;t+=turnStep){
  const now=Math.max(t,foe.from),cast=casts.find(([a,b])=>t>=a&&t<b),who=targetOf(foe,now)
  const fly=flies.findLast(([go])=>go<=t),flying=fly&&t<fly[1]+turnStep
  if(foe.chases){
   if(flying){
    if(left?.fly!==fly)left={fly,at}
    at=between(left.at,fly[2],fly[1]<=fly[0]?1:ramp(t,fly[0],fly[1]));walking=false
   }else if(!cast&&typeof who==='string'&&foe.chases.some(([a,b])=>t>=a&&t<b)){
    const there=placeAt(s,+who,t),over=gapOf(at,there)-chaseGap(foe)
    walking=over>(walking?0:.6)
    if(walking)at=between(at,there,Math.min(over,chaseSpeed*turnStep)/gapOf(at,there))
   }else walking=false
  }else at=foeSpot(s,foe,t)
  if(cast!==held){held=cast;if(cast)goal=stays&&cast[0]<lo?null:lookFrom(s,foe,now,at)}
  if(!cast)goal=lookFrom(s,foe,now,at)
  if(goal!==null){
   const more=(goal-face+540)%360-180,most=turnSpeed*turnStep
   face+=!stays&&t<=foe.from?more:Math.max(-most,Math.min(most,more))
  }
  faces.push(face);spots.push(at)
 }
 return foe.track={lo,faces,spots}
}
function faceAt(s,foe,t){
 if(!s.ready)return lookFrom(s,foe,t,foeSpot(s,foe,t))??0
 const {lo,faces}=trackOf(s,foe),x=Math.max(0,Math.min(faces.length-1.001,(t-lo)/turnStep)),n=Math.floor(x)
 return ((faces[n]+(faces[n+1]-faces[n])*(x-n))%360+360)%360
}
function foeAt(s,key,t){
 const foe=s.foes[key]
 if(foe.aims)return {at:foeSpot(s,foe,t),face:faceAt(s,foe,t)}
 let at=foe.keys[0][2],face=foe.keys[0][3]
 const aim=(f,now,here)=>typeof f==='function'?f(now):typeof f==='string'?bearing(here,placeAt(s,+f,now)):f
 for(const [go,by,to,next] of foe.keys){
  if(go>t)break
  const u=by<=go?1:ramp(t,go,by)
  const from=at
  at=to?between(from,to,u):from
  if(next!==undefined&&next!==null)face=u<1&&typeof next==='number'&&typeof face==='number'?turnTo(face,next,Math.min(1,u*2)):next
 }
 return {at,face:aim(face,t,at)}
}
// Which variant a mechanic is shown in. The site puts the viewer's choice here.
let shownVariant=()=>0
const mechanicBefore=id=>{const n=data.findIndex(it=>it.id===id);return n&&data[n-1].p===data[n].p?data[n-1]:null}
function sceneOf(id,k,v){
 const chain=[]
 for(let it=mechanicBefore(id);it;it=mechanicBefore(it.id))chain.push(shownVariant(it))
 const key=id+'/'+k+'/'+v+'/'+chain.join('')
 if(!written.has(key)){
  const prev=mechanicBefore(id),at=prev&&timing[prev.id].at(-1)[1]
  const last=prev&&sceneOf(prev.id,k,shownVariant(prev)),team=prev&&teamAt(last,at-.001)
  entry=prev&&{team,at,drift:all.map(i=>{const p=px(team[i]),q=drawnAt(last,i,at-.001);return [q[0]-p[0],q[1]-p[1]]})}
  const s=scenes[id](k,v)
  entry=null
  s.id=id;s.p=sectionOf.get(id).p;s.before=last;s.start=at;s.ready=true
  addAutos(s,id,k,prev?at:-1e9)
  s.hits.sort((a,b)=>a.t-b.t)
  written.set(key,s)
 }
 return written.get(key)
}
// Areas: ['c',radius] ['d',hole,radius] ['cone',width,radius] ['rect',length,width]
// ['strip',length,width] runs both ways, ['cross',length,width] four ways.
function inArea(area,o,b,p){
 const [kind,a,w]=area,d=gapOf(o,p)
 if(kind==='c')return d<=a
 if(kind==='d')return d>=a&&d<=w
 if(kind==='cone')return d<=w&&(d<1e-6||angleGap(bearing(o,p),b)<=a/2)
 const [x,y]=turn([p[0]-o[0],p[1]-o[1]],-b)
 if(kind==='rect')return -y>=0&&-y<=a&&Math.abs(x)<=w/2
 if(kind==='strip')return Math.abs(y)<=a&&Math.abs(x)<=w/2
 if(kind==='cross')return Math.abs(y)<=a&&Math.abs(x)<=w/2||Math.abs(x)<=a&&Math.abs(y)<=w/2
 throw Error('Unknown area '+kind)
}
function areaPath(area,o,b){
 const [kind,a,w]=area,u=unit
 let d
 if(kind==='c')return '<circle cx="'+o[0]*u+'" cy="'+o[1]*u+'" r="'+a*u+'"'
 if(kind==='d')d=[w,a].map(r=>'M0 '+-r*u+' A'+r*u+' '+r*u+' 0 1 1 -.01 '+-r*u+'Z').join('')
 else if(kind==='cone')d='M0 0 L'+pt(-a/2,w*u)+' A'+w*u+' '+w*u+' 0 '+(a>180?1:0)+' 1 '+pt(a/2,w*u)+'Z'
 else if(kind==='rect')d='M'+-w*u/2+' 0H'+w*u/2+'V'+-a*u+'H'+-w*u/2+'Z'
 else if(kind==='strip')d='M'+-w*u/2+' '+a*u+'H'+w*u/2+'V'+-a*u+'H'+-w*u/2+'Z'
 else {const e=w*u/2,l=a*u;d='M'+[[-e,-l],[e,-l],[e,-e],[l,-e],[l,e],[e,e],[e,l],[-e,l],[-e,e],[-l,e],[-l,-e],[-e,-e]].join('L')+'Z'}
 return '<path fill-rule="evenodd" transform="translate('+px(o)+') rotate('+b+')" d="'+d+'"'
}
// Where a hit lands. Baited ones follow their target until they lock.
function landings(s,h,t){
 const at=Math.min(t,h.lock??h.t)
 const point=p=>typeof p==='number'?placeAt(s,p,at):typeof p==='string'?foeAt(s,p,at).at:p
 const face=(p,o)=>typeof p==='number'?bearing(o,placeAt(s,p,at)):p
 if(h.on!==undefined)return list(h.on).map(i=>({o:placeAt(s,i,at),b:0,who:i}))
 const origins=h.from===undefined?(h.at===undefined?[O]:Array.isArray(h.at[0])?h.at:[h.at]):(Array.isArray(h.from)&&typeof h.from[0]!=='number'?h.from:[h.from])
 return origins.flatMap(p=>{
  const o=point(p)
  if(h.toward!==undefined)return list(h.toward).map(i=>({o,b:face(i,o),who:i}))
  return list(h.b??0).map(b=>({o,b}))
 })
}
// The players a hit reaches at the moment it lands.
function struck(s,h){
 if(h.kind==='raid')return h.ids||all
 if(!h.area)return h.ids||[]
 const P=teamAt(s,h.t),spots=landings(s,h,h.t)
 return all.filter(i=>spots.some(({o,b})=>inArea(h.area,o,b,P[i])))
}
const hitStyle={aoe:'#ff8d3c',stack:gold,spread:'#ff8d6a',bust:'#ff4d5e',tower:gold,near:'#ff8a3c'}
const hitGlow=.5
function drawHits(s,now,still){
 let under='',over=''
 for(const h of s.hits){
  // An auto-attack has no warning: its tank flashes and the list names it.
  if(h.kind==='auto')continue
  const {t,kind,lead}=h,stay=h.stay||0
  // A still shows where to stand, not the flash of a hit that has landed.
  if(now<t-lead-1e-6||now>=t+Math.max(still?0:hitGlow,stay))continue
  const spots=landings(s,h,now),live=now<t-1e-6,u=ramp(now,t-lead,t),after=ramp(now,t,t+hitGlow),c=h.color||hitStyle[kind]||red
  if(kind==='raid'){
   if(!live)over+=circle(O,40+200*after,h.color||'#ffd9a0',5*(1-after)+.5,'none',1-after)
   continue
  }
  if(kind==='push'){
   for(const {o} of spots)if(live)over+=ffSign('knock',px(o),112+18*((now-t+20)%1),.62+.3*u)
   else if(after<1)over+=ffSign('knock',px(o),130+60*after,1-after)
   continue
  }
  if(kind==='gaze'){
   for(const {o} of spots)if(live)over+=(h.sign||gazeSign)(onBoard(o),now)
   continue
  }
  for(const {o,b,who} of spots){
   const shape=areaPath(h.area,o,b)
   if(kind==='tower'){
    if(!live&&stay)under+=shape+' fill="'+c+'" fill-opacity=".16"/>'
    else if(live){
     under+=tower(px(o),c,h.area[1]*unit)+(h.need>1?g(px(o),txt([0,0],h.need+'人','#fff3cf',13)):'')
    }else under+=shape+' fill="#fff3cf" fill-opacity="'+(.5*(1-after))+'"/>'
    continue
   }
   if(kind==='near'){
    if(live)under+=g(px(o),circle(O,h.area[1]*unit,'none',0,'url(#nearFall)',.5+.5*u)+circle(O,16+6*Math.sin(now*6),'#ffb27a',2,'none',.8))
    else under+=ffSign('area-prox',px(o),61+134*after,1-after)
    continue
   }
   if(live){
    const soft=kind==='stack'||kind==='spread'||kind==='bust'
    under+=shape+' fill="'+c+'" fill-opacity="'+(soft?.12+.1*u:.14+.2*u).toFixed(3)+'" stroke="'+c+'" stroke-width="'+(soft?2.2:1.6)+'" stroke-opacity=".85"'+(kind==='stack'?' stroke-dasharray="9 5"':'')+'/>'
   }else{
    if(stay)under+=shape+' fill="'+(h.stain||'#a03bd8')+'" fill-opacity="'+(.3*(1-ramp(now,t+stay-.4,t+stay))).toFixed(3)+'" stroke="'+(h.stain||'#c77bff')+'" stroke-opacity=".7" stroke-width="1.4"/>'
    if(after<1&&!still)under+=shape+' fill="#fff0cf" fill-opacity="'+(.55*(1-after)).toFixed(3)+'" stroke="'+c+'" stroke-width="2.4" stroke-opacity="'+(1-after).toFixed(3)+'"/>'
   }
  }
 }
 return {under:'<g clip-path="url(#clip)">'+under+'</g>',over}
}
// Bosses far outside the arena, and the sign on them, are kept at the edge of the map.
const onBoard=at=>px(at).map(n=>Math.max(-220,Math.min(220,n)))
// The eye to look away from. Its iris widens and narrows by a cell.
const gazeRows=[['.......RRRRR.......','....RRRWWWWWRRR....','..RRWWWWrrrWWWWRR..','.RWWWWWrRKRrWWWWWR.','RWWWWWrRRKNRrWWWWWR','.RwwwwwrRKRrwwwwwR.','..RRwwwwrrrwwwwRR..','....RRRwwwwwRRR....','.......RRRRR.......'],
 ['.......RRRRR.......','....RRRrrrrrRRR....','..RRWWrRRKRRrWWRR..','.RWWWrRRKKNRRrWWWR.','RWWWWrRRKKKRRrWWWWR','.RwwwrRRKKKRRrwwwR.','..RRwwrRRKRRrwwRR..','....RRRrrrrrRRR....','.......RRRRR.......']]
const gazeInk={R:'#ff4058',r:'#8f1230',W:'#fff1f3',w:'#efb9c4',K:'#22040b',N:'#ffffff'}
const gazeSign=(p,now)=>'<g data-gaze="true">'+pixelArt(p,gazeRows[Math.floor(now*3)%2?1:0],gazeInk)+'</g>'
const linkStyle={
 line:(p,q)=>tether(p,q),
 fire:(p,q)=>tether(p,q,'#ff7a45'),
 chain:(p,q)=>line(p,q,'#ffdf9a',8,.2)+line(p,q,'#fff0c9',2.4,.95,'8 5'),
 red:(p,q)=>tether(p,q,'#ff5468'),
 blue:(p,q)=>tether(p,q,'#5b9dff'),
 white:(p,q)=>tether(p,q,'#dfe9ff'),
 volt:(p,q)=>tether(p,q,'#ffe45c'),
 swap:(p,q)=>line(p,q,'#ccf4ff',5,.17)+line(p,q,'#effaff',2.25,.74,'6 5'),
 way:(p,q)=>mechanicArrow(p,q,cyan)
}
function drawLinks(s,now,P){
 const spot=p=>typeof p==='number'?P[p]:px(typeof p==='string'?foeAt(s,p,now).at:p)
 return s.links.filter(l=>now>=l.from-1e-6&&now<l.to&&!fellBy(s,l.a,now)&&!fellBy(s,l.b,now)).map(l=>{
  let p=spot(l.a),q=spot(l.b)
  const d=spanOf(p,q)
  if(d<2)return ''
  if(typeof l.a==='string'&&d>30)p=between(p,q,20/d)
  return linkStyle[l.style](p,q)
 }).join('')
}
function drawFoes(s,now,still){
 let rings='',tokens=''
 for(const f of Object.values(s.foes)){
  const fell=now>=f.fell&&now<f.fell+fallTime&&!still
  if(!fell&&(now<f.from-1e-6||now>=f.to))continue
  // A foe outside the arena still shows whole at the edge of the picture.
  const {at,face}=foeAt(s,f.key,now),p=onBoard(at)
  if(fell){tokens+=bossFall(p,f.key,boss(O,f.label,f.color),now-f.fell,f.color);continue}
  const show=still?1:Math.min(ramp(now,f.from,f.from+.3),f.fell===undefined?1-ramp(now,f.to-.3,f.to):1)||.01
  if(f.r)rings+='<g opacity="'+show.toFixed(2)+'">'+targetArc(f.key,p,f.r,face)+'</g>'
  const nose=f.nose?frontMark(p,face,21,32,24):''
  tokens+='<g opacity="'+(show*(f.dim||1)).toFixed(2)+'">'+(f.look?g(p,f.look(now)):boss(p,f.label,f.color))+nose+'</g>'
 }
 return {rings,tokens}
}
// Two names divided by a wide slash are the first and second variant.
const castName=(names,v)=>names.split('／')[v]??names.split('／')[0]
// The bar belongs to a foe of the scene, or stands over the middle.
function drawCasts(id,s,now,v){
 let out=''
 const seen=[]
 for(const [start,end,names,actor] of activeWindows(sectionOf.get(id).p,now)){
  const name=castName(names,v)
  if(start>=timing[id].at(-1)[1]-1e-6)continue
  // A cast ends with who casts it.
  if(Object.values(s.foes).some(f=>[f.key,f.label].includes(actor)&&f.fell<=now))continue
  // A foe that left and came back has another key but the same label.
  const inRoom=foe=>foe&&now>=foe.from-.01&&now<foe.to,same=Object.values(s.foes).filter(foe=>foe.label===actor&&inRoom(foe))
  const foe=inRoom(s.foes[actor])?s.foes[actor]:same.length===1?same[0]:null,here=foe?foeAt(s,foe.key,now).at:O
  const p=px(here),width=Math.max(84,Math.min(150,13*name.length))
  const x=Math.max(-241+width/2,Math.min(241-width/2,p[0]))
  let y=Math.max(-221,p[1]-32)
  while(seen.some(([a,b])=>Math.abs(a-x)<110&&Math.abs(b-y)<25))y+=y>200?-25:p[1]<-150?58:-25
  seen.push([x,y])
  out+=castBar([x,y],name,width,ramp(now,start,end),actor)
 }
 return out
}

// Signs over the head. A number is a status, the rest are pictures or words.
const headSigns={
 stack:now=>cueImage('stack',0,-3+2.4*Math.sin(now*6.3),25,28),
 wave:now=>cueImage('wave',0,-3+2.4*Math.sin(now*6.3),23,26),
 blue:()=>'<g>'+circle(O,10,'#0a1c44',1.6,'#4d8dff')+circle(O,5.2,'#dbe9ff',1.6,'none')+'</g>',
 green:()=>'<g>'+circle(O,10,'#0a2c1c',1.6,'#2fd58c')+circle(O,5.2,'#dcffef',1.6,'none')+'</g>',
 fire:now=>'<g>'+circle(O,10.5,'#2c0a04',1.6,'#ff6a3a')+'<path d="M0 -8C5 -3 5.5 1 4.6 3.4C3.6 6 -3.6 6 -4.6 3.4C-5.2 1 -3 0 -2.6 -2.4C-1 -1.6 -.4 -4 0 -8Z" fill="#ffb27a"/></g>',
}
function marksAt(s,i,now){return s.marks.filter(m=>m.i===i&&now>=m.from-1e-6&&now<m.to)}
// Whole seconds left on a status, or 0 when it has no countdown. The newest one
// counts. It stays at 1 for the instant between zero and the hit.
function secondsLeft(s,i,icon,now,still=false){
 const own=s.timers.filter(c=>c.i===i&&c.icon===icon&&now>=c.from-1e-6).sort((a,b)=>b.from-a.from)[0]
 return own&&now<own.to+.5&&(!still||own.still)?Math.max(1,Math.ceil(own.to-now-1e-6)):0
}
// A shared tile has a number only if it is right for everyone who has the status.
function timedTile(s,ids,icon,now,still,count){
 const tile=statusTile(icon,count),times=new Set(ids.map(i=>secondsLeft(s,i,icon,now,still))),left=times.size===1?[...times][0]:0
 return left?{...tile,left,label:tile.label+'　剩 '+left+' 秒'}:tile
}
// The icons of one tile. A shared tile shows what someone in it carries, up to three kinds.
function iconsOf(s,ids,now,still){
 const worn=ids.flatMap(i=>marksAt(s,i,now)).filter(m=>typeof m.icon==='number')
 if(ids.length===1)return worn.map(m=>timedTile(s,ids,m.icon,now,still,m.label))
 return worn.filter((m,n)=>worn.findIndex(o=>o.icon===m.icon)===n).slice(0,3).map(m=>timedTile(s,worn.filter(o=>o.icon===m.icon).map(o=>o.i),m.icon,now,still,m.label))
}
// Seconds stand under their icon, as in TOP. Where that covers the name, the icons
// or the seconds of somebody close by, they stand above it, and where the icons lie
// on each other too, the whole row goes to the upper-left corner. The place of rest
// decides for it and the walk to it, so nothing hops while people pass each other.
const timerWays=[[1,1],[1,-1],[-1,1],[-1,-1]],timerSpots=new WeakMap()
function timerWaysOf(s,id){
 if(timerSpots.has(s))return timerSpots.get(s)
 const ways=new Map(),shots=[],line=timing[id]
 timerSpots.set(s,ways)
 if(!s.timers.length)return ways
 // Boxes: left, right, top, bottom.
 const box=(x,y,w,h)=>[x-w,x+w,y-h,y+h],meet=(a,b)=>a[0]<b[1]&&a[1]>b[0]&&a[2]<b[3]&&a[3]>b[2]
 for(let t=line[0][1];t<line.at(-1)[1];t+=.5){
  const Q=drawnTeam(s,t),{tiles,free}=tilesOf(Q)
  shots.push({t,spots:[...tiles,...free.map(i=>[i])].map(ids=>{
   const [x,y]=Q[ids[0]],icons=iconsOf(s,ids,t).sort((a,b)=>statusRank(a)-statusRank(b)),tagged=tagsAt(s,ids,t).length>0
   const laid=timerWays.map(([side,under])=>{
    const at=icons.map((_,j)=>side>0?x+17.75+j*statusWidth:x-17.75-(icons.length-1-j)*statusWidth)
    return {icons:at.map(x=>box(x,y-17,statusWidth/2-.5,11)),seconds:icons.flatMap(({left},j)=>left?[box(at[j],y-17+15.8*under,left>9?6.5:3.5,4.3)]:[]),blocked:side<0&&(tagged||at[0]<-235)}
   })
   return {i:ids[0],name:box(x,y,11.5,5.5),tile:box(x,y,16.5,16.5),laid,timed:laid[0].seconds.length>0}
  })})
 }
 const wayAt=(i,t)=>ways.get(s.segments[i].findLast(seg=>seg.t0<=t))||0
 const count=(mine,theirs)=>mine.reduce((sum,a)=>sum+theirs.filter(b=>meet(a,b)).length,0)
 // What each way would cover of the others: names weigh most, then seconds, then
 // icons, then the rest of a tile.
 for(const i of all)s.segments[i].forEach((seg,n,own)=>{
  const during=shots.filter(({t,spots})=>t>=seg.t0&&t<(own[n+1]?.t0??1e9)&&spots.some(o=>o.i===i&&o.timed)),resting=during.filter(({t})=>t>=seg.t1),seen=resting.length?resting:during,costs=[0,0,0,0]
  for(const {t,spots} of seen){
   const me=spots.find(o=>o.i===i)
   me.laid.forEach((mine,way)=>{
    if(mine.blocked)costs[way]+=99
    for(const o of spots)if(o!==me){
     const their=o.laid[wayAt(o.i,t)]
     costs[way]+=4*count(mine.seconds,[o.name])+3*count(mine.icons,[o.name])+2*count(mine.seconds,their.seconds)+count(mine.seconds,their.icons)+count(mine.icons,their.seconds)+count(mine.icons,their.icons)+count(mine.icons,[o.tile])/2
    }
   })
  }
  // The right corner is the rule, so the left one has to be clearly better.
  const right=Math.min(costs[0],costs[1]),left=Math.min(costs[2],costs[3]),best=costs.indexOf(left*2<right&&right-left>=seen.length?left:right)
  if(best>0)ways.set(seg,best)
 })
 return ways
}
// The row of a tile, in the way chosen for where its first player stands.
function timedRow(s,id,ids,now,still){
 const icons=iconsOf(s,ids,now,still),[side,under]=timerWays[timerWaysOf(s,id).get(s.segments[ids[0]].findLast(seg=>seg.t0<=now))||0]
 return statusRow(under<0?icons.map(m=>m.left?{...m,above:true}:m):icons,undefined,side)
}
const tagColor={1:'#ffd84d',2:'#5ce8ff',3:'#ff9ad5',一仇:'#ffb199',二仇:'#dfe9f5'}
const tagsAt=(s,ids,now)=>s.tags.filter(m=>ids.includes(m.i)&&now>=m.from-1e-6&&now<m.to)
// One tag sits on the corner. A shared tile only says whose numbers are in it.
const tagShape=(at,w,body,edge,who)=>g(at,'<g data-tag="'+who+'"><rect x="'+-w/2+'" y="-8" width="'+w+'" height="16" rx="4.5" fill="#0a1220" stroke="'+edge+'" stroke-width="1.6"/>'+body+'</g>')
const tagInk=text=>tagColor[text]||tagColor[text.at(-1)]||'#fff'
function drawTags(tags,shared=false){
 if(!shared)return tags.map(({i,text})=>tagShape([-20,-19],28,txt(O,text,tagInk(text),12),tagInk(text),i)).join('')
 // Of the tanks it names the first one on the boss's list.
 const list=tags.filter(m=>m.text.endsWith('仇')).sort((a,b)=>a.text<b.text?-1:1)[0]
 if(list){
  const text=roles[list.i]+' '+list.text,w=50
  return tagShape([-6-w/2,-19],w,txt(O,text,tagInk(list.text),12),tagInk(list.text),tags.map(m=>m.i).join())
 }
 const numbers=[...new Set(tags.map(m=>m.text.at(-1)))].sort(),w=16+numbers.length*16
 const body=numbers.map((n,j)=>(j?txt([-w/2+j*16+1,0],'/','#8fa6c4',10):'')+txt([-w/2+9+j*16,0],n,tagColor[n],12.5)).join('')+txt([w/2-10.5,0],'號','#e8f1ff',12)
 return tagShape([-6-w/2,-19],w,body,'#8fa6c4',tags.map(m=>m.i).join())
}
function drawMarks(s,i,now,still,id){
 const own=marksAt(s,i,now)
 if(!own.length)return ''
 const signs=own.filter(m=>typeof m.icon!=='number')
 const wide=(signs.length-1)*24
 return timedRow(s,id,[i],now,still)+signs.map(({icon,label,at},n)=>{
  const art=headSigns[icon]?headSigns[icon](now):icon.startsWith('sign-')?sprite('assets/'+icon+'.png',-14,-14,28,28):badge(icon,label||'#e3efff')
  // In a tight line-up a sign over the head would hide whoever stands behind.
  return at?'<g data-head="true" transform="translate('+at[0]+' '+at[1]+') scale('+(at[2]||1)+')">'+art+'</g>':headMark(g([n*24-wide/2,0],art))
 }).join('')
}
// Where the tiles are drawn. Only a place of rest has an offset, and it changes
// only along the player's own walk, so no tile moves while its player stands.
// Three or more on one spot are one tile, unless their marks tell them apart.
const tileGap=22,drawnSeats=new WeakMap()
function seatsOf(s){
 if(drawnSeats.has(s))return drawnSeats.get(s)
 const rests=[],seats=new Map(),shared=(a,b)=>Math.min(a.to,b.to)-Math.max(a.from,b.from)
 for(const i of all)s.segments[i].forEach((seg,n,own)=>{
  const to=own[n+1]?.t0??1e9
  if(to>seg.t1+.02)rests.push({i,seg,from:seg.t1,to,p:px(seg.p1),d:[0,0]})
 })
 const group=new Map(rests.map(r=>[r,r])),root=r=>group.get(r)===r?r:root(group.get(r))
 for(const a of rests)for(const b of rests)if(a.i<b.i&&shared(a,b)>.1&&spanOf(a.p,b.p)<5)group.set(root(a),root(b))
 for(const top of rests.filter(r=>root(r)===r)){
  const members=rests.filter(r=>root(r)===top),ids=[...new Set(members.map(r=>r.i))].sort((a,b)=>a-b)
  if(ids.length<2)continue
  const worn=i=>{const own=members.filter(r=>r.i===i);return s.marks.filter(m=>m.i===i&&own.some(r=>shared(r,m)>.05)).map(m=>m.icon+(m.label||'')).sort().join()+s.tags.filter(m=>m.i===i&&own.some(r=>shared(r,m)>.05)).map(m=>m.text).join()}
  const whole=ids.length>4||ids.length>2&&new Set(ids.map(worn)).size===1
  // A tank who is being hit stays out of the count: half over the group's tile,
  // so everyone sees who holds the boss and the number stays readable.
  // Where the group carries debuffs, their icons would cover him, so he stays in.
  const plain=r=>!s.marks.some(m=>typeof m.icon==='number'&&ids.includes(m.i)&&shared(r,m)>.05)
  const held=r=>whole&&ids.length>2&&plain(r)&&s.hits.some(h=>h.kind==='auto'&&h.ids[0]===r.i&&h.t>=r.from-.3&&h.t<=r.to)
  const tanks=[...new Set(members.filter(held).map(r=>r.i))]
  for(const r of members){
   const n=ids.indexOf(r.i)
   if(whole)r.fixed=true
   if(held(r))r.d=[tanks.indexOf(r.i)?-25:25,-12]
   if(whole)continue
   r.d=[(n%2?13:-13)*(ids.length===3&&n===2?0:1),ids.length>2?(n>1?13:-13):0]
  }
 }
 for(let pass=0;pass<40;pass++)for(const a of rests)for(const b of rests){
  if(a.i>=b.i||a.fixed&&b.fixed||shared(a,b)<.25)continue
  const from=offset(a.p,...a.d),to=offset(b.p,...b.d),d=spanOf(from,to)
  if(d>=tileGap||d<.01)continue
  const push=(tileGap-d)/(a.fixed||b.fixed?1:2),x=(to[0]-from[0])/d*push,y=(to[1]-from[1])/d*push
  if(!a.fixed)a.d=offset(a.d,-x,-y)
  if(!b.fixed)b.d=offset(b.d,x,y)
 }
 // A tile may not stand in or out of a hit when its player does not.
 const hits=s.hits.filter(h=>h.area&&h.kind!=='near')
 for(const r of rests){
  const near=hits.filter(h=>h.t+(h.stay||0)>=r.from&&h.t<=r.to).map(h=>[h.area,landings(s,h,h.t)])
  const same=u=>near.every(([area,spots])=>spots.every(({o,b})=>inArea(area,o,b,r.seg.p1)===inArea(area,o,b,plus(r.seg.p1,r.d.map(n=>n*u/unit)))))
  const keep=[1,.8,.6,.4,.2].find(same)||0
  r.d=r.d.map(n=>n*keep)
 }
 const atRest=new Map(rests.map(r=>[r.seg,r.d]))
 for(const i of all){
  let before=null
  for(const seg of s.segments[i]){
   // Nobody's tile moves at the join: it keeps the offset of the last picture.
   const d0=before?driftAt(before,seg.t0):s.drift?.[i]||[0,0]
   before={...seg,d0,d1:!before&&s.drift?d0:atRest.get(seg)||d0}
   seats.set(seg,before)
  }
 }
 drawnSeats.set(s,seats)
 return seats
}
const driftAt=({t0,t1,d0,d1},t)=>t>=t1||t1<=t0?d1:between(d0,d1,(t-t0)/(t1-t0))
function drawnAt(s,i,t){
 const list=s.segments[i],seats=seatsOf(s)
 let n=list.length-1
 while(n&&list[n].t0>t)n--
 return offset(px(placeAt(s,i,t)),...driftAt(seats.get(list[n]),t))
}
const drawnTeam=(s,t)=>all.map(i=>drawnAt(s,i,t))
function tilesOf(P){
 const tiles=[],free=[],taken=new Set()
 for(const i of all){
  if(taken.has(i))continue
  const same=all.filter(j=>!taken.has(j)&&spanOf(P[i],P[j])<1.5)
  same.forEach(j=>taken.add(j))
  if(same.length>1)tiles.push(same)
  else free.push(i)
 }
 return {tiles,free}
}
function groupTile(ids,p){
 const focus=ids.includes(follow)
 return g(p,'<title>'+ids.map(i=>roles[i]).join('、')+'</title>'+(focus?circle(O,21,'white',2.2,'none'):'')+roleBadge(focus?memberIcon(follow):partyIcon(8),focus?roles[follow]:ids.length+'人',focus?undefined:cyan))
}
function drawParty(pic,still){
 const {scene:s,now,P:Q}=pic,{tiles,free}=tilesOf(Q)
 let out='',labels='',names=''
 for(const ids of tiles){
  const p=pic.P[ids[0]]
  out+=groupTile(ids,p)
  const row=timedRow(s,pic.mechanic,ids,now,still),sign=ids.flatMap(i=>marksAt(s,i,now)).find(m=>typeof m.icon!=='number'&&headSigns[m.icon])
  const tags=tagsAt(s,ids,now)
  if(tags.length)names+=g(p,drawTags(tags,true))
  if(row||sign)labels+=g(p,row+(sign?headMark(headSigns[sign.icon](now)):''))
 }
 const weight=i=>(marksAt(s,i,now).length?1:0)+(i===follow?4:0)
 for(const i of [...free].sort((a,b)=>weight(a)-weight(b))){
  const opacity=isDown(s,i,now)?.3:still||follow<0||follow===i?1:.62
  out+='<g data-player="'+i+'" opacity="'+opacity+'">'+player(i,Q[i])+'</g>'
  const marks=drawMarks(s,i,now,still,pic.mechanic),tags=tagsAt(s,[i],now)
  if(tags.length)names+='<g opacity="'+opacity+'">'+g(Q[i],drawTags(tags))+'</g>'
  if(marks)labels+='<g data-mark-for="'+i+'" opacity="'+opacity+'"><title>'+roles[i]+'</title>'+g(Q[i],marks)+'</g>'
 }
 labels+=names
 if(still)return out+labels
 let flash='',sparks=''
 for(const h of s.hits){
  if(now<h.t-1e-6||now>=h.t+hitGlow||h.quiet)continue
  const who=struck(s,h),u=ramp(now,h.t,h.t+hitGlow)
  for(const p of [...tiles.filter(ids=>ids.some(i=>who.includes(i))).map(ids=>pic.P[ids[0]]),...free.filter(i=>who.includes(i)).map(i=>Q[i])]){
   const b=hitBurst(p,u,'x');flash+=b.flash;sparks+=b.sparks
  }
 }
 return out+flash+labels+sparks
}
// One moment of a mechanic. Step n and share f fix the time, nothing else does.
function scenePose(id,step,k,v,f){
 const now=timeMap(id,step+f),scene=sceneOf(id,k,v)
 return {mechanic:id,step,k,v,now,scene,P:drawnTeam(scene,now)}
}
function drawPose(pic,still=false){
 const {scene:s,now}=pic,hits=drawHits(s,now,still),foes=drawFoes(s,now,still)
 // `floor` lies under the hits, `under` over them, `over` over the bosses as well.
 const arts=layer=>s.arts.filter(a=>a.layer===layer&&now>=a.from-1e-6&&now<a.to).map(a=>a.draw(now)).join('')
 return {
  art:arts('floor')+hits.under+'<g clip-path="url(#clip)">'+arts('under')+foes.rings+'</g>'+foes.tokens+drawLinks(s,now,pic.P)+hits.over+arts('over'),
  team:drawParty(pic,still)+(still?'':drawCasts(pic.mechanic,s,now,pic.v))
 }
}
const stillLayers=pic=>{const {art,team}=drawPose(pic,true);return art+team}
function positionDiagram(id,time,k,v){
 const pose=timeMap(id,time,true),n=Math.min(data.find(a=>a.id===id).steps.length-1,Math.floor(pose))
 return stillLayers(scenePose(id,n,k,v,pose-n))
}

// What a hit is called and whom it takes. Repeats of a hit are written without
// a name of their own and keep the last one of the same shape.
const namedHits=new WeakMap()
function namesOf(s){
 if(!namedHits.has(s)){
  const last=new Map(),rows=[]
  for(const h of s.hits){
   const key=h.kind+JSON.stringify(h.area||'')+(h.color||'')
   if(h.d)last.set(key,h.d)
   const d=h.d||last.get(key)
   if(d&&!h.quiet)rows.push({h,d})
  }
  namedHits.set(s,rows)
 }
 return namedHits.get(s)
}
// Everything that should be dodged is marked with 99 or more in the scripts.
const isDodge=(h,[,amount])=>h.kind==='aoe'||amount>=99&&h.kind!=='bust'&&h.kind!=='raid'&&h.kind!=='tower'&&h.kind!=='near'
// A hit whose strength is not known, written as 0, has no number to show.
function damageProfile([skill,amount,role,note]){
 return amount?{skill,damage:Math.round(amount*1000),tank:role==='T',note:note||''}:null
}
// One row per hit that somebody has to take, for the table under the player.
function damageOf({it}){
 const seen=new Set()
 return namesOf(sceneOf(it.id,method,branch(it))).filter(({h,d})=>!isDodge(h,d)).map(({d})=>damageProfile(d)).filter(e=>{
  if(!e)return false
  const key=e.skill+e.damage+e.tank
  return !seen.has(key)&&seen.add(key)
 })
}
// Whom the hits of one skill at one time take, as one phrase.
function hitTarget(s,hits){
 const kinds=hits.map(({h,d})=>isDodge(h,d)?'躲開':h.kind==='gaze'?'背對':'')
 const taken=hits.filter((_,n)=>!kinds[n]).map(({h})=>h),says=[...new Set(kinds.filter(Boolean))]
 if(!taken.length)return {target:says.join('、'),who:[]}
 const met=new Set(taken.flatMap(h=>h.kind==='near'||h.kind==='raid'?all:struck(s,h).filter(i=>!isDown(s,i,h.t-.01))))
 const who=all.filter(i=>met.has(i)),every=test=>taken.every(test),{need}=taken[0]
 const how=every(h=>h.kind==='spread')&&who.length>1?'（分散）':need>1&&every(h=>h.kind==='stack'&&h.need===need)?'（'+need+' 人分攤）':''
 return {target:[who.length===8?'全體':who.map(i=>roles[i]).join('、'),...says].join('、')+how,who}
}
// Hits of one skill at one time share a line.
function damageRows(id,k,v,now){
 const s=sceneOf(id,k,v),waves=[],rows=[]
 for(const {h,d} of namesOf(s)){
  if(now<h.t-cueLead-1e-6||now>=h.t+cueLifetime-1e-6)continue
  const same=waves.find(w=>w.skill===d[0]&&Math.abs(w.at-h.t)<.16)
  if(same)same.hits.push({h,d})
  else waves.push({at:h.t,skill:d[0],hits:[{h,d}]})
 }
 for(const {at,skill,hits} of waves){
  const {target,who}=hitTarget(s,hits)
  // The next of a quick series takes over the line of the one before.
  const before=rows.findIndex(r=>r.skill===skill&&(r.target===target||r.who.some(i=>who.includes(i))))
  if(before>=0&&now>=at-.25)rows.splice(before,1)
  else if(before>=0)continue
  const taken=hits.find(({h,d})=>!isDodge(h,d)&&h.kind!=='gaze')
  rows.push({at,end:at+cueLifetime,skill,target,who,profile:taken?damageProfile(taken.d):null})
 }
 return rows
}
// What the shared list of hits above the map asks for. `previous` keeps the last
// hits of the mechanic before on screen for a moment.
function damageCues({mechanic,k,v,now},previous){
 const rows=damageRows(mechanic,k,v,now)
 if(previous&&previous.p===sectionOf.get(mechanic).p)for(const e of damageRows(previous.id,k,previous.v,now))if(e.at<=now&&!rows.some(r=>r.skill===e.skill))rows.unshift(e)
 return rows.sort((a,b)=>a.at-b.at).slice(0,4)
}
const amountNote=row=>amountText(row)
let stageNote={say:'',tail:''}
// The marks between clauses are where a long label may break.
const words=name=>'<b class="words">'+name.replace(/ ?・ ?|，|　/g,'<b class="cut">$&</b>')+'</b>'
function writeHUD(s,now){
 const live=rows=>rows.filter(([from,to])=>now>=from-1e-6&&now<to-1e-6)
 stageNote={say:live(s.says).at(-1)?.[2]||'',tail:''}
 const html=live(s.pills).map(([,,text,status,style])=>status?
  `<button class="${style}" data-effect="${status}" title="${effectInfo[status][1]}">${statusIcon(status)}${words(text)}</button>`:
  `<span class="${style}">${words(text)}</span>`).join('')
 if(html!==previousHUD){previousHUD=html;$('#hud').innerHTML=html}
}
function draw(id,step,k,v,f){
 const pic=scenePose(id,step,k,v,f),{art,team}=drawPose(pic)
 renderLayer($('#art'),art)
 renderLayer($('#team'),team)
 writeHUD(pic.scene,pic.now)
 stageCaption()
 showDamage(pic)
}

// The judgments of a step, for the time line, and the walk between two mechanics.
const activeStarts=(id,v)=>enemyWindows[sectionOf.get(id).p].map(([start,,names])=>[start,castName(names,v)+'讀條'])
function moments(id,step,variant){
 const s=sceneOf(id,method,variant),from=timeMap(id,step),to=timeMap(id,step+1)
 const list=[...activeStarts(id,variant),...namesOf(s).filter(({h})=>h.kind!=='auto').map(({h,d})=>[h.t,d[0]])].filter(([at])=>at>=from-1e-6&&at<to-1e-6).sort((a,b)=>a[0]-b[0])
 const once=[]
 for(const [at,label] of list)if(!once.some(e=>e[1]===label&&at-e[0]<.3))once.push([at,label])
 const total=label=>once.filter(e=>e[1]===label).length,count={}
 return once.map(([at,label])=>[Math.max(0,timeMap(id,at+.014,true)-step),total(label)>1?label+' '+(count[label]=(count[label]||0)+1):label])
}
function bridgePicture(){
 const prev=precedingItem(),now=timing[item.id][0][1]+t,gone=t+prepTime[item.id]
 const scene=sceneOf(item.id,method,variant),goal=drawnTeam(scene,now)
 // Within a phase the script itself holds the walk from the last mechanic.
 if(prev.p===item.p)return {mechanic:item.id,step:0,k:method,v:variant,now,scene,P:goal}
 const from=drawnTeam(sceneOf(prev.id,method,branch(prev)),timing[prev.id].at(-1)[1]-.001)
 const P=goal.map((q,i)=>{const far=spanOf(from[i],q)/unit;return far<.01?q:between(from[i],q,Math.min(1,gone/Math.min(prepTime[item.id],Math.max(.3,far/runSpeed))))})
 return {mechanic:item.id,step:0,k:method,v:variant,now,scene,P}
}
function drawBridge(){
 const pic=bridgePicture(),prev=precedingItem(),{art,team}=drawPose(pic)
 renderLayer($('#art'),art)
 renderLayer($('#team'),team)
 bridgeNote=(prev.p!==item.p?'轉入 P'+item.p:'準備下一個機制')+'　'+Math.ceil(-t)+' 秒'
 writeHUD(pic.scene,pic.now)
 stageCaption()
 showDamage(pic)
}
