const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const roles=['MT','ST','H1','H2','D1','D2','D3','D4'], high=[2,0,1,4,5,6,7,3]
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
const statusTile=(n,count=1)=>({src:statusSrc(n,count),label:effectInfo[n][1]+(n===3444||count>1?' '+count+' 層':''),id:n,count})
// One rule for every status: the row starts on the upper-right corner and runs
// right at one size. Dynamis stacks come first, then the number in line.
const statusWidth=17
const statusRank=({id,empty})=>empty||id===3444||id===3446?0:numbers.includes(id)?1:2
function statusRow(icons,halfWidth=16.5){
 if(!icons.length)return ''
 icons=[...icons].sort((a,b)=>statusRank(a)-statusRank(b))
 return '<g data-status-row="'+icons.length+'" transform="translate('+(halfWidth+1.25)+' -17)">'+icons.map(({src,label,number,id,count,empty,left},j)=>{
  if(empty)return '<g transform="scale(.86)"><title>潛能量高漲 0 層</title>'+badge('0')+'</g>'
  const width=statusWidth,height=width*4/3,dx=j*width
  return '<g'+(number?' data-number="'+number+'"':'')+(id?' data-effect-id="'+id+'" data-stacks="'+count+'"':'')+'><title>'+label+'</title>'+sprite(src,dx-width/2,-height/2,width,height)+
   (left?'<g data-left="'+left+'" stroke="#0a111c" stroke-width="3" stroke-linejoin="round" paint-order="stroke fill">'+txt([dx,height/2+4.5],left,'#ffffff',11)+'</g>':'')+'</g>'
 }).join('')+'</g>'
}
function hwExtra(pic){
 const mode=hwWindow(hwEvents(hwRound(pic.now),pic.k),pic.now)
 if(!mode)return []
 return mode==='tower'?[statusTile(2941)]:[statusTile(2530,2),statusTile(3516,2)]
}
// The rot tells the pair's tower colour, so it sits right beside the big circle
// or stack icon. It is a code smell for the first three seconds.
function hwRot(pic,i){
 const j=hwState(pic.k,pic.now).colours[i]
 if(j<0||pic.now>=137)return []
 return [statusTile((j===0)===!!pic.v?pic.now<44.3?3438:3526:pic.now<44.3?3439:3429)]
}
// A merged tile only shows a rot that everyone in it holds.
function sharedRot(pic,ids){
 const [first,...rest]=ids.map(i=>hwRot(pic,i)[0]?.id)
 return first&&rest.every(id=>id===first)?hwRot(pic,ids[0]):[]
}
function badge(s,c='#e3efff'){
 if(s.way)return '<title>'+s.label+'</title>'+sprite(s.src,-13,-13,26,26)
 if(symbolColor[s]){
  const glyph={'○':'M 0 -8 A8 8 0 1 1 -.01 -8Z','×':'M-7 -7 7 7M-7 7 7 -7','△':'M-9 -7 0 8 9 -7Z','□':'M-7.6 -7.6H7.6V7.6H-7.6Z'}[s]
  return '<g fill="none"><path d="'+glyph+'" stroke="#050910" stroke-width="5.8"/><path d="'+glyph+'" stroke="'+symbolColor[s]+'" stroke-width="3"/></g>'
 }
 return circle(O,s.length>1?12:10,'#0b1322',1.8,c)+txt(O,s,'#07101c',s.length>1?10.5:13.5)
}
// One pair of countercurves. The phase is tied to the encounter clock,
// including pause, frame advance, seeking, and stills in the field guide.
const patchPitch=34
const strandPalette={
 local:['#75ffc0',['#7b161a','#ff4333','#ff9981'],['#0a653e','#39ff88','#bbff9c']],
 remote:['#85cfff',['#164584','#63baff','#d4f8ff'],['#28629f','#a5e8ff','#f4ffff']]
}
function strandDefs(){
 return Object.entries(strandPalette).map(([kind,[,a,b]])=>[a,b].map(([dark,mid,bright],i)=>{
  const stops=[[0,'#070e1c'],[.18,dark],[.36,mid],[.5,bright],[.64,mid],[.82,dark],[1,'#070e1c']]
  return '<linearGradient id="strand-'+kind+i+'" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="'+patchPitch+'" y2="0" spreadMethod="repeat">'+
    stops.map(([offset,color])=>'<stop offset="'+offset+'" stop-color="'+color+'"/>').join('')+'</linearGradient>'
 }).join('')).join('')
}
function patchLine(p,q,kind,now,live=true){
 const dx=q[0]-p[0],dy=q[1]-p[1],length=Math.hypot(dx,dy)
 if(length<1)return ''
 const angle=180*Math.atan2(dy,dx)/Math.PI
 const pitch=patchPitch,offset=now*15%(2*pitch),amp=live?3.75:3.1
 // Trim the two outer parabolas analytically. A changing length never
 // rescales a repeat or inserts a new crossing in the middle of a tether.
 const round=n=>Math.round(n*100)/100
 const lo=offset,hi=lo+length
 let d=''
 for(let i=Math.floor(lo/pitch);i*pitch<hi;i++){
  const x=i*pitch,a=Math.max(lo,x),b=Math.min(hi,x+pitch)
  const u=(a-x)/pitch,v=(b-x)/pitch,h=(i%2?-4:4)*amp
  const y=h*u*(1-u),cy=y+h*(1-2*u)*(v-u)/2
  if(!d)d='M'+round(a)+' '+round(y)
  d+='Q'+round((a+b)/2)+' '+round(cy)+' '+round(b)+' '+round(h*v*(1-v))
 }
 const rim=strandPalette[kind][0]
 const stroke=(i,c,w,op)=>'<path transform="scale(1 '+(i?-1:1)+')" d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-opacity="'+op+'"/>'
 const layers=[[rim,8,.14],[rim,5.4,.44],['#061020',3.75,.97],[null,2.48,1]]
 const curves=layers.map(([color,width,alpha])=>[0,1].map(i=>stroke(i,color||'url(#strand-'+kind+i+')',width,alpha)).join('')).join('')
 return g(p,'<g data-strand="'+kind+'" fill="none" opacity="'+(live?1:.84)+'" transform="translate('+(-offset)+' 0)">'+curves+'</g>',angle)
}
function strandPreview(kind,width=54){
 return '<svg class="strandPreview" width="'+width+'" height="19" viewBox="0 -10 68 20" aria-hidden="true">'+patchLine(O,[68,0],kind,0)+'</svg>'
}
function linkedPlayers(pic,positions,f){
 return pic.bonds.map(([a,b,kind,live])=>{
 const p=typeof a==='number'?positions[a]:a,q=positions[b]
 if(kind==='party')return line(p,q,'#ccf4ff',5,.17)+line(p,q,'#effaff',2.25,.74)
 if(kind==='blade')return tether(p,q,'#ffad52')
 // Links are drawn above the boss, so start this one on the edge of its icon.
 if(kind==='blast')return tether(p===O?between(p,q,Math.min(1,22/Math.max(1,Math.hypot(...q)))):p,q)
 return patchLine(p,q,kind,pic.now,live)
 }).join('')
}
function bluePattern(now){
 const L=[0,6,2,4],R=[1,7,3,5],wave=now<29?0:now<39?1:2
 const [shot,repeat,share,targets]=[[22.1,26.8,27,[0,2]],[32.3,37.1,37.3,[4,7]],[42.6,47.4,47.6,[7,5]]][wave]
 const home=[L,R].find(side=>targets.every(i=>side.includes(i)))
 const swap=home?[home.filter(i=>targets.includes(i)).at(-1),(home===L?R:L).at(-1)]:[]
 const exchange=i=>swap.includes(i)?swap[1-swap.indexOf(i)]:i
 return {L,R,wave,shot,repeat,share,targets,left:L.map(exchange),right:R.map(exchange),swap}
}
// Whoever changes sides for a stack, from the call until they join their new
// team. P2's knockback and both P4 waves share one mark.
function teamChange(pic,still=false){
 const {mechanic:id,now}=pic
 let plan
 if(still&&id==='party'){
  // The picture of the line-up. Moogle's row has nobody to move.
  const {movers,left}=partyPlan(pic.k,true)
  plan={from:32.6,to:33.55,swap:movers,left}
 }else if(id==='knock'){
  const {swap,post}=partyPlan(pic.k,!!pic.v)
  plan={from:48.7,to:55.58,swap,left:post[0]}
 }else if(id==='blue'||id==='rings'){
  const {shot,share,swap,left}=bluePattern(now)
  plan={from:shot-3.05,to:share,swap,left}
 }else if(id==='tv'&&crossTV(pic.k)){
  plan={from:162,to:169.66,swap:crossPlan(pic.v).swaps.flat(),left:[]}
 }
 if(!plan||now>=plan.to||now<plan.from-1e-6)return {ids:[],left:[]}
 return {ids:plan.swap.filter(i=>!pic.groups.some(([ids])=>ids.includes(i))),left:plan.left}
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
const arc=(n,a,step,r)=>seq(n).map(i=>pt(a+step*i,r))
const clockOrders=[[0,7,3,5,1,4,2,6],[0,7,1,5,3,4,2,6],[6,7,3,5,1,4,2,0]]
const twoCols=(x=92,dy=68)=>[-x,x].flatMap(a=>seq(4).map(i=>[a,(i-1.5)*dy]))
const all=seq(8)
const weaponTypes=['M 盾・F 刀腳','M 盾・F 杖','M 劍・F 杖','M 劍・F 刀腳']
const weaponAdvice=['進入 M 的盾圈，站在 F 正前方的窄道。','進入 M 的盾圈，避開 F 的十字。M 左右兩側各有一塊安全區。','離開 M 的劍圈並避開交叉直線，在側面大空區集合。','離開 M 的劍圈，沿著兩分身之間的窄通道往 F 靠。']
const tankNames=['戰士','騎士','暗黑騎士','絕槍戰士']
let openingChoice=-1,firstMagic=-1,jobPair=[1,3]
function tankCast(k,late=false){
 if(!k)return late?0:1
 return late?firstMagic:openingChoice
}
const tankLabel=k=>tankCast(k)<0?(k===1?'雙坦議定':'依職業順位') : roles[tankCast(k)]
let weapon=0,shieldTank=0
function weapons(which,mini=false){
 const shield=which<2,staff=which===1||which===2
 const angle=-22.5,axis=10*unit
 const rot=([x,y])=>offset(pt(angle+90,x),...pt(angle+180,y))
 const samples=[[0,-47],[72,-102.5],[115,-12],[0,51]]
 const mech=shield?circle([0,-axis],25*unit,red,30*unit,'none',.21)+circle([0,-axis],axis,red,1.5):halo([0,-axis],axis,red)
 const lanes=staff?rect(-5*unit,-220,10*unit,440,red,.22)+rect(-220,5*unit,440,10*unit,red,.22):rect(-220,-220,220-4*unit,440,red,.25)+rect(4*unit,-220,220-4*unit,440,red,.25)
 const spot=samples[which]
 const points=all.map(()=>rot(spot))
 const captions=boss(rot([0,-axis]),shield?'盾':'劍',gold)+boss(rot([0,axis]),staff?'杖':'刃',gold)
 const labels=[[-69,-axis],[68,axis]].map((p,j)=>{
  const at=rot(p),from=rot([0,j?axis:-axis])
  return boss(from,j?'F':'M',gold)+line(from,at,gold)+tag(at,j?(staff?'F 杖':'F 刀腳'):(shield?'M 盾':'M 劍'),gold)
 }).join('')
 return {fx:g(O,mech+lanes,angle),labels,core:mini?captions+halo(rot(spot),20,green):'',points}
}
function worldHops(P,start,far){
 const chain=[start]
 for(let j=0;j<2;j++){
  const origin=P[chain[j]],distance=i=>Math.hypot(P[i][0]-origin[0],P[i][1]-origin[1])
  const candidates=all.filter(i=>i!==chain[j]).sort((a,b)=>distance(a)-distance(b))
  chain.push(candidates.at(far?-1:0))
 }
 return chain
}
function worldPaths(P,near,far,f){
 const chain=(start,color,distant)=>{
  const path=worldHops(P,start,distant)
  const n=f<.46?0:f<.74?1:2
  const at=P[path[n]]
  const trail=n?mechanicArrow(P[path[n-1]],at,color):''
  const flight=n<2?ramp(f,n?.55:.19,n?.74:.46):0
  return trail+halo(at,(n?4:8)*unit,color)+(flight?circle(between(at,P[path[n+1]],flight),7,'white',1.8,color):'')
 }
 return chain(near,green,false)+chain(far,gold,true)
}
// One example pull shared by all guides. Role slots follow the roles array, not the formation.
const psSymbols=['○','×','△','□'], psDeal=[0,3,0,1,1,3,2,2]
const psColumns=[[2,0,4,6],[3,1,5,7]]
const psStacks=[[3,7],[4,6],[4,7],[1,7]]
let stackCase=0
function partyPlan(k,far,scenario=stackCase){
 const assigned=[[],[]],movers=[]
 if(k===1){
  // Compare only the two holders of each symbol in the A-facing priority line.
  psSymbols.forEach((_,n)=>high.filter(i=>psDeal[i]===n).forEach((i,side)=>assigned[side][n]=i))
 }else{
  psColumns.forEach((col,side)=>col.forEach((i,j)=>{
   const n=psDeal[i],move=col.slice(0,j).some(other=>psDeal[other]===n)
   if(move)movers.push(i)
   assigned[move?1-side:side][n]=i
  }))
 }
 const [left,right]=assigned
 const rightOrder=far?(k===2?[3,1,2,0]:[3,2,1,0]):[0,1,2,3]
 const rows=[left.slice(),rightOrder.map(n=>right[n])]
 const targets=psStacks[scenario]
 const side=rows.findIndex(col=>targets.every(i=>col.includes(i)))
 const post=assigned.map(col=>col.slice())
 let swap=[]
 if(side!==-1){
  // Lower means farther from the eye AFTER the right-hand reorder.
  const lower=rows[side].filter(i=>targets.includes(i))[1],n=psDeal[lower]
  swap=[lower,assigned[1-side][n]]
  post[side][n]=swap[1]
  post[1-side][n]=swap[0]
 }
 return {left,right,movers,rows,targets,side,swap,post}
}
const psShape=i=>psSymbols[psDeal[i]]
const rightSymbols=plan=>plan.rows[1].map(psShape).join(' ')
const psLabel=i=>roles[i]+psShape(i)
const psNames=ids=>ids.map(psLabel).join('、')
function swapHint(plan){
 const {swap,side}=plan
 if(side===-1)return '兩側各一標，維持原組'
 return (side?'右':'左')+'側雙標，'+psLabel(swap[0])+' 離眼較遠，與 '+psLabel(swap[1])+' 換組'
}
function psAggregate(ids,p,label,c){
 const focused=ids.includes(follow)
 const title=ids.map(i=>roles[i]).join('、')
 return g(p,'<title>'+title+'</title>'+(focused?circle(O,21,'white',2.2,'none'):'')+roleBadge(focused?memberIcon(follow):partyIcon(8),focused?roles[follow]:label,focused?undefined:c))
}
function assignment(pic,i){
 const b=pic.badges[i],id=pic.mechanic
 if(id==='fire'&&b)return statusTile(b==='M'?3499:3500)
 if(id==='hw'&&b&&typeof b==='string'){
  const live=pic.bonds.some(([a,z,_,active])=>active&&(a===i||z===i))
  const early=pic.now<44.3
  const code={'大':early?3437:3525,'分':early?3436:3524,'近':live?3529:3503,'遠':live?3530:3441}[b]
  if(code)return statusTile(code)
 }
 if(id==='stower'&&b)return {src:waySrc(b),label:'散開時的地標 '+b,way:true}
 if((id==='loop'||id==='panto')&&b){
  const n=numbers[Number(b)-1]
  if(n)return {...statusTile(n),label:'麻將 '+b+'・'+effectInfo[n][1]}
 }
 if(id==='arms'&&b)return statusTile(b==='紫'?3425:3426)
 if(['sworld','oworld','olast'].includes(id)&&['攻1','攻2','攻3','攻4','手','線','電視'].includes(b))return ''
 const world=['dworld','sworld','oworld','olast'].includes(id)
 if(world&&(b==='近'||b==='遠'))return statusTile(b==='近'?3442:3443)
 if(world&&['1','2','3'].includes(b))return ''
 return b
}
// Aim angles use map north = 0, clockwise positive. Shoulder is actor-relative.
// A bit set for a role selects the left status. Each scenario is a teaching example.
const tvDefault=(1<<4)|(1<<3)
let tvMirror=false
const fixedTV=k=>k===1&&!tvMirror
// The three ways Japanese parties take the monitors: two queues, or the cross.
const jpMonitorWays={tdh:'TDH',htdh:'HTDH',cross:'十字式'}
let jpMonitorOrder='tdh'
const crossTV=k=>k===0&&jpMonitorOrder==='cross'
// Everyone's own arm and ring in the cross, in player order. Tanks and healers
// hold north and east, damage dealers west and south, melee on the inside.
const crossHome=[[0,-1],[1,0],[0,-2],[2,0],[-1,0],[0,1],[-2,0],[0,2]]
const crossSpot=([x,y],[a,b]=[0,0])=>{
 const reach=Math.abs(x+y)===2?17:8.8
 return [(Math.sign(x)*reach+a)*unit,(Math.sign(y)*reach+b)*unit]
}
// Each half of the party trades one pair at most, so that two monitors end up
// on the east-west arms and one on the north-south arms.
function crossPlan(v){
 const slot=all.slice(),swaps=[]
 const cell=i=>crossHome[slot[i]],flat=i=>!cell(i)[1]
 for(const pairs of [[[0,1],[2,3]],[[4,5],[6,7]]]){
  const held=pairs.flat().filter(i=>tvOwners.includes(i)),n=held.length
  if(held.filter(flat).length===[0,1,1,2][n])continue
  const [a,b]=n===1?pairs.find(p=>p.includes(held[0])):n===2?pairs[0]:pairs.find(p=>p.some(i=>!held.includes(i)))
  ;[slot[a],slot[b]]=[slot[b],slot[a]]
  swaps.push([a,b])
 }
 // The boss covers one side. Whoever stands north or south leans to the other,
 // and the monitor among them leans furthest and covers that side.
 const away=v?1:-1
 const at=(x,y)=>all.find(i=>cell(i)[0]===x&&cell(i)[1]===y)
 const arm=aim=>{const [x,y]=[[0,-1],[1,0],[0,1],[-1,0]][aim/90];return [at(x,y),at(2*x,2*y)]}
 const aim=[],spots=all.map(i=>{
  const [x,y]=cell(i),held=tvOwners.includes(i)
  if(y){
   if(held)aim[i]=away>0?90:270
   return crossSpot([x,y],[away*(held?3:1),0])
  }
  if(!held)return crossSpot([x,y])
  // West covers north and east covers south. With two on one side, the outer
  // one keeps that direction and the inner one takes the other.
  const paired=Math.abs(x)===1&&tvOwners.includes(at(2*x,0))
  aim[i]=x<0!==paired?0:180
  return crossSpot([x,y],[0,aim[i]?3:-3])
 })
 return {swaps,spots,aim,arm,flat}
}
// Where everyone waits before the monitors are handed out.
const monitorSpots=k=>{
 if(crossTV(k))return crossHome.map(cell=>crossSpot(cell))
 const spots=[]
 tvProfile(k,0).order.forEach((i,n)=>spots[i]=[monitorLine(k),n*42-147])
 return spots
}
let tvLeft=tvDefault,tvFocus=-1,tvOwners=[0,2,4],tvBlue=3
const tvSide=i=>(tvLeft&(1<<i))?3453:3452
const turnTV=a=>(a%360+360)%360
const tvCardinal=a=>['北','東','南','西'][Math.round(turnTV(a)/90)%4]
const tvDirection=a=>{
 const n=Math.round(turnTV(a)/90),offset=turnTV(a)-n*90
 return tvCardinal(a)+(Math.abs(offset)>.01?'偏'+tvCardinal(90*(n+Math.sign(offset))):'')
}
const tvProfile=(k,v)=>{
 const order=[jpMonitorOrder==='htdh'?high:[0,1,4,5,6,7,2,3],high,[2,3,0,1,4,5,6,7]][k]
 const marked=order.filter(i=>tvOwners.includes(i))
 return {order,marked,free:order.filter(i=>!marked.includes(i)),sign:v?-1:1}
}
function tvPlan(id,k,v){
 const set=(owner,aim,p,targets)=>{
  const status=owner<0?0:tvSide(owner)
  const face=owner<0?(id==='dworld'||id==='delta'?270:0):turnTV(aim+(status===3452?-90:90))
  return {owner,aim:turnTV(aim),face,status,origin:p,targets}
 }
 if(id==='tv'){
  const {marked:m,free:u,sign:x}=tvProfile(k,v)
  if(crossTV(k)){
   const {aim,arm}=crossPlan(v)
   return [set(-1,x*90,O,arm(v?270:90)),...m.map(i=>set(i,aim[i],null,arm(aim[i])))]
  }
  // In the Moogle fixed formation the two west / east pairs never
  // exchange places. The boss and monitor 1 exchange their targets.
  if(fixedTV(k)){
   const west=[m[1],m[2]],east=[u[1],u[2]]
   return [set(-1,x*90,O,v?west:east),set(m[0],-90*x,null,v?east:west),
           set(m[1],0,null,[m[0],u[0]]),set(m[2],180,null,[u[3],u[4]])]
  }
  const tilt=k===2?6:0
  return [set(-1,x*90,O,[u[1],u[2]]),set(m[0],-90*x,null,[m[1],m[2]]),
          set(m[1],-tilt*x,null,[m[0],u[0]]),set(m[2],180+tilt*x,null,[u[3],u[4]])]
 }
 if(id==='delta'||id==='dworld')return [set(-1,0,[167,0],[4,6]),set(tvBlue,180,null,[5,7])]
 if(id==='oworld')return [set(-1,omegaActive().tv?270:90,O,[4,5])]
 return []
}
const tvEnd=id=>id==='tv'?171.5:id==='dworld'||id==='delta'?deltaMonitor:id==='oworld'?245.8:-1
const tvHold=id=>id==='dworld' ? .385 : .55
const tvActive=(id,now)=>tvEnd(id)>0&&now>=(id==='tv'?161.4:tvEnd(id)-10)-1e-6&&now<tvEnd(id)+tvHold(id)-1e-6
const tvReady=(id,now)=>now>=({tv:169.66,dworld:71.1,oworld:235.8}[id]??Infinity)
const kyriosOrder=[[6,4,2,3,5,7],[6,2,4,5,3,7],[2,4,6,7,5,3]]
// One decision, one encounter instant. The comparison gallery and all
// position-only sheets sample the same eight players as the animation.
// The local text editor numbers each text with one private character. Two texts
// are the same whatever their numbers.
const unmarked=text=>text.replace(/[\uE000-\uF8FF]/g,'')
function groupSame(values){
 const grouped=new Map()
 values.forEach((value,i)=>{
  if(!grouped.has(value))grouped.set(value,[])
  grouped.get(value).push(i)
 })
 return [...grouped].map(([value,ids])=>({value,ids}))
}
// Same-symbol pairs are ranked separately for single and double marks.
// Use the original queue, not this pull's randomly assigned job names.
const sigmaRules=[
 ['無標　上組↗下組↖','雙標上組　左北右南','雙標下組　左西右東'],
 ['無標　左組↖右組↗','雙標左組　上北下南','雙標右組　上西下東'],
 ['無標　上組↖下組↗','雙標上組　左北右南','雙標下組　左西右東']
]
const sigmaHandRules=[
 '攻擊 1 從北逆轉向一標\n攻擊 2 從北順轉向一標',
 '攻擊 3 從北逆轉向一標\n攻擊 2 從北順轉向一標',
 '攻擊 2 從北逆轉向一標\n攻擊 1 從北順轉向一標'
]
// Moogle has no line-up in Phase 3, so its picture is of a later moment.
const shotTime=(time,k)=>Array.isArray(time)?time[k]:time
function positionShots(id){
 // Compare symbol slots, not the roles dealt to them by the earlier split.
 // A change of starting side by itself is already covered by 圖形分組.
 const plans=guides.map((_,k)=>partyPlan(k,true))
 const swaps=plans.map(({swap,side})=>side===1&&plans.every(p=>p.side===1)?
  '右列 '+psShape(swap[0])+' 與同圖搭檔換組':'離眼較遠者與同圖搭檔換組')
 const grid=['A MT・B H2・C ST・4 D3','A MT・B ST・C H2・4 D3','A D3・B H2・C ST・4 MT']
 const front=['南 C・雙坦在前','南 C・雙坦在前','東 B・雙坦在前']
 const mirrored='全員根據王照東西鏡像站位'
 const shots={
  panto:[['全能之主',74.6,1,['上高下低、右高左低','上高下低、左高右低','上高下低、左高右低']]],
  kyrios:[['波動砲P',107.985,0,kyriosOrder.map(ids=>'左 ← '+ids.map(i=>roles[i]).join(' ')+' → 右')]],
  party:[
   ['協作程式PT・圖形分組',32.7,0,['兩列・下方換邊','橫排・左高右低','兩列・下方換邊']],
   ['協作程式PT・遠線右列',47.53,0,plans.map(plan=>'靠眼 → 遠離眼　'+rightSymbols(plan))]
  ],
  knock:[['協作程式PT・遠線換組',50,1,swaps]],
  limit:[['協作程式LB・射手天箭與刀光劍舞',92.1,0,['南引弓・MT 接西、ST 接東\n取線後順時針拉到場邊','北引弓・MT 接北、ST 接南\n取線後一律拉到正北南','南引弓・MT 接北、ST 接南\n取線後順時針拉到場邊']]],
  arms:[['機械臂・起手分組',[10.5,14.2,10.5],0,['橫排・依據優先級就位','標攻擊、鎖鏈、禁止・照標就位','橫排・依據優先級就位']]],
  hw:[
   ['Hello, World・起手八方',41.35,0,['東 H2・南 ST','東 ST・南 H2','東 H2・南 ST']]
  ],
  tv:[
   ['探測式波動砲・排隊',162.8,1,[jpMonitorOrder==='cross'?'坦補站北與東，輸出站西與南，換成橫軸兩台、直軸一台':jpMonitorOrder==='htdh'?'4 往 3・HTDH 法':'4 往 3・TDH 法，另有 HTDH、十字式','由 4 往 3 排・HTDH法','北往南・HTD 法']],
   ['探測式波動砲・站位',170.8,1,[jpMonitorOrder==='cross'?'橫軸西照北、東照南，直軸偏向王照的反方向並朝外照':mirrored,tvMirror?mirrored:'2、3 號固定，其餘根據王照東西鏡像站位',mirrored]]
  ],
  delta:[
   ['Δ・火箭飛拳',53.55,0,['藍蟲・綠光頭，內換<br>蟲側內長外短','綠蟲・藍光頭，外換<br>光頭側內長外短','藍蟲・綠光頭，內換<br>蟲側外長內短']]
  ],
  dworld:[['Δ・一傳',89.06,0,[
   '近世界 → 藍線無職組\n遠世界 → 還沒斷的紅綠線（內組）',
   '近世界 → 先斷的紅綠線（外組）\n遠世界 → 還沒斷的紅綠線（內組）',
   '近世界 → 先斷的紅綠線（內組）\n遠世界 → 還沒斷的紅綠線（外組）'
  ]]],
  sigma:[
   ['Σ・圖形排隊',130.55,0,sigmaM?['M 前兩列','M 前兩橫排','朝兩臂之間排兩列']:['朝 M 排兩列','朝 M 排兩橫排','朝兩臂之間排兩列']],
   ['Σ・引手八方（M 為北）',142.82,0,sigmaRules.map(([bait,a,b])=>[bait,'無標的搭檔　走對角',a,b].join('\n'))]
  ],
  stower:[['Σ・中線六塔',155.78,0,towerRules],['Σ・遠線五塔',155.78,1,towerRules]],
  sworld:[
   ['Σ・旋轉砲引手（F 為北）',179.94,1,sigmaHandRules],
   ['Σ・順轉二傳（F 為北）',182.66,1,['近給無標・遠給攻擊 3、4','近給禁止・遠給攻擊 1、4','近給鎖鏈・遠給禁止']]
  ],
  oworld:[
   ['Ω・電視分標',244.8,0,['攻擊 1、2 引電視・3、4 外','禁止優先、鎖鏈補位','攻擊 1、2 引電視・禁止南北']],
   ['Ω・三傳',247.47,0,['面向電視・遠右內、近後偏右','面向電視・遠左內、近後偏右','遠固定南內']]
  ],
  olast:[
   ['Ω・蟲線分標',260.8,0,['攻擊 1、2 接線・3、4 外','禁止 1、2 接線・攻擊繞後','攻擊 1、2 接線・禁止在外']],
   ['Ω・四傳',265.48,0,['近後偏右・遠右內・3、4 在外','近後偏右・遠左內・攻擊繞後','近後偏左・遠右內・禁止在外']]
  ],
  exa:[['地火・八方散開',135.96,0,grid],['波動砲・擋槍',144.38,0,front]],
  agun:[
   ['宇宙天箭・配對',158.09,0,['1 號 H2 D4・2 號 ST D2','1 號 ST D4・2 號 H2 D2','1 號 H2 D4・2 號 ST D2']],
   ['天箭後八方',169.88,0,grid],['天箭後擋槍',178.28,1,front]
  ],
  meteor:[['宇宙流星・八方',234.99,0,['B H2・C ST','B ST・C H2','B H2・C ST']]]
 }[id]||[]
 return shots.filter(([,,,labels])=>new Set(shotKeys(id,labels)).size>1)
}
// Guides with the same words share one picture. Not for the monitors: all may
// mirror with the boss and still stand in different spots.
const shotKeys=(id,captions)=>captions.map((text,k)=>(id==='tv'?k:'')+unmarked(text))
// P6 repeats one eight-way spread and one stack. Comparisons draw each once,
// on the first mechanic that uses it, and name the others.
const p6Users=['exa','agun','meteor']
function p6Shared(){
 const [[,at,v,spread],[,later,w,front]]=positionShots('exa')
 return [
  ['八方散開（波動砲、宇宙流星）',at,v,spread.map((text,k)=>text+(k===2?'\n宇宙流星也相同':'\n宇宙流星時 MT、D3 互換'))],
  ['擋槍　地火後、天箭後',later,w,front]
 ]
}
// In a still, show both jumps of each World at once. Curves separate
// transfer arrows from the remaining tether. They are not player routes.
// Each jump is an arc of a true circle, given by its height over the straight
// line. Positive bends to the right of travel.
const relayBends=[
 {near:[[16],[26]],far:[[-94],[122,41]]},
 {near:[[-22],[-26]],far:[[-85],[-100]]}
]
// A ribbon that widens toward its receiver reads as a direction at a glance.
function relayArc(a,b,height){
 const c=spanOf(a,b),radius=(c*c/4+height*height)/(2*height)
 const normal=[(a[1]-b[1])/c,(b[0]-a[0])/c]
 const hub=offset(between(a,b,.5),...normal.map(n=>n*(height-radius)))
 const from=Math.atan2(a[1]-hub[1],a[0]-hub[0]),turn=-4*Math.atan(2*height/c)
 return seq(121).map(n=>offset(hub,Math.abs(radius)*Math.cos(from+turn*n/120),Math.abs(radius)*Math.sin(from+turn*n/120)))
}
function relayArrow(a,b,[height,gap=23],color){
 const path=relayArc(a,b,height)
 // Stop short of the role plates, and of a status icon on the way in.
 return relayRibbon(path.slice(path.findIndex(p=>spanOf(p,a)>=24),path.findLastIndex(p=>spanOf(p,b)>=gap)+1),color)
}
// An even one keeps a single width all along and has a dark edge.
function relayRibbon(curve,color,even=false){
 const tip=curve.at(-1),neck=Math.max(1,curve.findIndex(p=>spanOf(p,tip)<=(even?12:10)))
 const body=curve.slice(0,neck+1),left=[],right=[]
 body.forEach((p,n)=>{
  const q=body[Math.min(n+1,neck)],o=body[Math.max(n-1,0)],l=spanOf(o,q)||1
  const w=even?1.55:.6+.9*n/neck,nx=(o[1]-q[1])/l*w,ny=(q[0]-o[0])/l*w
  left.push(offset(p,nx,ny));right.unshift(offset(p,-nx,-ny))
 })
 const base=body.at(-1),l=spanOf(base,tip),ux=(tip[0]-base[0])/l,uy=(tip[1]-base[1])/l
 // Same side first, so shaft and head are one outline with no line between them.
 const wing=n=>offset(base,-uy*n,ux*n)
 const pts=[...left,wing(even?6.2:4.6),tip,wing(even?-6.2:-4.6),...right].map(p=>p.map(n=>+n.toFixed(2)))
 // A soft hairline is enough to lift it off the floor.
 return '<path d="M'+pts.join(' L')+'Z" stroke-linejoin="round" fill="'+color+'" stroke="#0b1a2a" '+(even?'stroke-width="2.6" stroke-opacity=".85" paint-order="stroke"':'stroke-width=".8" stroke-opacity=".5"')+'/>'
}
const relayStep={dworld:3,sworld:2,oworld:1,olast:1}
const relayChains=(P,[near,far]=[0,1])=>[['near',near,false,green,'#a5f7d3'],['far',far,true,gold,'#ffe5a3']].map(([key,start,far,color,tint])=>({key,color,tint,ids:worldHops(P,start,far)}))
// Every blast of both Worlds, so the untouched floor is the safe floor.
// The carriers burst for 8y, each receiver for 4y.
function relayBlasts(chains,P){
 return '<g clip-path="url(#clip)">'+chains.map(({key,color,ids})=>ids.map((i,n)=>{
  const r=(n?4:8)*unit
  return '<g data-blast="'+key+'" data-hit="'+i+'">'+circle(P[i],r,color,1.5,color,.9,'fill-opacity=".2"')+'</g>'
 }).join('')).join('')+'</g>'
}
// Sigma and Omega turn with the cannon, the monitor and the beetle. Pick each
// arc from the plates, icons and labels it would cross in this very layout.
const relayMemo=new Map()
function relayRoutes(chains,pic,merged){
 const {mechanic:id,P,k,v}=pic
 const memo=[id,k,v,merged,...P.map(p=>p.map(Math.round))].join()
 if(relayMemo.has(memo))return relayMemo.get(memo)
 const solid=[],soft=marks.map(m=>[wayCoords(m),20,.12])
 const signs=orderMarks(id,k,v)
 for(const {i,key,effect,number} of signs){
  solid.push([P[i],27,1,i])
  if(key)solid.push([offset(P[i],0,-31),14,1])
  if(effect||number||id==='sworld')solid.push([offset(P[i],25,-18),13,1])
  if(effect)solid.push([offset(P[i],42,-18),11,.2])
 }
 if(id==='sworld'&&merged)solid.push([O,55,1])
 if(id==='oworld'){
  solid.push([O,28,1])
  if(merged)for(const r of [40,64])soft.push([pt((omegaActive().tv?270:90)+90*(pic.turn||0),r),14,.4])
 }
 const hops=chains.flatMap(({key,ids})=>[0,1].map(n=>({key,from:ids[n],to:ids[n+1]})))
 const options=hops.map(({from,to})=>{
  const a=P[from],b=P[to],c=spanOf(a,b),tight=c<76
  return (tight?[1]:[.1,.14,.18,.22,.26,.3,.35,.4,.45,.5]).flatMap(u=>[-1,1].map(side=>{
   let path
   if(tight){
    // Neighbours leave no room between their plates. Hop over them instead.
    const out=[(a[1]-b[1])/c*side*20,(b[0]-a[0])/c*side*20]
    path=relayArc(offset(a,...out),offset(b,...out),side*Math.max(13,c*.28))
   }else{
    path=relayArc(a,b,side*u*c)
    const icons=solid.filter(([q])=>spanOf(q,b)>1&&spanOf(q,b)<48)
    path=path.slice(path.findIndex(p=>spanOf(p,a)>=24),path.findLastIndex(p=>spanOf(p,b)>=23&&icons.every(([q,r])=>spanOf(p,q)>=r-2))+1)
   }
   if(path.length<8)return null
   let cost=tight?0:Math.abs(u-.24)*60
   for(const p of path){
    for(const [q,r,w,i] of solid)if(i!==from&&i!==to){const d=spanOf(p,q);if(d<r)cost+=w*(r-d)*1.6}
    for(const [q,r,w] of soft){const d=spanOf(p,q);if(d<r)cost+=w*(r-d)*.5}
    const edge=spanOf(p,O)
    if(edge>198)cost+=(edge-198)*.03
    if(edge>232)cost+=(edge-232)*3
   }
   return {path,cost}
  }).filter(Boolean))
 })
 const side=([ax,ay],[bx,by],[x,y])=>(bx-ax)*(y-ay)-(by-ay)*(x-ax)
 const crosses=(a,b)=>a.some((q,n)=>n%6===5&&b.some((r,m)=>m%6===5&&
  side(a[n-5],q,b[m-5])*side(a[n-5],q,r)<=0&&side(b[m-5],r,a[n-5])*side(b[m-5],r,q)<=0))
 const clash=(a,b)=>{
  let cost=crosses(a,b)?60:0
  for(let n=0;n<a.length;n+=3){
   let d=Infinity
   for(let m=0;m<b.length;m+=3)d=Math.min(d,spanOf(a[n],b[m]))
   if(d<9)cost+=(9-d)*.9
  }
  return cost
 }
 const pick=options.map(list=>list.reduce((a,b)=>b.cost<a.cost?b:a))
 for(let pass=0;pass<3;pass++)options.forEach((list,n)=>{
  const total=o=>o.cost+pick.reduce((sum,other,m)=>m===n?sum:sum+clash(o.path,other.path),0)
  pick[n]=list.reduce((a,b)=>total(b)<total(a)?b:a)
 })
 const paths=pick.map(o=>o.path)
 relayMemo.set(memo,paths)
 return paths
}
function relayMap(chains,pic,merged){
 const {P,k}=pic,delta=pic.mechanic==='dworld',paths=delta?[]:relayRoutes(chains,pic,merged)
 return chains.map(({key,tint,ids},row)=>[0,1].map(i=>
  '<g data-world="'+key+'" data-hop="'+(i+1)+'" data-from="'+ids[i]+'" data-to="'+ids[i+1]+'">'+
  (delta?relayArrow(P[ids[i]],P[ids[i+1]],relayBends[k?1:0][key][i],tint):relayRibbon(paths[2*row+i],tint))+'</g>').join('')).join('')
}
function sigmaTurnLabel(clockwise){
 // Two slim arcs chase each other around the word, which sits dead centre.
 const arc=start=>relayRibbon(seq(49).map(n=>pt((clockwise?1:-1)*(start+n*2.75),39)),gold)
 return '<g data-tail-spin="'+(clockwise?'cw':'ccw')+'">'+circle(O,48,gold,1,'#0a1626',.95,'stroke-opacity=".45"')+
  arc(-66)+arc(114)+txt([.1,.7],clockwise?'順時針':'逆時針','#ffe5a3',18)+'</g>'
}
// Of the two who bait hands beside F, one runs counterclockwise: attack 1 in
// Lily, 3 in Moogle and 2 in Tuufless. A dashed arc shows that run along the
// edge. In Tuufless someone already stands at its start.
function counterRun(k){
 const r=193,from=k===2?-8:0,to=-33,word=k===2?-23.5:-16.5,at=(n,d=r)=>pt(n,d).map(x=>x.toFixed(1))
 const d='d="M'+seq(31).map(n=>at(from+(to+2.6-from)*n/30)).join(' L')+'" fill="none"'
 return '<g data-counter-run="1"><path '+d+' stroke="#071325" stroke-width="4" stroke-opacity=".7"/>'+
  '<path '+d+' stroke="#f2f8ff" stroke-width="2.6" stroke-dasharray="8 5"/>'+
  '<path d="M'+[at(to),at(to+4,r+6.5),at(to+3.6),at(to+4,r-6.5)].join(' L')+'Z" fill="#f2f8ff" stroke="#071325" stroke-width=".9" stroke-linejoin="round"/>'+
  g(pt(word,r-15),'<g paint-order="stroke" stroke="#071325" stroke-width="2" stroke-linejoin="round">'+txt(O,'逆時針走','#f2f8ff',13.5)+'</g>',word)+'</g>'
}
// The sheet folds each later relay into the cell that assigns it. There the
// hands or the monitor stay visible under the arrows.
// Line-ups. Only the Phase 3 arms also show where each player goes from it.
// The other queues show their order alone, without the spots taken later.
// The pose they leave for, or null when the picture has no arrows.
const queueGoal=({mechanic:id,now,k,v})=>id==='arms'&&k!==1&&now<10.52?fightScripts.arms.at(14.2,k,v).P:null
// No monitor panels cover the monitor queue.
const queueStill=pic=>pic.mechanic==='tv'&&pic.now>=162.7&&pic.now<163.5
const nearBox=(a,o,m)=>Math.max(Math.abs(a[0]-o[0]),Math.abs(a[1]-o[1]))<m
// The Phase 3 arms number their spots instead: purple circles 1 to 4, and one
// white circle for each pair, since the count is what decides who goes there.
// Each arrow wears the colour of the circle it leads to.
function armSpots(goal){
 const purple=armDeal.filter(m=>m.effect===3425).map((m,n)=>({ids:[m.i],n:n+1,c:'#c47afa',r:16,at:goal[m.i]}))
 const white=armDeal.filter(m=>m.effect===3426).map((m,n)=>{
  const mate=armDeal.filter(o=>!o.effect)[n]
  return {ids:[m.i,mate.i],n:n+1,c:'#f2f8ff',r:19,at:between(goal[m.i],goal[mate.i],.5)}
 })
 return [...purple,...white]
}
function queueArrows(pic){
 const goal=queueGoal(pic)
 if(!goal)return ''
 const circles=armSpots(goal)
 const ribbons=all.map(i=>{
  // Always a straight line at the middle of the circle. Two neighbours who
  // share one start a little apart on their tiles, so both heads fit.
  const p=pic.P[i],ring=circles.find(o=>o.ids.includes(i)),q=ring.at
  const mate=ring.ids.find(n=>n!==i),step=mate===undefined?0:p[0]-pic.P[mate][0]
  const from=Math.abs(step)<60&&step?offset(p,step<0?-12:4,0):p
  const path=seq(121).map(n=>between(from,q,n/120)),clear=a=>spanOf(a,q)>ring.r+(mate===undefined?4:8)
  return '<g data-go="'+roles[i]+'" data-spot="'+q.map(n=>n.toFixed(1))+'">'+
   relayRibbon(path.slice(path.findIndex(a=>!nearBox(a,p,19)),path.findLastIndex(clear)+1),ring.c,true)+'</g>'
 })
 return ribbons.join('')+circles.map(o=>g(o.at,'<g data-arm-spot="'+(o.ids.length>1?'white':'purple')+o.n+'">'+
  circle(O,o.r,'#0a1626',5,'#0a1626')+circle(O,o.r,o.c,2.6,o.c+'40')+txt(O,o.n,'#ffffff',o.r*1.15)+'</g>')).join('')
}
// The three waiting behind each first target, side by side in their order.
// The gap between the second pair of cones is too narrow for that.
function openTrios(P){
 const spread=[...P]
 for(const [,...ids] of pantoTeams){
  const p=P[ids[0]]
  if(ids.some(i=>spanOf(P[i],p)>1e-6))continue
  const a=angleOf(p),r=Math.hypot(...p),turn=p[0]>1||Math.abs(p[0])<=1&&p[1]<0?1:-1
  ids.forEach((i,j)=>spread[i]=offset(pt(a,r+4),...pt(a+90,(j-1)*38*turn)))
 }
 return spread
}
// Tanks holding the swords: the cone each one takes, and the party's walk from
// the bait spot to the safe spot in the middle, clear of the arrow and cones.
function bladeStill({mechanic:id,now,k,v,P}){
 if(id!=='limit'||now<90.6||now>=92.2)return {under:'',over:''}
 const {sources,party,angles}=limitPlan(k,v),from=bowBait(k)
 const cones=sources.map((p,i)=>g(p,'<g data-blade-cone="'+roles[i]+'">'+sector(angleOf(offset(P[i],-p[0],-p[1])),90,480,red)+'</g>')).join('')
 const start=between(from,party,20/spanOf(from,party))
 // Outside each sword, which way round clockwise is. Moogle has no fixed way.
 const turns=k===1?'':angles.map((a,i)=>'<g data-clockwise="'+roles[i]+'">'+
  relayRibbon(seq(61).map(n=>pt(a-16+32*n/60,256)),gold,true)+txt(pt(a,288),'順時針',gold,16)+'</g>').join('')
 return {under:'<g clip-path="url(#clip)">'+cones+'</g>',
  over:turns+'<g data-party-walk="1">'+relayRibbon(seq(61).map(n=>between(start,party,n/60)),cyan,true)+'</g>'}
}
// How each guide finds its tower. The one straight ahead never counts.
const halfTurnRule='回場中，順時針轉 22.5 度\n無視面前的塔，找左右最近的塔\n一樣近時 2 人塔 > 1 人塔'
const towerRules=[halfTurnRule,halfTurnRule,'塔尖當北，依散開時站的地標去固定的塔\n每人下方的地標就是散開時站的位置']
// Two in the middle of one tower stand side by side in a still, each on the
// side of their own partner, so that both can be read.
function towerPairs({mechanic:id,now,bonds},P){
 if(id!=='stower'||now<153.1)return P
 const spread=[...P],mate=i=>P[bonds.flatMap(([a,b])=>a===i?[b]:b===i?[a]:[])[0]]
 for(const i of all)for(const j of all)if(i<j&&spanOf(P[i],P[j])<2){
  const side=mate(i)[0]<mate(j)[0]?-1:1
  spread[i]=offset(P[i],side*17,0);spread[j]=offset(P[j],-side*17,0)
 }
 return spread
}
// Stills are about positions, so they carry no cast bars.
function stillLayers(pic,f,merged=false){
 const {mechanic:id,k,v}=pic,P=towerPairs(pic,pic.P)
 const landed=relayStep[id]===pic.step&&f>=.74&&f<.84
 const relay=landed||merged&&!!relayStep[id]
 // A relay is assigned by the stacks held before it, none in the first one.
 // What it hands out itself says nothing about where to stand.
 const passing=landed||relayStep[id]===pic.step&&f<.84
 // The shape line-up leaves out both bosses. While the swords are held, M's
 // shield and F's invulnerability say nothing about where to stand.
 const bare=landed||id==='party'&&pic.step===0||id==='limit'&&pic.now<97.8
 const art=turnedArt(bare?picture(id,pic.step,k,v,f,true).art:pic.art,pic)
 const spin=id==='sworld'&&pic.now>=179.9&&pic.now<180.6?counterRun(k)+sigmaTurnLabel(v):''
 const chains=relay?relayChains(P,id==='dworld'?[0,1]:worldOrder(id,k).slice(4,6)):[]
 // Show who had held the beetle's lines, already spent by this moment.
 const spent=merged&&id==='olast'?'<g opacity=".42">'+worldOrder(id,k).slice(0,2).map(i=>
  linkedPlayers({bonds:[[omegaBlaster(k).src,i,'blast']],now:pic.now},P,f)).join('')+'</g>':''
 const swords=bladeStill(pic)
 // Everyone at their monitor spot takes one 7y circle. Show that they stay apart.
 const reach=id==='tv'&&pic.now>=169.66&&pic.now<tvEnd(id)-1e-6&&!(pic.onlyScreen>=0)?'<g clip-path="url(#clip)">'+P.map((p,i)=>circle(p,7*unit,'#84ecff',.8,'#549bff',.85,'fill-opacity=".15" stroke-opacity=".4" data-reach="'+i+'"')).join('')+'</g>':''
 // The lines lower maximum HP. The beetle carries that once for both holders.
 const curse=passing&&id==='olast'&&all.some(i=>hpPenalty(pic,i))?
  g(offset(spinPoint([0,-216],omegaActive().bug),-17.75,-18.5),'<g data-curse="1">'+statusRow([statusTile(3401)])+'</g>'):''
 return (relay?relayBlasts(chains,P):'')+reach+swords.under+spent+art+swords.over+curse+spin+linkedPlayers(pic,P,f)+(relay?relayMap(chains,pic,merged):'')+queueArrows(pic)+drawPartyMembers({...pic,passing},id==='panto'&&pic.now<75?openTrios(P):P,true,true)
}
// The sheets put the side facing the monitor on top for the third relay, the
// way the beetle's side already is for the fourth. Turns are clockwise quarters.
const monitorTurn=()=>omegaActive().tv?1:3
const monitorUp=(pic,turn=monitorTurn())=>({...pic,turn,P:pic.P.map(p=>spinPoint(p,turn))})
function turnedArt(art,{turn,k}){
 if(!turn)return art
 // Only the effects have a direction. Tuufless names the outer spots by true north.
 return art.replace('<g clip-path="url(#clip)">','<g clip-path="url(#clip)" transform="rotate('+90*turn+')">')+
  (k===2?tag(spinPoint([0,-226],turn),'北',cyan):'')
}
const turnedFloor=turn=>'<g transform="rotate('+90*turn+')"><use href="#ground"/></g>'+marks.map((m,i)=>way(m,i,turn)).join('')
function positionDiagram(id,time,k,v,merged=false){
 time=shotTime(time,k)
 let pic=fightScripts[id].at(time,k,v)
 if(merged&&id==='oworld')pic=monitorUp(pic)
 const f=timeMap(id,time,true)-pic.step
 return stillLayers(pic,f,merged)
}
// The white arrow beyond a tile that shows which way the player faces. Tiles
// are square, so it moves out a little to pass their corners.
const frontMark=(p,turn,foot,tip,notch=foot+3)=>g(offset(p,...pt(turn,6*Math.abs(Math.sin(turn*Math.PI/90)))),`<path d="M-9 -${foot} L0 -${tip} L9 -${foot} L0 -${notch} Z" fill="#fff" stroke="#071325" stroke-width="2.1" stroke-linejoin="round"/>`,turn)
// Teaching overlays. Planes are centred on the actor, never on the illustrated panels.
function tvLayers(pic,P,mini){
 const {mechanic:id,now,k,v}=pic
 const empty={under:'',over:''}
 if(!tvActive(id,now))return empty
 const rows=tvPlan(id,k,v).map(row=>pic.turn?{...row,aim:turnTV(row.aim+90*pic.turn),face:turnTV(row.face+90*pic.turn)}:row),dt=now-tvEnd(id)
 const hit=dt>=-1e-6,ready=tvReady(id,now),focus=!ready?-1:mini?(pic.onlyScreen??-1):tvFocus
 const wave=.5+.5*Math.sin((dt+10)*5.7),u=Math.max(0,dt/tvHold(id))
 const intensity=hit?1:wave,boost=hit?Math.max(0,1-u):0
 let beams='',glints='',panels='',pointers=''
 for(const [j,row] of rows.entries()){
  const {owner,aim,face,status,origin,targets}=row
  const main=owner<0,src=main?origin:P[owner],only=j===focus
  const muted=focus>=0&&!only
  const c=main?'#5edaff':'#6bf8e7',edge=main?'#84ecff':'#91fff4'
  const stage=id==='tv'?ramp(now,163.5,169.66):ramp(now,69.2,71.1)
  const start=status===3452?90:270
  const sweep=turnTV(aim-start+180)-180
  const heading=main?aim:turnTV(start+stage*sweep)
  const looking=main?face:turnTV(heading+(status===3452?-90:90))
  if(only||main&&focus<0){
   const opacity=only ? .28 : hit ? .16 : .116
   beams+=g(src,`<path d="M-460 0V-460H460V0Z" fill="${c}" opacity="${opacity}"/>`+
    line([-460,0],[460,0],edge,only?2.3:1.5,only?.95:.62,only?'':'6 5'),heading)
  }
  if(!muted&&ready){
   for(const idx of targets){
    const q=P[idx]
    if(hit){
     const rad=7*unit
     glints+=circle(q,rad,edge,only?3.25:1.8,'#549bff',.72,'fill-opacity=".19" data-tv-hit="'+idx+'"')
     glints+=circle(q,rad*(.4+.6*u),'#d6fcff',3,'#aceeff',boost*.72,'fill-opacity=".27"')
     glints+=circle(q,rad*.69,'none',0,'#d2f9ff',.34*boost)
    }
    if(only)glints+=circle(q,25.5,'#fff',2.9,'none',1)+circle(q,29,c,2.2)
   }
  }
  // A bank of panels moves with the shoulder. The white triangle is the actor's front.
  const large=main&&id!=='delta'&&id!=='dworld'
  const tight=large
  const r=tight?48:large?55:main?35:29
  const width=tight?20:large?24:main?18:15,h=tight?12:large?14:main?11:10
  let bank=''
  const slots=main?[-2,-1,0,1,2]:[-1,0,1]
  for(const a of slots){
   const x=width/2,y=h/2
   const panel=`<rect x="${-x-2.2}" y="${-y-2.2}" width="${width+4.4}" height="${h+4.4}" rx="2.5" fill="${c}" opacity="${.24+intensity*.28}"/><rect x="${-x}" y="${-y}" width="${width}" height="${h}" rx="1.1" stroke="${edge}" stroke-width="1.55" fill="#054886"/>`+
     line([-x+2,y-1.5],[x-2,y-1.5],c,1.6,.97)+line([-x+2,y-2-intensity*(h-4)],[x-2,y-2-intensity*(h-4)],'#fbffff',1.6,.85)+
     rect(-x+2,-y+1.5,width-4,h-3,'#43ceff',.12+.32*intensity,.3)
   bank+=g(O,g([0,-r],panel),a*(large?31:main?34:35))
  }
  // The bank alone shows where the monitor aims. No arrow on top of it.
  const token=`<title>${main?'王電視':roles[owner]+' '+(status===3452?'右':'左')+'側小電視，面向'+tvDirection(looking)}，照${tvDirection(heading)}</title>`
  panels+=`<g data-monitor="${owner}" data-status="${status}" data-aim="${heading}" data-face="${looking}" opacity="${muted ? .43 : 1}">${token}${g(src,bank,heading)}</g>`
  if(!main){
   // The rank sits at twelve o'clock. Keep the facing cue visible beyond it.
   if(id==='tv'&&pic.step===0)continue
   const above=id==='tv'&&Math.cos(looking*Math.PI/180)>.9
   pointers+=frontMark(src,looking,above?38:17,above?54:ready?only?42:35:29)
  }
 }
 return {under:'<g clip-path="url(#clip)">'+beams+glints+'</g>'+panels,over:pointers}
}
// A target sign is a party assignment. A numbered status always belongs to the actor.
// Slot order: baits, outer sides, Near / Distant, last pair. Resolve into party IDs once.
function worldOrder(id,k){
 const omitted=k===0?[6,7]:[2,3],two=k===0?[2,3]:[6,7]
 if(id==='sworld'&&k===2)return [0,1,2,7,4,5,6,3]
 if(id==='sworld')return [0,1,...two,4,5,...omitted]
 if(id==='olast')return [...two,0,1,4,5,...omitted]
 // Two Stop signs on the monitors leave Bind 2 then Bind 1 filling positions 3 and 4.
 if(k===1)return [4,5,2,6,0,1,3,7]
 return [4,5,...two,0,1,...omitted]
}
// Who each world hits, as slots of worldOrder: the holder, then the two jumps.
// Delta has no priority line, so its rows are players. Checked by distance in the tests.
const worldChains={
 dworld:k=>[[[0,2,3],[1,4,5]],[[0,7,6],[1,4,5]],[[0,4,5],[1,6,7]]][k],
 sworld:k=>[k===2?[4,6,7]:[4,7,6],[5,2,3]],
 oworld:k=>[k===2?[4,6,7]:[4,7,6],k===1?[5,3,2]:[5,2,3]],
 olast:k=>[k===2?[4,6,7]:[4,7,6],k===1?[5,3,2]:[5,2,3]]
}
const worldStart={dworld:87,sworld:180.6,oworld:245.4,olast:263.4}
// Logs: every world hit adds a stack at once and none is ever lost. Cosmo Memory
// turns the three stacks into Brilliant Dynamis 2.27 s after its hit.
const dynamisTurn=70.07
function dynamisStacks(pic,i){
 const chapter=pic.mechanic==='bridge'?pic.next:pic.mechanic,phase=data.find(it=>it.id===chapter)?.p
 const now=pic.mechanic==='bridge'?pic.clock:pic.passing?worldStart[pic.mechanic]-.01:pic.now
 if(phase===6)return now<dynamisTurn?3:0
 if(phase!==5)return 0
 let count=0
 for(const [id,start] of Object.entries(worldStart)){
  const order=id==='dworld'?all:worldOrder(id,pic.k)
  for(const chain of worldChains[id](pic.k))chain.forEach((slot,n)=>{if(order[slot]===i&&now>=start+n-1e-6)count++})
 }
 return count
}
const signFile=key=>'assets/sign-'+key+'.png'
const signName=key=>({a:'攻擊',b:'鎖鏈',s:'禁止'}[key[0]]+' '+key[1])
const orderMarks=(id,k,v)=>{
 if(id==='arms')return armDeal.map(m=>({...m,key:k===1?m.key:''}))
 if(id!=='sworld'&&id!=='oworld'&&id!=='olast')return []
 const sigma=id==='sworld',last=id==='olast'
 const slot=worldOrder(id,k)
 const keys=sigma?[
  ['a1','a2','a3','a4','','','',''],
  ['a2','a3','a1','a4','','','s1','s2'],
  ['a2','a1','s1','s2','','','b1','b2']
 ][k]:[
  ['a1','a2','a3','a4','','','',''],
  last?['s1','s2','a1','a4','','','a2','a3']:['s1','s2','a1','b1','','','a2','b2'],
  ['a1','a2','s1','s2','','','b1','b2']
 ][k]
 const pair=last?'接線':'電視',left=v?'右':'左',right=v?'左':'右'
 const notes=sigma?(k===2?[right+'引手',left+'引手','北外','南外',right+'內','南內',v?'正西':'正東',v?'西偏南':'東偏南']:
  [k===1?'順向引手':'左引手',k===1?'反向引手':'右引手',left+'外',right+'外','後內',right+'內','後外','後外']):
  k===2&&!last?['電視側偏北','電視側偏南','北外','南外','對側內','南內','對側外偏北','對側外偏南']:
  ['左'+pair,'右'+pair,'左外','右外','後內',k===1?'左內':'右內','後左','後右']
 return [0,1,2,6,7,3,4,5].map(n=>({
  i:slot[n],key:keys[n],note:notes[n],effect:n===4?3442:n===5?3443:0,
  // These are First / Second in Line and are independent of manual assignments.
  number:sigma?0:n===4||n===5?(last?2:1):!last&&n<=1?2:0
 }))
}
function signSprite(key,x,y,w){
 return '<g data-sign="'+key+'"><title>'+signName(key)+'</title>'+sprite(signFile(key),x-w/2,y-w/2,w,w).replace('none','xMidYMid meet')+'</g>'
}
// Keep the original formation coordinates. In the two close-spaced Sigma
// queues the symbol occupies the gap between the two adjacent role names.
function sigmaQueue(pic){
 return pic.mechanic==='sigma'&&pic.k!==1 ? 1-ramp(pic.now,136.5,137.15) : 0
}
// Held from the start of the cast until the monitors fire.
function monitorStatus({mechanic:id,now,k,v},i){
 if(!tvActive(id,now)||now>=tvEnd(id)-1e-6)return []
 return tvPlan(id,k,v).filter(row=>row.owner===i).map(row=>statusTile(row.status))
}
function playerMarks(pic,i,rank,extra=[],swapping=false){
 extra=[...extra,...monitorStatus(pic,i)]
 const id=pic.mechanic,b=assignment(pic,i),icons=[]
 const paired=id==='arms'&&armDeal.some(m=>m.i===i&&m.effect!==3425)
 let head=''
 if(id==='dworld'&&b==='0')return statusRow([{empty:true},...extra])
 const stacks=dynamisStacks(pic,i)
 if(stacks)icons.push(statusTile(3444,stacks))
 else if(id==='memory')icons.push(statusTile(3446))
 if(b?.src&&!b.way)icons.push(b)
 else if(b){
  const q=sigmaQueue(pic)
  const tvLine=id==='tv'?1-ramp(pic.now,163.5,164.3):0
  // A shape makes room for the swap mark beside it.
  const beside=swapping?-13:0
  head=id==='stower'?g([0,27],badge(b,pic.colors[i])):headMark(g([beside,0],badge(b,pic.colors[i])),28-q*(pic.k===0?14.5:13.5)-7*tvLine,1-.38*q-.2*tvLine)
 }
 if((id==='delta'||id==='dworld'&&pic.step<2)&&i<2)icons.push(statusTile(3442+i))
 if(id==='hw')icons.push(...hwRot(pic,i),...hwExtra(pic))
 const penalty=!pic.passing&&hpPenalty(pic,i)
 if(penalty?.left){
  const left=Math.ceil(penalty.left-1e-6)
  icons.push({...statusTile(3401),left,label:effectInfo[3401][1]+'　剩 '+left+' 秒'})
 }
 icons.push(...extra)
 if(rank){
  const {key,number,effect}=rank
  const early=id==='sigma'||id==='stower'
  if(early&&effect)icons.push(statusTile(effect))
  const active=id!=='arms'||pic.now>=armSignAt(i)&&pic.now<sniperHit+.36
  if(key&&active&&(!early||pic.now>=122.2+.32*(+key[1]-1))){
   const tight=id==='arms'&&i===3?1-ramp(pic.now,armMove,armMove+.7):0
   if(early){
    const offset=id==='sigma'&&pic.now<143.1?-22:0
    head+=g([offset,offset?-14:-29],signSprite(key,0,0,offset?17:22))
   }else head+=headMark(signSprite(key,0,0,paired?21:icons.length||number?23:26),paired?30:28-tight*6,1-tight*.26)
  }
  if(number)icons.push({...statusTile(numbers[number-1]),number})
  if(key&&active||number)return '<g data-ranked="'+i+'">'+head+statusRow(icons)+'</g>'
 }
 return head+statusRow(icons)
}

// Each pair shares one world position. Overlap the two tiles around that point:
// spreading them out to show both names would put someone in the next lane.
const arrowPairs=k=>k===1?[[0,6],[1,7],[2,4],[3,5]]:[[0,6],[3,7],[2,4],[1,5]]
// The two of a pair stand side by side, each on the side they will leave by, so
// that nobody changes sides on the way or when the pair splits up.
function arrowTiles(pic,ids,positions,mini){
 const [a,b]=ids
 const p=positions[a],q=positions[b]
 const gap=Math.max(0,20-spanOf(p,q))/2*(mini?1:ramp(pic.now,152.7,153.05))
 const after=fightScripts.agun.at(169.4,pic.k,pic.v).P
 const sign=after[a][0]-after[b][0]-.6*(after[a][1]-after[b][1])<0?-1:1
 return ids.map((i,n)=>{
  const [x,y]=positions[i],side=(n?-1:1)*gap
  return '<g data-player="'+i+'" opacity="'+(mini||follow<0||follow===i?1:.62)+'">'+player(i,[x+sign*side,y-side*.6])+'</g>'
 }).join('')
}

// The icons are separate from debuffs and from party-applied signs.
// Ages are on the encounter clock, including when scrubbing in reverse.
// SVG sources are kept at their native viewBox. All instances in a
// frame can reuse the same paths without decoding another image.
const ffSign=(name,p,size,opacity=1)=>g(p,'<g data-symbol="ff-'+name+'" opacity="'+opacity+'" transform="scale('+size/100+') translate(-50 -50)"><use href="#ff-'+name+'"/></g>')
// The sign's own triangle is not centred on a square. Place its top arrow three
// times instead, so that the three balance exactly on the middle of the tile,
// up and down as well as sideways. The pulse scales them about that middle.
const flareSign=out=>'<g data-symbol="ff-player-prox" fill="none" stroke="#061831" stroke-linejoin="round" stroke-width="3.6" paint-order="stroke fill">'+
 [[0,0,-30],[118,29,15],[-118,-29,15]].map(([turn,x,y])=>{
  const far=1+out/31
  return '<g transform="translate('+x*far+' '+y*far+') rotate('+turn+') scale(.82) translate(-51.1 -20)"><use href="#player-prox-RaidPlan_02_2"/><use href="#player-prox-RaidPlan_01_1"/></g>'
 }).join('')+'</g>'
const conePath='M12 1c5.52 0 10 1.494 10 4.002v.5a1 1 0 0 1 -.121 .477l-8.139 15.006a2 2 0 0 1 -3.489 -.016l-8.13 -14.99a1 1 0 0 1 -.121 -.475v-.5c0 -2.509 4.48 -4.004 10 -4.004'
const cueImage=(key,x,y,w,h=w)=>'<g transform="translate('+x+' '+y+') scale('+w/24+' '+h/24+') translate(-12 -12)"><path d="'+conePath+'" stroke-width="1.08" stroke="'+(key==='stack'?'#fff3b0':'#ffc6a1')+'" fill="url(#'+(key==='stack'?'cueGold':'cueRed')+')"/></g>'
function pushCue(now,at,land){
 if(now<at-2.06||now>land+.03)return ''
 const wave=(now-at+2.06)%1
 return ffSign('knock',O,(at===152.4?155:126)+18*wave+24*ramp(now,at,land),(.83+.17*Math.sin(wave*Math.PI))*(1-ramp(now,at+.22,land)))
}
// The pulse starts at the locked impact location after the player marker
// disappears. It is not a ground target warning or a radius boundary.
function flareImpact(p,age){
 if(age<-.000001||age>=.74)return ''
 const frac=ramp(age,0,.74)
 return ffSign('area-prox',p,61+134*frac,1-ramp(frac,.23,1))
}
function tellWindow(id,now,k,v){
 const cue=(kind,ids,start,end)=>now>=start-1e-6 && now<end-1e-6 ? {kind,ids,start,end}:null
 if(id==='blue'||id==='rings'){
  const q=bluePattern(now)
  return cue('stack',q.targets,q.shot-3.05,q.repeat-.12)
 }
 if(id==='knock')return cue('stack',partyPlan(k,!!v).targets,48.7,56.6)
 if(id==='sigma')return cue('wave',sigmaTargets,sigmaCall,sigmaCall+8)
 if(id==='kyrios')return cue('lock',[2,3,7],103.05,107.98)||cue('lock',[6,4,5],111.87,116.77)
 if(id==='limit')return cue('flare',[2,5,7],101.6,109.7)
 if(id==='meteor')return cue('flare',v?[1,2,7]:[6,2,7],meteorClock.flare,meteorClock.hit-.07)
 return null
}
// Boss auto-attacks. Use event windows (phase-local seconds), not a
// permanent three-second timer. Targets and role positions are resolved
// from the selected pull. P4's wave sequence has no independent AA.
// 31741 targets the opening tank. Keep its shorter display window.
const pullHits=[3.86,6.92,9.98,16.95,19.91]
const openingTarget=0,loopBearing=0
const normalSwings={
 pull:pullHits,
 fire:[19.25,22.31,25.36],limit:[65.02,68.07,71.12,74.17,77.21],
 hw:[44.3,47.3,50.3,53.3,66.5,69.5,72.5,75.6,88,91,94,97,108,111,114,117,129.1,132.2,135.2,138.2,141.3,153.4,156.45,159.5],
 tv:[174.6,177.65],
 ray:[29.85,32.9],dworld:[111.55,114.6],sworld:[187.3,200.45,203.5],olast:[282.95,286],
 omega:[211.35,214.37,217.39,220.41,223.43,226.45,229.47,232.49],oworld:[235.51],
 memory:[72.8,76],arrow:[107,110.2],exa:[149.3,152.5],agun:[183.2,186.4],dive:[220.1,223.2]
}
const cannonHits={
 exa:[[136,[0,1,3,4]],[138,[2,5,6,7]]],
 agun:[[169.9,[0,2,3,1]],[171.9,[4,5,6,7]]]
}
const meteorHits=[[236.7,[1,2,5,6]],[237.7,[0,3,4,7]],[242.7,[0,2,4,6]],[243.7,[1,3,5,7]]]
const meteorFlares=v=>v?[1,2,7]:[6,2,7]
const p6Swings=['memory','arrow','exa','agun','dive']
function hitTargets(pic,readFor=0,preview=0){
 const {mechanic:id,now,k,P}=pic,times=normalSwings[id]
 if(!times)return []
 const targets=[]
 const add=(owner,at,number,source,radius=0)=>{
  const duration=id==='pull'?.60:hitTime
  if(now>=at-preview-1e-6&&now<at+Math.max(readFor,duration))targets.push({owner,number,source,at,radius,duration})
 }
 times.forEach((at,n)=>{
  if(now<at-preview-.00001||now>at+Math.max(1.7,readFor+(id==='limit'?.96:0)))return
  if(id==='pull')add(openingTarget,at,n+1,'歐米茄')
  else if(id==='fire'||id==='limit'){
   add(1-maleTank(),at,n+1,'F')
   if(n<3)add(maleTank(),at+(id==='limit'?.96:0),n+1,'M')
  }else if(id==='hw'||id==='tv')add(0,at,n+1,'最終歐米茄')
  else if(p6Swings.includes(id)){
   // While previewing or fading, use the position at the actual swing.
   // Normal player effects still use the original live-frame hit window.
   const positions=preview?fightScripts[id].at(at,k,pic.v).P:P
   const far=all.slice(1).reduce((f,i)=>Math.hypot(...positions[i])>Math.hypot(...positions[f])?i:f,1)
   for(const i of [0,far])add(i,at,n+1,'阿爾法歐米茄',5)
  }else{
   const part=id==='omega'||id==='oworld'?'sworld':id
   const r=solarRound(part)
   const owner=at<solarHits[part][0]?r.first:r.second
   add(owner,at,id==='oworld'?9:n+1,part==='ray'||part==='dworld'?'M':'F')
  }
 })
 return targets
}
function swingLabel(id,shots){
 if(!shots.length)return ''
 if(id==='fire'||id==='limit')return shots.map(h=>h.source+' 普攻 → '+roles[h.owner]).join('　')
 return '普攻 → '+shots.map(h=>roles[h.owner]).join('、')
}
// Separate only the artwork of the opening stack. Everyone's world position,
// tether intercepts and the boss bearing still use the shared C-side point.
function pullIcons(pic,P){
 if(pic.mechanic!=='pull')return P
 const tank=P[openingTarget],rear=P[1]
 const gap=Math.max(0,35-spanOf(tank,rear))
 return P.map(([x,y],i)=>i===openingTarget?[x,y-gap]:P[i])
}
// How much of a straight walk is still ahead, 1 at its start and 0 at its end.
// Any offset between the drawn tile and the real spot runs in or out over the
// player's own walk, so that nobody slides, stops short or turns back.
const walkLeft=(p,from,to)=>spanOf(from,to)<1?0:Math.min(1,spanOf(p,to)/spanOf(from,to))
// The party leaves early enough for the longest walk to reach the monitor
// queue before Hello World ends at 160.16. MT takes the swing at 156.45 first.
const monitorQueue=155.9
function autoIcons(pic,P){
 const {mechanic:id,now}=pic
 if(id==='pull')return pullIcons(pic,P)
 if(id==='omega'){
  const tank=solarRound('sworld').second,aside=omegaTank(now)
  return P.map((p,i)=>i===tank?offset(p,...aside):p)
 }
 if(id==='ray'&&now>=27.5){
  // The tank stops above the middle, where the seven are about to stand.
  const tank=solarRound(id).second
  return P.map(([x,y],i)=>i===tank?[x,Math.min(y,-35)]:P[i])
 }
 if(id==='loop'&&now<21.7||id==='delta'&&now<45){
  // The tank starts from beside the seven, as the last swings left him.
  const loop=id==='loop',tank=loop?openingTarget:solarRound('ray').second,at=t=>fightScripts[id].at(t,pic.k,pic.v).P[tank]
  const left=walkLeft(P[tank],at(loop?20.6:40.6),at(loop?21.7:45))
  return P.map((p,i)=>i===tank?offset(p,0,-35*left):p)
 }
 if(id==='oworld'){
  if(now>=239)return P
  // Everyone fans out of the one stack along their own line. The tank starts
  // from beside the seven, where the weapons left him, and that offset runs
  // out over his own walk.
  const tank=solarRound('sworld').second,from=omegaPosition(233.14),to=fightScripts.oworld.at(239,pic.k,pic.v).P[tank]
  const aside=omegaTank(233.14),left=walkLeft(P[tank],from,to)
  return P.map((p,i)=>i===tank?offset(p,...aside.map(n=>n*left)):p)
 }
 return P
}
function hitFeedback(pic,positions,mini){
 const id=pic.mechanic,shots=hitTargets(pic)
 // Every hit looks the same, stacked or alone. Text stays off the party.
 return shots.map(({owner,source,number,at,radius,duration})=>{
  const p=positions[owner],u=mini?.23:ramp(pic.now-at,0,duration)
  const attrs=`data-auto-hit="${number}" data-owner="${owner}" data-source="${source}" data-range="${radius}"`
  const {flash,sparks}=hitBurst(p,u,roles[owner])
  const title=(id==='fire'||id==='limit'?'':source+' ')+swingLabel(id,[{owner,source}])
  return '<g '+attrs+'><title>'+title+'</title>'+flash+sparks+'</g>'
 }).join('')+raidFeedback(pic,positions,mini)
}
// The one effect for a player taking a hit, u running from 0 to 1.
const hitTime=.63
function hitBurst(p,u,who){
 const alpha=1-ramp(u,.46,1)
 if(!alpha)return {flash:'',sparks:''}
 return {
  flash:g(p,'<g data-hit-flash="'+who+'" opacity="'+alpha+'">'+rect(-16,-16,32,32,'#ffcb8a',.32*(1-u),6)+
   '<rect x="-15.5" y="-15.5" width="31" height="31" rx="6" fill="none" stroke="#ffda85" stroke-width="2.5"/></g>'),
  sparks:g(p,'<g data-hit-sparks="'+who+'" opacity="'+alpha+'">'+seq(8).map(i=>line(pt(i*45,20+u*6),pt(i*45,28+u*10),'#fff1ca',2.6)).join('')+'</g>')
 }
}
// Raid-wide damage lands on all eight at once. Players sharing one token share
// the effect, and the sparks go over every token. Still pictures leave out the
// split hits below, whose own areas already show who is hit.
// These split the party into stacks, spreads or lasers, yet all eight are hit at
// the same moment. One listed skill stands for the whole set.
const splitRaids={
 panto:'追蹤飛彈P',knock:'聚光燈',arms:'狙擊式波動砲',hw:'嚴重錯誤：上溢',tv:'探測式波動砲',blue:'波動砲（左）',rings:'波動砲（左）',
 sigma:'波動砲',stower:'波動砲',arrow:'宇宙龍炎（近）',dive:'宇宙龍炎（近）',
 exa:'波動砲（前排）',agun:'波動砲（前排）',meteor:'宇宙流星（核爆）'
}
const raidHits=(pic,mini)=>damageRows(pic).filter(e=>pic.now<e.at+hitTime-1e-6&&
 (e.target.startsWith('全體')||!mini&&splitRaids[pic.mechanic]&&e.skill.startsWith(splitRaids[pic.mechanic])))
function raidFeedback(pic,positions,mini){
 const last=raidHits(pic,mini).at(-1)
 if(!last)return ''
 const u=mini?.23:ramp(pic.now-last.at,0,hitTime),spots=new Map()
 positions.forEach((p,i)=>{
  const key=p.map(x=>x.toFixed(1)).join()
  spots.set(key,[...spots.get(key)||[],i])
 })
 const bursts=[...spots.values()].map(ids=>hitBurst(positions[ids[0]],u,ids.map(i=>roles[i]).join(' ')))
 return '<g data-raid-hit="'+last.skill+'"><title>'+last.skill+'</title>'+bursts.map(b=>b.flash).join('')+bursts.map(b=>b.sparks).join('')+'</g>'
}

function headCues(pic,pos,groups,mini){
 const key=pic.mechanic,now=pic.now,c=tellWindow(key,now,pic.k,pic.v)
 if(!c)return ''
 const {kind,ids,start,end}=c,t=Math.max(0,now-start)
 const phase=t%1,light=(1+Math.cos(phase*2*Math.PI))*.5
 const enter=1-ramp(t,0,.21),leave=1-ramp(now,end-.15,end)
 const still=mini?1:leave,exchange=teamChange(pic).ids
 let out=''
 for(const i of ids){
  const group=groups.find(([members])=>members.includes(i))?.[0]||[i]
  const focus=follow<0||mini||group.includes(follow)
  const [x,y]=pos[i]
  let art=''
  const second=!!symbolColor[pic.badges[i]]||exchange.includes(i)
  const high=Math.max(-224-y,(second?-49:-33)-8*enter)
  const name=kind==='flare'?'核爆':kind==='stack'?'分攤':'波動砲'
  if(kind==='stack'){
   const size=mini?68:77-16*phase
   art=ffSign('stack',O,size,mini?1:.73+.27*Math.sin(phase*Math.PI))
   const bright=mini?1:(.82+.18*light)*(1-ramp(now,end-.38,end-.085))
   art+='<g opacity="'+bright+'">'+cueImage('stack',0,high-4-3*light,second?25:32,second?24:30)+'</g>'
  }else if(kind==='wave'||kind==='lock'){
   const wave=kind==='wave'
   // The pulse briefly encircles the marker, above the role tile.
   const queue=wave?sigmaQueue(pic):0
   const h=wave?Math.max(-226-y,(-30.5-3*enter)*(1-queue)-queue*(pic.k===0?13.5:14.5)):high
   const shrink=1-.49*queue
   const halo=wave?phase*1.24:phase
   if(queue<.5&&halo<.64)art+='<ellipse cy="'+(h+4)+'" rx="'+(8+18*halo)+'" ry="'+(4+9*halo)+'" fill="none" stroke="#ff9354" stroke-width="2" opacity="'+(.85*(1-halo/.64))+'"/>'
   art+='<g opacity="'+(mini?1:.79+.21*light)+'">'+cueImage(kind,0,h,(28+2*light)*shrink,(wave?27:32)*shrink)+'</g>'
  }else{
   art=flareSign(mini?0:2.5*light)
  }
  out+='<g data-cue="'+kind+'" data-owner="'+roles[i]+'" '+(kind==='wave'?'data-wave-target="'+i+'" ':'')+'opacity="'+((focus?1:.76)*still)+'"><title>'+roles[i]+' '+name+'</title>'+g([x,y],art)+'</g>'
 }
 return out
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

// A shared tank position anchors two complete job icons. Keep the actual
// aiming point, hit tests and distances at the center of the pair.
function tankIcons(pic,positions){
 const {mechanic:id,now,k}=pic
 const cannon=id==='exa'||id==='agun'
 // Both tanks take the P1 cone cannon invulnerable on one spot, start to end.
 if(id==='kyrios')return positions
 // Everyone who shares the first Delta monitor stands on one spot. Draw them as
 // a column, northern arrivals on top, so names and debuffs stay readable. Each
 // offset builds up on the walk in and runs out on the walk out. In Moogle's
 // version ST also has to get past MT and swings round on the open west side.
 if(id==='dworld'&&now<80){
  const column=(k===1?[1,3,0]:[0,3,1]).filter(i=>i!==tvBlue)
  return positions.map((p,i)=>{
   const above=column.length-1-column.indexOf(i)
   if(!above||!column.includes(i))return p
   const into=i===3?[68.6,70.3]:[70.6,72.6],swing=i===1&&k===1
   const out=swing?[75.85,76.8]:i===0&&k===2?[75.6,76.6]:[75.3,76.4]
   return offset(p,...pt(swing?-90*ramp(now,75,75.85):0,28*above*ramp(now,...into)*(1-ramp(now,...out))))
  })
 }
 // They share the wild charge. Walk in straight to either side of that spot.
 const [start,meet,leave]=id==='exa'?[138,142.35,145.1]:[172.4,178.15,179.1]
 if(!cannon||now<start)return positions
 const at=t=>fightScripts[id].at(t,k,pic.v).P,from=at(start),to=at(meet),still=1-ramp(now,leave,leave+.65)
 return positions.map((p,i)=>{
  if(i>1)return p
  // A tank who is there already makes room while the other one walks in.
  const own=spanOf(from[i],to[i])>40?i:1-i
  const d=(i?18:-18)*still*(now<meet?1-walkLeft(positions[own],from[own],to[own]):1)
  return k===2?offset(p,0,d):offset(p,d,0)
 })
}
function drawPartyMembers(pic,positions,merge,mini=false){
 const {mechanic:id,step}=pic
 positions=tankIcons(pic,autoIcons(pic,positions))
 const victims=hitTargets(pic).map(h=>h.owner)
 const early=id==='sigma'||id==='stower'
 const ranked=early||id==='arms'||id==='sworld'&&step<3||(id==='oworld'||id==='olast')&&step<2
 const ranks=ranked?orderMarks(early?'sworld':id,pic.k,pic.v):[]
 const deltaMarks=isDelta(id)?deltaEffects(pic,mini):null
 // In a still of the queue the icons say who has a monitor.
 const screens=mini&&queueStill(pic)?{under:'',over:''}:tvLayers(pic,positions,mini)
 let result=screens.under
 if(pic.mechanic==='olast'&&pic.now>=exitClock.cut+.39)return ''
 // One shared badge is accurate only while everyone under it has the same effects.
 let bunch=pic.groups||[]
 if(id==='pull'||id==='omega'||id==='oworld'&&pic.now<233.2||id==='loop'&&pic.now<20.701||id==='delta'&&pic.now<40.65||id==='ray'&&pic.now>=27.5){
  const owner=id==='pull'||id==='loop'?openingTarget:solarRound(id==='ray'||id==='delta'?'ray':'sworld').second
  bunch=[[all.filter(i=>i!==owner),'7人',cyan]]
 }
 if(early&&(id!=='sigma'||pic.now>sigmaOpen))bunch=[]
 if(id==='olast'&&pic.now>=beetleBlast&&pic.now<beetleClear){
  // The two carriers join the party while still hurt. Keep them beside its
  // badge until the low health bar has gone, then let them step in.
  const hurt=worldOrder(id,pic.k).slice(0,2),side=1-ramp(pic.now,beetleClear-.4,beetleClear)
  positions=positions.map(([x,y],i)=>i===hurt[0]?[Math.min(x,-60*side),y]:i===hurt[1]?[Math.max(x,42*side),y]:[x,y])
  bunch=bunch.map(([ids,,c])=>{const rest=ids.filter(i=>!hurt.includes(i));return [rest,rest.length+'人',c]}).filter(([ids])=>ids.length>1)
 }
 if(id==='panto'&&!mini){
  // The next owner waits in the stack. Lay them over its badge, a little
  // inward, and let that offset run out along their own walk to the middle.
  // The missile lands while the stack is walking, so ease them out of it.
  for(const team of pantoTeams)for(const n of [1,2,3]){
   const i=team[n],[off,done]=pantoLeave(i)
   if(!missileLeft(pic,i)||pic.now>=done||pantoRun(i)==='late')continue
   const [x,y]=positions[i],r=Math.hypot(x,y),given=pantoMissile(i)-8
   const near=Math.max(0,1-18*ramp(pic.now,given,given+.6)*(1-ramp(pic.now,off,done))/r)
   positions=positions.map((p,j)=>j===i?[x*near,y*near]:p)
   bunch=bunch.map(([ids,label,c])=>{const rest=ids.filter(j=>j!==i);return rest.length<ids.length?[rest,rest.length+'人',c]:[ids,label,c]}).filter(([ids])=>ids.length>1)
  }
 }
 // Sigma opens out of its one tile so the signs can be read, then closes
 // again on the way to the queue.
 if(id==='sigma'&&pic.now<131){
  const f=ramp(pic.now,sigmaOpen,sigmaOpen+.9),queue=fightScripts.sigma.at(131,pic.k,pic.v).P
  positions=positions.map((p,i)=>{
   const left=f*walkLeft(p,O,queue[i])
   return offset(p,((i%4)-1.5)*62*left,(i<4?-27:27)*left)
  })
 }
 // Two players who only cross paths keep their own tiles.
 const crossing=([a,b,...more])=>!more.length&&!!fightScripts[id]&&[-.35,.35].every(d=>{
  const near=fightScripts[id].at(pic.now+d,pic.k,pic.v).P
  return spanOf(near[a],near[b])>1
 })
 const compact=merge?bunch.filter(([ids])=>{
  const first=ids[0]
  return !crossing(ids)&&ids.every(i=>spanOf(positions[first],positions[i])<1e-6&&(!deltaMarks||
   deltaMarks[i].length===deltaMarks[first].length&&deltaMarks[i].every((b,j)=>b.src===deltaMarks[first][j].src&&b.left===deltaMarks[first][j].left)))
 }):[]
 if(merge&&pic.mechanic==='agun'&&pic.now>=152.7&&pic.now<169.9){
  for(const ids of arrowPairs(pic.k)){
   if(spanOf(positions[ids[0]],positions[ids[1]])<34&&!compact.some(([group])=>group.includes(ids[0])))compact.push([ids])
  }
 }
 const solo=all.filter(i=>!compact.some(([ids])=>ids.includes(i)))
 for(const [ids,label,c] of compact){
  if(pic.mechanic==='loop'){
   const focus=ids.includes(follow),at=positions[ids[0]]
   const title=ids.map(i=>roles[i]).join('、')
   const duo=ids.length===2
   const note=focus?roles[follow]:label,w=56
   const fill=duo?'#2c1b42':'#111e31'
   const card=rect(-w/2,-16,w,32,fill,1,9)+
     '<rect x="'+(-w/2)+'" y="-16" width="'+w+'" height="32" rx="9" stroke="'+(focus?'white':c)+'" fill="none" stroke-width="2.2"/>'+
     txt(O,note,'#ffffff',15.2)
   result+=g(at,'<title>'+title+'</title>'+card+(duo?statusRow([statusTile(3006)],w/2):''))
  }else if(pic.mechanic==='blue'||pic.mechanic==='rings'){
   const p=positions[ids[0]]
   result+=psAggregate(ids,p,label,c)
  }else if(pic.mechanic==='agun'&&ids.length===2){
   result+=arrowTiles(pic,ids,positions,mini)
  }else{
   result+=psAggregate(ids,positions[ids[0]],label,c)
   // A badge can only speak for people who hold the same number of stacks.
   const held=ids.map(i=>dynamisStacks(pic,i)),same=held.every(n=>n===held[0])
   const dynamis=!same?[]:held[0]?[statusTile(3444,held[0])]:id==='memory'?[statusTile(3446)]:[]
   if(id==='hw'||deltaMarks||dynamis.length){
    const shared=[...dynamis,...(id==='delta'?ids.filter(i=>i<2).map(i=>statusTile(3442+i)):[]),...(deltaMarks?deltaMarks[ids[0]]:id==='hw'?[...sharedRot(pic,ids),...hwExtra(pic)]:[])]
    if(shared.length)result+=g(positions[ids[0]],'<g data-status-group="'+ids.join(',')+'">'+statusRow(shared)+'</g>')
   }
   if(pic.mechanic==='fire'&&pic.badges[ids[0]]){
    result+=g(positions[ids[0]],statusRow([assignment(pic,ids[0])]))
   }
  }
 }
 const {ids:exchange,left:changeLeft}=teamChange(pic,mini)
 const activeCues=tellWindow(pic.mechanic,pic.now,pic.k,pic.v)
 let labels=''
 const priority=i=>(deltaMarks?.[i].length||0)+(victims.includes(i)?16:0)+(id==='pull'&&i===openingTarget?8:0)+(i===follow?4:0)+(!mini&&missileLeft(pic,i)?2:0)+(exchange.includes(i)?2:0)+(activeCues?.ids.includes(i)?1:0)
 solo.sort((a,b)=>priority(a)-priority(b)).forEach(i=>{
  const missile=mini?0:Math.ceil(missileLeft(pic,i)-1e-6)
  const extra=missile?[{...statusTile(3424),left:missile,label:effectInfo[3424][1]+'　剩 '+missile+' 秒'}]:deltaMarks?.[i]
  // The opening spread of Hello, World comes before anyone has a task.
  // A tower still shows who goes where. Only Tuufless reads the waymarks.
  const place=mini&&id==='stower'
  const marks=place?(pic.k===2&&pic.badges[i]?g([0,27],badge(assignment(pic,i),pic.colors[i])):''):mini&&id==='hw'&&pic.now<42.38?'':playerMarks(pic,i,ranks.find(m=>m.i===i),extra,exchange.includes(i))
  const opacity=mini||victims.includes(i)||follow<0||follow===i||id==='pull'&&i===openingTarget?1:.62
  result+='<g data-player="'+i+'" opacity="'+opacity+'">'+player(i,positions[i])+'</g>'
  // As in the game, the bar sits over the head, short of the status icons.
  // The sheets are about positions, so they leave it out.
  const low=mini?undefined:hpPenalty(pic,i)?.low
  if(low>=0)labels+=g(positions[i],lowHealth(low))
  if(!mini&&sprintOn(pic,i))labels+=g(positions[i],sprintMark())
  if(marks)labels+='<g data-mark-for="'+i+'" opacity="'+opacity+'"><title>'+roles[i]+'</title>'+g(positions[i],marks)+'</g>'
 })
 for(const i of exchange){
  const side=changeLeft.includes(i)?-1:1
  result+='<g data-exchange="'+roles[i]+'"><title>'+roles[i]+(id==='tv'?' 換位':' 換到'+(side<0?'左':'右')+'組')+'</title>'+g(positions[i],headMark(g([symbolColor[pic.badges[i]]?13:0,0],badge('換',cyan))))+'</g>'
 }
 // Stills show where to stand, never a hit landing.
 return result+(mini?'':hitFeedback(pic,positions,mini))+(id==='delta'?deltaFacing(positions,pic.now,pic.k):'')+screens.over+labels+headCues(pic,positions,compact,mini)
}
// The M at B is the one that changed form, not the shield clone.
let lbFrom=1
function regroupLB(k,now,bait){
 const previous=picture('knock',3,k,lbFrom,1).P
 const puller=maleTank(),anchors=all.map(i=>i===puller?[-6.55*unit,0]:i<2?[0,-4.35*unit]:[0,47])
 // All eight reach the bait spot together, so the tiles fold straight into one.
 const meet=77.4+Math.max(...anchors.map(p=>spanOf(p,bait)))/(runSpeed*unit)
 const P=all.map(i=>now>=77.4?between(anchors[i],bait,ramp(now,77.4,meet)):i===puller?fetchMale(previous[i],now):walk(previous[i],anchors[i],now,60.15))
 const groups=[]
 for(const i of all){
  const same=all.filter(j=>spanOf(P[i],P[j])<.03)
  if(same.length>1&&i===same[0])groups.push([same,same.length+'人',cyan])
 }
 return {P,groups}
}
const returningMale=now=>between([16*unit,0],O,ramp(now,63.88,67.68))
// M's tank walks out to meet him, then leads him in from melee range and
// comes to rest on the far side of the middle.
function fetchMale(from,now){
 const lead=t=>offset(returningMale(t),-6.55*unit,0)
 let meet=60.15
 while(spanOf(from,lead(meet))>runSpeed*unit*(meet-60.15))meet+=.01
 return now<meet?walk(from,lead(meet),now,60.15):lead(now)
}
// Limitless Synergy. In 24 logged pulls the swords always held one diagonal.
// The archer and the shield clone each took one of the twelve hours of the
// clock, independently of the swords and never the same hour.
// Three are on offer: one that nobody has to move for, due north, where the
// line runs through M's feet, and one that covers a single tank's usual stop.
// Which hour that last one is depends on the guide and on the diagonal.
let bowCase=0
const bowCases=['不影響走位','穿過王腳下','擋到一名坦克']
const bowHour=(k,v)=>[10,0,k===1?(v?5:7):v?11:9][bowCase]
const hourWord=n=>(n||12)+' 點'+(n?'':'（正北）')
const compassWord=a=>['北','東北','東','東南','南','西南','西','西北'][Math.round((a%360+360)%360/45)%8]
const bowSpot=(k,v)=>pt(30*bowHour(k,v),222),shieldHour=3,shieldSpot=pt(30*shieldHour,220)
// On the line of M's target ring, south of him or, with Moogle, north.
const bowBait=k=>[0,(k===1?-1:1)*5.01*unit]
// Distance from the middle of the arrow, which is ten yalms wide.
function bowGap(p,k,v){
 const from=bowSpot(k,v),aim=offset(bowBait(k),-from[0],-from[1]),to=offset(p,-from[0],-from[1])
 return Math.abs(aim[0]*to[1]-aim[1]*to[0])/Math.hypot(...aim)/unit
}
// From the sword's corner towards the next large crystal on the rim, clockwise,
// or with Moogle always the one due north or south. The tank stops at the
// second small crystal short of it. If the arrow covers that spot
// he backs off towards the sword, never past the large crystal. The rest step
// out of M's middle as little as they can to a spot that the arrow and both
// cones miss.
const bladeStop=n=>45-n*crystalStep
const limitPlans=new Map()
const plateCenter=(p,under)=>[Math.max(-187,Math.min(187,p[0])),under?p[1]+36:Math.max(-221,p[1]-30)-8]
// Clones on neighbouring hours would write over each other. Choose for each
// nameplate, both swords and the archer, whether it goes above or below, so
// that the least of any clone, player or other nameplate is covered.
function platesBelow(sources,tanks,party,bow){
 const clones=[...sources,bow]
 const cover=(a,b)=>Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0]-a[2],b[0]-b[2]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1]-a[3],b[1]-b[3]))
 const taken=[...clones.map(p=>[...p,22,22]),...[...tanks,party].map(p=>[...p,17,17]),[0,-139,52,12],[0,-101,74,24]]
 let choice,least=Infinity
 for(let n=0;n<8;n++){
  const under=clones.map((_,i)=>!!(n>>i&1)),plates=clones.map((p,i)=>[...plateCenter(p,under[i]),54,12])
  const cost=plates.reduce((sum,a,i)=>sum+(under[i]?60:0)+[...taken,...plates.slice(i+1)].reduce((q,b)=>q+cover(a,b),0),0)
  if(cost<least){least=cost;choice=under}
 }
 return choice
}
function limitPlan(k,v){
 const key=[k,v,bowCase].join()
 if(limitPlans.has(key))return limitPlans.get(key)
 const n=v?-45:45,mtWest=k===0&&!v
 const angles=mtWest?[n+180,n]:[n,n+180]
 const sources=angles.map(a=>pt(a,222))
 const stop=(a,n)=>pt(a+bladeStop(n)*(k===1&&!v?-1:1),193)
 const stops=angles.map(a=>[2,3,4,5,6,7,8].find(n=>bowGap(stop(a,n),k,v)>5.4))
 const tanks=angles.map((a,i)=>stop(a,stops[i]))
 const clear=p=>bowGap(p,k,v)>5.6&&sources.every((q,i)=>{
  const bearing=t=>angleOf(offset(t,-q[0],-q[1]))
  return Math.abs((bearing(p)-bearing(tanks[i])+540)%360-180)>49
 })
 const middle=[0,k===1?24:-24]
 let party=middle,best=clear(middle)?0:Infinity
 for(let r=.5;r<=9&&best===Infinity;r+=.5)for(let a=0;a<360;a+=15){
  const p=offset(middle,...pt(a,r*unit)),cost=r+Math.hypot(...p)/unit/50
  if(clear(p)&&cost<best){best=cost;party=p}
 }
 const plan={sources,tanks,angles,stops,moved:[0,1].filter(i=>stops[i]!==2),party,aside:spanOf(party,middle)>unit,below:platesBelow(sources,tanks,party,bowSpot(k,v))}
 limitPlans.set(key,plan)
 return plan
}
function bowNote(k,v){
 const {stops,moved,party,aside}=limitPlan(k,v)
 return '弓在 '+hourWord(bowHour(k,v))+'。'+
  (moved.length?moved.map(i=>roles[i]).join('、')+' 的定位在直線上，往劍那側退到大水晶往回'+'一兩三四五六七八九十'[stops[moved[0]]-1]+'個小水晶。':'直線不會掃到兩坦的定位。')+
  (aside?'六人往'+compassWord(angleOf(party))+'側閃開直線。':'')
}

