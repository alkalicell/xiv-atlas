const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const roles=['MT','ST','H1','H2','D1','D2','D3','D4']
const blue='#568eff',green='#2cd998',red='#ff626f',gold='#ffd065',purple='#c47afa',cyan='#5ce8ff'
const cols=[blue,blue,green,green,red,red,red,red],O=[0,0],seq=n=>Array.from({length:n},(_,i)=>i)
const pt=(deg,r=150)=>[r*Math.sin(deg*Math.PI/180),-r*Math.cos(deg*Math.PI/180)]
const offset=(p,x,y)=>[p[0]+x,p[1]+y]
const between=(a,b,u)=>[a[0]*(1-u)+b[0]*u,a[1]*(1-u)+b[1]*u]
const g=(p,s,angle=0)=>`<g transform="translate(${p}) rotate(${angle})">${s}</g>`
const circle=([x,y],r,c,w=1,f='none',op=1,ext='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}" opacity="${op}" ${ext}/>`
const line=(a,b,c,w=2,op=1,dash='')=>`<path d="M${a} L${b}" stroke="${c}" stroke-width="${w}" stroke-opacity="${op}" stroke-dasharray="${dash||'none'}" fill="none" stroke-linecap="round"/>`
// Texts can have line breaks. Pictures, names and the time bar show them in one line.
const oneLine=text=>text.replaceAll('<br>',' ')
const txt=(p,s,c='#fff',n=15)=>`<text x="${p[0]}" y="${p[1]+n*.345}" font-size="${n}" font-family="Arial, Noto Sans CJK TC, sans-serif" font-weight="700" fill="${c}" text-anchor="middle">${oneLine(String(s))}</text>`
const rect=(x,y,w,h,c,op=.18,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${c}" stroke-width="1.2" fill="${c}" fill-opacity="${op}" rx="${r}"/>`
const tag=(p,s,c=cyan)=>g(p,`<rect x="${-s.length*7.2-8}" y="-13" width="${s.length*14.4+16}" height="26" rx="5" stroke="${c}" stroke-opacity=".7" fill="#0b1728"/>`+txt(O,s,c,14))
const mechanicArrow=(a,b,c)=>line(a,b,c,2.6,.92)+g(b,`<path d="M-6 3 0 -8 6 3 0 0Z" fill="${c}"/>`,Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI)
const halo=(p,r,c,op=.17)=>circle(p,r,c,1.6,c+'30',.95)+circle(p,r-3,c,1.8,'none',op)
const sector=(a,w,r=205,c=red)=>`<path d="M0 0 L${pt(a-w/2,r)} A${r} ${r} 0 ${w>180?1:0} 1 ${pt(a+w/2,r)}Z" fill="${c}" fill-opacity=".19" stroke="${c}" stroke-opacity=".74"/>`
const tower=(p,c=gold,r=38)=>g(p,circle(O,r,c,6,c+'31',.5,'filter="url(#glow)"')+circle(O,r,c,2,c+'27')+circle(O,r-4,c,1.3,'none',.86)+circle(O,r-9,c,1.8,'none',.88,'stroke-dasharray="4 6"')+seq(4).map(i=>g(O,`<path d="M-6 -${r+5} L0 -${r-2} L6 -${r+5} Z" fill="${c}"/>`,i*90)).join(''))
const tether=(p,q,c=purple)=>line(p,q,c,9,.27)+line(p,q,c,3.4)+line(p,q,'#ffffff',1.3,.9,'5 7')
const boss=(p=O,label='Ω',c='#ff7283')=>g(p,'<g data-enemy="true">'+circle(O,22,'#0a1421',2,'#371726')+circle(O,20,c,1.8,'url(#enemy)')+circle(O,17.5,'#ffb4bf',.75,'none',.42)+txt(O,label,'#ffeced',label.length===1?20:label.length>3?10:13.5)+'</g>')
const symbolColor={'○':'#ff514d','×':'#32e6ff','△':'#8aff4e','□':'#d95bff'}
// Labels are in screen coordinates, even when the arena or player turns.
// Signs stay centred above the role. Status icons attach to its upper-right
// corner, in the same local coordinates for live play and still diagrams.
const headMark=(art,lift=28,scale=1)=>'<g data-head="true" transform="translate(0 -'+lift+') scale('+scale+')">'+art+'</g>'
// One rule for every status: the row starts on the upper-right corner and runs
// right at one size. The number in line comes first.
const statusWidth=17
const lineNumbers=[3004,3005,3006]
const statusTile=n=>({src:statusSrc(n),label:effectInfo[n][1],id:n})
const statusRank=({id})=>lineNumbers.includes(id)?0:1
function statusRow(icons,halfWidth=16.5){
 if(!icons.length)return ''
 icons=[...icons].sort((a,b)=>statusRank(a)-statusRank(b))
 return '<g data-status-row="'+icons.length+'" transform="translate('+(halfWidth+1.25)+' -17)">'+icons.map(({src,label,id,left},j)=>{
  const width=statusWidth,height=width*4/3,dx=j*width
  return '<g data-effect-id="'+id+'"><title>'+label+'</title>'+sprite(src,dx-width/2,-height/2,width,height)+
   (left?'<g data-left="'+left+'" stroke="#0a111c" stroke-width="3" stroke-linejoin="round" paint-order="stroke fill">'+txt([dx,height/2+4.5],left,'#ffffff',11)+'</g>':'')+'</g>'
 }).join('')+'</g>'
}
function badge(s,c='#e3efff'){
 if(s.way)return '<title>'+s.label+'</title>'+sprite(s.src,-13,-13,26,26)
 if(symbolColor[s]){
  const glyph={'○':'M 0 -8 A8 8 0 1 1 -.01 -8Z','×':'M-7 -7 7 7M-7 7 7 -7','△':'M-9 -7 0 8 9 -7Z','□':'M-7.6 -7.6H7.6V7.6H-7.6Z'}[s]
  return '<g fill="none"><path d="'+glyph+'" stroke="#050910" stroke-width="5.8"/><path d="'+glyph+'" stroke="'+symbolColor[s]+'" stroke-width="3"/></g>'
 }
 return circle(O,s.length>1?12:10,'#0b1322',1.8,c)+txt(O,s,'#07101c',s.length>1?10.5:13.5)
}
const partyIcon=i=>'assets/frame-'+(i>3?4:i)+'.png'
const memberIcon=i=>partyIcon(i<2?1:i<4?2:3)
function roleBadge(src,text,color='#e8bf67',size=33){
 text=oneLine(text)
 const twoHan=/^[\u3400-\u9fff]{2}$/.test(text)
 const font=size*(twoHan?.35:text.length>2?.345:.456)
 const top=font*.352
 return sprite(src,-size/2,-size/2,size,size)+`<text text-anchor="middle" x="0" y="${top}" font-size="${font}" font-family="Arial, sans-serif" font-weight="bold" stroke="#39271e" stroke-width="${size*.066}" stroke-linejoin="round" paint-order="stroke fill" fill="${color}">${text}</text>`
}
const player=(idx,pos)=>g(pos,'<title>'+roles[idx]+'</title>'+(follow===idx?circle(O,21,'white',2.2,'none'):'')+roleBadge(memberIcon(idx),roles[idx]))
const all=seq(8)
const ramp=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)))
const angleOf=p=>Math.atan2(p[0],-p[1])*180/Math.PI
const turnTo=(a,b,t)=>a+((b-a+540)%360-180)*t
// Every ground run consumes actual distance. Coordinates stay in SVG units, 10.25 per yalm.
const runSpeed=6
const spanOf=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const frontMark=(p,turn,foot,tip,notch=foot+3)=>g(offset(p,...pt(turn,6*Math.abs(Math.sin(turn*Math.PI/90)))),`<path d="M-9 -${foot} L0 -${tip} L9 -${foot} L0 -${notch} Z" fill="#fff" stroke="#071325" stroke-width="2.1" stroke-linejoin="round"/>`,turn)
const ffSign=(name,p,size,opacity=1)=>g(p,'<g data-symbol="ff-'+name+'" opacity="'+opacity+'" transform="scale('+size/100+') translate(-50 -50)"><use href="#ff-'+name+'"/></g>')
const conePath='M12 1c5.52 0 10 1.494 10 4.002v.5a1 1 0 0 1 -.121 .477l-8.139 15.006a2 2 0 0 1 -3.489 -.016l-8.13 -14.99a1 1 0 0 1 -.121 -.475v-.5c0 -2.509 4.48 -4.004 10 -4.004'
const cueImage=(key,x,y,w,h=w)=>'<g transform="translate('+x+' '+y+') scale('+w/24+' '+h/24+') translate(-12 -12)"><path d="'+conePath+'" stroke-width="1.08" stroke="'+(key==='stack'?'#fff3b0':'#ffc6a1')+'" fill="url(#'+(key==='stack'?'cueGold':'cueRed')+')"/></g>'
function hitBurst(p,u,who){
 const alpha=1-ramp(u,.46,1)
 if(!alpha)return {flash:'',sparks:''}
 return {
  flash:g(p,'<g data-hit-flash="'+who+'" opacity="'+alpha+'">'+rect(-16,-16,32,32,'#ffcb8a',.32*(1-u),6)+
   '<rect x="-15.5" y="-15.5" width="31" height="31" rx="6" fill="none" stroke="#ffda85" stroke-width="2.5"/></g>'),
  sparks:g(p,'<g data-hit-sparks="'+who+'" opacity="'+alpha+'">'+seq(8).map(i=>line(pt(i*45,20+u*6),pt(i*45,28+u*10),'#fff1ca',2.6)).join('')+'</g>')
 }
}
// Keep image elements attached across motion. Parse the new scene in
// an inert template, then update only changed attributes on matching nodes.
const liveLayers=new WeakMap(),frameText=new WeakMap()
function patchScene(parent,next){
 let old=parent.firstChild
 for(let node=next.firstChild;node;node=node.nextSibling){
  if(!old){
   parent.appendChild(document.importNode(node,true))
   continue
  }
  if(old.nodeName!==node.nodeName&&old.nextSibling?.nodeName===node.nodeName){
   const extra=old
   old=old.nextSibling
   extra.remove()
  }
  if(old.nodeName!==node.nodeName){
   parent.insertBefore(document.importNode(node,true),old)
   continue
  }
  if(node.nodeType===3){
   // The language switch owns the displayed form of each action name.
   if(frameText.get(old)!==node.data){
    if(old.data!==node.data)old.data=node.data
    frameText.set(old,node.data)
   }
  }else{
   for(let i=old.attributes.length-1;i>=0;i--){
    const name=old.attributes[i].name
    if(!node.hasAttribute(name))old.removeAttribute(name)
   }
   for(let i=0;i<node.attributes.length;i++){
    const {name,value}=node.attributes[i]
    if(old.getAttribute(name)!==value)old.setAttribute(name,value)
   }
   if(old.firstChild||node.firstChild)patchScene(old,node)
  }
  old=old.nextSibling
 }
 while(old){const extra=old;old=old.nextSibling;extra.remove()}
}
function renderLayer(layer,markup){
 if(!layer.ownerDocument){layer.innerHTML=markup;return}
 let cache=liveLayers.get(layer)
 if(!cache){
  cache={template:document.createElement('template')}
  liveLayers.set(layer,cache)
 }
 if(cache.markup===markup)return
 cache.template.innerHTML='<svg>'+markup+'</svg>'
 patchScene(layer,cache.template.content.firstChild)
 cache.markup=markup
}
// The two luminous bands stop 45° either side of the rear. Leave the
// interior transparent so tethers, floor patterns and bait circles stay visible.
function targetArc(key,pos,radius,bearing){
 const r=radius*unit,face=(bearing%360+360)%360
 const arc=d=>'M'+pt(-135,d)+' A'+d+' '+d+' 0 1 1 '+pt(135,d)
 const outer=arc(r),inner=arc(r-(radius<6?5.5:8.5))
 const marker='M-7 0 L0 -9 L7 0 L0 -3 Z'
 const shape=(path,c,w,opacity)=>'<path d="'+path+'" stroke="'+c+'" stroke-width="'+w+'" stroke-opacity="'+opacity+'"/>'
 return '<g data-target-ring="'+key+'" data-radius="'+radius+'" data-facing="'+face+'" transform="translate('+pos+') rotate('+face+')" pointer-events="none" fill="none" stroke-linejoin="round">'+
  shape(outer,'#66081f',5.7,.49)+shape(outer,'#f92544',4,.96)+shape(outer,'#ffe6de',1.45,.97)+
  shape(inner,'#ab0b2e',2.9,.58)+shape(inner,'#ff7383',1.4,.96)+
  '<path transform="translate(0 -'+r+')" d="'+marker+'" fill="#fff0df" stroke="#ff2944" stroke-width="1.55"/></g>'
}
// Enemy nameplate. The cast fill advances with game time, independent
// of playback speed, frame rate, step changes, and targetability.
function castDefs(){
 const gradient=(id,colors)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 return gradient('cast-track',['#140c08','#2a1b13','#37261b','#553e29'])+
  gradient('cast-fill',['#ba843b','#ffe99c','#fffbe2','#fff3b9','#d29d51'])
}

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
  }),drift:entry?.drift,hits:[],foes:{},links:[],marks:[],tags:[],says:[],pills:[],arts:[],fallen:[]}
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
 s.link=(from,to,a,b,style='line')=>{s.links.push({from,to,a,b,style});return s}
 s.mark=(from,to,ids,icon,label)=>{for(const i of list(ids))s.marks.push({from,to,i,icon,label});return s}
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
   for(const {o} of spots)if(live)over+=gazeSign(px(o),now)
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
const gazeSign=(p,now)=>g(p,'<g data-gaze="true" fill="none" stroke="#2a0b12" stroke-width="4" paint-order="stroke fill"><path d="M-27 0Q0 -22 27 0Q0 22 -27 0Z" fill="#ffdfe3" stroke="#ff4058" stroke-width="2.4"/><circle r="'+(8.4+.7*Math.sin(now*7)).toFixed(2)+'" fill="#d81e3d" stroke="#6d0a1c" stroke-width="1.6"/><ellipse rx="2.1" ry="7" fill="#22040b" stroke="none"/></g>')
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
 return s.links.filter(l=>now>=l.from-1e-6&&now<l.to).map(l=>{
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
  if(now<f.from-1e-6||now>=f.to)continue
  // A foe outside the arena still shows whole at the edge of the picture.
  const {at,face}=foeAt(s,f.key,now),p=px(at).map(n=>Math.max(-220,Math.min(220,n)))
  const show=still?1:Math.min(ramp(now,f.from,f.from+.3),1-ramp(now,f.to-.3,f.to))||.01
  if(f.r)rings+='<g opacity="'+show.toFixed(2)+'">'+targetArc(f.key,p,f.r,face)+'</g>'
  const nose=f.nose?frontMark(p,face,21,32,24):''
  tokens+='<g opacity="'+(show*(f.dim||1)).toFixed(2)+'">'+boss(p,f.label,f.color)+nose+'</g>'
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
  // A foe that left and came back has another key but the same label.
  const inRoom=foe=>foe&&now>=foe.from-.01&&now<foe.to,same=Object.values(s.foes).filter(foe=>foe.label===actor&&inRoom(foe))
  const foe=inRoom(s.foes[actor])?s.foes[actor]:same.length===1?same[0]:null,here=foe?foeAt(s,foe.key,now).at:O
  const p=px(here),width=Math.max(84,Math.min(150,13*name.length)),filled=ramp(now,start,end)*width
  const x=Math.max(-241+width/2,Math.min(241-width/2,p[0]))
  let y=Math.max(-221,p[1]-32)
  while(seen.some(([a,b])=>Math.abs(a-x)<110&&Math.abs(b-y)<25))y+=y>200?-25:p[1]<-150?58:-25
  seen.push([x,y])
  const bar='<rect x="-1" y="-3.5" width="'+(width+2)+'" height="7" rx="1.7" fill="url(#cast-track)" stroke="#160f09" stroke-width="1.5"/>'+
   '<path d="M0 3.1h'+width+'" stroke="#b99a70" stroke-width=".85"/><rect y="-2.5" width="'+filled+'" height="5" rx=".7" fill="url(#cast-fill)"/>'
  out+='<g data-caster="'+(actor||'')+'" data-cast="'+name+'" pointer-events="none">'+g([x,y],'<g stroke="#1c100b" stroke-width="2.9" stroke-linejoin="round" paint-order="stroke fill">'+
   txt([0,-11.7],name,'#fff9e8',Math.min(14,(width+7)/name.length))+'</g>'+g([-width/2,0],bar))+'</g>'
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
const tagColor={1:'#ffd84d',2:'#5ce8ff',3:'#ff9ad5'}
const tagsAt=(s,ids,now)=>s.tags.filter(m=>ids.includes(m.i)&&now>=m.from-1e-6&&now<m.to)
// One tag sits on the corner. A shared tile only says whose numbers are in it.
const tagShape=(at,w,body,edge,who)=>g(at,'<g data-tag="'+who+'"><rect x="'+-w/2+'" y="-8" width="'+w+'" height="16" rx="4.5" fill="#0a1220" stroke="'+edge+'" stroke-width="1.6"/>'+body+'</g>')
const tagInk=text=>tagColor[text.at(-1)]||'#fff'
function drawTags(tags,shared=false){
 if(!shared)return tags.map(({i,text})=>tagShape([-20,-19],28,txt(O,text,tagInk(text),12),tagInk(text),i)).join('')
 const numbers=[...new Set(tags.map(m=>m.text.at(-1)))].sort(),w=16+numbers.length*16
 const body=numbers.map((n,j)=>(j?txt([-w/2+j*16+1,0],'/','#8fa6c4',10):'')+txt([-w/2+9+j*16,0],n,tagColor[n],12.5)).join('')+txt([w/2-10.5,0],'號','#e8f1ff',12)
 return tagShape([-6-w/2,-19],w,body,'#8fa6c4',tags.map(m=>m.i).join())
}
function drawMarks(s,i,now){
 const own=marksAt(s,i,now)
 if(!own.length)return ''
 const icons=own.filter(m=>typeof m.icon==='number').map(m=>({...statusTile(m.icon),left:m.label==='left'?Math.ceil(m.to-now-1e-6):m.label}))
 const signs=own.filter(m=>typeof m.icon!=='number')
 const wide=(signs.length-1)*24
 return statusRow(icons)+signs.map(({icon,label},n)=>{
  const art=headSigns[icon]?headSigns[icon](now):icon.startsWith('sign-')?sprite('assets/'+icon+'.png',-14,-14,28,28):badge(icon,label||'#e3efff')
  return headMark(g([n*24-wide/2,0],art))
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
  // The tile shows what someone in it carries, up to three kinds.
  const seen=[]
  for(const i of ids)for(const m of marksAt(s,i,now))if(!seen.some(x=>x.icon===m.icon))seen.push(m)
  const icons=seen.filter(m=>typeof m.icon==='number').slice(0,3).map(m=>statusTile(m.icon)),sign=seen.find(m=>typeof m.icon!=='number'&&headSigns[m.icon])
  const tags=tagsAt(s,ids,now)
  if(tags.length)names+=g(p,drawTags(tags,true))
  if(icons.length||sign)labels+=g(p,statusRow(icons)+(sign?headMark(headSigns[sign.icon](now)):''))
 }
 const weight=i=>(marksAt(s,i,now).length?1:0)+(i===follow?4:0)
 for(const i of [...free].sort((a,b)=>weight(a)-weight(b))){
  const opacity=isDown(s,i,now)?.3:still||follow<0||follow===i?1:.62
  out+='<g data-player="'+i+'" opacity="'+opacity+'">'+player(i,Q[i])+'</g>'
  const marks=drawMarks(s,i,now),tags=tagsAt(s,[i],now)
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
 const arts=layer=>s.arts.filter(a=>a.layer===layer&&now>=a.from-1e-6&&now<a.to).map(a=>a.draw(now)).join('')
 return {
  art:hits.under+'<g clip-path="url(#clip)">'+arts('under')+foes.rings+'</g>'+foes.tokens+drawLinks(s,now,pic.P)+hits.over+arts('over'),
  team:drawParty(pic,still)+(still?'':drawCasts(pic.mechanic,s,now,pic.v))
 }
}
const stillLayers=pic=>{const {art,team}=drawPose(pic,true);return art+team}
function positionDiagram(id,time,k,v){
 const pose=timeMap(id,time,true),n=Math.min(data.find(a=>a.id===id).steps.length-1,Math.floor(pose))
 return stillLayers(scenePose(id,n,k,v,pose-n))
}