// The party stands just south of the real M, so his token and shield stay
// visible. Lean away from the shield clone to clear its 5 m splash.
const guardStack=[-20,42],flareEnd=110.7

const sigmaPairs=[[2,3],[0,1],[4,5],[6,7]],sigmaTargets=[2,3,4,5,1,7]
function sigmaSpots(k){
 // Read the actual row (or column) order. The side without a wave marker
 // pulls an arm. No baits, headings or towers are assigned at queue time.
 const double=sigmaPairs.filter(pair=>pair.every(i=>sigmaTargets.includes(i)))
 const single=sigmaPairs.filter(pair=>pair.filter(i=>sigmaTargets.includes(i)).length===1)
 const slots=[]
 double.forEach((pair,n)=>{slots[n?6:0]=pair[0];slots[n?2:4]=pair[1]})
 single.forEach((pair,n)=>{
  const arm=(k===0)===!n?1:7
  slots[arm]=pair.find(i=>!sigmaTargets.includes(i))
  slots[(arm+4)%8]=pair.find(i=>sigmaTargets.includes(i))
 })
 return slots.map((_,i)=>slots[(i+8-sigmaM)%8])
}
function sigmaPoint([x,y]){
 if(!sigmaM)return [x,y]
 const heading=sigmaM*45
 return offset(pt(heading+90,x),...pt(heading+180,y))
}
const sigmaCall=135.1
// The party's one tile opens once the flash of the 121.7 hit is over.
const sigmaOpen=121.7+.63
// Each cardinal sector has two possible tower positions. Rank sectors before
// applying the visual offset, so a tower just west of A is still first.
function loopSlots(towers,offset){
 const directions=[0,90,180,270]
 return {
  towers:directions.filter(a=>towers.includes(a)).map(a=>pt(a+offset,12*unit)),
  lines:directions.filter(a=>!towers.includes(a)).map(a=>pt(a,18*unit))
 }
}
const ramp=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)))
const angleOf=p=>Math.atan2(p[0],-p[1])*180/Math.PI
const turnTo=(a,b,t)=>a+((b-a+540)%360-180)*t
const loopPairs=[[2,5],[1,7],[0,4],[6,3]]
const carrier=s=>loopPairs[(s+2)%4]
// The Blaster cuts its carrier to 1% maximum HP for nine seconds. When that
// ends the maximum is back but the health is not, so show a nearly empty bar.
// The beetle's two lines before the fourth relay are the same attack.
const loopBlasts=seq(4).map(n=>29.1+9*n),beetleBlast=261.6,penaltyTime=9,lowTime=5,beetleClear=beetleBlast+penaltyTime+lowTime+.4
function hpPenalty(pic,i){
 let age=Infinity
 if(pic.mechanic==='olast'){
  if(worldOrder('olast',pic.k).slice(0,2).includes(i)&&pic.now>=beetleBlast-1e-6)age=pic.now-beetleBlast
 }else{
  const now=pic.mechanic==='loop'||pic.mechanic==='panto'?pic.now:pic.mechanic==='bridge'&&pic.next==='panto'?pic.clock:-1
  const n=loopBlasts.findLastIndex((at,n)=>now>=at-1e-6&&carrier(n).includes(i))
  if(n>=0)age=now-loopBlasts[n]
 }
 return age<penaltyTime-1e-6?{left:penaltyTime-age}:age<penaltyTime+lowTime?{low:age-penaltyTime}:null
}
function lowHealth(age){
 const show=ramp(age,0,.18)*(1-ramp(age,lowTime-.4,lowTime)),beat=.7+.3*Math.cos(age*9)
 return '<g data-low-hp="1" opacity="'+show.toFixed(3)+'"><title>生命上限恢復，體力只剩 1%，等待補血</title>'+
  '<rect x="-18" y="-27.5" width="25" height="7" rx="2" fill="#160d12" stroke="#ffd9d2" stroke-width="1.2"/>'+
  '<rect x="-16.6" y="-26.1" width="3" height="4.2" rx=".8" fill="#ff4a4a" opacity="'+beat.toFixed(3)+'"/></g>'
}
function loopPosition(s){
 const P=[]
 const put=(ids,points)=>ids.forEach((i,j)=>P[i]=points[j])
 if(s<0){
  // Everyone starts together. Both receivers step forward on the one radial line.
  put(all,all.map(()=>[0,11*unit]))
  return {P}
 }
 const {towers,lines}=loopSlots([[0,270],[0,90],[0,180],[90,180]][s],[15,-15,15,-15][s])
 put(loopPairs[s],towers)
 put(carrier(s),lines.map(p=>pt(angleOf(p),19*unit)))
 // Stand well outside both blasts, not just past their edge, clear of the
 // towers and of the live segments until the previous hit.
 const spots=list=>list.map(([a,r])=>pt(a,r*unit))
 put(carrier(s+1),spots([[[5,8],[256,10.3]],[[104,10.3],[355,8]],[[5,8],[163.5,4.6]],[[80,8],[185,8]]][s]))
 put(loopPairs[(s+1)%4],spots([[[334,7.3],[282,7.3]],[[43,7.3],[91,7.3]],[[165,8.5],[196,7.9]],[[105,7.3],[155,7.3]]][s]))
 return {P,towers}
}
// The 33px player icon first touches the live segment at its edge.
// Ignore the shared starting point when a tank leaves the bait stack.
function interceptsLine(src,owner,player){
 const x=owner[0]-src[0],y=owner[1]-src[1],length=x*x+y*y
 if(!length)return false
 const u=((player[0]-src[0])*x+(player[1]-src[1])*y)/length
 return u>0&&u<1-1e-8&&spanOf(player,owner)>16.5&&spanOf(player,between(src,owner,u))<=16.5
}
// The first leg ends at the middle of the line, after the pickup.
// The live tether endpoints and towers both use the same positions.
const loopRoutes=[]
function loopTransfer(s,f){
 const snap=baseTransfer(s,f)
 const at=u=>timeMap('loop',s+u)
 const stages=[0,.22,.67]
 if(!loopRoutes[s])loopRoutes[s]=stages.slice(0,2).map((start,n)=>{
  const end=stages[n+1],paths=all.map(()=>[])
  for(let ix=0;ix<=160;ix++){
   const pose=baseTransfer(s,start+(end-start)*ix/160)
   pose.P.forEach((p,i)=>paths[i].push(p))
  }
  return paths
 })
 if(f>=.67)return snap
 const n=f<.22?0:1
 snap.P=loopRoutes[s][n].map((path,i)=>{
  const length=path.reduce((d,p,j)=>d+(j?spanOf(path[j-1],p):0),0)
  let start=at(stages[n]),end=at(stages[n+1])
  if(!n&&snap.receivers.includes(i))start=Math.max(start,end-length/(unit*runSpeed))
  if(!s&&n)start=snap.receivers.includes(i)?Math.max(at(.268),end-length/(unit*runSpeed)):at(.268)
  return travel(path,at(f)-start,end-start)
 })
 // The first pair already stands in front of the stack when the
 // lines spawn. Subsequent pairs enter from opposite sides.
 if(f<.22&&snap.owners.length){
  snap.owners=snap.owners.map((old,j)=>{
   const next=snap.receivers[j]
   return interceptsLine(O,snap.P[old],snap.P[next])?next:old
  })
 }
 return snap
}


function baseTransfer(s,f){
 const original=s?carrier(s-1):loopPairs[1],receivers=carrier(s)
 const start=loopPosition(s-1).P,{P:finish,towers}=loopPosition(s)
 const grips=original.map(i=>pt(angleOf(start[i]),6.8*unit))
 const P=all.map(i=>{
  const j=receivers.indexOf(i)
  if(j>=0){
   if(f<.22)return between(start[i],grips[j],ramp(f,s?.035:0,.22))
   const a=turnTo(angleOf(grips[j]),angleOf(finish[i]),ramp(f,.28,.51))
   return pt(a,(6.8+12.2*ramp(f,.486,.67))*unit)
  }
  // Only the opening stack waits. Move off spent towers as the next pair
  // intercepts. Retract each live tether on its own bearing until handoff.
  const leave=s?0:.28,heading=s?.22:.28
  if(f<leave)return start[i]
  const t=ramp(f,heading,.525),r=Math.max(9*unit,Math.hypot(...start[i]))
  const a=turnTo(angleOf(start[i]),angleOf(finish[i]),t)
  const mid=Math.min(r,9.45*unit)
  const pre=Math.hypot(...start[i])
  return pt(a,pre+(mid-pre)*ramp(f,leave,s?(original.includes(i)?.285:.19):.415)+(Math.hypot(...finish[i])-mid)*ramp(f,.49,.67))
 })
 return {P,towers,grips,owners:(!s&&f<.17||s===3&&f>=.925)?[]:f<.22?original:receivers,receivers}
}

// One beat is one bait interval. Each committed snapshot keeps its original
// coordinates, including while the next set is being baited.
// Coordinates stay in the arena's 20-yalm reference frame. Every ground run
// consumes actual distance. A short run can finish before the mechanic resolves.
const runSpeed=6
const spanOf=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function travel(path,seconds,window=Infinity){
 let length=0
 for(let n=1;n<path.length;n++)length+=spanOf(path[n-1],path[n])
 if(seconds<=0)return path[0]
 let distance=seconds*Math.max(unit*runSpeed,length/window)
 if(distance>=length-1e-7)return path.at(-1)
 for(let n=1;n<path.length;n++){
  const gap=spanOf(path[n-1],path[n])
  if(distance<gap)return between(path[n-1],path[n],distance/gap)
  distance-=gap
 }
 return path.at(-1)
}
const walk=(p,q,now,start,end=Infinity)=>travel([p,q],now-start,end-start)

// One pull. Status, sign, partner and destination all reference the same role.
// Keep role order independent of the priority line or the order of the markers.
// The colours are mixed along the line, so that each kind has to be counted.
const armDeal=[
 [2,3425,'a1','西'],[1,3425,'a2','西南'],[5,3425,'a3','東南'],[3,3425,'a4','東'],
 [4,3426,'b1','西北'],[7,3426,'b2','東北'],[0,0,'s1','西北'],[6,0,'s2','東北']
].map(([i,effect,key,note])=>Object.freeze({i,effect,key,note}))
const armStart=9.3,armMark=10.06,armMove=11.15,sniperHit=28.4
const armSignAt=i=>armMark+[.27,.14,.04,.37,.46,0,.17,.32][i]
function armsFrame(now,k){
 // Example with the first fists at NE, S and NW. Stay beyond the
 // 12–18 band on both third pulses. Step in only after its resolution.
 const radius=19.48-3.0*(ramp(now,18.52,19.02)-ramp(now,20.53,21.03))
 // Moogle assigns signs in place, without forming the priority line.
 // Each white circle and its unmarked partner stand shoulder to shoulder.
 const bearings=[-18,-142,-98,98,-10,142,10,18]
 const finish=[-55,-163,-77,77,-43,163,43,55]
 const crowd=[[-67,-33],[-33,47],[-86,29],[82,32],[-17,-52],[22,54],[30,-39],[79,-14]]
 return bearings.map((a,i)=>{
  const dest=pt(a,radius*unit)
  if(now>=26.68){
   const end=pt(finish[i],16.83*unit)
   return walk(dest,end,now,26.68,28.64)
  }
  if(k===1)return walk(crowd[i],dest,now,armMove)
  // No two of these lines cross, so everyone leaves together and straight.
  return walk([(high.indexOf(i)-3.5)*40,-16],dest,now,10.51)
 })
}

// Six stationary emitters. The arrow and every pulse use the same signed
// rotation in field coordinates (positive = clockwise).
// Eye-north drawing positions from Lily 25-27, Moogle 02:45, 05:24,
// 07:15 and Kinda Awk 01, 03, 04. Only blue pairs differ in length.
// The shield, monitor and shared hit each start a separate seven-second mark.
// Use the latest expiry, not the expiry on the player closing the tether.
const deltaShield=68.5,deltaMonitor=73.6,deltaShare=74,deltaMarkDuration=7
const deltaWorldStart=worldStart.dworld,deltaVulnDuration=5
const deltaMagicClear=deltaMonitor+deltaVulnDuration
const deltaClear=Math.max(deltaMagicClear,deltaShare+deltaMarkDuration)
const deltaWorldClear=deltaWorldStart+2+deltaVulnDuration
// Every debuff here counts down in seconds, as in the game. Logs: the marks last
// seven, the vulnerability five and the patch one. The sheets leave it out.
function deltaEffects(pic,mini=false){
 const {mechanic:id,now,k,v}=pic
 const effects=all.map(()=>[])
 const timed=(tile,end)=>{
  const left=Math.max(1,Math.ceil(end-now-1e-6))
  return mini?tile:{...tile,left,label:tile.label+'　剩 '+left+' 秒'}
 }
 const active=(start,duration)=>now>=start-1e-6&&now<start+duration-1e-6
 const cuts=id==='delta'?[61.2,64.9]:[deltaFirst(k),deltaSecond(k)]
 const cut=cuts.find(t=>active(t,patchDuration))
 if(cut)for(const row of effects)for(const n of [2530,3516])row.push(timed(statusTile(n,2),cut+patchDuration))
 if(id==='dworld'){
  for(const i of all){
   const from=i===2?deltaShield:i>=4?deltaMonitor:deltaShare
   if(active(from,deltaMarkDuration))effects[i].push(timed(statusTile(2534),from+deltaMarkDuration))
   if(i>=4&&active(deltaMonitor,deltaVulnDuration))effects[i].push(timed(statusTile(2941),deltaMagicClear))
  }
  // Freeze each pair at its own impact. Players move in after the last jump.
  for(let n=0;n<3;n++){
   const at=deltaWorldStart+n
   if(pic.passing||!active(at,deltaVulnDuration))continue
   const P=n?fightScripts.dworld.at(at,k,v).P:null
   for(const i of [0,1]){
    const target=n?worldHops(P,i,!!i)[n]:i
    effects[target].push(timed(statusTile(2941),at+deltaVulnDuration))
   }
  }
 }
 return effects
}
// Local positions after the final jump. Lily's reference returns to the
// two sides of the ring. Moogle's recording holds both slightly south.
// Elemental specifies the debuff timer only. Keep the example's midpoint.
const deltaWait=[
 [[0,-6.6],[-3.6,6.3],[-1.2,6.1],[1,19.3],[6.75,1.15],[-6.75,0],[1,4.8],[1.6,7.4]],
 [[-1.25,1.35],[.5,1],[1,3.75],[-1.1,3.7],[-8,2.2],[8.4,4.7],[2.1,4.6],[-2.25,2.55]]
]
// Near tethers break at the same range as in Hello World, not on contact.
const deltaHold=11
function deltaSecond(k){
 const gap=k===2?deltaHold:spanOf(deltaWait[k][4],deltaWait[k][5])
 return deltaWorldClear+(gap-hwRange)/(2*runSpeed)
}
const deltaFirst=k=>deltaClear+(2*Math.abs(deltaAnchor(k)[1])/unit-hwRange)/runSpeed
// 3 is the west-side intercardinal. The holders wait through the monitor hit.
function deltaAnchor(k){
 return k===0?[8*unit,16*unit]:wayCoords(marks.find(m=>m[0]==='3'))
}
function deltaPunch(k,now){
 const [outer,inner,tall,short,localIn,localOut,stretch,blueX,greenX]=[
  [13.3,5.8,9.25,4,5.9,12.85,9.25,9.2,9.2],
  [13,9.1,6.8,3,6,12,9.7,9.65,9.2],
  [14.6,8.6,8.45,4.2,7.7,13.9,8.45,14.6,13.9]
 ][k]
 const side=(x,y)=>[x*unit*(k===1?-1:1),y*unit]
 return all.map(i=>{
  const down=i%2?1:-1,blue=i<4
  const swap=blue&&(k===1?i<2:i>=2)
  const long=blue&&(k===2?i<2:i>=2)
  const x=blue?-(i<2?outer:inner):i<6?localIn:localOut
  const y=down*(blue?long?tall:short:stretch)
  const start=side(x,y)
  const aligned=side(blue?-blueX:greenX,blue?(swap?-y:y):down*(k===2?stretch:9.2))
  if(now<61.2){
   if(!swap)return walk(start,aligned,now,55.15)
   return travel([start,side(x,-y),aligned],now-54.05)
  }
  return long?walk(aligned,side(-blueX,Math.sign(aligned[1])*short),now,61.24):aligned
 })
}
// A coloured fist appears behind each player and stays there. Logs: its recorded spot
// is the player's own at 53 s, and it has not moved when the fists go off at 66.
// The north half faces south and the south half north, so every fist lands on the
// outer end of its line, clear of the party.
const fistSpawn=53.2,fistHit=66.4,fistYellow=[1,0,1,0,0,1,1,0]
const fistFace=i=>i%2?0:180
const fistHome=(k,i)=>offset(deltaPunch(k,fistSpawn)[i],...pt(fistFace(i)+180,3*unit))
function fistArt(yellow,scale=1){
 const [skin,shade,edge]=yellow?['#ffcf4a','#b97a12','#fff0b8']:['#4f9bff','#1c4fb0','#d3e8ff']
 return '<g transform="scale('+scale+')" stroke="#071325" stroke-width="1.8" stroke-linejoin="round">'+
  '<path d="M-6 6 H6 L8 14 H-8 Z" fill="#8493ab"/>'+
  '<path d="M-10 -5 Q-10 -9 -6 -9 H6 Q10 -9 10 -5 V4 Q10 8 6 8 H-6 Q-10 8 -10 4 Z" fill="'+skin+'"/>'+
  seq(4).map(n=>'<rect x="'+(-10+5*n)+'" y="-13" width="5" height="9" rx="2.3" fill="'+skin+'"/>').join('')+
  '<path d="M-10 0 H1 Q5 0 5 3.2 Q5 6 1 6 H-6" fill="'+shade+'"/>'+
  '<path d="M-7 -10.5 V-8 M-2 -10.5 V-8 M3 -10.5 V-8 M8 -10.5 V-8" stroke="'+edge+'" stroke-width="1.5" stroke-linecap="round"/></g>'
}
// Until the fists strike, a thin line in the same colour leads from one its player has left.
function deltaFists(k,now,P,targets){
 if(now<fistSpawn-1e-6||now>=fistHit)return ''
 const pop=ramp(now,fistSpawn,fistSpawn+.25),fly=ramp(now,fistHit-.38,fistHit)
 return all.map(i=>{
  const home=fistHome(k,i),p=between(home,targets[i],fly),yellow=fistYellow[i]
  const turn=fly?angleOf(offset(targets[i],-home[0],-home[1])):fistFace(i)
  return '<g data-fist="'+(yellow?'yellow':'blue')+'" data-fist-owner="'+i+'"><title>'+roles[i]+' 的'+(yellow?'黃':'藍')+'色拳頭</title>'+g(p,fistArt(yellow,.55+.45*pop),turn)+'</g>'
 }).join('')
}
// Nobody runs sideways. Each player looks where they run from the centre, and
// turns to the side the fist needs once in place.
function deltaTurned(k,i,now){
 const there=timeMap('delta',0)+spanOf(O,deltaPunch(k,fistSpawn)[i])/(unit*runSpeed)
 return ramp(now,there,there+.35)
}
const deltaHeading=(k,i,now)=>turnTo(angleOf(deltaPunch(k,fistSpawn)[i]),fistFace(i),deltaTurned(k,i,now))
// Shown from the start of Delta until the colours are swapped. It is the arrow
// the small monitors turn with, and their pointed one on the diagonal run, where
// the wide one is hard to read.
function deltaFacing(P,now,k){
 const show=1-ramp(now,53.75,54.05)
 return show?'<g data-player-facing="1" opacity="'+show.toFixed(3)+'">'+all.map(i=>
  frontMark(P[i],deltaHeading(k,i,now),17,35-6*deltaTurned(k,i,now))).join('')+'</g>':''
}
function deltaHand(pos,dir,now){
 const c=dir>0?'#ffac53':'#54f1fc',label=dir>0?'順時針':'逆時針'
 const spin=(now-58.4)*110*dir
 const arrow='<path d="M-12 0 A12 12 0 1 1 9 8" fill="none" stroke="'+c+'" stroke-width="3.3" stroke-linecap="round"/><path d="M3 12 L8 1 L15 10 Z" fill="'+c+'"/>'
 return g(pos,'<g data-rotation="'+dir+'" aria-label="'+label+'"><title>'+label+'</title>'+
  circle(O,18,'#0a1426',2,'#081523',.96)+g(O,'<g transform="scale('+dir+' 1)">'+arrow+'</g>',spin)+
  txt(O,dir>0?'順':'逆',c,12)+'</g>')
}

const pantoTeams=[[1,0,6,2],[3,5,7,4]]
// A single opposing pair is visible. The first is displayed for four
// seconds. Each later pair is visible only after the previous one fires.
const pantoFirst=71.3,pantoTurn=75.3
const pantoStage=now=>now<pantoFirst-1e-6?0:now<pantoTurn-1e-6?1:2
// Two logs agree: a batch of puddles appears 0.45 s before each fan and goes off
// 2.98 s later, 0.53 s after the next fan.
const pantoLock=n=>80.85+2*n
const pantoBurst=2.98
const pantoLast=8
// Two ways to use Sprint, shown on one pair each. D1 and D2 sprint before they
// leave. H1 and D4 stay in the stack and cast until their last puddle there
// appears, then make one dash towards the usual missile spot.
const pantoRunner={4:'early',5:'early',2:'late',7:'late'}
let pantoRuns=true
const pantoRun=i=>pantoRuns?pantoRunner[i]:undefined
const pantoMissile=i=>81.3+6*pantoTeams.find(team=>team.includes(i)).indexOf(i)
const sprintPace=1.3,sprintTime=10
function sprintOn(pic,i){
 const run=pic.mechanic==='panto'&&pantoRun(i)
 if(!run)return false
 const age=pic.now-pantoMissile(i)+(run==='early'?4.5:2.43)
 return age>=0&&age<sprintTime
}
// Sprint sits on the lower-right corner, apart from the row of duty statuses.
const sprintMark=()=>'<g data-sprint="true"><title>疾跑</title>'+sprite('reference/210101.png',9.25,-.5,statusWidth,statusWidth*4/3)+'</g>'
// When the next owner parts from the stack, and when they reach their next stop.
const pantoLeave=i=>{
 const hit=pantoMissile(i)
 return pantoRun(i)==='late'?[hit-2.43,hit]:[hit-4.36,hit-2.49]
}
function pantoCones(now,v,spin){
 if(!pantoStage(now))return ''
 const t=now-pantoTurn,n=Math.floor((t+1e-6)/2)+1
 const axis=i=>fanAxes[v]+spin*i*30
 const band=(i,colour,opacity,attr)=>{
  const path=[0,180].map(a=>sector(axis(i)+a,60,205,colour).replace('fill-opacity=".19"','fill-opacity="'+opacity+'"')).join('')
  return '<g data-'+attr+'="'+i+'">'+path+'</g>'
 }
 let out=''
 const next=Math.max(0,n),impact=pantoTurn+2*next
 if(next<=13&&now<impact-.24){
  const fade=1-ramp(now,impact-.47,impact-.24)
  out+='<g opacity="'+fade+'">'+band(next,'#ffaf34',.34,'fan')+'</g>'
 }
 const prev=n-1,age=t-2*prev
 if(prev>=0&&prev<=13&&age<1.25){
  const alpha=1-ramp(age,.24,1.25)
  out+='<g opacity="'+alpha+'">'+band(prev,'#9addff',.35,'fan-hit')+'</g>'
 }
 return out
}
// Fresh numbers at cast completion. No team, safe axis or spin is
// implied by the waiting positions. All variants have the same entrance.
const pantoHome=[[-6,-59],[8,54],[-59,-7],[59,7],[-34,35],[42,-36],[-46,-47],[62,38]]
function pantoPositions(now,k,v,spin){
 const initial=fanSafe(v,k)
 const P=[]
 pantoTeams.forEach((team,j)=>{
  const north=initial+180*j
  const place=(a,r)=>pt(north+spin*a,r*unit)
  const start=l=>pt(north,(l?8:4.35)*unit)
  // At impact n=0 the resolving cone leaves [30,150]. Use 6° of
  // clearance on both sides. For the next step both edges turn together.
  const edge=(n,front)=>place(30*n+(front?144:36),front?11.45:11.65)
  const back=n=>edge(n,false),lead=n=>edge(n,true)
  const beat=Math.max(-2,Math.min(10,Math.floor((now-79.3)/2+1e-7)))
  const tick=79.3+beat*2
  // The stack steps on as soon as its puddles appear. The front has to wait
  // for the fan ahead to go off.
  const step=b=>b<0?79.4+2*b:pantoLock(b-1)+.1
  let stride=-2
  while(stride<10&&now>=step(stride+1)-1e-7)stride++
  const rear=now<pantoTurn?null:walk(stride===-2?start(1):back(stride-1),back(stride),now,step(stride))
  team.forEach((i,l)=>{
   if(now<pantoTurn){
    // Read the numbers without preselecting clockwise or counterclockwise.
    P[i]=walk(pantoHome[i],start(l),now,pantoFirst)
    return
   }
   const n=3*l,hit=81.3+2*n,age=now-hit
   let p=rear
   const run=pantoRun(i)
   // Nothing follows the fourth missile: straight back to the middle, in the
   // centre of the opening the last fan leaves.
   const middle=place(30*n+120,4.6)
   if(run){
    // Radius 5.3 keeps the second puddle, radius 5, off the far side of the boss.
    const near=place(30*n+32,5.3)
    // The casters stand 1.9 yalms inside the stack, which shows both tiles.
    // By the missile a sprint covers 18.9 of the 19.8 yalms to the usual spot.
    const lean=p=>p.map(z=>z*(1-1.9/11.65*ramp(now,hit-8.35,hit-7.35)))
    const wait=place(30*n+6,9.75),line=spanOf(wait,lead(n))
    const front=run==='early'?lead(n):between(wait,lead(n),18.9*unit/line)
    // The ring is 12 yalms, so melee at 14.6 can still attack.
    const out=place(30*n+98,14.6)
    const dash=(path,since)=>travel(path,(now-since)*sprintPace)
    const [off]=pantoLeave(i)
    if(age>.02&&l===3)p=dash([front,middle],hit+.02)
    else if(age>.02&&age<2.65)p=now<hit+1.6?dash([front,out],hit+.02):dash([out,back(n+2)],hit+1.6)
    else if(run==='late'){if(age<=.02)p=now<off?lean(rear):dash([wait,front],off)}
    else if(age<=.02&&now>=off)p=now<pantoLock(n-1)+.02?dash([back(n-2),back(n-1),near],off):dash([near,front],pantoLock(n-1)+.02)
    P[i]=p
    return
   }
   if(l===0&&age<=.1){
    p=walk(beat===-2?start(0):lead(beat-1),lead(beat),now,beat===-2?tick:tick+.10)
   }else if(l>0&&age<=.1&&now>=pantoLock(n-2)+.09){
    // First bait with the rear group, second on the inside, then take
    // the next opening at the front without crossing the previous puddle.
    const inner=place(30*n+60,2.5)
    p=now<pantoLock(n-1)+.09
     ?walk(back(n-2),inner,now,pantoLock(n-2)+.09,pantoLock(n-1)-.04)
     :walk(inner,lead(n),now,pantoLock(n-1)+.09,pantoLock(n)-.04)
   }else if(age>.1&&l===3){
    p=travel([lead(n),middle],age-.10)
   }else if(age>.1&&age<3.65){
    const out=place(30*n+140,17.55)
    const turn=place(30*n+121,16.4)
    p=age<1.21?walk(lead(n),out,age,.10):travel([out,turn,back(n+2)],age-1.21,2.42)
   }
   P[i]=p
  })
 })
 return P
}
// Logs: every missile is on its owner from 69.27, for 12, 18, 24 or 30 seconds.
// Show it only on the pair about to leave, for its last eight seconds.
function missileLeft(pic,i){
 if(pic.mechanic!=='panto')return 0
 const round=pantoTeams.find(team=>team.includes(i)).indexOf(i),hit=81.3+6*round
 const from=round?hit-8:69.27
 return pic.now>=from-1e-6&&pic.now<hit-1e-6?hit-pic.now:0
}
function pantoFrame(s,f,k,v,spin){
 const now=timeMap('panto',s+f),stage=pantoStage(now)
 const time=(now-81.3)/2,round=Math.round(time/3)
 const hit=round>=0&&round<=3&&time>=3*round-1e-6&&time<3*round+.14
 const P=pantoPositions(now,k,v,spin)
 const drops=[]
 for(let m=-1;m<=pantoLast;m++){
  const lock=pantoLock(m),age=now-lock
  if(age< -1e-6||age>=pantoBurst+.82)continue
  const pts=pantoPositions(lock,k,v,spin)
  drops.push({n:m,pts,lock,burst:age>=pantoBurst-1e-6,age,visible:age<2.66})
 }
 const flame=Math.max(-3,Math.min(10,Math.ceil(time-1e-7)))
 const initial=fanSafe(v,k)
 return {P,drops,hit,round,stage,flame:stage<2?fanAxes[v]:initial+spin*flame*30,time}
}
let rotation=1

function kyriosTime(s,f){
 const t=timeMap("kyrios",s+f)-108
 const hits=[0,2.1,4.1,6.2,8.3]
 return {pulse:hits.findIndex(x=>t>=x-.001&&t<x+.42)+1,beam:s===1?t>=-.001&&t<.48:t>=8.799&&t<9.35}
}
// One simultaneous P2 hit per boss. P5 always has one cast and a follow-up.
// No guide rules on which tank takes M. MT does unless the reader's own setting
// gives him to ST, 1. The other six keep their boss either way.
let maleChoice=0
const maleTank=()=>maleChoice
const firewallTeams=()=>[[maleTank(),2,4,6],[1-maleTank(),3,5,7]]
const firewallNote=()=>roles[maleTank()]+' 打 M，'+roles[1-maleTank()]+' 打 F。'
const firewallBoss=()=>[[-3*unit,0],[3*unit,0]]
const solarHits={fire:[14.5],ray:[23.6,26.8],dworld:[105.2,108.5],sworld:[194.3,197.4],olast:[276.8,279.9]}
// Indices into tankNames. A null slot means two mitigated hits on separate tanks.
// The beetle of Run: Dynamis Delta holds this one spot until it has fired.
const deltaBeetle=[-171,0]
const rayIds=['ray','dworld','sworld','olast'],rayWhen=['Δ 前','Σ 前','Ω 前','盲信前']
const invuln=['死鬥','神聖領域','行屍走肉','超火流星']
const jobShort=['戰','騎','暗','槍']
// Keys use job IDs in ascending order. Only an explicit choice of a pair
// of invuln rounds overrides the first documented example for those jobs.
// A swap starts on the current enmity holder. The next tank takes the second hit.
const rayOptions={
 '01':['13','12'], '02':['23','12'], '03':['23','13','12'],
 '12':['12','13'], '13':['12'], '23':['23','12']
}
const pairCode=jobs=>[...jobs].sort().join('')
const rayChoices=(jobs=jobPair)=>rayOptions[pairCode(jobs)]
let chosenRounds=''
const rayChoice=(jobs=jobPair,choice=chosenRounds)=>rayChoices(jobs).includes(choice)?choice:rayChoices(jobs)[0]
const rayTimingLabel=code=>'第 '+code[0]+'、'+code[1]+' 組'
const rayAtStep=(id,i)=>id==='ray'||(id==='dworld'||id==='sworld')&&i===4||id==='olast'&&i===2
function rayPlan(jobs=jobPair,choice=chosenRounds){
 const [first,second]=[1,3,2,0].filter(i=>jobs.includes(i))
 const [one,two]=rayChoice(jobs,choice)
 const plan=[null,null,null,null]
 plan[one-1]=first
 plan[two-1]=second
 return plan
}
function solarRounds(jobs=jobPair,choice=chosenRounds){
 const plan=rayPlan(jobs,choice)
 let owner=plan[0]!==null?jobs.indexOf(plan[0]):1-jobs.indexOf(plan[1])
 return plan.map((job,n)=>{
  const swap=job===null,previous=owner
  const first=swap?owner:jobs.indexOf(job),second=swap?1-first:first
  owner=second
  const skill=swap?'減傷換坦':invuln[job]
  const handoff=plan[n+1]!=null&&jobs.indexOf(plan[n+1])!==owner?1-owner:-1
  return {n,previous,first,second,job,skill,swap,handoff,prepare:previous!==first,
    label:swap?roles[first]+' → '+roles[second]+' 換坦':roles[first]+' '+skill,
    summary:swap?'換坦':roles[first]+' 無敵'}
 })
}
const solarRound=id=>solarRounds()[rayIds.indexOf(id)]
const solarSlots=id=>{
 const {first,swap}=solarRound(id)
 const rear=[0,67]
 return all.map(i=>swap&&i<2?[i?71:-71,-98]:!swap&&i===first?[0,-82]:rear)
}
function solarAdvice(id){
 const {previous,first,second,skill,swap,prepare,handoff}=solarRound(id)
 const a=roles[first],b=roles[second]
 const pre=prepare?'本組讀條前，'+roles[previous]+' 已把一仇交給 '+a+'。':a+' 以一仇起手。'
 const post=handoff<0?'':id==='dworld'&&pairCode(jobPair)==='03'?'本例絕槍戰士再接兩次普攻，戰士才挑釁接回。':'兩擊結束後、下一組讀條前，由 '+roles[handoff]+' 挑釁接手。'
 return pre+(swap?b+' 在讀條中挑釁，'+a+' 退避。兩坦分開開減傷，'+a+' 接第一擊，約 3 秒後 '+b+' 接第二擊。':a+' 在正北用'+skill+'覆蓋兩擊。'+roles[1-first]+' 留在王背後和人群一起，兩擊之間不挑釁。')+post
}
const raySummary=(jobs=jobPair,choice=chosenRounds)=>solarRounds(jobs,choice).map(r=>r.swap?'換坦':jobShort[r.job]+'無敵').join(' → ')
function rayNote(){
 const code=pairCode(jobPair)+rayChoice()
 if(['0113','1312'].includes(code))return '無敵輪次有排軸資料，換坦時的先後為示例。'
 if(['0223','0323','1212','1213','2323'].includes(code))return '依實戰紀錄示範。換坦組在讀條中挑釁，無敵組由同一人吃完兩擊。'
 return '依職業冷卻與公開排軸示範。換坦時的先後為示例。'
}
function solarAt(id,now,k=0){
 const times=solarHits[id]
 if(!times)return null
 const simultaneous=id==='fire'
 for(const [index,impact] of times.entries()){
  const start=index?times[0]+.56:impact-5
  const hold=simultaneous?.99:index?.66:.56
  if(now<start-1e-6||now>=impact+hold-1e-6)continue
  const hit=now>=impact-1e-6
  const round=simultaneous?{}:solarRound(id)
  return {...round,index,simultaneous,hit,targets:simultaneous?[0,1]:[index?round.second:round.first],impact,start,progress:index?1:ramp(now,start,impact),
          casting:!index&&!hit,provoke:!!round.swap&&!index&&!hit&&now>=start+1.5-1e-6,
          age:ramp(now,impact,impact+hold),name:simultaneous?'太陽射線':index?'太陽射線・第二擊':'太陽射線・第一擊'}
 }
 return null
}

function solarDiagram(id,now,P,k){
 const q=solarAt(id,now,k)
 if(!q||id==='fire'&&q.hit)return ''
 const {hit,targets,index,age,progress,name}=q
 const throb=.5+.5*Math.cos(22*progress)
 let burst=''
 for(const i of targets){
  const p=P[i],radius=5*unit
  let fx=''
  if(!hit){
   if(!index){
    fx+=circle(O,radius,'#ff384a',3,'#ff1828',1,'fill-opacity=".24"')
    fx+=circle(O,radius-3,'#ff9293',1,'none',.76)
    fx+=circle(O,radius*(.8+.16*throb),'#ff4857',3.3,'none',.65)
    const y=-38-throb*3
    fx+=g([0,y],'<path d="M-12 -18L0 -9L12 -18V-9L0 1L-12 -9Z M-12 -6L0 3L12 -6V2L0 13L-12 2Z" fill="#fff1d4" stroke="#ff233e" stroke-width="2.5" stroke-linejoin="round"/>')
   }
  }else{
   fx+=circle(O,radius,'#ff634c',3.2,'#ff2727',1,'fill-opacity="'+(.32+.38*(1-age))+'"')
   fx+=circle(O,radius-3,'#ffe3bf',2.2)
   for(const ratio of [0,.35,.7]){
    const r=radius*(.4+.59*((age*1.6+ratio)%1))
    fx+=circle(O,r,'#fff7db',3.2,'#ff8251',.74*(1-age*.8),'fill-opacity=".25"')
   }
   fx+=seq(12).map(j=>line(pt(30*j,22),pt(30*j,radius-3),'#fff5e4',2.8,(1-age)*.85)).join('')
  }
  burst+=`<g data-solar-target="${i}" data-solar-phase="${hit?'hit':index?'next':'cast'}"><title>${roles[i]}　${name}</title>${g(p,fx)}</g>`
 }
 if(q.casting)return burst
 const text=hit?roles[targets[0]]+' ・ '+(index?'第二擊':'第一擊'):'追加攻擊 → '+roles[targets[0]]
 return burst+tag([0,-173],text,hit?'#ffe6be':'#fff6f0')
}

// All movement keys are polar coordinates in yalms, before the arena transform.
// The four orientations and pair members form one worked example, shared by all guides.
const hwTimes=[65.4,86.4,107.5,128.8],hwTurns=[0,180,90,90]
// A half turn swaps the two tower colours. Each pair then stays on its own side,
// so big circle and stack run towards each other and pass, one outside the other.
// A quarter turn sends everyone the same way round.
const hwLegs=hwTurns.reduce((legs,turn)=>{
 const last=legs.at(-1)||{axis:[0,0],side:1},half=turn===180
 legs.push({axis:last.axis.map((a,j)=>a+turn*(half&&(j?1:-1)*last.side<0?-1:1)),side:half?-last.side:last.side})
 return legs
},[])
const hwJobs=['大圈','分攤','近線','遠線']
const hwPairs=n=>hwJobs.map(name=>{
 const i=hwCycle.findIndex(row=>row[n]===name)
 return [2*i,2*i+1]
})
// Example runs calibrated against the two hits in each round of Moogle P3.
// The 23/44/65/86 second timers are fixed. Route departures are illustrative.
// Measure actual separation along each path, never use an arrival as a break.
const hwRange=9,hwFirstCheck=.13,hwPatchDelay=.09,patchDuration=.96
const hwDeparture=[1.25,1.6,1.12,1.6],hwReturn=[3.5,3.34,3.94]
const hwRound=t=>hwTimes.reduce((j,T,i)=>t>=T-10-1e-6?i:j,0)
const hwPickup=n=>hwTimes[n]+hwDeparture[n]+.5
function hwPlan(n){
 const tower=hwTimes[n],last=n===3,active=41.3+23+21*n
 const expiry=(n?hwPickup(n-1):44.3)+27
 // T is the big circle / stack hit. The tower effect follows it.
 const towerStatus=tower+.53,clear=tower+patchDuration
 return {tower,towerStatus,last,expiry,active,clear,appear:tower-10,contact:last?Infinity:hwPickup(n),
  leave:Math.max(clear,tower+hwDeparture[n])}
}
const hwSchedules=new Map()
function hwEvents(n,k=0){
 const key=4*k+n
 if(hwSchedules.has(key))return hwSchedules.get(key)
 const plan=hwPlan(n),paths=hwPaths(k)
 const events=hwPairs(n).slice(2).map((ids,index)=>{
  const kind=index?'remote':'local'
  const ends=t=>ids.map(i=>hwPosition(paths[i],t).p)
  const crossed=t=>{
   const [a,b]=ends(t),d=spanOf(a,b)/unit
   return index?d>hwRange:d<hwRange
  }
  const from=plan.active+hwFirstCheck
  let at=from
  if(!crossed(from)){
   let lo=from
   while(at<plan.active+10&&!crossed(at)){lo=at;at+=1/30}
   if(!crossed(at))throw Error('Unresolved Hello World '+kind+' '+n)
   for(let i=0;i<20;i++){
    const mid=(lo+at)/2
    if(crossed(mid))at=mid
    else lo=mid
   }
  }
  const hit=at+hwPatchDelay
  return {kind,ids,at,ends:ends(at),hit,clear:hit+patchDuration}
 })
 const [local,remote]=events
 const [goLocal,goFar]=paths.go[n]
 const schedule={...plan,goLocal,goFar,go:Math.min(goLocal,goFar),events,local,remote,near:local.at,far:remote.at}
 hwSchedules.set(key,schedule)
 return schedule
}
function hwWindow(e,t){
 if(t>=e.tower-1e-6&&t<e.clear-1e-6)return 'tower'
 return e.events.find(x=>t>=x.hit-1e-6&&t<x.clear-1e-6)?.kind
}
// Detach at the measured endpoints. The broken ends recoil away from the
// middle and the sparks originate on the two players, never a new ground AoE.
function hwBreakArt(ev,t){
 const age=t-ev.at
 if(age<-.000001||age>=.74)return ''
 const u=ramp(age,0,.74),snap=ramp(age,0,.24),fade=(1-u*u)
 const remote=ev.kind==='remote',colours=remote?['#5cb4ff','#bcf5ff']:['#ff6b6b','#50ffac']
 let art=''
 for(let i=0;i<2;i++){
  const p=ev.ends[i],q=ev.ends[1-i]
  if(snap<1){
   const tail=between(p,q,.31*(1-snap))
   art+=line(p,tail,colours[i],7,.9)+line(p,tail,'#ffffff',2,.92)
  }
  const r=18+28*(1-(1-u)**3)
  for(let j=0;j<8;j++){
   const a=45*j+22.5+i*20,sz=(.85+.15*(j%2))
   art+=g(p,'<path d="M-2.6 '+(-r*sz)+' l2.6 '+(-13*(1-u)-2)+' 2.6 '+(13*(1-u)+2)+' -2.6 4Z" stroke="#e8fcff" stroke-width="1" fill="'+colours[(i+j)%2]+'"/>',a)
  }
 }
 return '<g data-patch-break="'+ev.kind+'" opacity="'+fade+'" pointer-events="none">'+art+'</g>'
}
// The cast spreads are independent of the debuff roll. Source examples:
// fuucdayo p3-2-1, Moogle P3 07:38, Elemental hello_world_0_1.
// Keep the angles signed so D1/D3 and D2/D4 use their respective sides.
// Where the line-up for the monitors stands. Lily's own sources only give the
// order; the video they follow lines up on the west side. Tuufless uses the middle.
const monitorLine=k=>k===2?0:-94
const hwStartAngles=k=>k===1?[0,90,-90,180,-135,135,-45,45]:[0,180,-90,90,-135,135,-45,45]
const hwTracks=new Map()
function hwPaths(k){
 if(hwTracks.has(k))return hwTracks.get(k)
 const paths=all.map(()=>[])
 // When each round's red-green and blue pairs leave the inner lanes.
 paths.go=[]
 const add=(id,t,a,r,lane='')=>{
  const path=paths[id]
  // Angles are deliberately unwrapped so paired runners keep their order across north.
  path.push({t,a,r,lane})
 }
 // Shared lanes: defamation outside, stack on the hitbox, tethers inside.
 const bigRing=15.6,shareRing=12.502
 for(let n=0;n<4;n++){
  const [big,share,local,far]=hwPairs(n)
  const {tower:T,appear:S,expiry:X,active,leave,contact,last}=hwPlan(n)
  const keyFor=j=>{
   const z=(j?1:-1)*hwLegs[n].side,axis=hwLegs[n].axis[j]
   return (pair,time,angle,r,lane)=>add(pair[j],time,axis+angle*z,r,lane)
  }
  const arrival=pair=>Math.max(...pair.map(id=>{
   const [x,y]=paths[id].slice(-2)
   return Math.min(y.t,x.t+hwRoute(x,y)/runSpeed)
  }))
  for(let j=0;j<2;j++){
   const key=keyFor(j)
   const a=big[j],b=share[j],c=local[j],d=far[j]
   if(!n){
    const opening=hwStartAngles(k),radius=10.8
    for(const i of [a,b,c,d]){
     add(i,41.3,opening[i],radius)
     add(i,42.5,opening[i],radius)
    }
    // Nobody knows the tower colours yet. Everyone keeps the direction of
    // the cast spread and only steps in or out to the lane of the debuff.
    add(a,44.4,opening[a],bigRing,'外')
    add(b,44.4,opening[b],shareRing,'環')
    add(c,44.4,opening[c],8.3,'內')
    add(d,44.4,opening[d],4.6,'內')
   }
   for(const id of [a,b,c,d]){
    const old=paths[id].at(-1)
    add(id,S,old.a,old.r)
   }
   // Approach along lanes. Only leave the inner lanes after the Nisi holders have settled.
   // Swing a little wider while the stack comes the other way.
   if(hwTurns[n]===180)key(big,S+2.7,105,17.2,'外')
   // From the south ST passes outside H2, leaving space between the Nisis.
   const southST=!n&&j===1&&k!==1
   if(southST)key(big,S+4.2,100,17.8,'外')
   key(big,southST?T-2.85:T-3.55,45,bigRing,'外')
   key(share,T-3.75,155,shareRing,'環')
   if(last){
    // Nobody can run into them this time. All four walk straight to the gap
    // between the two stacks and stay there, blue in front of red-green.
    key(local,T-3.35,173,12.87,'直')
    key(far,T-3.35,171.3,10.36,'直')
   }else{
    key(local,T-3.35,72.5,8.3,'內')
    key(far,T-3.35,150,4.6,'內')
   }
  }
  // Each pair goes once its own tower holders are nearly in place: red-green
  // after the big circles, blue after the stacks.
  // In the fourth round they need not wait for anybody.
  const [goLocal,goFar]=last?[S,S]:[[big,local],[share,far]].map(([holders,pair])=>
   Math.min(T-3.35,Math.max(arrival(holders)-.35,arrival(pair))))
  if(!last){
   for(const i of local)paths[i].at(-1).t=goLocal
   for(const i of far)paths[i].at(-1).t=goFar
  }
  paths.go.push([goLocal,goFar])
  for(let j=0;j<2;j++){
   const key=keyFor(j),a=big[j],b=share[j],c=local[j],d=far[j]
   // The fourth red-green pair is inside its break distance when it goes live.
   if(!last){
    key(far,goFar+.8,162,8.3,'內')
    key(far,goFar+1.59,168.5,12.502,'內')
    key(local,goLocal+1.51,72.5,14.7,'內')
   }
   for(const id of [a,b,c,d]){
    const p=paths[id].at(-1)
    add(id,T+.53,p.a,p.r)
   }
   if(!last){
    // In the marker example the big circle steps back to the nearest waymark.
    // Stack holders stand still. Each blue-tether receiver walks THROUGH the holder.
    const meet=13
    key(big,T+1.05,45,meet,'交')
    key(local,contact,45,meet,'交')
    key(local,contact+.12,45,meet,'交')
    key(far,leave,168.5,12.502)
    key(far,contact,155,12.502,'交')
    key(far,contact+1.35,118,12.502,'退')
    // Wait out the blue pair's two hits before closing the remaining gap.
    const inward=Math.max(T+hwReturn[n],contact+patchDuration+hwPatchDelay)
    key(local,inward,45,8.25,'退')
    // Straight towards each other, and stay there once the tether is gone.
    key(local,inward+1.2,36,7.3,'合')
    // Clear the old carriers' 5y bursts before changing lanes.
    key(big,X+.24,45,meet)
    key(share,X+.24,155,12.502)
    key(local,X+.24,36,7.3)
    key(far,X+.24,118,12.502)
    key(big,X+2.52,45,4.6,'內')
    key(share,X+1.54,155,8.3,'內')
    // Pass the big circle on the inside of its corner, not through it.
    key(local,X+.95,24,9.8,'外')
    key(local,X+2.48,23,bigRing,'外')
    key(far,X+1.28,118,shareRing,'環')
   }else{
    // No fourth-round Nisi transfer. Both blue players leave the stack
    // on the inside, maintaining the tether until the vulnerability clears.
    // Red-green follows them straight up, clear of the old hosts' explosion.
    key(local,T+2.12,167.5,7.2,'直')
    // The stack hosts back away, so that their old poison goes off well clear.
    key(share,T+2.12,152,15.5,'直')
    key(far,leave,163.9,4.57,'直')
    key(far,T+4.4,111,9.5,'直')
    for(const id of [a,b,c,d]){
     const pos=paths[id].at(-1)
     add(id,137,pos.a,pos.r)
    }
   }
  }
 }
 hwTracks.set(k,paths)
 return paths
}
const hwRoute=(x,y)=>Math.hypot((y.a-x.a)*Math.PI/180*Math.max(x.r,y.r),y.r-x.r)
function hwPosition(path,t){
 const i=path.findIndex(p=>p.t>=t-1e-7)
 if(i<=0){
  const {a,r}=path[i<0?path.length-1:0]
  return {a,r,p:pt(a,r*unit),lane:''}
 }
 const x=path[i-1],y=path[i]
 if(y.lane==='直'){
  const from=pt(x.a,x.r*unit),to=pt(y.a,y.r*unit),p=walk(from,to,t,x.t,y.t)
  return {a:angleOf(p),r:Math.hypot(...p)/unit,p,lane:y.lane}
 }
 const route=hwRoute(x,y)
 // The handoff is a planned meeting. Breaking the tether is independent.
 const u=route<1e-5?0:ramp(t,x.t,y.lane==='交'?y.t:Math.min(y.t,x.t+route/runSpeed))
 const a=x.a+(y.a-x.a)*u,r=x.r+(y.r-x.r)*u
 return {a,r,p:pt(a,r*unit),lane:y.lane}
}
function hwState(k,now){
 const n=hwRound(now)
 const e=hwEvents(n,k),pairs=hwPairs(n),axis=hwLegs[n].axis[1],paths=hwPaths(k)
 const xy=paths.map(path=>hwPosition(path,now))
 const P=xy.map(o=>o.p)
 if(now>137){
  for(const i of all)P[i]=walk(P[i],pt(i?180:0,6.3*unit),now,137)
 }
 const towers=[-45,45,-135,135].map(a=>pt(axis+a,14*unit))
 const colours=all.map(i=>{
  const idx=pairs.findIndex(pair=>pair.includes(i))
  if(idx<2&&now<e.expiry)return idx
  if(idx>=2&&now>=e.contact-1e-6)return idx-2
  return -1
 })
 return {...e,n,pairs,towers,paths,xy,P,colours}
}
// Rear Lasers. The angular offsets are clockwise from F or from the opposite
// radius. Mirror only after assigning the fixed/rotating hand baits.
let sigmaCross=0,sigmaOrigin=0
function sigmaJobs(k,v){
 const hands=k===1||k===0&&!v?['advance','back']:['back','advance']
 return hands.concat(k===2?['north','south','inner','centre','outside','second']:['chase','outside','centre','inner','next','last'])
}
// [seconds from the first shot, degrees, yalms]. Each player can leave
// the sweep independently. A plain F delays entry until after the cross.
const sigmaRoute={
 back:   [[-33.4,19.4],[-9.6,19.4],[[4.95,-37,18.8],[8.08,-37,18.8],[8.72,-45,18.8]]],
 advance:[[-23.4,16.5],[0,16.5],[[5.1,22,14.8],[6.45,45,18.8]]],
 chase:  [[-20.7,19.5],[9.6,19.5],[[5.46,33,14.1],[6.77,60,15.5],[8.03,84,18.8],[8.4,90,19]]],
 north:  [[-20.7,19.5],[9.6,19.5],[[4.5,0,19]]],
 outside:[[-21,19.25],[9.3,19.25],[[5.46,33,14.1],[6.77,60,15.5],[8.03,84,18.8],[8.4,90,19]]],
 inner:  [[-29,14.4],[10.6,15.3],[[5.2,22,12.6],[6.68,51,10.9],[7.99,74,10.6],[8.6,90,10]]],
 centre: [[-46,14.4],[-10.6,15.3],[[4.5,-19,12.5],[5.4,0,10]]],
 next:   [[-34,19.25],[0,19.25],[[4.6,-8,17],[5.92,8.7,19.25]]],
 last:   [[-47,19.25],[-9.3,19.25],[[4.9,-21,18.2],[5.96,-6,19.25]]],
 south:  [[-47,19.25],[-9.3,19.25],[[5.1,-15,18.6],[6.1,0,19]]],
 second: [[-34,19.25],[0,19.25],[[5.16,13,16.7],[6.78,45,17],[8.4,70,19]]]
}
function sigmaTrack(job,t,dir,cross){
 const [start,blade,exits]=sigmaRoute[job],base=['advance','back','chase','north'].includes(job)?0:180
 const route=cross?[[3.21,...start]]:[[.47,...start],[2.92,...blade],[3.21,...blade]]
 route.push(...exits)
 let [a,r]=start
 for(let j=1;j<route.length;j++){
  const [end,angle,radius]=route[j],u=ramp(t,route[j-1][0],end)
  if(cross&&j===1&&u<1)return between(pt(base+dir*a,r*unit),pt(base+dir*angle,radius*unit),u)
  a+=(angle-a)*u;r+=(radius-r)*u
  if(u<1)break
 }
 return pt(base+dir*a,r*unit)
}
const sigmaShot=now=>Math.max(0,Math.min(14,Math.floor((now-170.6+1e-6)/.6)+1))
function sigmaFrame(now,k,v,actual){
 const t=now-170.6,dir=v?1:-1,shot=sigmaShot(now),jobs=sigmaJobs(k,v)
 const source=t< -3?picture('stower',3,k,sigmaOrigin,1).P:null
 const P=jobs.map((job,j)=>{
  const pos=sigmaTrack(job,t,dir,sigmaCross)
  if(!source)return pos
  const start=source[actual[j]],mid=pt(angleOf(start),Math.hypot(...start)*.56)
  return travel([start,mid,pos],t+13.5,10.44)
 })
 let fx='',core=''
 if(t>=-12&&t<3.38)core+=tag([0,-10*unit],sigmaCross?'F 十字':'F 刀腳',gold)
 if(t>=3.38&&t<10.6)core+=boss([0,-221],'F',gold)
 if(t>=-3&&t<8.17){
  const elapsed=t-(shot-1)*.6
  fx+=g(O,rect(-6*unit,-220,12*unit,440,red,!shot?.12:elapsed<.27?.41:.17),dir*9*Math.max(0,shot-1))
 }
 if(t>=.86&&t<3.33){
  const band=(x,y,w,h)=>rect(x*unit,y*unit,w*unit,h*unit,gold,t<3.095?.14:.43)
  fx+=sigmaCross?band(-5,-21,10,42)+band(-21,-15,42,10):band(-21,-21,17,42)+band(4,-21,17,42)
 }
 if(t>=-12&&t<10.6){
  for(const i of [0,1]){
   const end=sigmaTrack(jobs[i],10,dir,sigmaCross),start=pt(end[0]>0?225:135,19*unit)
   core+=tag(start,'手',cyan)
   if(t>=8.84)fx+=g(start,rect(-3*unit,-432,6*unit,432,cyan,t<9.999?.14:.42),angleOf([end[0]-start[0],end[1]-start[1]]))
  }
 }
 return {P,fx,core}
}

// The sixth cast snapshots the last puddle at 129.9. Its explosion is
// three seconds later. Leave the snapshot, with the west lanes taking
// the inside of the still-live fifth and sixth circles.
// Face the boss from the party's final safe spot. MT goes left, ST right.
// Keep these bearings for the subsequent auto-attacks. The boss can choose
// only the two closest for the tank hits and the furthest for the stack.
// The second set opens from the opposite corner, so its whole route turns with it:
// first exaflare south-east, party finishing in the south.
const exaTurn=id=>id==='dive'?180:0
const diveBearing=i=>exaTurn('dive')+(i===0?116:i===1?-116:0)
const diveHit=i=>pt(diveBearing(i),i<2?6.2*unit:151)
// Hold just beyond waymark 2 for standard auto-attacks. At the
// second dive, preserve the bearing relative to the final puddle.
const autoRadius=()=>Math.hypot(...wayCoords(marks.find(m=>m[0]==='2')))+1.15*unit
const autoST=()=>pt(135,autoRadius())
const diveAuto=i=>pt(diveBearing(i),i===1?autoRadius():i===0?6.2*unit:86)
function diveExit(i,clock){
 const turn=exaTurn('dive'),start=pt(332+turn,151),inside=[-3.55*unit,-8.15*unit]
 // ST passes inside the fifth bait before turning right.
 const route=i===0?[[9.62,start],[13.04,diveHit(i)]]:
  [[9.62,start],[10.66,pt(angleOf(inside)+turn,Math.hypot(...inside))],[12.61,diveHit(i)]]
 for(let j=1;j<route.length;j++){
  const [end,b]=route[j],[begin,a]=route[j-1]
  if(clock<end)return between(a,b,ramp(clock,begin,end))
 }
 return diveHit(i)
}

function exaExit(i,k,clock){
 const n=clockOrders[k].indexOf(i),tank=i<2
 const start=pt(332,151),home=pt(45*n,12*unit)
 const yards=(x,y)=>[x*unit,y*unit]
 const route=[[9.62,start]]
 const inner=n===7
 if(inner)route.push([10.86,yards(-5.2,-6.35)],[12.89,pt(315,8.35*unit)])
 if(n===6)route.push([10.78,yards(-2.85,-7.97)])
 if(n===5)route.push([10.77,yards(-4.82,-6.82)])
 const [t,last]=route.at(-1)
 const duration=Math.hypot(home[0]-last[0],home[1]-last[1])/unit/(tank?6:5.65)
 route.push([t+duration,home])
 for(let j=1;j<route.length;j++){
  const [end,b]=route[j],[begin,a]=route[j-1]
  if(clock<end)return between(a,b,ramp(clock,begin,end))
 }
 return home
}

// BNpcBase 15708/15712/15713/15717/15720/15725 all have positionals.
// Radii in yalms = ModelChara.Radius * Scale. Zero degrees is map north.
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
function approach(now){
 const dest=loopPosition(-1).P
 const P=dest.map(p=>walk([0,194],p,now,.31))
 const start=[0,153],north=[0,-92],returnAt=11.18
 P[openingTarget]=now<returnAt?walk(start,north,now,.38):walk(north,dest[openingTarget],now,returnAt)
 const centre=walk([0,-9.8*unit],O,now,.85,2.78)
 // Program Loop locks the opening bearing. Cast visibility ends separately.
 const casting=now>=11&&now<15
 const face=turnTo(180,loopBearing,ramp(now,3.08,3.72))
 return {P,centre,face,casting}
}
function openerView(now){
 const {P,centre,face}=approach(now)
 return {P,centre,face,view:'',groups:[]}
}


const hwLocked=new Map()
function finalFacing(now,k,P){
 if(now>172.09)return turnTo(0,angleOf(P[0]),ramp(now,172.09,172.6))
 // Follow MT as soon as the boss is targetable. Freeze the current
 // bearing for Hello World, each Latent Defect cast and Critical Error.
 if(now<36.3)return angleOf(P[0])
 if(now>=160.2)return 0
 let last=angleOf(hwState(k,36.3).P[0])
 for(const [start,end] of [[41.3,55.4],[64.4,76.4],[85.4,97.5],[106.5,118.8],[127.8,142.1],[150.1,160.2]]){
  if(now<start)return last
  if(now<end)return turnTo(last,angleOf(P[0]),ramp(now,start,start+.44))
  const key=k+'/'+end
  if(!hwLocked.has(key))hwLocked.set(key,angleOf(hwState(k,end).P[0]))
  last=hwLocked.get(key)
 }
 return 0
}
// Shared by the interactive timeline and the one-page guides.
// M diagonal, next M +/-90, weapon one, weapon two, initial Diffuse axis,
// monitor side and beetle cardinal. No list of pre-authored party paths.
function makeOmegaKit(){
 const base='3002000',valid=s=>/^[0-3][01][0-3][0-3][01][01][0-3]$/.test(s||'')
 const normal=s=>valid(s)?s:base
 const cardinal=['A','B','C','D']
 const labels=['盾＋刀腳','盾＋杖','劍＋杖','劍＋刀腳']
 const short=['盾刀','盾杖','劍杖','劍刀']
 const types=['M1','M3','M7','F1']
 const distances=['近','中','遠','近']
 function evaluate(code){
  const [first,turn,w1,w2,axis,tv,bug]=Array.from(normal(code),Number)
  const other=(first+(turn?3:1))%4
  const rounds=[w1,w2].map((w,n)=>{
   const m=n?other:first,f=(m+2)%4
   const blockNS=(axis+n)%2===1
   // Only sword + blade legs uses the cardinal adjacent to the female clone.
   const side=w===3?f:m
   const dir=side%2===+blockNS?side:(side+1)%4
   const range=[3.75,8.75,18.65,3.75][w]
   const aim=cardinal[dir]
   return {n,m,f,w,blockNS,dir,range,aim,weapon:labels[w],axis:blockNS?'南北':'東西',
    note:aim+' 點'+distances[w]+'・'+types[w],tag:(n?'第二組':'第一組')+'　'+labels[w],
    summary:labels[w]+'，掃'+(blockNS?'南北':'東西')+'，站 '+aim+' 點'+distances[w]+'。'}
  })
  const clockwise=(rounds[1].dir-rounds[0].dir+4)%4===1
  return {first,turn,other,tv,bug,rounds,clockwise,shift:clockwise?'順時針':'逆時針'}
 }
 function change(code,key,value){
  const next=Array.from(normal(code),Number)
  if(key==='random'){
   for(const i of [2,3,4])next[i]=Math.floor(Math.random()*(i===4?2:4))
   if(next.join('')===normal(code))next[4]^=1
  }else if(key==='example')return '2030100'
  else if(key==='reset')return base
  else next[+key]=+value
  return normal(next.join(''))
 }
 // The one-page guides show every row. A section shows the ones it plays.
 function controls(code,id){
  function row(label,key,list){
   return '<div class="caseRow omegaRow"><div class="caseLead">'+label+'</div><div class="caseBtns" role="group" aria-label="'+label+'">'+list.map((name,n)=>
    '<button type="button" data-omega="'+key+'" data-value="'+n+'" aria-pressed="'+(+code[key]===n)+'">'+name+'</button>').join('')+'</div></div>'
  }
  const monitor=row('王電視',5,['照東','照西'])
  if(id==='oworld')return monitor
  return row('第一組武器',2,labels)+row('第二組武器',3,labels)+
   row('中央掃射',4,['東西 → 南北','南北 → 東西'])+
   (id==='omega'?'':monitor)+
   '<div class="omegaActions"><button type="button" data-omega="random">隨機組合</button><button type="button" data-omega="example">莫古力實例</button><button type="button" data-omega="reset">重設</button></div>'
 }
 return {base,normal,valid,evaluate,change,controls}
}
const omegaKit=makeOmegaKit()
let omegaCode=omegaKit.base


const omegaActive=()=>omegaKit.evaluate(omegaCode)
const omegaTime={pair1:215.9,pair2:219.9,light:219.8,weapon1:228.8,hit1:228.9,weapon2:232.7,hit2:233}
const omegaPoint=r=>pt(90*r.dir,r.range*unit)
const spinPoint=(p,n)=>{for(let j=0;j<n;j++)p=[-p[1],p[0]];return p}
function omegaFormation(id,k){
 const last=id==='olast',angle=last?omegaActive().bug:omegaActive().tv?3:1
 if(id==='oworld'&&k===2){
  const mirror=omegaActive().tv?-1:1
  return [[117,-78],[117,78],[-20,-194],[-20,194],[-97,-21],[-20,97],[-185,-27],[-185,44]].map(([x,y])=>[x*mirror,y])
 }
 const head=last?[[-93,-168],[93,-168]]:[[-107,-140],[107,-140]]
 // No guide says which side a World jumps to first. Lily and Moogle are both
 // drawn with Near slightly right, as in Moogle's diagrams at 11:55 and 14:03.
 // The offset rotates with the monitor / beetle, not true north.
 const slots=[...head,[-194,12],[194,12],[k===2?0:20,102],[k===1?-102:102,last&&k===2?25:8],[-24,190],[39,190]]
 return id==='sworld'?slots:slots.map(p=>spinPoint(p,angle))
}
// The monitor and beetle use independent local norths. Keep each player's
// actual last world position as the start of their next route.
function omegaBlaster(k){
 const bug=omegaActive().bug,orient=p=>spinPoint(p,bug),src=orient([0,-216])
 const actors=worldOrder('olast',k),prior=worldOrder('oworld',k)
 const before=omegaFormation('oworld',k),finish=omegaFormation('olast',k)
 const start=actors.map(i=>before[prior.indexOf(i)])
 const depart=timeMap('oworld',2),speed=runSpeed*unit
 const lines=[-1,1].map((side,i)=>{
  // Stage the old holders on the flanks. The incoming pair approach from
  // inside the two segments, crossing behind the holders if changing sides.
  const from=spinPoint(start[i],(4-bug)%4)
  const crossing=from[0]*side<-100
  const row=crossing?(side>0?82:-from[1]):from[1]>100?44:-42
  const entry=orient([side*16,row])
  const flank=orient([side*96,-48])
  const to=finish[i],old=i+2
  const run=depart+spanOf(start[i],entry)/speed
  // Both old holders are on their flanks before contact. The signed
  // perpendicular distance changes linearly over the runner's final leg.
  // Transfer as the 33px icon touches that segment; keep moving through it.
  const cross=p=>(flank[0]-src[0])*(p[1]-src[1])-(flank[1]-src[1])*(p[0]-src[0])
  const distance=p=>cross(p)/spanOf(src,flank)
  const d=distance(entry),u=(d-Math.sign(d)*16.5)/(d-distance(to))
  const hit=run+spanOf(entry,to)*u/speed
  const arrival=run+spanOf(entry,to)/speed
  return {old,entry,flank,run,hit,arrival}
 })
 function at(now){
  return start.map((p,i)=>{
   // The remaining four take separate lanes behind the active lines.
   if(i>=4){
    const [x,y]=spinPoint(p,(4-bug)%4)
    if(i>=6&&y<-150)return travel([p,orient([i===6?-90:90,150]),finish[i]],now-depart)
    if(i===4&&x>120)return travel([p,orient([72,91]),finish[i]],now-depart)
    if(i===5&&Math.abs(x)>120&&(x>0)===(k===1))return travel([p,orient([Math.sign(x)*124,k===1?-4:50]),finish[i]],now-depart)
    return walk(p,finish[i],now,depart)
   }
   const {entry,flank,run,hit}=lines[i%2]
   if(i<2)return now<run?walk(p,entry,now,depart):walk(entry,finish[i],now,run)
   return now<hit?walk(p,flank,now,depart):walk(flank,finish[i],now,hit)
  })
 }
 return {actors,lines,src,at}
}
function omegaBlasterMoments(k){
 const {lines}=omegaBlaster(k)
 const hits=lines.map(l=>l.hit).sort((a,b)=>a-b)
 const times=[[timeMap('olast',0),'原持線者']]
 if(hits[1]-hits[0]>.08)times.push([hits[0]+.001,'截第一條'])
 times.push([hits[1]+.001,'兩條已截'],[Math.max(...lines.map(l=>l.arrival))+.03,'拉開'],[timeMap('olast',.77)+.06,'線爆炸'])
 return times.map(([time,label])=>[poseAt('olast',0,time),label])
}
function omegaPosition(now){
 const {rounds}=omegaActive(),start=[0,63],first=omegaPoint(rounds[0]),second=omegaPoint(rounds[1])
 if(now<omegaTime.hit1+.055)return walk(start,first,now,omegaTime.pair2+.28,227.55)
 // Follow the chord, without returning to the centre. Sprint for a long transfer.
 const speed=Math.hypot(second[0]-first[0],second[1]-first[1])>21.5*unit?7.8:runSpeed
 const startAt=omegaTime.hit1+.055
 return between(first,second,ramp(now,startAt,startAt+spanOf(first,second)/(speed*unit)))
}
// The tank being hit stands beside the other seven. Each spot has room for both
// tiles, so step along the open side of its safe area, never into a hazard.
const omegaAside=r=>pt(90*r.dir+((r.dir-r.m+4)%2?-1:1)*[40,15,95,40][r.w],3.35*unit)
function omegaTank(now){
 const {rounds}=omegaActive(),spots=[[0,63],...rounds.map(omegaPoint)],aside=[[0,-35],...rounds.map(omegaAside)]
 const n=now<omegaTime.hit1+.055?0:1
 return between(aside[n],aside[n+1],spanOf(spots[n],omegaPosition(now))/spanOf(spots[n],spots[n+1]))
}
function omegaBody(now){
 const aim=omegaPosition(now),angle=angleOf(aim),distance=Math.hypot(...aim)
 return {pos:distance>8*unit?pt(angle,distance-8*unit):O,face:angle}
}
function omegaWeaponArea(r,hit){
 // Relative to the M-centred diagonal. F faces through O. Its cross is
 // centred on F, and the blade-legs leave an eight-yalm corridor.
 const u=unit,angle=45+r.m*90,shield=r.w<2,staff=r.w===1||r.w===2
 const c=hit?'#ffad62':'#ff826b',o=hit?.38:.20
 const m=shield?circle([0,-10*u],25*u,c,30*u,'none',o)+circle([0,-10*u],10*u,c,1.8):
  circle([0,-10*u],10*u,c,2,c,o)+circle([0,-10*u],10*u,c,1.6)
 const f=staff?rect(-5*u,-26*u,10*u,54*u,c,o)+rect(-26*u,5*u,52*u,10*u,c,o):
  rect(-35*u,-30*u,31*u,60*u,c,o)+rect(4*u,-30*u,31*u,60*u,c,o)
 return g(O,m+f,angle)
}
function omegaClones(r,live){
 const angle=45+r.m*90,c=live?gold:'#b6c8dc'
 const pair=boss(pt(angle,10*unit),r.w<2?'盾':'劍',c)+boss(pt(angle+180,10*unit),r.w===1||r.w===2?'杖':'腳刀',c)
 const markers=[0,1].map(j=>g(pt(angle+180*j,16.8*unit),txt(O,(r.n?'Ⅱ':'Ⅰ')+(j?' F':' M'),c,15))).join('')
 return '<g data-omega-wave="'+(r.n+1)+'" opacity="'+(live?1:.74)+'">'+pair+markers+'</g>'
}
function omegaScene(now){
 const {rounds}=omegaActive(),T=omegaTime,n=now<T.hit1+.055?0:1,r=rounds[n]
 const point=omegaPosition(now)
 let core=boss(O,now<T.pair1?'F':'Ω'),fx='',front=''
 if(!n&&now>=T.pair1)core+=omegaClones(rounds[0],true)
 if(now>=T.pair2)core+=omegaClones(rounds[1],!!n)
 if(now>=T.light){
  const axis=r.blockNS?0:90,hit=now>=(n?T.weapon2:T.weapon1)
  const light=[axis,axis+180].map(dir=>sector(dir,120,340,hit?'#ffb147':red)).join('')
  fx+='<g data-omega-pattern="'+[r.m,r.w,+r.blockNS].join('')+'">'+omegaWeaponArea(r,hit)+light+'</g>'
  front+=[axis,axis+180].map(dir=>circle(pt(dir,20),5,'#ffedb0',1.5,'#ff9b44')).join('')
 }
 return {core,front,fx,P:all.map(()=>point)}
}


function phase5Target(now,k,P){
 // Only 3D68 can be attacked. Its model changes to F after Sigma.
 // M/F helpers, weapons, Final Omega and the beetle do not have attackable rings.
 const cycle=now>=267.7&&now<exitClock.clear?'olast':now>=185.3&&now<235.6?'sworld':
  now>=91.1&&now<124.7?'dworld':now>=15.6&&now<43?'ray':null
 if(!cycle)return null
 const name=cycle==='ray'||cycle==='dworld'?'M':'F'
 const {previous,first,second}=solarRound(cycle)
 const [impact]=solarHits[cycle]
 const lead=cycle==='ray'?impact-5:{dworld:93.65,sworld:185.3,olast:267.7}[cycle]
 const current=now<lead?previous:now<impact?first:second
 const tankAngle=i=>angleOf(P[i]||P[first])
 let pos=O,face=tankAngle(current)
 // Lock Solar Ray to the original victim for the entire cast. Turn once
 // the first shot resolves, never when Provoke changes the enmity table.
 if(now>=impact&&now<impact+.35)face=turnTo(tankAngle(first),tankAngle(second),ramp(now,impact,impact+.35))
 const reset={ray:33.9,dworld:115.6,sworld:204.6,olast:288.2}[cycle]
 if(now>=reset)face=turnTo(face,0,ramp(now,reset,reset+.32))
 if(cycle==='sworld'&&now>=210.7){
  // The damageable F stays in play through both pairs of weapons. She
  // follows the tank through both safe spots.
  const q=omegaBody(now)
  pos=q.pos;face=q.face
 }
 return {name,pos,face}
}
function alphaFacing(now,P,k){
 // The two auto-attacks between casts follow the MT. Cosmo Meteor resets
 // north. Use the MT's location, not the distant second auto-attack target.
 if(now<72.8)return turnTo(180,0,ramp(now,exitClock.resume+18.8/runSpeed,exitClock.resume+18.8/runSpeed+.48))
 const stackAngle=k===2?90:180
 for(const shot of [144.3,178.2]){
  if(now>=shot-.8&&now<shot+.8)return turnTo(0,stackAngle,ramp(now,shot-.8,shot-.35))
 }
 const auto=[[100.2,110.2],[145.1,152.5],[179.1,186.4],[213.2,223.2]]
 for(const [from,to] of auto){
  if(now>=from&&now<=to){
   const mt=P[0]
   return Math.hypot(...mt)>1?turnTo(from===145.1||from===179.1?stackAngle:0,angleOf(mt),ramp(now,from,from+.4)):0
  }
 }
 return 0
}
function p2Burn(now){
 const target=p2Target(now)
 return target?'<g data-burn="'+target+'">'+tag([0,97],p2Kill[target],cyan)+'</g>':''
}
const p2Wing='<path d="M-17 27 L-33 13 -37 -19 -27 -28 -29 9Z" fill="#162945" fill-opacity=".9" stroke="#bbdfff" stroke-width="1.6" stroke-linejoin="round"/>'+
 '<path d="M-27 -28 -37 -19 -33 13 -17 27 M-34 5 -22 1" fill="none" stroke="#f2fcff" stroke-width="2.6" stroke-linejoin="round"/>'
const p2Wings=p2Wing+'<g transform="scale(-1 1)">'+p2Wing+'</g>'
const p2ImmuneToken='<g data-enemy="true">'+circle(O,23.5,'#a3d9ff',2.8,'#112743')+txt(O,'F','#ecfaff',20)+'</g>'
// Put the label opposite the north sword so its tether never crosses the text.
function p2ImmuneTag(f,v){
 const side=v?1:-1
 return g(f,'<path transform="scale('+side+' 1)" d="M22 -14 H66 Q74 -14 74 -6 V6 Q74 14 66 14 H22Z" fill="#112743" stroke="#a3d9ff" stroke-width="1.6"/>'+txt([48*side,0],'無敵','#ecfaff',16))
}
function p2Protection(m,f,now,v){
 // A short white shield on the central M remains visible around the party
 // stack. Keep the invulnerability badge attached to F, clear of the cast.
 const lift=ramp(now,p2Finish.cast,p2Finish.cast+.28)
 const shield=g(m,'<g data-guard="M" transform="translate(0 '+(1-lift)*7+')">'+p2Wings+'</g>')
 // The dashed line shows whom M is guarding. It ends short of both tokens.
 const guard=line(offset(m,0,-31),offset(f,0,29),'#a3d9ff',2.6,.9*lift,'5 6').replace('<path ','<path data-guard-line="F" ')
 const immune='<g data-invulnerable="F">'+p2ImmuneTag(f,v)+g(f,p2ImmuneToken)+'</g>'
 return guard+shield+immune
}
// M falls. He fades out and the link to F breaks dash by dash from his end.
// Her blue token then warms to red. The target ring is not part of this.
function p2Fall(m,f,now,v){
 const age=now-p2Finish.male,gone=ramp(age,0,1.05),tone=ramp(age,.75,1.65)
 let art=''
 if(gone<1){
  art+=g(m,'<g data-fallen="M" opacity="'+(1-gone)+'"><g transform="scale('+(1-.3*gone)+')">'+p2Wings+boss(O,'M',red)+'</g></g>'+
   circle(O,24+20*gone,red,2.4*(1-gone),'none',1-gone)+
   seq(10).map(n=>{
    const [x,y]=pt(36*n+9,12+(20+7*(n%3))*gone)
    return '<rect x="'+(x-2)+'" y="'+(y-14*gone-2)+'" width="4" height="4" fill="'+(n%2?'#ff9aa8':'#bbdfff')+'" opacity="'+(1-gone)+'" transform="rotate('+(45+90*gone)+' '+x+' '+(y-14*gone)+')"/>'
   }).join(''))
 }
 const from=offset(m,0,-31),to=offset(f,0,29),length=spanOf(from,to)
 for(let d=0;d<length;d+=11){
  // Each dash holds until the break reaches it, then drops away.
  const cut=ramp(age,.15+.75*d/length,.4+.75*d/length)
  if(cut<1)art+=line(offset(between(from,to,d/length),0,5*cut),offset(between(from,to,Math.min(1,(d+5)/length)),3*cut,5*cut),'#a3d9ff',2.6,.9*(1-cut)).replace('<path ','<path data-link-break="F" ')
 }
 return art+(tone<1?'<g opacity="'+(1-ramp(age,.55,.95))+'">'+p2ImmuneTag(f,v)+'</g>'+g(f,p2ImmuneToken):'')+
  (tone>0?'<g data-warming="F" opacity="'+tone+'">'+boss(f,'F',red)+'</g>':'')
}
// Enemy nameplate. The cast fill advances with game time, independent
// of playback speed, frame rate, step changes, and targetability.
function castDefs(){
 const gradient=(id,colors)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 return gradient('cast-track',['#140c08','#2a1b13','#37261b','#553e29'])+
  gradient('cast-fill',['#ba843b','#ffe99c','#fffbe2','#fff3b9','#d29d51'])
}
const memoryClone=side=>[side*5*unit,-15*unit]
// A shared boundary belongs to the closing frame until the new cast has
// positive progress. Ongoing casts across internal chapters remain visible.
function visibleCasts(id,now){
 const end=timing[id].at(-1)[1]
 return activeWindows(sectionOf.get(id).p,now).filter(([start])=>start<end-1e-6)
}
function overheadCasts(id,now,k,v){
 const phase=sectionOf.get(id).p
 let out=''
 for(const [start,end,name,actor='Ω'] of visibleCasts(id,now)){
  const progress=ramp(now,start,end)
  // Keep a constant baseline while an effect is active. Reserve extra
  // headroom for the monitor panels, the north tank, or an occupied stack.
  const rise=id==='oworld'&&name==='探測式波動砲'?7:actor==='deltaTV'?46:actor==='sigmaF'?86:actor==='pair'&&name==='協作程式PT'?74:
   // The cross has a player right in front of the boss.
   id==='tv'&&crossTV(k)&&name==='探測式波動砲'?11:name==='循環程式'?Math.max(0,-approach(now).P[openingTarget][1]-9):
   ({'協作程式LB':70,'合成盾':52,'擴散波動砲':34,'潛在錯誤':69,'探測式波動砲':35,'盲信':86})[name]||0
  const add=(p,label=name,source=actor,width=108,shift=0,under=false)=>{
   const x=Math.max(-241+width/2,Math.min(241-width/2,p[0]+shift)),y=under?p[1]+44:Math.max(-221,p[1]-30-rise)
   const filled=progress*width
   const font=Math.min(14,(width+7)/label.length)
   const edge=filled<.5?'':'<path d="M'+filled+' -2.5v5" stroke="#fffbde" stroke-width="1.6"/>'
   const bar='<rect x="-1" y="-3.5" width="'+(width+2)+'" height="7" rx="1.7" fill="url(#cast-track)" stroke="#160f09" stroke-width="1.5"/>'+
    '<path d="M0 3.1h'+width+'" stroke="#b99a70" stroke-width=".85"/>'+
    '<rect y="-2.5" width="'+filled+'" height="5" rx=".7" fill="url(#cast-fill)"/>'+edge
   out+='<g data-caster="'+source+'" data-cast="'+label+'" data-progress="'+progress.toFixed(5)+'" pointer-events="none">'+
    g([x,y],'<g stroke="#1c100b" stroke-width="2.9" stroke-linejoin="round" paint-order="stroke fill">'+
    txt([0,-11.7],label,'#fff9e8',font)+'</g>'+g([-width/2,0],bar))+'</g>'
  }
  const pair=(a,w)=>{
   add(pt(a,10*unit),w<2?'盾連擊G':'劍擊','M',86)
   add(pt(a+180,10*unit),w===1||w===2?'歐米茄大暴雪':'劍連擊B','F',86)
  }
  switch(actor){
   case 'pair':firewallBoss().forEach((p,i)=>add(p,name,i?'F':'M',84,i?15:-15));break
   case 'weapons':pair(-22.5,weapon);break
   case 'swords':for(const a of [-45,0,45,135,225])add(pt(90+a,16*unit),name,'M',70);break
   case 'F':add(phase===2?[0,-10*unit]:O,name,actor,phase===2?104:120);break
   case 'blades':limitPlan(k,v).sources.forEach((p,i)=>add(p,name,'劍',103,0,limitPlan(k,v).below[i]));break
   // A tank can stand on either side of the north archer, so keep that one short.
   case 'bow':add(bowSpot(k,v),name,'弓',bowHour(k,v)?108:76,0,limitPlan(k,v).below[2]);break
   case 'memoryPair':for(const side of [-1,1])add(memoryClone(side),name,side<0?'M 分身':'F 分身',82);break
   case 'shield':add(shieldSpot,name,'M 盾',85);break
   case 'deltaTV':add([167,0],name,'光頭',92,21);break
   case 'deltaBug':add(deltaBeetle,name,'蟲',98);break
   case 'sigmaFinal':case 'tail':add(O,name,actor==='tail'?'背部組件':'光頭',95);break
   case 'sigmaF':add([0,-10*unit],sigmaCross?'歐米茄大暴雪':'劍連擊B','F',96);break
   case 'firstPair':case 'secondPair':{
    const r=omegaActive().rounds[actor==='firstPair'?0:1]
    pair(45+r.m*90,r.w);break
   }
   case 'omegaBug':add(spinPoint([0,-216],omegaActive().bug),name,'蟲',80);break
   default:add(id==='pull'?approach(now).centre:O,name,actor,Math.max(108,13*name.length))
  }
 }
 return out
}

function arenaTargets(id,now,k,v,P,core,s,still=false){
 let rings=''
 const add=(name,p,r,a)=>{rings+=targetArc(name,p,r,a)}
 if(id==='pull'){
  const {centre,face}=approach(now)
  add('omega',centre,12.006,face)
  core=boss(centre)
 }else if(id==='loop'||id==='panto'||id==='kyrios'){
  add('omega',O,12.006,loopBearing)
 }else if(id==='fire'||id==='party'){
  if(now<33.9){
   core=''
   firewallBoss().forEach((p,i)=>{
    const name=i?'F':'M'
    // Once Party Synergy locks the bosses in place, players move to
    // their line-up independently. Do not aim at a moving queue slot.
    const held=P[firewallTeams()[i][0]],aim=angleOf([held[0]-p[0],held[1]-p[1]])
    const a=id==='fire'?turnTo(180,aim,ramp(now,6.4,6.92)):0
    add(name,p,5.01,a)
    core+=boss(p,name)
   })
  }else if(id==='party'&&s===0)core=''
 }else if(id==='limit'){
  // 7B42 separates the bosses. 7B44 protects F until the real M dies.
  // The M with the shield that jumps the tank is a different actor.
  if(now<62.2)return {core:'',rings:''}
  if(now<77.4){
   const m=returningMale(now),f=O
   const facing=(i,p)=>turnTo(angleOf(offset(P[i],-p[0],-p[1])),0,ramp(now,77,77.4))
   add('M',m,5.01,facing(maleTank(),m))
   add('F',f,5.01,facing(1-maleTank(),f))
   core=spanOf(m,f)>42?boss(f,'F',red)+boss(m,'M',red):boss(between(f,m,.5),'M/F',red)
   return {core,rings}
  }
  const separated=now>=85.5
  const m=O,f=separated?[0,-10*unit]:O
  const target=p2Target(now)
  if(!target)return {core:'',rings:''}
  if(target==='F'){
   add('F',f,5.01,180)
   return {core:now<p2Finish.male+1.65?p2Fall(m,f,now,v):boss(f,'F',red),rings}
  }
  add('M',m,5.01,separated?180:0)
  const guarded=p2GuardActive(now)
  if(!guarded)add('F',f,5.01,separated?180:0)
  const female=guarded?still?g(f,p2ImmuneToken):p2Protection(m,f,now,v):boss(f,'F',red)
  core=(separated?female+boss(m,'M',red):boss(O,'M/F',red))+core
 }else if(id==='arms'||id==='hw'||id==='tv'){
  if(now>=32.3)add('final',O,12.502,finalFacing(now,k,P))
 }else if(id==='blue'||id==='rings'){
  if(now>=7.1&&now<62.5)add('final',O,12.502,0)
 }else if(['ray','delta','dworld','sigma','stower','sworld','omega','oworld','olast'].includes(id)){
  const active=phase5Target(now,k,P)
  if(active){
   const {name,pos,face}=active
   add(name,pos,5.01,face)
   if(id==='ray'||id==='olast'||id==='dworld'||id==='sworld'||id==='sigma')core=boss(pos,name)
   else if(id==='delta')core+=boss(pos,name)
   else if(Math.hypot(...pos)>41)core+=boss(pos,name)
  }else if(id==='olast'&&s>=2)core=''
 }else if(['memory','arrow','exa','agun','dive','meteor','magic'].includes(id)&&now>=54.7&&now<=321.9){
  add('alpha',O,13,alphaFacing(now,P,k))
 }
 return {core,rings}
}
const southWall=()=>[0,18.8*unit]
const blindGather=()=>[0,4.6*unit]
function blindExit(now,k,v){
 const {cast,clear,push,land,cut}=exitClock
 const ready=cast+3.12
 const groupPoint=between(blindGather(),southWall(),ramp(now,push,land))
 const P=now<ready?picture('olast',2,k,v,1).P.map(p=>walk(p,blindGather(),now,cast,ready)):all.map(()=>groupPoint)
 const gathered=all.filter(i=>spanOf(P[i],groupPoint)<.01)
 const groups=gathered.length>1?[[gathered,gathered.length+'人',cyan]]:[]
 let note=''
 if(now<clear){
  note=tag([0,-149],'體力 ＜ 20%',gold)
 }else if(now>=cut){
  const fade=ramp(now,cut,cut+.39)
  note='<g data-cutscene="p5" opacity="'+fade+'">'+circle(O,234,'none',0,'#050e1d',.86)+
   txt([0,-40],'P5　→　P6',cyan,16)+txt(O,'過場動畫','#f0f5ff',26)+
   txt([0,38],'距離 P6 可選取還有 '+Math.ceil(exitClock.end-now)+' 秒','#bccfe4',15)+
   rect(-90,62,180,3,'#43546b',1,1.5)+rect(-90,62,180*ramp(now,cut,exitClock.end),3,cyan,1,1.5)+'</g>'
 }
 return {P,groups,note}
}
// f is the fraction of the current transition, in [0,1].
// Compare target windows with encounter time, never with playback speed.
function bridgeTargets(prevId,nextId,f,k,v,P){
 const end=timing[prevId].at(-1)[1],start=timing[nextId][0][1]
 const t=end+(start-end)*f
 let id=nextId,now=t,core=boss()
 switch(nextId){
  case 'panto':return core+targetArc('omega',O,12.006,loopBearing)
  case 'fire':case 'arms':return ''
  case 'party':{
   const p=firewallBoss()
   return p.map((q,i)=>{
    const held=P[firewallTeams()[i][0]],name=i?'F':'M',angle=angleOf([held[0]-q[0],held[1]-q[1]])
    return boss(q,name)+targetArc(name,q,5.01,turnTo(angle,0,ramp(f,0,.6)))
   }).join('')
  }
  case 'blue':case 'ray':
   // These three entries reset the encounter clock to a new phase.
   now=start*f;break
  case 'omega':id='sworld';break
 }
 const result=arenaTargets(id,now,k,v,P,core,0)
 return result.rings?result.core+result.rings:''
}

function picture(id,s,k,v,f,still=false){
 const now=timeMap(id,s+f),pulse=(time,width=.55)=>now>=time-1e-6&&now<time+width,elapsed=(start,end)=>ramp(now,start,end)
 const scale=1
 let panto=null
 const groups=[],bonds=[],bond=(a,b,type,live=true)=>bonds.push([a,b,type,live])
 let P=all.map(()=>O),badges=[],colors=[],fx='',front='',core=boss()
 const on=(inds,pts)=>inds.forEach((i,j)=>P[i]=pts[j])
 const mark=(inds,b,c)=>inds.forEach((i,j)=>{badges[i]=Array.isArray(b)?b[j]:b;colors[i]=c})
 const areas=(ii,r=34,c=red)=>ii.forEach(i=>fx+=halo(P[i],r,c))
 const beam=(a,w=6,c=red)=>g(O,rect(-w*unit/2,-210,w*unit,210,c,.22),a)
 const lasers=(ii,c=red,w=['exa','agun'].includes(id)?8:6)=>ii.forEach(i=>fx+=beam(Math.atan2(P[i][0],-P[i][1])*180/Math.PI,w,c))
 const point=(a,t,c=cyan,r=157)=>front+=tag(pt(a,r),t,c)
 // The eye hangs outside the arena, past the floor's edge.
 const eyeball=(gone=false)=>front='<g data-eye="true"'+(gone?' opacity=".5"':'')+'>'+boss([0,-232],'眼')+'</g>'+front
 const clocks=(met=false,r=143)=>on(met&&k!==2?clockOrders[k].map(i=>i===0?6:i===6?0:i):clockOrders[k],arc(8,0,45,r))

 const hit=(p,c=gold)=>fx+=halo(p,6*unit,c)
 const remote=v===0
 if(s===4&&['dworld','sworld','exa','agun'].includes(id)){
  const tankHits=id==='dworld'||id==='sworld'
  const [first,second]={dworld:[105.2,108.5],sworld:[194.3,197.4],exa:[149.3,152.5],agun:[183.2,186.4]}[id]
  const old=picture(id,3,k,v,.999)
  P=tankHits?solarSlots(id):[[0,-67],autoST(),...all.slice(2).map(()=>[-56,71])]
  P=P.map((p,i)=>walk(old.P[i],p,now,timeMap(id,4),first-.45))
  if(tankHits)badges=old.badges.slice()
  else groups.push([all.slice(2),'6人',cyan])

 }else switch(id){
 case 'pull':{
 const scene=openerView(now)
 P=scene.P;groups.push(...scene.groups);front+=scene.view
 break}
 case 'loop':{
 const plan=loopTransfer(s,f)
 P=plan.P
 loopPairs.forEach((pair,i)=>mark(pair,''+(i+1),i===s?gold:i===(s+2)%4?'#dfa7ff':'#d6e4f4'))
 if(!s){
  if(spanOf(P[plan.receivers[0]],P[loopPairs[1][0]])<1e-6)groups.push([all,'8 人','#c4d9ea'])
  else if(f<.268){
   const rest=all.filter(i=>!plan.receivers.includes(i))
   groups.push([rest,'6 人','#c4d9ea'],[plan.receivers,'3 號組','#d5adff'])
  }else if(spanOf(P[plan.receivers[0]],P[plan.receivers[1]])<1e-6){
   groups.push([plan.receivers,'3 號組','#d5adff'])
  }
 }
 if((s||f>=.17)&&f<.83)plan.towers.forEach(p=>fx+=tower(p,gold,3*unit)+(f>=.77?halo(p,3*unit,gold):''))
 plan.owners.forEach(i=>{
  bond(O,i,'blast')
  if(f>=.79&&f<.91)fx+=circle(P[i],15*unit,purple,1.8,purple,.29)
 })
 break}
 case 'panto':{
 const tick=pantoFrame(s,f,k,v,rotation)
 panto=tick;P=tick.P
 const {round,hit,drops}=tick
 fx+=pantoCones(now,v,rotation)
 for(const {n,pts,burst,age,visible} of drops){
  if(!burst&&!visible)continue
  const unique=new Map(pts.map(p=>[p.toString(),p]))
  const delay=age-pantoBurst
  let art=''
  for(const p of unique.values()){
   if(!burst){
    art+=circle(p,5*unit,'#ffbc57',2,'#ff9f3f44',1-ramp(age,2.49,2.66))
   }else{
    const flash=1-ramp(delay,.18,.39),smoke=1-ramp(delay,.45,.82)
    art+=circle(p,5*unit,'#ff994a',2,'#ec5f2775',smoke)
    art+=circle(p,unit*(.55+4.4*ramp(delay,0,.25)),'#b0e6ff',3,'#f8ffff',.84*flash)
   }
  }
  fx+='<g data-puddle="'+(n+2)+'" data-state="'+(burst?'hit':'warning')+'">'+art+'</g>'
 }
 for(const team of pantoTeams){
  const ids=team.filter((i,j)=>!(j===0&&now<81.58||j===3&&now>=99.3))
  while(ids.length){
   const i=ids.shift(),near=ids.filter(j=>spanOf(P[i],P[j])<1e-6)
   if(near.length){
    const same=[i,...near]
    groups.push([same,same.length+'人',cyan])
    for(const j of near)ids.splice(ids.indexOf(j),1)
   }
  }
  team.forEach((i,j)=>mark([i],String(j+1)))
  if(hit){
   const missile=team[round],stacked=team[(round+2)%4]
   fx+=beam(angleOf(P[stacked]),6,cyan)+circle(P[missile],5*unit,red,3,red+'70')+circle(P[missile],4.2*unit,'#ffdbd8',1.7)
   colors[missile]=red;colors[stacked]=cyan
  }
 }
 break}

 case 'kyrios':{
 const ii=kyriosOrder[k]
 on([0,1],[[0,-151],[0,-151]]);groups.push([[0,1],'雙坦',blue]);on(ii,arc(6,270,-36,104))
 const aim=s===2?[6,4,5]:[2,3,7]
 if(s){
  const moment=kyriosTime(s,f)
  if(moment.pulse)fx+=sector(0,120)
  if(moment.beam)lasers(aim,gold)
 }
 break}
 case 'fire':{
 // Four closest to each boss, independent of the later Party Synergy sort.
 core=firewallBoss().map((p,j)=>boss(p,j?'F':'M')).join('')
 for(const [j,ids] of firewallTeams().entries()){
  const sign=j?1:-1
  const t=elapsed(2.3,2.51)
  const dx=(1-t)*1.25
  on(ids,ids.map((_,i)=>[sign*((i?6.85:5.95)+dx)*unit,(i?4.3:-6.35)*unit]))
  groups.push([ids.slice(1),'3人',cyan])
  if(now>=6.4-1e-6)mark(ids,j?'M':'F',gold)
 }
 break}
 case 'party':case 'knock':{
 const knock=id==='knock',far=knock?!!v:remote
 const {left,right,movers,rows,targets,swap,post}=partyPlan(k,far)
 const pairLines=()=>left.forEach((i,j)=>bond(i,right[j],'party'))
 const startCols=psColumns.flat()
 // All four staging points are expressed in one fixed world frame. Member
 // indices never change when the weapon or the eye becomes the reference.
 const opening=[],split=[],eye=[],safe=[]
 if(k===1){
  high.forEach((i,j)=>opening[i]=[(j-3.5)*40,0])
  ;[left,right].forEach((col,j)=>{
   col.forEach(i=>split[i]=[j?57:-57,0])
  })
 }else{
  const cols=twoCols(58,54)
  startCols.forEach((i,j)=>opening[i]=split[i]=cols[j])
  const [a,b]=movers
  split[a]=opening[b];split[b]=opening[a]
 }
 const view=!knock&&s>=2?weapons(weapon):null
 rows.forEach((col,j)=>col.forEach((i,n)=>{
  // Left and right hands of the weapon stack fan out to the matching
  // lanes of the eye. The two far-end pairs graze the 16y beam.
  const side=j?1:-1,outer=n===0||n===3
  eye[i]=!far?[side*115,(n-1.5)*78]:
    [side*(outer?10.1:18.1)*unit,(n<2?-1:1)*(outer?16.2:5.2)*unit]
  if(view)safe[i]=view.points[2*n+j]
 }))
 core=''
 if(!knock){
  P=all.map(i=>{
   if(s===0)return opening[i]
   if(s===1){
    const pass=movers.includes(i)?[[0,i===movers[0]?-33:33]]:[]
    return travel([opening[i],...pass,split[i]],now-33.55,2.62)
   }
   if(s===2)return walk(split[i],safe[i],now,36.28,41.20)
   return walk(safe[i],eye[i],now,41.55,47.48)
  })
  if(s===0&&k===1){
   // Every pair hangs below the row, the shortest first. A pair drops a level
   // only where it would share its line with another one.
   const levels=[]
   const pairs=left.map((i,n)=>({color:symbolColor[psSymbols[n]],span:[P[i][0],P[right[n]][0]].sort((a,b)=>a-b)})).sort((a,b)=>a.span[1]-a.span[0]-b.span[1]+b.span[0])
   for(const {color,span:[x,end]} of pairs){
    let level=0
    while(levels[level]?.some(([a,b])=>a<end&&x<b))level++
    ;(levels[level]??=[]).push([x,end])
    const h=38+22*level
    fx+=`<path data-partner-line="${level}" d="M${x} 0V${h}H${end}V0" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`
   }
  }else pairLines()
  if(s===0&&k!==1)core=boss([-23,0],'M')+boss([23,0],'F')
  if(s<2&&!still)movers.forEach(i=>fx+=circle(P[i],21,gold,2.5))
  if(s===1)front+=tag([-87,-141],'左組')+tag([87,-141],'右組')
  if(s===2){fx+=view.fx;core=view.labels}
  // Priority columns and the eye spread have distinct positions. All eight
  // share the same safe point for the weapon pair.
  if(k===1&&s===1){
   ;[left,right].forEach((col,j)=>{
    const at=col.filter(i=>spanOf(P[i],split[i])<1e-6)
    if(at.length>1)groups.push([at,at.length===4?(j?'右4':'左4'):at.length+'人',cyan])
   })
  }
  if(s===2||s===3){
   const at=all.filter(i=>spanOf(P[i],safe[i])<1e-6)
   if(at.length>1)groups.push([at,at.length+'人',cyan])
  }
  const showShapes=now<37.2||now>=42.15
  if(showShapes)mark(all,psDeal.map(n=>psSymbols[n]))
  if(s>=3){
   eyeball()
   if(now<48.6){
    fx+=rect(-8*unit,-205,16*unit,410,red,now<48?.105:.33)
    for(const x of [-8*unit,8*unit])fx+=line([x,-205],[x,205],red,1.6,now<48?.58:.9)
   }
   if(pulse(47.7))areas(all,7*unit,purple)
  }
 }else if(s===0){
  P=eye
  pairLines()
  mark(all,psDeal.map(n=>psSymbols[n]))
  eyeball(true)

 }else{

  // Fixed world coordinates. Eye at A. The new M at B is now relative north.
  const north=90,angles=[north-90,north+(far?90:180)],radius=far?18.4:17
  const clones=[-45,0,45,135,225].map(a=>pt(north+a,16*unit))
  clones.forEach((p,i)=>{
   if(pulse(59.1,.8))fx+=halo(p,10*unit,red)
   core+=boss(p,i===1?'新M':'M',i===1?'#fff':red)
  })
  core+=boss(O,'F',gold)
  fx+=pushCue(now,54.9,55.58)
  if(s===1)front+=tag([167,32],'新北','#fff')
  post.forEach((ids,j)=>{
   const a=angles[j],start=pt(a,(radius-13)*unit),land=pt(a,radius*unit),groupAt=between(start,land,elapsed(54.9,55.58))
   on(ids,ids.map(i=>s===1?walk(eye[i],start,now,50.8,54.86):groupAt))
   const atSpot=ids.filter(i=>spanOf(P[i],groupAt)<1e-6)
   if(atSpot.length>1)groups.push([atSpot,atSpot.length===4?(j?'右4':'左4'):atSpot.length+'人',j?gold:cyan])

   if(pulse(59.1,.8))fx+=halo(land,6*unit,gold)
  })
  if(s>=2)bond(post[0][0],post[1][0],'party')
 }
 break}
 case 'limit':{
 const {sources,tanks,party:safe}=limitPlan(k,v)
 const bait=bowBait(k),rest=all.slice(2),shield=shieldSpot,archer=bowSpot(k,v)
 core=''
 if(now<82.4){
  const returning=regroupLB(k,now,bait)
  P=returning.P;groups.push(...returning.groups)
 }else if(s<3){
  // The archer aims through the party's original bait point, not through the arena center.
  const age=now-87.58
  const ids=age>1e-7?rest:all
  on(ids,ids.map(()=>s===2?walk(bait,safe,now,92.2):bait))
  groups.push([ids,ids.length+'人',cyan])
  if(!s)break
  sources.forEach((p,i)=>{
   // The first leg lies exactly on the selected live segment. On the first
   // frame away from its shared endpoint the tank is already between the
   // sword and the original target. Keep the line through the outward turn.
   const grip=between(bait,p,4.25*unit/spanOf(bait,p))
   P[i]=travel([bait,grip,tanks[i]],age)
   const owner=spanOf(P[i],bait)>1e-6?i:(p[0]<0?4:5)
   const to=P[owner]
   core+=boss(p,'劍',gold)
   if(now<95.6)bond(p,owner,'blade')
   if(pulse(95.6,.72)){
    const a=Math.atan2(to[0]-p[0],p[1]-to[1])*180/Math.PI
    fx+=g(p,sector(a,90,480,red))
   }
  })
  core+=boss(archer,'弓',gold)
  if(now>=90.6&&now<96.25){
   const a=Math.atan2(bait[0]-archer[0],archer[1]-bait[1])*180/Math.PI
   fx+=g(archer,rect(-5*unit,0,10*unit,510,gold,now<95.7?.13:.41),a+180)
  }
 }else if(s===3||s===4){
  // Face the shield clone.
  const hit=shieldTank,partner=1-hit,bearing=30*shieldHour
  const sides=[-1,1]
  const hold=sides.map(dir=>pt(bearing+dir*31,7.65*unit))
  const age=now-106.7
  const beside=between(hold[hit],shield,5.5*unit/spanOf(hold[hit],shield))
  // The other tank walks straight in and stops a little on the clone's side of
  // the party. The shared hit lands there, well clear of the tank he hit.
  const lean=pt(angleOf(beside),3.2*unit)
  // Everyone but the tanks holds dead centre through the shield hit, the
  // flares and the shared hit. Only then do they step off M.
  const stack=walk(O,guardStack,now,flareEnd),party=now<flareEnd?walk(safe,O,now,97.8):stack
  on(rest,rest.map(()=>party))
  for(const i of [0,1]){
   const a=angleOf(tanks[i]),dir=sides[i],end=bearing+dir*31
   // Straight to the tangent, then around the target circle at running speed.
   const delta=turnTo(a,end,1)-a,r=7.65*unit
   const first=Math.sign(delta)*Math.min(Math.abs(delta),Math.acos(r/193)*180/Math.PI)
   const count=Math.max(1,Math.ceil(Math.abs(delta-first)/3))
   const arc=Array.from({length:count+1},(_,n)=>pt(a+first+(delta-first)*n/count,r))
   P[i]=travel([tanks[i],...arc],now-97.82)
   if(age>.12){
    if(i===hit){
     const edge=end+dir*126*ramp(age,.12,3.08)
     const radius=7.65+.52*ramp(age,.12,1.08)+.48*ramp(age,2.25,3.17)
     P[i]=pt(edge,radius*unit)
    }else{
     P[i]=now<flareEnd?walk(hold[i],lean,now,106.82):walk(lean,guardStack,now,flareEnd)
    }
   }
  }
  if(spanOf(P[partner],party)>1e-6)groups.push([rest,'6人',cyan])
  else groups.push([[partner,...rest],'7人',gold])
  if(age<0)core+=boss(shield,'M 盾',red)
  else{
   if(age<.52)fx+=halo(hold[hit],5*unit,red)
   // The clone leaps in and stops 5.5 yalms short of the tank he hit, as in the
   // logs. He fires the shared hit from there and is gone. He keeps his name,
   // so nobody takes him for the real M.
   const gone=ramp(now,110.1,110.7)
   if(gone<1)core+='<g data-shield-clone="'+roles[hit]+'" opacity="'+(1-gone)+'">'+boss(between(shield,beside,ramp(age,0,.41)),'M 盾',red)+'</g>'
   fx+=flareImpact(O,now-109.7)
   if(pulse(110,.7))fx+=halo(lean,6*unit,gold)
  }

 }else{
  // M's protection drops when he dies. All eight then close in on F together.
  const stack=guardStack,north=walk(stack,[0,-5.4*unit],now,p2Finish.male+.1)
  P=all.map(()=>north)
  groups.push([all,'8人',cyan])
  if(pulse(120.3,.86))fx+=halo(O,20*unit,purple)
  front+=p2Burn(now)
 }
 break}
 case 'arms':{
 core=''
 const whites=armDeal.filter(m=>m.effect===3426).map(m=>m.i)
 const purples=armDeal.filter(m=>m.effect===3425).map(m=>m.i)
 const beats=[14.3,16.4,18.4,20.4,22.4,24.5,26.6,28.7]
 P=armsFrame(now,k)
 if(now<sniperHit-1e-6){mark(whites,'白');mark(purples,'紫','#d2a3ff')}
 beats.forEach((t,i)=>{if(pulse(t,.53))fx+=circle(O,(3+6*(i%4))*unit,red,6*unit,'none',.38)})
 for(const j of [0,1]){
  const det=[26.4,28.9][j]
  if(now>=[12.3,15.4][j]&&now<det+.5)for(const p of arc(3,j?0:60,120,14.8*unit)){
   fx+=circle(p,10,j?red:gold,2)
   if(now>=det-2)fx+=circle(p,11*unit,j?red:gold,2,j?red:gold,now>=det?.34:.13)
  }
 }
 // Combat logs show the shared and single shots landing in the same instant.
 if(pulse(sniperHit,.65))for(const m of armDeal)if(m.effect)fx+=halo(armsFrame(sniperHit,k)[m.i],6*unit,m.effect===3426?gold:purple)
 break}
 case 'hw':{
 const h=hwState(k,now),{n,last,appear,active,tower:T,near,far,expiry,contact,towers,pairs}=h
 const [big,share,local,remote]=pairs
 const A=v?red:blue,B=v?blue:red,tones=[A,B,green,'#84bbff']
 P=h.P
 if(now>=137){
  if(now>=monitorQueue){
   monitorSpots(k).forEach((p,i)=>P[i]=walk(P[i],p,now,i?monitorQueue:156.5))
  }
  // Everyone but MT folds into one tile on arrival, until the monitor queue.
  const camp=pt(180,6.3*unit),waiting=all.filter(i=>i&&spanOf(P[i],camp)<.01)
  if(waiting.length>1)groups.push([waiting,waiting.length+'人',cyan])
  if(pulse(150.1,.95))fx+=halo(O,20*unit,purple)
  break
 }
 const ready=now>=active-1e-6,after=now>=T-1e-6
 if(now>=appear-1e-6&&now<h.towerStatus)towers.forEach((p,i)=>fx+=tower(p,i<2?A:B,6*unit))
 const next=now>=expiry+.18&&!last
 const assignments=next?hwPairs(n+1):pairs
 assignments.forEach((ids,j)=>mark(ids,['大','分','近','遠'][j],tones[j]))
 if(after&&!next){
  mark(big,'',A);mark(share,'',B)
  if(!last){mark(local,'大',A);mark(remote,'分',B)}
  else{mark(local,'',green);mark(remote,now<far-1e-6?'遠':'','#84bbff')}
 }
 if(last&&now>=near-1e-6)mark(local,'',green)
 if(now>=appear-5&&now<near-1e-6)bond(...local,'local',ready)
 if(now>=appear-5&&now<far-1e-6)bond(...remote,'remote',ready)
 if(pulse(T,.54)){
  big.forEach(i=>fx+=circle(P[i],20*unit,A,2.5,A,.94,'fill-opacity=".135"'))
  areas(share,5*unit,B)
 }
 if(pulse(expiry,.74)){areas(big,5*unit,A);areas(share,5*unit,B)}
 for(const ev of h.events)front+=hwBreakArt(ev,now)
 const mergeWhenTogether=(a,b,label,c)=>{
  if(spanOf(P[a],P[b])>=.0001)return
  groups.push([[a,b],label,c])
 }
 if(!last&&now>T&&now<contact+.7){
  for(const [givers,receivers,c] of [[big,local,A],[share,remote,B]]){
   givers.forEach((i,j)=>mergeWhenTogether(i,receivers[j],now>=contact-1e-6?'接毒':'靠近',c))
  }
 }
 if(!last&&after&&now<expiry)mergeWhenTogether(...local,'2人',green)
 break}

 case 'tv':{
 const {marked:tv,free:other,sign:x}=tvProfile(k,v),cross=crossTV(k)
 const mirror=p=>[p[0]*x,p[1]]
 // Moogle's first free player stands just below A: the number over the head
 // ends at the lower edge of the waymark.
 const markLine=-10.1*unit
 const queue=monitorSpots(k)
 if(!s){core='';P=queue}
 else{
  if(cross)P=crossPlan(v).spots
  else if(fixedTV(k)){
   const pin=1.2*unit
   on(tv,[[-x*6.7*unit,-17.35*unit],[-13.2*unit,-5.4*unit],[-13.2*unit,5.4*unit]])
   on(other,[[-x*pin,markLine],[10.7*unit,0],[19.66*unit,0],[-x*pin,9.7*unit],[-x*pin,19.58*unit]])
  }else if(k===1){
   const pin=1.2*unit
   on(tv,[[-6.7*unit,-17.35*unit],[-13.2*unit,-5.4*unit],[-13.2*unit,5.4*unit]].map(mirror))
   on(other,[[-pin,markLine],[3.4*unit,0],[15.4*unit,0],[-pin,9.7*unit],[-pin,19.58*unit]].map(mirror))
  }else if(k===0){
   // Both Astoh priority lists use the same eight monitor positions.
   const yards=([a,b])=>mirror([a*unit,b*unit])
   // Monitor 1 is straight inside the waymark. 2 and 3 stay in melee range
   // of the 12.5y hitbox, as does free player 3. All are over 8.5y apart,
   // clear of the 7y circles.
   on(tv,[[-6.6,-9.3],[-14.4,-5],[-14.4,5]].map(yards))
   on(other,[[-1.1,-19.1],[4.3,0],[14.4,0],[-1.1,9.9],[-1.1,18.8]].map(yards))
  }else{
   // Elemental: #2 just off centre, #3 close to B/D.
   on(tv,[[-85,-138],[-151,-43],[-151,43]].map(mirror))
   on(other,[[-10,-168],[17,0],[133,0],[-10,81],[-10,166]].map(mirror))
  }
  P=P.map((p,i)=>walk(queue[i],p,now,163.5,169.66))
 }
 // The cross needs no numbers.
 if(now<172.1&&!cross){mark(tv,['1','2','3'],gold);mark(other,['1','2','3','4','5'])}
 break}
 case 'blue':case 'rings':{
 const {L,R,left,right,wave,shot,repeat,share,targets,swap}=bluePattern(now)
 // Coordinates measured from the eight separated tokens of Blue Screen #1.
 const spread=[],angles=k===2?[75,98,122,145]:[67.5,90,112.5,135]
 for(const [n,team] of [L,R].entries())team.forEach((i,j)=>spread[i]=pt((n?1:-1)*angles[j],14.75*unit))
 // Both sides must clear the repeated bait lines and keep their stacks separate.
 // The second group enters behind ring 2, exits behind ring 3, then stacks.
 // In wave 3 stay out until ring 2 resolves after the stack.
 const spot=side=>pt(side?168:192,14.75*unit)
 for(const [j,col] of [left,right].entries()){
  const a=j?168:192
  for(const i of col){
   const start=spread[i],end=spot(j)
   const ret=now>=27&&now<32.3||now>=37.3&&now<42.6
   if(ret){
    const prev=bluePattern(now<32.3?21:34)
    P[i]=between(spot(prev.right.includes(i)),start,ramp(now,prev.share+.4,prev.share+4.93))
   }else if(wave===1){
    // Pass inside the second ring before crossing back out behind the third.
    const line=between(start,end,.33)
    const safe=pt(angleOf(line),Math.min(8.8*unit,Math.hypot(...line)))
    P[i]=now<33.8?between(start,safe,elapsed(32.4,33.57)):between(safe,end,elapsed(33.8,36.92))
   }else P[i]=between(start,end,elapsed(shot+.12,repeat-.16))
   if(now>49.48)P[i]=pt(a,(14.75-5.95*elapsed(49.48,51.12))*unit)
  }
  if(col.every(i=>spanOf(P[i],P[col[0]])<.0001))groups.push([col,'4人',gold])
  if(pulse(share))fx+=beam(a,6,gold)
 }
 if(pulse(shot,.5)||pulse(repeat,.28))spread.forEach(p=>fx+=beam(angleOf(p),6,red))
 if(id==='rings'){
  ;[29.5,31.6,33.7,35.8,47.1,49.3,51.4,53.5].forEach((e,i)=>{
   if(pulse(e,.45))fx+=circle(O,(3+6*(i%4))*unit,red,6*unit,'none',.37)
  })
  if(now>=51.75){groups.length=0;P=P.map((p,i)=>walk(p,solarSlots('ray')[i],now,51.75));point(0,'體力 ＜ 20%',cyan)}
 }
 break}
 case 'ray':{
 P=solarSlots(id)
 if(s>=2){on(all,all.map(()=>O));if(pulse(40))fx+=halo(O,20*unit,purple)}
 break}
 case 'delta':case 'dworld':{
 const x=k===1?-1:1,at=(a,b)=>[a*x,b]
 const delta=id==='delta',first=k===2?0:2
 const handPlayers=[0,1,4,5,6,7]
 const armAt=i=>(k===1?[120,60,0,0,0,180,300,240]:[300,240,0,0,0,180,60,120])[i]
 const armSpin=i=>(i%2?1:-1)
 const armOrigin=i=>pt(armAt(i),20*unit)
 const armAim=i=>armAt(i)+180+armSpin(i)*66
 if(now>=58.4-1e-6&&now<74.4)for(const i of handPlayers)front+=deltaHand(armOrigin(i),armSpin(i),now)
 core=boss(deltaBeetle,'蟲',gold)+boss([167,0],'光頭',gold)
 eyeball()
 if(delta){
 P=deltaPunch(k,now)
 if(s===2){
  if(now>=63.2-1e-6)for(const i of [0,1,6,7])fx+=halo(P[i],3*unit,gold)
  if(now<63.95)fx+=rect(-8*unit,-205,16*unit,410,red,now<63.2?.11:.36)
 }
 // Two share each spot once the colours are stacked.
 for(const i of all){
  const ids=all.filter(j=>spanOf(P[i],P[j])<1e-6)
  if(ids.length>1&&ids[0]===i)groups.push([ids,ids.length+'人',cyan])
 }
 if(now<63.95)fx+=deltaFists(k,now,P,P)
 if(s<2||s===2&&(first!==0||now<61.2-1e-6))bond(0,1,'remote',now>=61.2-1e-6)
 if(s<2||s===2&&(first!==2||now<61.2-1e-6))bond(2,3,'remote',now>=61.2-1e-6)
 }
 if(delta&&s===3||!delta&&s<2){
 on(all,[at(-133,-90),at(-133,90),at(-46,-32),at(-46,32),at(0,-149),at(0,149),at(132,-95),at(132,95)])
 const armBait=i=>offset(armOrigin(i),...pt(armAim(i),5*unit))
 const swap=k===1?0:2
 ;[P[swap],P[swap+1]]=[P[swap+1],P[swap]]
 for(const i of handPlayers)P[i]=armBait(i)
 if(delta){
  const pre=picture('delta',2,k,v,1).P
  const second=first===0?2:0
  for(const i of all){
   const stretch=i===second||i===second+1
   const extend=[pre[i][0],Math.sign(pre[i][1])*7.4*unit]
   const via=stretch?walk(pre[i],extend,now,64.9-spanOf(pre[i],extend)/(runSpeed*unit)):pre[i]
   P[i]=walk(via,P[i],now,stretch?64.97:64.08,67.2)
  }
 }
 if(delta&&s===3&&now<fistHit)fx+=deltaFists(k,now,P,picture('delta',2,k,v,1).P)
 if(delta&&s===3&&pulse(66.4)){
  const old=picture('delta',2,k,v,1).P
  for(const i of [0,1,6,7])fx+=halo(old[i],3*unit,red)
 }
 if(delta||!s){
  if(!delta&&now>=68.5)for(const i of handPlayers)fx+=g(armOrigin(i),rect(-4*unit,-400,8*unit,400,gold,.1),armAim(i))
  fx+=mechanicArrow(at(-80,0),P[2],red)
  if(!delta&&pulse(deltaShield))areas([2],5*unit,red)
 }else{
  // Keep all four former blue tethers in the corridor. The carrier must be furthest south.
  const shared=tvBlue===2?[0,26]:[0,24]
  on([0,1,2,3],all.slice(0,4).map(i=>i===2?[167,tvBlue===2?46:19]:i===tvBlue?[0,51]:shared))
  on([4,5,6,7],[at(-65,-116),at(-65,116),at(65,-116),at(65,116)])
  const anchor=deltaAnchor(k),runner=k===2?4:6
  if(k===0){
   // Dodge the first two sweeps before moving to the rim for monitors.
   for(const i of [4,5,6,7]){
    const start=i<6?P[i]:[82,i===6?-83:114]
    const end=[i<6?-anchor[0]:anchor[0],i%2?anchor[1]:-anchor[1]]
    P[i]=walk(start,end,now,71.86)
   }
  }else{
   P[runner+1]=anchor
   P[runner]=[anchor[0],-anchor[1]]
  }
  if(pulse(deltaShare))hit(shared)
  mark([2],'盾',red)
  const pulseAt=[71.1,71.8,72.4,73,73.6,74].findIndex(t=>pulse(t,.39))
  for(const i of handPlayers){
   const hand=armOrigin(i)
   if(now<71.1||pulseAt>=0)fx+=g(hand,rect(-4*unit,-400,8*unit,400,pulseAt<0?gold:red,pulseAt<0?.085:.24),armAim(i)+armSpin(i)*Math.max(0,pulseAt)*20)
  }
 }
 }
 if(delta||s<2){
  bond(4,5,'local',now>=61.2-1e-6);bond(6,7,'local',now>=61.2-1e-6)
  if(delta&&s===3&&now<64.9-1e-6)bond(first===0?2:0,first===0?3:1,'remote')
 }
 else{
 // Swivel Cannon (31636/31637), 60y, 105 degrees each side of the cast axis.
 // Here the beetle is west, facing north for the cleave. The eye is inside it.
 core=boss(deltaBeetle,'蟲',gold)
 if(s===2&&now>=76.4-1e-6&&now<86.74){
  const origin=deltaBeetle,end=offset(origin,...pt(105,60*unit))
  fx+='<g data-swivel="210">'+g(origin,sector(0,210,60*unit,red))+
   line(origin,end,'#ff9395',2.6)+
   (now>=86.4-1e-6?g(origin,sector(0,210,60*unit,red)):'')+'</g>'
  point(0,'蟲砲 210°',red,138)
 }
 const near=k===2?[4,5]:[6,7],far=k===2?[6,7]:[4,5]
 // Lily's two former far-tether players are staggered across C.
 // The source places the near origin above them, clear of the 8y initial hit.
 P[0]=k===0?[0,68]:[0,7.5*unit];P[1]=k?[0,194]:[-119,135]
 on(far,k===0?[[154,119],[-186,25]]:[[-190,25],[159,115]])
 const safe=deltaAnchor(k),edge=pt(225,19*unit),deltaBreak=deltaFirst(k)
 // The outer green pair stays together in Lily. Moogle's runner continues through 3.
 // In the Elemental diagram the original safe-side player takes the edge after contact.
 on(near,k===0?[safe,safe]:k===1?[edge,safe]:[safe,edge])
 on([2,3],k===0?[[-35,154],[10,198]]:[[105,164],[105,164]])
 mark([0,1],['近','遠'],gold)
 if(now<deltaSecond(k)-1e-6)bond(...far,'local')
 if(now<deltaBreak-1e-6)bond(...near,'local')
 if(s===2){
  const pre=picture('dworld',1,k,v,1).P
  const [runner,holder]=near
  for(const i of all){
   if(!near.includes(i)){
    if(k===0&&far.includes(i)){
     // When the north side is unsafe the inner green pair rotates clockwise.
     const arc=i===far[0]?seq(13).map(n=>pt(-15+11*n,13*unit)):seq(4).map(n=>pt(218+11*n,18*unit))
     P[i]=travel([pre[i],...arc,P[i]],now-76.4)
    }else{
     const route=i===far[0]?[pre[i],[-95,-63],P[i]]:[pre[i],P[i]]
     P[i]=travel(route,now-74.94,6.8)
    }
   }
  }
  // Approach from the dangerous side in one continuous run. Coming
  // within range of the partner ends the tether. Only required receivers separate.
  const touch=between(safe,pre[runner],hwRange*unit/spanOf(safe,pre[runner]))
  const through=deltaBreak+spanOf(touch,safe)/(unit*runSpeed)
  if(now<deltaBreak)P[runner]=walk(pre[runner],touch,now,deltaClear,deltaBreak)
  else P[runner]=travel([touch,safe,P[runner]],now-deltaBreak)
  P[holder]=walk(safe,P[holder],now,through)
  fx+=hwBreakArt({kind:'local',at:deltaBreak,ends:[touch,safe]},now)
 }
 if(s===3&&now>=90.42){
  const centre=between(P[far[0]],P[far[1]],.5)
  const wait=k===2?P.map((p,i)=>far.includes(i)?between(centre,p,deltaHold/2*unit/spanOf(centre,p)):p):
   deltaWait[k].map(([x,y])=>[x*unit,y*unit])
  // Both run in and stop once it breaks.
  const meet=between(wait[far[0]],wait[far[1]],.5),toward=(i,gap)=>between(meet,wait[i],gap/2*unit/spanOf(meet,wait[i]))
  P=P.map((p,i)=>now<deltaWorldClear?walk(p,wait[i],now,90.42):
   far.includes(i)?walk(wait[i],toward(i,hwRange-.6),now,deltaWorldClear):wait[i])
  fx+=hwBreakArt({kind:'local',at:deltaSecond(k),ends:far.map(i=>toward(i,hwRange))},now)
 }
 for(const ids of [near,far,[2,3]]){
  if(spanOf(P[ids[0]],P[ids[1]])<1e-6)groups.push([ids,'2人',cyan])
 }
 if(s===3){
 const n=k===0?[2,3]:near
 if(f<.84){if(!still)fx+=worldPaths(P,0,1,f)}
 else {mark([0,1,...n,...far],'1',gold);mark(k===0?near:[2,3],'0')}
 }
 }
 break}
 case 'sigma':{
 // Face away from the pair of arms. M appears on the opposite side.
 const line=all.map(()=>O)
 const queue=[],d=(v?19:12.5)*unit
 const ready=now>=124.8-1e-6,called=now>=sigmaCall-1e-6
 core=now>=126?boss(sigmaPoint([0,-211]),'M',cyan):''
 for(const local of [135,225]){
  const angle=(local+45*sigmaM)%360,arm=pt(angle,10*unit)
  if(now>=124.77&&now<144.66)core+='<g data-sigma-arm="'+angle+'">'+tag(arm,'手',gold)+'</g>'
  if(pulse(143.8,.6))fx+=g(arm,rect(-3*unit,-410,6*unit,410,cyan,.29),angle-180)
 }
 if(ready){
  sigmaPairs.forEach((pair,n)=>{
   pair.forEach((i,j)=>queue[i]=k===1?[(n-1.5)*76,j?-51:-120]:k===0?[j?40:-40,-177+45*n]:[j?40:-40,21+44*n])
   if(now<131.7)mark(pair,psSymbols[n])
   bond(...pair,'party')
  })
  for(const i of all)queue[i]=sigmaPoint(queue[i])
  P=all.map(i=>walk(line[i],queue[i],now,125.02))
 }else P=line
 if(called){
  const slots=sigmaSpots(k)
  slots.forEach((i,n)=>P[i]=walk(queue[i],pt(n*45,d),now,136.5,142.74))

  if(pulse(144,.6))for(const i of sigmaTargets)fx+=sector(45*slots.indexOf(i),30)
 }
 break}
 case 'stower':{
 const assigned=sigmaSpots(k),zones=sigmaTowers(k,v)
 const placed=sigmaMarks
 core=s===2?boss(O,'F',red):''
 fx+=pushCue(now,152.4,153.1)
 if(s>0)mark(assigned,[...placed],gold)
 if(s===1&&k===2)point(sigmaTip*45,'星尖',cyan,217)
 const byMark=c=>zones.find(([,id])=>id.includes(c))[0]
 zones.forEach(([a,str])=>{
  const p=pt(a,17*unit)
  if(s>0&&now<156.85)fx+=tower(p,gold,3*unit)+txt(p,str.length===2?'Ⅱ':'Ⅰ',gold,19)
  for(const c of str){
   const pos=placed.indexOf(c),n=assigned[pos],angle=pos*45
   // Offset toward the outside of the tower, away from the paired player's landing.
   const other=byMark(placed[(pos+4)%8])
   const sign=(other-a+360)%360>180?1:-1
   const out=a+(str.length===2&&v?sign*5:0)
   const reach=v?18.95:17
   P[n]=s===0?pt(angle,v?19*unit:12.5*unit):s===1?pt(k===2?angle:angle+22.5,98):pt(out,(reach-13*(1-elapsed(152.4,153.1)))*unit)
  }
 })
 // In game the pairs stay tied from the cannons through the knockback to the towers.
 for(const [a,b] of [[2,3],[0,1],[4,5],[6,7]])bond(a,b,'party')
 break}
 case 'sworld':case 'oworld':case 'olast':{
 if(id==='olast'&&s===3){
  const end=blindExit(now,k,v)
  P=end.P;groups.push(...end.groups);front+=end.note
  fx+=pushCue(now,exitClock.push,exitClock.land)
  core=''
  break
 }
 const sigma=id==='sworld',last=id==='olast',turn=v?-1:1
 // Physical players keep their world debuffs in every guide. Delta's skipped pair
 // differs, so the two players reaching three stacks on the third pass also differ.
 const actual=worldOrder(id,k)
 P=omegaFormation(id,k)
 core=sigma?boss([0,-221],'F'):last?boss(spinPoint([0,-216],omegaActive().bug),'蟲',gold):boss()
 if(sigma){
  const run=sigmaFrame(now,k,v,actual)
  P=run.P;fx=run.fx;core=run.core
 }else if(last&&s===0){
  const run=omegaBlaster(k)
  P=run.at(now)
  run.lines.forEach(({old,hit},i)=>{
   if(now<timeMap('olast',.77)-1e-8)bond(run.src,actual[now+1e-8<hit?old:i],'blast')
   else if(f<.9)fx+=circle(P[i],15*unit,purple,2,purple,.28)
  })
 }
 // Elemental 05c, steps 7–9. Near moves clear of Distant. Wait until
 // the two Blasters resolve before the holders and Distant step in.
 if(last&&k===2&&s<2){
  const to=(i,q,t)=>P[i]=walk(P[i],spinPoint(q,omegaActive().bug),now,t)
  const clear=timeMap('olast',.77)+.16
  to(4,[-39,95],260.82)
  to(5,[102,5],clear)
  to(0,[-98,-133],clear)
  to(1,[98,-133],clear)
 }
 if(s<(sigma?3:2)){
  mark([0,1],sigma?(k===1?['攻2','攻3']:k===2?'手':['攻1','攻2']):last?'線':'電視',cyan)
  if(sigma&&k!==2)mark([2,3],k===1?['攻1','攻4']:['攻3','攻4'],cyan)
  if(last&&s===0)mark([0,1].filter(i=>bonds.some(b=>b[1]===actual[i+2])),'3',gold)
  mark([4,5],['近','遠'],gold)
  if(s===(sigma?2:1)){
   if(!still)fx+=worldPaths(P,4,5,f)
  }
 }else mark(all,last?'3':sigma?actual.map(i=>[4,5,...(k===0?[2,3]:[6,7])].includes(i)?'2':'1'):actual.map(i=>(k===0?[2,3]:[6,7]).includes(i)?'3':'2'),gold)
 if(last&&s===2){
  core=boss(O,'F')
  // World slots have not yet been remapped to real party members.
  const slots=solarSlots(id)
  P=actual.map(i=>slots[i])
  if(now>=280.56)point(180,'體力 ＜ 20%',cyan,153)
 }
 for(const entry of groups)entry[0]=entry[0].map(i=>actual[i])
 const apply=a=>all.map(i=>a[actual.indexOf(i)])
 P=apply(P);badges=apply(badges);colors=apply(colors)
 if(!sigma&&!last&&s===2){
  const run=omegaBlaster(k),pos=run.at(now)
  P=all.map(i=>pos[run.actors.indexOf(i)])
 }
 if(last&&s===2&&now<271.8){
  const old=picture(id,1,k,v,.999).P
  P=P.map((p,i)=>walk(old[i],p,now,266.2,271.79))
 }
 break}
 case 'omega':{
  const run=omegaScene(now)
  P=run.P;core=run.core;fx=run.fx;front=run.front
  groups.push([all,'8人',cyan])
  break}
 case 'memory':case 'magic':{
 if(id==='memory'){
  const slots=[[0,-63],autoST(),...all.slice(2).map(()=>[-51,56])]
  P=slots.map(p=>walk(southWall(),p,now,exitClock.resume))
  if(P.every(p=>spanOf(p,P[0])<.0001))groups.push([all,'8人',cyan])
  else groups.push([all.slice(2),'6人',cyan])
 }else{
  // The party regroups just south of the centre for Magic Number.
  P=all.map(()=>[0,55])
  groups.push([all,'8人',cyan])
 }
 if(id!=='memory'||s!==2){
  const magic=id==='magic',c=magic?[blue,green,f<.48?blue:green,red][s]:s?gold:blue
  if(magic?pulse(266.7)||pulse(282.8):pulse(67.8))fx+=halo(O,20*unit,purple)
  if(magic||s!==1){
   // With no caster chosen, Magic Number goes MT first, then ST.
   const cast=tankCast(k,magic),tank=magic?Math.max(0,cast):cast
   const i=magic?[tank,2,(f<.48?1-tank:3),4][s]:tank
   if(i>=0&&(magic||now>=64.25))mark([i],'LB3',gold)
   if(magic||now>=64.25)point(0,(magic?roles[i]:tankLabel(k))+(i<0?' TLB3':' LB3'),c,144)
  }
 }
 break}
 case 'arrow':case 'agun':case 'dive':case 'exa':{
 const arrows=id==='arrow'||id==='agun',gun=id==='agun'||id==='exa'
 const cluster=(ids,p,name,c=cyan)=>{on(ids,ids.map(()=>p));groups.push([ids,name,c])}
 const rest=all.slice(2),out=!!v
 const first=gun?160.7:84.2
 const tick=(now-first)/2
 // Inside lanes split out in two directions. Outside lanes cross at the center.
 // The second family is one hit behind, so some beats contain both patterns.
 function lane(dist,width,warn=false){
  const w=width*unit,c=warn?gold:red,opacity=warn?.135:.33
  for(const j of dist?[-1,1]:[0])fx+=rect(-210,dist*unit*j-w/2,420,w,c,opacity)+rect(dist*unit*j-w/2,-210,w,420,c,opacity)
 }
 // Lanes stay red for .3 s after the hit. Nobody sets off before they are out.
 const lit=.15
 if(arrows){
  for(const n of [0,1]){
   const t=tick-n,side=n?!out:out
   const offsets=side?[15,7.5,2.5,2.5,7.5,12.5,17.5]:[0,7.5,12.5,17.5]
   if(t>=-3&&t<-.000001)lane(offsets[0],10,true)
   const hit=Math.floor(t+1e-6)
   if(hit>=0&&hit<offsets.length&&t-hit<lit)lane(offsets[hit],hit?5:10)
  }
 }
 const lastLane=out?172.7:174.7
 const gather=gun?elapsed(arrows?lastLane+.105:138.8,arrows?177.85:143.6):0
 if(arrows&&(gun?now<lastLane+.105:tick<6.07)){
  const steps=out?[7.5,12.5,12.5,7.5,12.25,7.5,7.5]:[7.5,2.5,2.5,7.5,7.5,12.25,7.5,7.5]
  const ix=Math.max(0,Math.min(Math.floor(tick),steps.length-1))
  const to=steps[ix+1]||steps[ix]
  // The step out for the wave cannon only moves away from the lit lanes.
  const leave=!out&&ix===4?.02:lit
  const r=steps[ix]+(to-steps[ix])*ramp(tick-ix,leave,leave+Math.max(.01,Math.abs(to-steps[ix])*Math.SQRT2/12))
  const pairing=arrowPairs(k)
  // Hold the corner until the last centre lanes go off and open the next spot.
  // The second set must be in place for the cannon, the first can jog.
  const crossed=gun?4.59:4.77,split=ramp(tick,out?3.15:4.01,out?3.92:crossed)
  const cardinal=(start,n)=>{
   const end=pt(n*45,12.25*unit)
   if(split>=1)return pt(n*45,(!out&&tick<5?12.25:r)*unit)
   return out?walk(start,end,now,first+6.3,first+7.84):walk(start,end,now,first+8.02,first+2*crossed)
  }
  if(gun){
   pairing.forEach((ids,j)=>{
    const p=[(j%2?1:-1)*r*unit,(j>1?1:-1)*r*unit]
    if(split===0)cluster(ids,p,ids.map(i=>roles[i]).join('、'))
    else on(ids,ids.map(i=>{
     const n=clockOrders[k].indexOf(i)
     return n%2?p:cardinal([(j%2?1:-1)*7.5*unit,(j>1?1:-1)*7.5*unit],n)
    }))
   })
   const wave=cannonHits.agun.find(([at])=>pulse(at))?.[1]||[]
   lasers(wave,cyan,8)
  }else{
   // Tuufless, Alpha Omega 1-01 to 1-10. The exact tank corner may be agreed in advance.
   on([0,1],[0,1].map(i=>{const d=(i?1:-1)*unit;return split?cardinal([7.5*d,7.5*d],i*2):[r*d,r*d]}))
   cluster(rest,[-r*unit,r*unit],'6人')
  }
 }else if(!arrows&&s<=(gun?1:0)){
  core=''
  const turn=exaTurn(id),route=[O,...[[247.5,74],[247.5,151],[276,151],[304,151],[332,151],[0,151]].map(([a,r])=>pt(a+turn,r))]
  const clock=now-firstBait(id),baits=puddleTimes()
  const n=Math.max(0,baits.filter(t=>t<=clock+1e-5).length-1)
  const p=walk(route[n],route[n+1],clock,baits[n]+.16,baits[n]+1.77)
  for(let j=0;j<4;j++){
   const dir=315+turn+45*j,dt=clock-2-j
   if(dt<0&&clock>=j-5-1e-6){
    fx+=halo(pt(dir,24*unit),8*unit,red)
    front+=tag(pt(dir,185),String(j+1),gold)
   }
   for(let h=0;h<7;h++){
    const age=dt-1.1*h
    if(age<-.91||age>.48)continue
    const loc=pt(dir,(24-8*h)*unit)
    fx+=circle(loc,8*unit,red,age<0?1:2,red,age<0?.12:.36)
   }
  }
  for(let i=0;i<6;i++){
   const age=clock-baits[i]
   if(age>=-.00001&&age<3.36)fx+=circle(route[i],6*unit,gold,age<3?1.8:3.4,gold,age<3?.34:.62)
  }
  if(gun&&clock>9.62){
   on(all,all.map(i=>exaExit(i,k,clock)))
  }else if(!gun&&clock>9.62){
   cluster(rest,p,'6人')
   on([0,1],[diveExit(0,clock),diveExit(1,clock)])
  }else cluster(all,p,'8人')
 }else if(gun){
  const east=k===2,along=d=>east?[d,0]:[0,d]
  // Elemental 2-6 / 3-11 stack inside the ring, with tanks in front.
  const front=along(east?4.5*unit:arrows?71:60),final=along(east?10.5*unit:arrows?142:161)
  const wave=!arrows&&cannonHits.exa.find(([at])=>pulse(at))?.[1]||[]

  on(clockOrders[k],seq(8).map((n)=>{
   const i=clockOrders[k][n]
   const home=pt(n*45,arrows?7.5*unit*(n%2?Math.SQRT2:1):12*unit)
   const target=i<2?front:final
   if(arrows)return walk(home,target,now,lastLane+.105,178.15)
   return walk(exaExit(i,k,now-120.4),target,now,138.62,i<2?142.35:143.96)
  }))
  if([0,1].every(i=>spanOf(P[i],front)<.0001))groups.push([[0,1],'雙坦',blue])
  if(rest.every(i=>spanOf(P[i],final)<.0001))groups.push([rest,'6人',cyan])
  lasers(wave,cyan,8)
  if(pulse(arrows?178.2:144.3,.65))fx+=beam(east?90:180,8,gold)
 }else{
  const dive=id==='dive',impact=dive?212.4:99.3,angle=dive?exaTurn(id):225
  if(dive&&s===3){
   on(all,all.map(()=>O))
   P=P.map((p,i)=>walk(diveAuto(i),p,now,223.43,226.49))
   if(P.every(p=>spanOf(p,O)<.01))groups.push([all,'8人',cyan])
   else groups.push([rest,'6人',cyan])

  }else{
   const retreat=(a,b)=>walk(a,b,now,impact+.59,impact+3.98)
   if(dive){
    cluster(rest,retreat(diveHit(2),diveAuto(2)),'6人')
    on([0,1],[0,1].map(i=>retreat(diveHit(i),diveAuto(i))))
   }else{
    const approach=(a,b)=>walk(a,b,now,96.42,impact-.42)
    const start=pt(angle,7.5*unit*Math.SQRT2)
    cluster(rest,retreat(approach(start,k===2?start:pt(angle,k===1?13*unit:158)),pt(angle,86)),'6人')
    // Both tanks already stand closest. Hold still through the hit. MT stays
    // for the swings that follow and only ST walks out.
    on([0,1],[0,1].map(i=>i?retreat(pt(90,7.5*unit),autoST()):pt(0,7.5*unit)))
   }
   if(pulse(impact,.64)){areas([0,1],8*unit);fx+=halo(P[2],6*unit,gold)}

  }
 }
 break}
 case 'meteor':{
 clocks(true,157)
 if(!s){
  P=P.map(p=>walk(O,p,now,231.9,234.97))
  if(P.every(p=>spanOf(p,O)<.0001))groups.push([all,'8人',cyan])
  if(now<235.85)fx+=circle(O,10*unit,gold,2,gold,now<235.6?.14:.44)
 }
 const {ranged,flare:signal,beamEnd}=meteorClock
 if(s===1||s===2){
  core=''
  P[3]=walk(P[3],O,now,237.82,240.5)
  const volley=meteorHits.find(([at])=>pulse(at,.48))
  if(volley)areas(volley[1],5*unit,red)
 }
 if(now>=235.6&&now<beamEnd){
  if(now<242.48){
   arc(5,18,72,13*unit).forEach(p=>fx+=circle(p,unit,red,2,'#b75d3a'))
   mark([7],'LB3',gold)
  }
  for(const y of [-114,114])fx+=halo([0,y],3*unit,red)
  if(now>=ranged){
   // Sagittarius Arrow / Satellite Beam: 30 long, 8 wide, from the caster.
   const caster=P[6],reach=caster[1]<0?0:-30*unit
   fx+=g(caster,rect(-4*unit,reach,8*unit,30*unit,cyan,.3))
   if(!v&&now>=signal)front+=tag([-62,-154],'LB3',cyan)
   else mark([6],'LB3',cyan)
  }
 }
 if(s===3){
  const flare=meteorFlares(v)
  const p=[0,v?-157:157],ids=all.filter(i=>!flare.includes(i))
  const initial=P.map(x=>x.slice());initial[3]=O
  on(flare,[[0,v?157:-157],[-157,0],[157,0]])
  on(ids,ids.map(()=>p))
  P=P.map((q,i)=>walk(initial[i],q,now,signal+.12,meteorClock.hit-.14))
  if(ids.every(i=>spanOf(P[i],p)<.01))groups.push([ids,'5人',cyan])
  if(pulse(meteorClock.hit,.74)){
   for(const i of flare)fx+=flareImpact(P[i],now-meteorClock.hit)
   hit(p)
  }
 }
 break}
 }
 // Aggregate only genuinely coincident party members. Don't hide world or punch assignments.
 if(id==='rings'&&now>=51.75||id==='ray'||id==='delta'&&now<=40.61||
    id==='sigma'&&now<=125.02||id==='stower'&&s>=2||
    (id==='dworld'||id==='sworld')&&s===4||id==='olast'&&s===2){
  const taken=new Set(groups.flatMap(x=>x[0]))
  for(const i of all){
   if(taken.has(i))continue
   const same=all.filter(j=>!taken.has(j)&&spanOf(P[i],P[j])<1e-6)
   if(same.length<2)continue
   same.forEach(j=>taken.add(j))
   groups.push([same,same.length+'人',cyan])
  }
 }
 if(p6Swings.includes(id)){
  for(const {owner,radius} of hitTargets({mechanic:id,now,k,P}))fx+=halo(P[owner],radius*unit,red)
 }
 front+=solarDiagram(id,now,P,k)
 if(id==='dworld'&&s===1){
  const ids=[0,1,3].filter(i=>i!==tvBlue)
  groups.push([ids,ids.length+'人',cyan])
 }
 const target=still&&id==='party'?{core:'',rings:''}:arenaTargets(id,now,k,v,P,core,s,still)
 core=target.core
 // The two Limitless helpers cast together while the real F channels.
 if(id==='limit'&&now>=113.8&&now<118.8)for(const side of [-1,1])core+=boss(memoryClone(side),side<0?'M':'F',gold)
 if(!core&&['exa','dive'].includes(id)&&visibleCasts(id,now).length)core=boss()
 if(id==='sigma'&&now>=136&&now<144)core+=boss(O,'光頭',gold)
 if(id==='sworld'&&now>=167.6&&now<170.6)core+=boss(O,'尾砲',gold)
 if(id==='oworld'&&now>=249.7)core+=boss(spinPoint([0,-216],omegaActive().bug),'蟲',gold)
 front=target.rings+front
 return {mechanic:id,step:s,k,v,now,P,badges,colors,bonds,groups,scale,panto,art:'<g clip-path="url(#clip)">'+fx+'</g>'+core+front,casts:overheadCasts(id,now,k,v)}
}
// The simulation supplies a world position at each instant. Only ordinary
// unscripted travel uses a straight segment between two saved formations.
let pantoStart=0
function resolveScene(id,s,k,v,f){
 const pic=picture(id,s,k,v,f),now=pic.now
 let source=null,start,end
 if(id==='limit'&&s===5){source=picture(id,4,k,v,1);start=111.3;end=116}
 if(id==='ray'&&s===2){source=picture(id,1,k,v,1);start=27.5;end=32.7}
 if(id==='dworld'&&s===1){source=picture(id,0,k,v,1);start=69.2;end=73.49}
 if(id==='stower'&&s===1){source=picture(id,0,k,v,1);start=146.7;end=149.28}
 if(id==='stower'&&s===2&&now<152.4){source=picture(id,1,k,v,1);start=149.3;end=152.36}
 if(id==='delta'&&!s&&now<46){source=picture('ray',2,k,0,1);start=40.6;end=45.96}
 if(id==='kyrios'&&now<107.97){source=picture('panto',4,k,pantoStart,1);start=102.8;end=107.94}
 if(id==='oworld'&&!s&&now<239){source=picture('omega',2,k,0,1);start=233.14;end=238.97}
 if((id==='arrow'||id==='agun')&&!s){
  source=id==='arrow'?picture('memory',2,k,0,1):picture('exa',4,k,0,1)
  start=id==='arrow'?76.2:152.7;end=start+4.12
 }
 if(!source||now>=end)return pic
 const original=pic.P
 pic.P=original.map((p,i)=>walk(source.P[i],p,now,start,end))
 if(id==='ray'){
  const before=phase5Target(now,k,original),after=phase5Target(now,k,pic.P)
  const ring=q=>targetArc(q.name,q.pos,5.01,q.face)
  if(before&&after)pic.art=pic.art.replace(ring(before),ring(after))
 }
 // The party keeps its one tile while the last tank is still on the way back.
 if(id==='limit'){
  const party=all.filter(i=>spanOf(pic.P[i],pic.P[7])<1e-6)
  pic.groups=[[party,party.length+'人',cyan]]
 }
 pic.groups=pic.groups.filter(([ids])=>ids.every(i=>spanOf(pic.P[ids[0]],pic.P[i])<.01))
 return pic
}
const fightScripts=Object.fromEntries(data.map(it=>{
 const id=it.id,count=it.steps.length
 const sample=(s,k,v,f)=>resolveScene(id,s,k,v,f)
 const at=(now,k,v=0)=>{
  const pose=Math.max(0,Math.min(count,timeMap(id,now,true)))
  const index=Math.min(Math.floor(pose+1e-9),count-1)
  return sample(index,k,v,Math.max(0,pose-index))
 }
 return [id,{at,sample,keys:timing[id]}]
}))
function scenePose(id,s,k,v,f){return fightScripts[id].sample(s,k,v,f)}
function draw(id,s,k,v,f,anim){
 const pic=scenePose(id,s,k,v,f),positions=pic.P
 renderLayer($('#art'),pic.art+linkedPlayers(pic,positions,f))
 drawStatus(id,s,k,v,f,pic)
 renderLayer($('#team'),drawPartyMembers(pic,positions,true)+pic.casts)
 return pic.panto
}
