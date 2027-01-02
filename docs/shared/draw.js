// The drawing parts every fight uses: players, bosses, areas, signs, cast bars.
// They return SVG as text. renderLayer puts it on the page.
const g=(p,s,angle=0)=>`<g transform="translate(${p}) rotate(${angle})">${s}</g>`
const circle=([x,y],r,c,w=1,f='none',op=1,ext='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}" opacity="${op}" ${ext}/>`
const line=(a,b,c,w=2,op=1,dash='')=>`<path d="M${a} L${b}" stroke="${c}" stroke-width="${w}" stroke-opacity="${op}" stroke-dasharray="${dash||'none'}" fill="none" stroke-linecap="round"/>`
const txt=(p,s,c='#fff',n=15)=>`<text x="${p[0]}" y="${p[1]+n*.345}" font-size="${n}" font-family="Arial, Noto Sans CJK TC, sans-serif" font-weight="700" fill="${c}" text-anchor="middle">${oneLine(String(s))}</text>`
const rect=(x,y,w,h,c,op=.18,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${c}" stroke-width="1.2" fill="${c}" fill-opacity="${op}" rx="${r}"/>`
const tag=(p,s,c=cyan)=>g(p,`<rect x="${-s.length*7.2-8}" y="-13" width="${s.length*14.4+16}" height="26" rx="5" stroke="${c}" stroke-opacity=".7" fill="#0b1728"/>`+txt(O,s,c,14))
const mechanicArrow=(a,b,c)=>line(a,b,c,2.6,.92)+g(b,`<path d="M-6 3 0 -8 6 3 0 0Z" fill="${c}"/>`,Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI)
const halo=(p,r,c,op=.17)=>circle(p,r,c,1.6,c+'30',.95)+circle(p,r-3,c,1.8,'none',op)
const sector=(a,w,r=205,c=red)=>`<path d="M0 0 L${pt(a-w/2,r)} A${r} ${r} 0 ${w>180?1:0} 1 ${pt(a+w/2,r)}Z" fill="${c}" fill-opacity=".19" stroke="${c}" stroke-opacity=".74"/>`
const tower=(p,c=gold,r=38)=>g(p,circle(O,r,c,6,c+'31',.5,'filter="url(#glow)"')+circle(O,r,c,2,c+'27')+circle(O,r-4,c,1.3,'none',.86)+circle(O,r-9,c,1.8,'none',.88,'stroke-dasharray="4 6"')+seq(4).map(i=>g(O,`<path d="M-6 -${r+5} L0 -${r-2} L6 -${r+5} Z" fill="${c}"/>`,i*90)).join(''))
const tether=(p,q,c=purple)=>line(p,q,c,9,.27)+line(p,q,c,3.4)+line(p,q,'#ffffff',1.3,.9,'5 7')
const boss=(p=O,label='Ω',c='#ff7283')=>g(p,'<g data-enemy="true">'+circle(O,22,'#0a1421',2,'#371726')+circle(O,20,c,1.8,'url(#enemy)')+circle(O,17.5,'#ffb4bf',.75,'none',.42)+txt(O,label,'#ffeced',label.length===1?20:label.length>3?10:13.5)+'</g>')
// Pixel art on the board, in the manner of the bosses on the home page. A picture is
// rows of letters, one letter a cell, '.' is empty. `ink` names the colours. Every cell
// is `pixelCell` wide, about two points on a phone. A dark line of one cell is added
// around the whole, so leave it out of the rows. The grid always stands upright: `turn`
// picks the cells anew instead of tilting them, in steps of 5 degrees, `flip` mirrors
// first. Only quarter turns keep a picture clean, so draw a slanting one on its own. `outline` is another colour for things that glow, or false. `p` is the middle.
// O(cells) the first time, then from memory.
const pixelCell=3,pixelInk='#0a0814',pixelMemo=new Map()
function pixelCells(rows,turn=0,flip=false){
 const h=rows.length,w=Math.max(...rows.map(r=>r.length)),a=turn*Math.PI/180,co=Math.cos(a),si=Math.sin(a),out=new Map()
 const at=(x,y)=>{const c=rows[y]?.[flip?w-1-x:x];return c&&c!=='.'&&c!==' '?c:''}
 // A quarter turn swaps the sides, so the middle moves from a cell to an edge or back.
 const odd=Math.round(turn/90)%2?[h%2,w%2]:[w%2,h%2],n=Math.ceil(Math.hypot(w,h)/2)+1
 for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
  const x=i+(odd[0]?0:.5),y=j+(odd[1]?0:.5)
  const c=at(Math.floor(x*co+y*si+w/2+1e-6),Math.floor(y*co-x*si+h/2+1e-6))
  if(c)out.set(x+','+y,c)
 }
 return out
}
function pixelPaths(cells,ink,outline=true){
 const all=new Map()
 if(outline)for(const key of cells.keys()){
  const [x,y]=key.split(',').map(Number)
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(!cells.has((x+dx)+','+(y+dy)))all.set((x+dx)+','+(y+dy),outline===true?pixelInk:outline)
 }
 for(const [key,c] of cells)all.set(key,ink[c]||c)
 const lines=new Map()
 for(const [key,colour] of all){const [x,y]=key.split(',').map(Number);if(!lines.has(colour))lines.set(colour,[]);lines.get(colour).push([y,x])}
 const u=pixelCell,f=n=>+((n-.5)*u).toFixed(2)
 return [...lines].map(([colour,list])=>{
  list.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  let d=''
  for(let n=0;n<list.length;){
   let m=1
   while(n+m<list.length&&list[n+m][0]===list[n][0]&&list[n+m][1]===list[n][1]+m)m++
   d+='M'+f(list[n][1])+' '+f(list[n][0])+'h'+m*u+'v'+u+'h-'+m*u+'z';n+=m
  }
  return '<path fill="'+colour+'" d="'+d+'"/>'
 }).join('')
}
function pixelArt(p,rows,ink,{turn=0,flip=false,outline=true}={}){
 const angle=((Math.round(turn/5)*5)%360+360)%360,key=[rows.join('/'),Object.entries(ink).join(),angle,flip,outline].join('|')
 if(!pixelMemo.has(key))pixelMemo.set(key,pixelPaths(pixelCells(rows,angle,flip),ink,outline))
 return '<g data-pixel="true" shape-rendering="crispEdges" transform="translate('+p+')">'+pixelMemo.get(key)+'</g>'
}
// Pixel art worked out from a shape instead of typed in: `draw` gives the letter of the
// cell whose middle lies at x, y, in map units. The grid is square, `reach` units to
// each side. Worked out once for each `key`. O(cells).
const shapeMemo=new Map()
function shapeRows(key,reach,draw){
 if(!shapeMemo.has(key)){
  const n=Math.ceil(reach/pixelCell),line=seq(2*n+1).map(i=>(i-n)*pixelCell)
  shapeMemo.set(key,line.map(y=>line.map(x=>draw(x,y)||'.').join('')))
 }
 return shapeMemo.get(key)
}
// One more cell all around, for things that shine.
const glowRows=(rows,letter)=>{
 const wide=['',...rows,''].map(r=>'.'+r.padEnd(rows[0].length,'.')+'.'),at=(x,y)=>(wide[y]?.[x]||'.')!=='.'
 return wide.map((r,y)=>[...r].map((c,x)=>c==='.'&&(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1))?letter:c).join(''))
}
const roughly=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)}
// How far x, y is from the line through `list`.
const offLine=(x,y,list)=>Math.min(...list.slice(1).map(([bx,by],n)=>{
 const [ax,ay]=list[n],dx=bx-ax,dy=by-ay,u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)))
 return Math.hypot(x-ax-u*dx,y-ay-u*dy)
}))
// What a boss wears while the element of the next hit shows on them, as rings around
// the token. Fire has tongues, lightning is smooth and blue with a white jagged line
// that leaps off it, so the two differ in shape as well as in colour. A ring is outer
// radius, thickness, half of its opening and where that points: an open one is a
// crescent, thickest across from the opening. `frame` counts the drawings.
const pixelFire={R:'#d92408',A:'#ff7a12',Y:'#ffc52e',W:'#fff3b0'},pixelBolt={N:'#0b1f9c',B:'#1f4dff',C:'#58b8ff',W:'#ffffff'}
const ringCell=([r,thick,open,roll],x,y)=>{
 const a=(bearing(O,[x,y])-roll+720)%360,far=Math.hypot(x,y),off=Math.min(a,360-a),wide=thick*(open?Math.max(0,(1-Math.cos(a*Math.PI/180))/2):1)
 return {a,far,wide,body:off>=open&&far<=r&&far>=r-Math.max(wide,1.6),closed:off<open}
}
function fireRows(rings,reach,frame){
 return shapeRows('fire'+rings+'/'+reach+'/'+frame,reach,(x,y)=>{
  for(const ring of rings){
   const [r,thick]=ring,{a,far,wide,body,closed}=ringCell(ring,x,y)
   if(body){const u=(r-far)/Math.max(wide,1.6);return u>.2&&u<.72&&wide>4?'W':'Y'}
   if(closed||far<=r)continue
   const count=Math.round(r/3.1),n=(a-16*(far-r)/r*(frame%2?1:-1))*count/360,k=Math.abs(n-Math.floor(n)-.5)*2,i=((Math.floor(n)%count)+count)%count
   const tall=thick*(.55+.95*roughly(i+frame*7+r))*(1-k)**.7*1.25
   if(far-r<tall)return far-r>tall*.5?'R':'A'
  }
 })
}
function boltRows(rings,reach,frame){
 const paths=rings.map(([r,thick,open,roll],m)=>{
  const steps=Math.round(r/2.3),from=open+8,at=(a,far)=>pt(a+roll,far)
  const crawl=seq(steps).map(n=>{const a=from+(360-2*from)*n/(steps-1),wide=thick*(open?(1-Math.cos(a*Math.PI/180))/2:1);return at(a,r-wide*(.5+(n%2?.5:-.5)*(.5+.5*roughly(n+frame*5+m))))})
  const leaps=m?[]:seq(6).map(n=>{const a=from+24+n*(312-2*from)/5+16*(roughly(n+frame*3)-.5);return [at(a,r-3),at(a+9,r+2),at(a-2,r+4),at(a+6,r+11)]})
  return [crawl,...leaps]
 }).flat()
 return shapeRows('bolt'+rings+'/'+reach+'/'+frame,reach,(x,y)=>{
  const off=Math.min(...paths.map(list=>offLine(x,y,list)))
  if(off<1.4)return 'W'
  if(off<2.8)return 'C'
  for(const ring of rings){const {far,wide,body}=ringCell(ring,x,y);if(body)return ring[0]-far>wide*.66?'N':'B'}
 })
}
const frameOf=(now,rate=7)=>((Math.floor(now*rate)%4)+4)%4
const fireAura=(p,now,size=1)=>g(p,'<g data-aura="fire">'+pixelArt(O,fireRows([[27*size,6*size,0,0]],45*size,frameOf(now)),pixelFire)+'</g>')
const boltAura=(p,now,size=1)=>g(p,'<g data-aura="bolt">'+pixelArt(O,boltRows([[31*size,7*size,0,0]],45*size,frameOf(now)),pixelBolt)+'</g>')
// One wing of somebody facing `face`: `side` is -1 for the left hand, 1 for the right.
// `kind` is one of the colours below or a list of its own: feather, edge, middle line.
// Lit is spread wide and glows, `raised` the same without a glow, 'rest' a smaller wing
// in full colour, and false a faint one. `size` draws it with more cells, never scale it.
const wingInk={light:['#ffd23e','#ffa400','#fffbe0'],dark:['#b02ee0','#ff6bf0','#ffd6ff'],white:['#f3f1ee','#77738a','#c3bfce'],black:['#38314c','#a89bc4','#6a5f88'],ice:['#f4fbff','#4f8fc4','#a9cfe8']}
// The feathers from the top down: where each begins, where it ends, how wide it is.
const feathers=[[[30,-30],[67,-41],5.6],[[28,-25],[69,-25],5.8],[[27,-20],[67,-8],5.8],[[26,-15],[60,7],5.8],[[24,-10],[50,18],5.6],[[22,-6],[38,24],5.2],[[21,-3],[27,25],4.6]]
const wingArm=[[20,-8],[22,-21],[32,-32],[46,-37]]
const brightOf=c=>{const n=parseInt(c.slice(1),16);return .3*(n>>16)+.59*(n>>8&255)+.11*(n&255)}
const darker=(c,u)=>'#'+[1,3,5].map(n=>Math.round(parseInt(c.slice(n,n+2),16)*u).toString(16).padStart(2,'0')).join('')
const wingRows=(turn,side,size)=>shapeRows('wing'+[turn,side,size],76*size,(x,y)=>{
 const co=Math.cos(turn*Math.PI/180),si=Math.sin(turn*Math.PI/180),q=[(x*co+y*si)*side/size,(y*co-x*si)/size],arm=offLine(...q,wingArm)
 if(arm<4.2)return arm<2?'H':'M'
 for(const [a,b,wide] of feathers){
  const dx=b[0]-a[0],dy=b[1]-a[1],long=Math.hypot(dx,dy),u=((q[0]-a[0])*dx+(q[1]-a[1])*dy)/long/long,v=((q[1]-a[1])*dx-(q[0]-a[0])*dy)/long
  // Widest at two thirds, round at the tip.
  const half=wide*(u<.66?.72+.42*u:Math.sqrt(Math.max(0,1-((u-.66)/.36)**2)))
  if(u<0||half<1||Math.abs(v)>half)continue
  return v<-half*.4?'H':v<half*.42?'M':'S'
 }
})
function wingAura(p,face,side,kind,now,lit=true,size=1){
 const [fill,edge,core]=wingInk[kind]||kind,pale=brightOf(core)>brightOf(fill),wide=lit&&lit!=='rest'
 const ink={H:pale?core:fill,M:fill,S:!pale?core:brightOf(edge)<brightOf(fill)?edge:darker(fill,.68),G:edge,g:darker(edge,.8)},turn=((Math.round(face/15)*15)%360+360)%360
 const rows=wingRows(turn,side,+((wide?1:.72)*size).toFixed(2)),beat=Math.floor(now*3)
 const shards=lit===true&&kind==='dark'?[[72,-33],[75,-9],[62,18],[42,30]].map(([x,y],n)=>pixelArt(pt(bearing(O,[x*side*size,y*size])+face,Math.hypot(x,y)*size).map(v=>Math.round(v/3)*3),(beat+n)%2?['.K.','KKK','.K.']:['K','K','K'],{K:'#1a0826'},{outline:edge})).join(''):''
 return g(p,'<g data-aura="wing"'+(lit?'':' opacity=".5"')+'>'+pixelArt(O,lit===true?glowRows(rows,beat%2?'g':'G'):rows,ink,{outline:lit===true?darker(edge,beat%2?.5:.62):true})+shards+'</g>')
}
// A tongue of fire as a path.
const flameTongue=(r,h,w,lean)=>`M${-w} ${-r} C${-w*1.25} ${-r-h*.42} ${lean-w*.55} ${-r-h*.5} ${lean} ${-r-h} C${lean+w*.35} ${-r-h*.55} ${w*1.3} ${-r-h*.4} ${w} ${-r}Z`
// A boss who is defeated: the token shrinks and fades, a ring opens and specks rise.
// Only for bosses who are really brought down. Those who leave, give up or change
// just go. `token` is what was drawn there, `age` the seconds since the kill.
const fallTime=1.05
function bossFall(p,key,token,age,color=red,speck=color){
 const gone=ramp(age,0,fallTime)
 if(age<0||gone>=1)return ''
 return g(p,'<g data-fallen="'+key+'" opacity="'+(1-gone)+'"><g transform="scale('+(1-.3*gone)+')">'+token+'</g></g>'+
  circle(O,24+20*gone,color,2.4*(1-gone),'none',1-gone)+
  seq(10).map(n=>{
   const [x,y]=pt(36*n+9,12+(20+7*(n%3))*gone)
   return '<rect x="'+(x-2)+'" y="'+(y-14*gone-2)+'" width="4" height="4" fill="'+(n%2?speck:'#bbdfff')+'" opacity="'+(1-gone)+'" transform="rotate('+(45+90*gone)+' '+x+' '+(y-14*gone)+')"/>'
  }).join(''))
}
const symbolColor={'○':'#ff514d','×':'#32e6ff','△':'#8aff4e','□':'#d95bff'}
// Labels are in screen coordinates, even when the arena or player turns.
// Signs stay centred above the role. Status icons attach to its upper-right
// corner, in the same local coordinates for live play and still diagrams.
const headMark=(art,lift=28,scale=1)=>'<g data-head="true" transform="translate(0 -'+lift+') scale('+scale+')">'+art+'</g>'
const statusTile=(n,count=1)=>({src:statusSrc(n,count),label:effectInfo[n][1]+(stackStatus.includes(n)||count>1?' '+count+' 層':''),id:n,count})
// One rule for every status: the row starts on the upper-right corner and runs
// right at one size. Dynamis stacks come first, then the number in line.
// `side` -1 hangs the row on the upper-left corner, for who has a neighbour.
const statusWidth=17
const statusRank=({id,empty})=>empty||leadingStatus.includes(id)?0:numbers.includes(id)?1:2
function statusRow(icons,halfWidth=16.5,side=1){
 if(!icons.length)return ''
 icons=[...icons].sort((a,b)=>statusRank(a)-statusRank(b))
 return '<g data-status-row="'+icons.length+'" transform="translate('+(side>0?halfWidth+1.25:-halfWidth-1.25-(icons.length-1)*statusWidth)+' -17)">'+icons.map(({src,label,number,id,count,empty,left,above},j)=>{
  if(empty)return '<g transform="scale(.86)"><title>潛能量高漲 0 層</title>'+badge('0')+'</g>'
  const width=statusWidth,height=width*4/3,dx=j*width
  return '<g'+(number?' data-number="'+number+'"':'')+(id?' data-effect-id="'+id+'" data-stacks="'+count+'"':'')+'><title>'+label+'</title>'+sprite(src,dx-width/2,-height/2,width,height)+
   (left?'<g data-left="'+left+'" stroke="#0a111c" stroke-width="3" stroke-linejoin="round" paint-order="stroke fill">'+txt([dx,(height/2+4.5)*(above?-1:1)],left,'#ffffff',11)+'</g>':'')+'</g>'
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
// The white arrow beyond a tile that shows which way the player faces. Tiles
// are square, so it moves out a little to pass their corners.
const frontMark=(p,turn,foot,tip,notch=foot+3)=>g(offset(p,...pt(turn,6*Math.abs(Math.sin(turn*Math.PI/90)))),`<path d="M-9 -${foot} L0 -${tip} L9 -${foot} L0 -${notch} Z" fill="#fff" stroke="#071325" stroke-width="2.1" stroke-linejoin="round"/>`,turn)
// The icons are separate from debuffs and from party-applied signs.
// Ages are on the encounter clock, including when scrubbing in reverse.
// SVG sources are kept at their native viewBox. All instances in a
// frame can reuse the same paths without decoding another image.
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
// Enemy nameplate. The cast fill advances with game time, independent
// of playback speed, frame rate, step changes, and targetability.
// A cast bar with the skill's name above it. `source` is who casts.
function castBar(at,label,width,progress,source=''){
 const filled=progress*width,font=Math.min(14,(width+7)/label.length)
 const edge=filled<.5?'':'<path d="M'+filled+' -2.5v5" stroke="#fffbde" stroke-width="1.6"/>'
 const bar='<rect x="-1" y="-3.5" width="'+(width+2)+'" height="7" rx="1.7" fill="url(#cast-track)" stroke="#160f09" stroke-width="1.5"/>'+
  '<path d="M0 3.1h'+width+'" stroke="#b99a70" stroke-width=".85"/>'+
  '<rect y="-2.5" width="'+filled+'" height="5" rx=".7" fill="url(#cast-fill)"/>'+edge
 return '<g data-caster="'+source+'" data-cast="'+label+'" data-progress="'+progress.toFixed(5)+'" pointer-events="none">'+
  g(at,'<g stroke="#1c100b" stroke-width="2.9" stroke-linejoin="round" paint-order="stroke fill">'+
  txt([0,-11.7],label,'#fff9e8',font)+'</g>'+g([-width/2,0],bar))+'</g>'
}
function castDefs(){
 const gradient=(id,colors)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 return gradient('cast-track',['#140c08','#2a1b13','#37261b','#553e29'])+
  gradient('cast-fill',['#ba843b','#ffe99c','#fffbe2','#fff3b9','#d29d51'])
}
// Gradients and signs that the parts above refer to.
const signDefs=`<radialGradient id="enemy"><stop stop-color="#ac314d"/><stop offset="1" stop-color="#45182e"/></radialGradient>
<g id="ff-stack" fill="none" stroke="#362109" stroke-linejoin="round" stroke-width="2.1" paint-order="stroke fill"><circle id="stack-RaidPlan_01_2" cx="50.5" cy="50.5" r="36.5" stroke="#D9CBAD" stroke-width="2"/><path id="stack-RaidPlan_02_1" d="M20.2578 37.0225C19.7179 36.3941 18.7709 36.3224 18.1425 36.8622C17.5141 37.4021 17.4424 38.3491 17.9822 38.9775L20.2578 37.0225ZM17.9822 60.0225C17.4424 60.6509 17.5141 61.5979 18.1425 62.1378C18.7709 62.6776 19.7179 62.6059 20.2578 61.9775L17.9822 60.0225ZM29 49.5L30.1378 50.4775C30.6207 49.9153 30.6207 49.0847 30.1378 48.5225L29 49.5ZM17.9822 38.9775L27.8622 50.4775L30.1378 48.5225L20.2578 37.0225L17.9822 38.9775ZM27.8622 48.5225L17.9822 60.0225L20.2578 61.9775L30.1378 50.4775L27.8622 48.5225Z" fill="#D9CBAD"/><path id="stack-RaidPlan_03_1" d="M11.1378 37.0225C10.5979 36.3941 9.65089 36.3224 9.02252 36.8622C8.39414 37.4021 8.32239 38.3491 8.86224 38.9775L11.1378 37.0225ZM8.86224 60.0225C8.32239 60.6509 8.39414 61.5979 9.02252 62.1378C9.65089 62.6776 10.5979 62.6059 11.1378 61.9775L8.86224 60.0225ZM19.88 49.5L21.0178 50.4775C21.5007 49.9153 21.5007 49.0847 21.0178 48.5225L19.88 49.5ZM8.86224 38.9775L18.7422 50.4775L21.0178 48.5225L11.1378 37.0225L8.86224 38.9775ZM18.7422 48.5225L8.86224 60.0225L11.1378 61.9775L21.0178 50.4775L18.7422 48.5225Z" fill="#D9CBAD"/><path id="stack-RaidPlan_04_1" d="M80.7422 61.9775C81.2821 62.6059 82.2291 62.6776 82.8575 62.1378C83.4859 61.5979 83.5576 60.6509 83.0178 60.0225L80.7422 61.9775ZM83.0178 38.9775C83.5576 38.3491 83.4859 37.4021 82.8575 36.8622C82.2291 36.3224 81.2821 36.3941 80.7422 37.0225L83.0178 38.9775ZM72 49.5L70.8622 48.5225C70.3793 49.0847 70.3793 49.9153 70.8622 50.4775L72 49.5ZM83.0178 60.0225L73.1378 48.5225L70.8622 50.4775L80.7422 61.9775L83.0178 60.0225ZM73.1378 50.4775L83.0178 38.9775L80.7422 37.0225L70.8622 48.5225L73.1378 50.4775Z" fill="#D9CBAD"/><path id="stack-RaidPlan_05_1" d="M89.8622 61.9775C90.4021 62.6059 91.3491 62.6776 91.9775 62.1378C92.6059 61.5979 92.6776 60.6509 92.1378 60.0225L89.8622 61.9775ZM92.1378 38.9775C92.6776 38.3491 92.6059 37.4021 91.9775 36.8622C91.3491 36.3224 90.4021 36.3941 89.8622 37.0225L92.1378 38.9775ZM81.12 49.5L79.9822 48.5225C79.4993 49.0847 79.4993 49.9153 79.9822 50.4775L81.12 49.5ZM92.1378 60.0225L82.2578 48.5225L79.9822 50.4775L89.8622 61.9775L92.1378 60.0225ZM82.2578 50.4775L92.1378 38.9775L89.8622 37.0225L79.9822 48.5225L82.2578 50.4775Z" fill="#D9CBAD"/><path id="stack-RaidPlan_06_1" d="M63.0434 19.3377C63.6718 18.7979 63.7436 17.8508 63.2037 17.2225C62.6639 16.5941 61.7168 16.5223 61.0885 17.0622L63.0434 19.3377ZM40.0434 17.0622C39.4151 16.5223 38.468 16.5941 37.9282 17.2225C37.3883 17.8508 37.4601 18.7979 38.0885 19.3377L40.0434 17.0622ZM50.5659 28.08L49.5885 29.2177C50.1506 29.7007 50.9813 29.7007 51.5434 29.2177L50.5659 28.08ZM61.0885 17.0622L49.5885 26.9422L51.5434 29.2177L63.0434 19.3377L61.0885 17.0622ZM51.5434 26.9422L40.0434 17.0622L38.0885 19.3377L49.5885 29.2177L51.5434 26.9422Z" fill="#D9CBAD"/><path id="stack-RaidPlan_07_1" d="M63.0434 10.2177C63.6718 9.67788 63.7436 8.73084 63.2037 8.10247C62.6639 7.4741 61.7168 7.40234 61.0885 7.9422L63.0434 10.2177ZM40.0434 7.9422C39.4151 7.40234 38.468 7.4741 37.9282 8.10247C37.3883 8.73084 37.4601 9.67788 38.0885 10.2177L40.0434 7.9422ZM50.5659 18.96L49.5885 20.0977C50.1506 20.5807 50.9813 20.5807 51.5434 20.0977L50.5659 18.96ZM61.0885 7.9422L49.5885 17.8222L51.5434 20.0977L63.0434 10.2177L61.0885 7.9422ZM51.5434 17.8222L40.0434 7.9422L38.0885 10.2177L49.5885 20.0977L51.5434 17.8222Z" fill="#D9CBAD"/><path id="stack-RaidPlan_08_1" d="M38.0885 81.8222C37.4601 82.362 37.3883 83.3091 37.9282 83.9374C38.468 84.5658 39.4151 84.6376 40.0435 84.0977L38.0885 81.8222ZM61.0885 84.0977C61.7168 84.6376 62.6639 84.5658 63.2037 83.9374C63.7436 83.3091 63.6718 82.362 63.0435 81.8222L61.0885 84.0977ZM50.566 73.08L51.5435 71.9422C50.9813 71.4592 50.1506 71.4592 49.5885 71.9422L50.566 73.08ZM40.0435 84.0977L51.5435 74.2177L49.5885 71.9422L38.0885 81.8222L40.0435 84.0977ZM49.5885 74.2177L61.0885 84.0977L63.0435 81.8222L51.5435 71.9422L49.5885 74.2177Z" fill="#D9CBAD"/><path id="stack-RaidPlan_09_1" d="M38.0885 90.9422C37.4601 91.482 37.3883 92.4291 37.9282 93.0574C38.468 93.6858 39.4151 93.7576 40.0435 93.2177L38.0885 90.9422ZM61.0885 93.2177C61.7168 93.7576 62.6639 93.6858 63.2037 93.0574C63.7436 92.4291 63.6718 91.482 63.0435 90.9422L61.0885 93.2177ZM50.566 82.2L51.5435 81.0622C50.9813 80.5792 50.1506 80.5792 49.5885 81.0622L50.566 82.2ZM40.0435 93.2177L51.5435 83.3377L49.5885 81.0622L38.0885 90.9422L40.0435 93.2177ZM49.5885 83.3377L61.0885 93.2177L63.0435 90.9422L51.5435 81.0622L49.5885 83.3377Z" fill="#D9CBAD"/></g><g id="ff-player-prox" fill="none" stroke="#061831" stroke-linejoin="round" stroke-width="3.6" paint-order="stroke fill"><path id="player-prox-RaidPlan_02_2" d="M49.6 23.5C49.6 24.3284 50.2716 25 51.1 25C51.9284 25 52.6 24.3284 52.6 23.5H49.6ZM49.6 12.5V23.5H52.6V12.5H49.6Z" fill="#999999"/><path id="player-prox-RaidPlan_04_2" d="M20.7093 76.5945C21.4267 76.1803 21.6725 75.2629 21.2583 74.5455C20.8441 73.8281 19.9267 73.5823 19.2093 73.9965L20.7093 76.5945ZM11.183 82.0945L20.7093 76.5945L19.2093 73.9965L9.68301 79.4965L11.183 82.0945Z" fill="#999999"/><path id="player-prox-RaidPlan_06_2" d="M81.7471 73.8792C81.0297 73.4649 80.1123 73.7108 79.6981 74.4282C79.2839 75.1456 79.5297 76.063 80.2471 76.4772L81.7471 73.8792ZM91.2734 79.3792L81.7471 73.8792L80.2471 76.4772L89.7734 81.9772L91.2734 79.3792Z" fill="#999999"/><path id="player-prox-RaidPlan_01_1" d="M41.7584 27.3292C41.3879 28.0701 41.6882 28.9712 42.4292 29.3416C43.1702 29.7121 44.0712 29.4118 44.4416 28.6708L41.7584 27.3292ZM57.7584 28.6708C58.1288 29.4118 59.0299 29.7121 59.7708 29.3416C60.5118 28.9712 60.8121 28.0701 60.4416 27.3292L57.7584 28.6708ZM51.1 12L52.4416 11.3292C52.1876 10.821 51.6682 10.5 51.1 10.5C50.5318 10.5 50.0125 10.821 49.7584 11.3292L51.1 12ZM44.4416 28.6708L52.4416 12.6708L49.7584 11.3292L41.7584 27.3292L44.4416 28.6708ZM49.7584 12.6708L57.7584 28.6708L60.4416 27.3292L52.4416 11.3292L49.7584 12.6708Z" fill="#96CBF7"/><path id="player-prox-RaidPlan_03_1" d="M27.9463 81.471C28.7732 81.4214 29.4033 80.7108 29.3537 79.8838C29.3041 79.0569 28.5935 78.4268 27.7665 78.4764L27.9463 81.471ZM21.1082 66.9438C21.5646 66.2524 21.3742 65.322 20.6829 64.8655C19.9916 64.4091 19.0611 64.5995 18.6046 65.2908L21.1082 66.9438ZM10 81.0455L8.74823 80.219C8.43518 80.6931 8.41688 81.3035 8.70096 81.7955C8.98504 82.2875 9.52274 82.5768 10.0899 82.5428L10 81.0455ZM27.7665 78.4764L9.91013 79.5482L10.0899 82.5428L27.9463 81.471L27.7665 78.4764ZM11.2518 81.872L21.1082 66.9438L18.6046 65.2908L8.74823 80.219L11.2518 81.872Z" fill="#96CBF7"/><path id="player-prox-RaidPlan_05_1" d="M82.3518 65.1735C81.8953 64.4822 80.9648 64.2918 80.2735 64.7482C79.5822 65.2047 79.3918 66.1352 79.8482 66.8265L82.3518 65.1735ZM73.1899 78.3591C72.3629 78.3095 71.6523 78.9396 71.6027 79.7665C71.5531 80.5935 72.1832 81.3041 73.0101 81.3537L73.1899 78.3591ZM90.9564 80.9282L90.8665 82.4255C91.4337 82.4595 91.9714 82.1702 92.2554 81.6782C92.5395 81.1862 92.5212 80.5759 92.2082 80.1017L90.9564 80.9282ZM79.8482 66.8265L89.7046 81.7547L92.2082 80.1017L82.3518 65.1735L79.8482 66.8265ZM91.0463 79.4309L73.1899 78.3591L73.0101 81.3537L90.8665 82.4255L91.0463 79.4309Z" fill="#96CBF7"/></g><g id="ff-area-prox" fill="none"><path d="M100 50C100 77.6142 77.6142 100 50 100C22.3858 100 0 77.6142 0 50C0 22.3858 22.3858 0 50 0C77.6142 0 100 22.3858 100 50ZM12.5 50C12.5 70.7107 29.2893 87.5 50 87.5C70.7107 87.5 87.5 70.7107 87.5 50C87.5 29.2893 70.7107 12.5 50 12.5C29.2893 12.5 12.5 29.2893 12.5 50Z" fill="url(#area-prox-RaidPlan_02_2)"/><circle id="area-prox-RaidPlan_01_1" cx="50" cy="50" r="8" fill="#DD6E7A"/><defs><radialGradient id="area-prox-RaidPlan_02_2" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(50 50) rotate(90) scale(50)"><stop offset="0.770833" stop-color="#DD6E7A" stop-opacity="0"/><stop offset="1" stop-color="#DD6E7A"/></radialGradient></defs></g><g id="ff-knock" fill="none" stroke="#100f0d" stroke-linejoin="round" stroke-width="1.45" paint-order="stroke fill"><path id="knock-RaidPlan_01_1" d="M40.9528 11.726C40.3597 12.3043 40.3477 13.254 40.926 13.8472C41.5043 14.4403 42.454 14.4523 43.0472 13.874L40.9528 11.726ZM56.9529 13.874C57.546 14.4523 58.4957 14.4403 59.074 13.8472C59.6523 13.254 59.6403 12.3043 59.0472 11.726L56.9529 13.874ZM50 5L51.0472 3.926C50.4646 3.358 49.5354 3.358 48.9528 3.926L50 5ZM43.0472 13.874L51.0472 6.074L48.9528 3.926L40.9528 11.726L43.0472 13.874ZM48.9528 6.074L56.9529 13.874L59.0472 11.726L51.0472 3.926L48.9528 6.074Z" fill="#D9CBAD"/><path id="knock-RaidPlan_02_2" d="M40.9528 18.926C40.3597 19.5043 40.3477 20.454 40.926 21.0472C41.5043 21.6403 42.454 21.6523 43.0472 21.074L40.9528 18.926ZM56.9529 21.074C57.546 21.6523 58.4957 21.6403 59.074 21.0472C59.6523 20.454 59.6403 19.5043 59.0472 18.926L56.9529 21.074ZM50 12.2L51.0472 11.126C50.4646 10.558 49.5354 10.558 48.9529 11.126L50 12.2ZM43.0472 21.074L51.0472 13.274L48.9529 11.126L40.9528 18.926L43.0472 21.074ZM48.9529 13.274L56.9529 21.074L59.0472 18.926L51.0472 11.126L48.9529 13.274Z" fill="#D9CBAD"/><path id="knock-RaidPlan_03_1" d="M71.1102 16.0156C70.2818 16.0051 69.6018 16.6681 69.5913 17.4964C69.5808 18.3248 70.2438 19.0048 71.0722 19.0153L71.1102 16.0156ZM80.905 28.8481C80.9155 29.6765 81.5955 30.3395 82.4239 30.329C83.2522 30.3185 83.9152 29.6385 83.9048 28.8102L80.905 28.8481ZM82.2635 17.6569L83.7633 17.6379C83.753 16.8243 83.096 16.1673 82.2824 16.157L82.2635 17.6569ZM71.0722 19.0153L82.2445 19.1567L82.2824 16.157L71.1102 16.0156L71.0722 19.0153ZM80.7636 17.6758L80.905 28.8481L83.9048 28.8102L83.7633 17.6379L80.7636 17.6758Z" fill="#D9CBAD"/><path id="knock-RaidPlan_04_2" d="M66.019 21.1067C65.1906 21.0962 64.5106 21.7592 64.5001 22.5876C64.4896 23.416 65.1527 24.096 65.981 24.1065L66.019 21.1067ZM75.8138 33.9393C75.8243 34.7676 76.5043 35.4307 77.3327 35.4202C78.1611 35.4097 78.8241 34.7297 78.8136 33.9013L75.8138 33.9393ZM77.1723 22.748L78.6722 22.729C78.6619 21.9155 78.0048 21.2584 77.1913 21.2481L77.1723 22.748ZM65.981 24.1065L77.1533 24.2479L77.1913 21.2481L66.019 21.1067L65.981 24.1065ZM75.6724 22.767L75.8138 33.9393L78.8136 33.9013L78.6722 22.729L75.6724 22.767Z" fill="#D9CBAD"/><path id="knock-RaidPlan_05_1" d="M16.0156 28.8102C16.0051 29.6385 16.6681 30.3185 17.4964 30.329C18.3248 30.3395 19.0048 29.6765 19.0153 28.8481L16.0156 28.8102ZM28.8481 19.0153C29.6765 19.0048 30.3395 18.3248 30.329 17.4965C30.3185 16.6681 29.6385 16.0051 28.8102 16.0156L28.8481 19.0153ZM17.6569 17.6569L17.6379 16.157C16.8243 16.1673 16.1673 16.8243 16.157 17.6379L17.6569 17.6569ZM19.0153 28.8481L19.1567 17.6759L16.157 17.6379L16.0156 28.8102L19.0153 28.8481ZM17.6758 19.1567L28.8481 19.0153L28.8102 16.0156L17.6379 16.157L17.6758 19.1567Z" fill="#D9CBAD"/><path id="knock-RaidPlan_06_2" d="M21.1067 33.9013C21.0962 34.7297 21.7592 35.4097 22.5876 35.4202C23.416 35.4307 24.096 34.7677 24.1065 33.9393L21.1067 33.9013ZM33.9393 24.1065C34.7677 24.096 35.4307 23.416 35.4202 22.5876C35.4097 21.7593 34.7297 21.0962 33.9013 21.1067L33.9393 24.1065ZM22.748 22.748L22.729 21.2481C21.9155 21.2584 21.2584 21.9155 21.2481 22.729L22.748 22.748ZM24.1065 33.9393L24.2479 22.767L21.2481 22.729L21.1067 33.9013L24.1065 33.9393ZM22.767 24.2479L33.9393 24.1065L33.9013 21.1067L22.729 21.2481L22.767 24.2479Z" fill="#D9CBAD"/><path id="knock-RaidPlan_07_1" d="M11.726 59.0472C12.3043 59.6403 13.254 59.6523 13.8472 59.074C14.4403 58.4957 14.4523 57.546 13.874 56.9528L11.726 59.0472ZM13.874 43.0471C14.4523 42.454 14.4403 41.5043 13.8472 40.926C13.254 40.3477 12.3043 40.3597 11.726 40.9528L13.874 43.0471ZM5 50L3.926 48.9528C3.358 49.5354 3.358 50.4646 3.926 51.0472L5 50ZM13.874 56.9528L6.074 48.9528L3.926 51.0472L11.726 59.0472L13.874 56.9528ZM6.074 51.0472L13.874 43.0471L11.726 40.9528L3.926 48.9528L6.074 51.0472Z" fill="#D9CBAD"/><path id="knock-RaidPlan_08_2" d="M18.926 59.0472C19.5043 59.6403 20.454 59.6523 21.0471 59.074C21.6403 58.4957 21.6523 57.546 21.074 56.9528L18.926 59.0472ZM21.074 43.0471C21.6523 42.454 21.6403 41.5043 21.0471 40.926C20.454 40.3477 19.5043 40.3597 18.926 40.9528L21.074 43.0471ZM12.2 50L11.126 48.9528C10.558 49.5354 10.558 50.4646 11.126 51.0471L12.2 50ZM21.074 56.9528L13.274 48.9528L11.126 51.0471L18.926 59.0472L21.074 56.9528ZM13.274 51.0471L21.074 43.0471L18.926 40.9528L11.126 48.9528L13.274 51.0471Z" fill="#D9CBAD"/><path id="knock-RaidPlan_09_1" d="M88.274 40.9528C87.6957 40.3597 86.746 40.3477 86.1528 40.926C85.5597 41.5043 85.5477 42.454 86.126 43.0472L88.274 40.9528ZM86.126 56.9529C85.5477 57.546 85.5597 58.4957 86.1528 59.074C86.746 59.6523 87.6957 59.6403 88.274 59.0472L86.126 56.9529ZM95 50L96.074 51.0472C96.642 50.4646 96.642 49.5354 96.074 48.9528L95 50ZM86.126 43.0472L93.926 51.0472L96.074 48.9528L88.274 40.9528L86.126 43.0472ZM93.926 48.9528L86.126 56.9529L88.274 59.0472L96.074 51.0472L93.926 48.9528Z" fill="#D9CBAD"/><path id="knock-RaidPlan_10_2" d="M81.074 40.9528C80.4957 40.3597 79.546 40.3477 78.9528 40.926C78.3597 41.5043 78.3477 42.454 78.926 43.0472L81.074 40.9528ZM78.926 56.9529C78.3477 57.546 78.3597 58.4957 78.9528 59.074C79.546 59.6523 80.4957 59.6403 81.074 59.0472L78.926 56.9529ZM87.8 50L88.874 51.0472C89.442 50.4646 89.442 49.5354 88.874 48.9529L87.8 50ZM78.926 43.0472L86.726 51.0472L88.874 48.9529L81.074 40.9528L78.926 43.0472ZM86.726 48.9529L78.926 56.9529L81.074 59.0472L88.874 51.0472L86.726 48.9529Z" fill="#D9CBAD"/><path id="knock-RaidPlan_11_1" d="M28.8102 83.9048C29.6385 83.9152 30.3185 83.2522 30.329 82.4239C30.3395 81.5955 29.6765 80.9155 28.8481 80.905L28.8102 83.9048ZM19.0153 71.0722C19.0048 70.2438 18.3248 69.5808 17.4965 69.5913C16.6681 69.6018 16.0051 70.2818 16.0156 71.1101L19.0153 71.0722ZM17.6569 82.2634L16.157 82.2824C16.1673 83.096 16.8243 83.753 17.6379 83.7633L17.6569 82.2634ZM28.8481 80.905L17.6758 80.7636L17.6379 83.7633L28.8102 83.9048L28.8481 80.905ZM19.1567 82.2445L19.0153 71.0722L16.0156 71.1101L16.157 82.2824L19.1567 82.2445Z" fill="#D9CBAD"/><path id="knock-RaidPlan_12_2" d="M33.9013 78.8136C34.7297 78.8241 35.4097 78.161 35.4202 77.3327C35.4307 76.5043 34.7677 75.8243 33.9393 75.8138L33.9013 78.8136ZM24.1065 65.981C24.096 65.1526 23.416 64.4896 22.5876 64.5001C21.7593 64.5106 21.0962 65.1906 21.1067 66.019L24.1065 65.981ZM22.748 77.1723L21.2481 77.1913C21.2584 78.0048 21.9155 78.6619 22.729 78.6722L22.748 77.1723ZM33.9393 75.8138L22.767 75.6724L22.729 78.6722L33.9013 78.8136L33.9393 75.8138ZM24.2479 77.1533L24.1065 65.981L21.1067 66.019L21.2481 77.1913L24.2479 77.1533Z" fill="#D9CBAD"/><path id="knock-RaidPlan_13_1" d="M59.0472 88.274C59.6403 87.6957 59.6523 86.746 59.074 86.1528C58.4957 85.5597 57.546 85.5477 56.9528 86.126L59.0472 88.274ZM43.0471 86.126C42.454 85.5477 41.5043 85.5597 40.926 86.1528C40.3477 86.746 40.3597 87.6957 40.9528 88.274L43.0471 86.126ZM50 95L48.9528 96.074C49.5354 96.642 50.4646 96.642 51.0472 96.074L50 95ZM56.9528 86.126L48.9528 93.926L51.0472 96.074L59.0472 88.274L56.9528 86.126ZM51.0472 93.926L43.0471 86.126L40.9528 88.274L48.9528 96.074L51.0472 93.926Z" fill="#D9CBAD"/><path id="knock-RaidPlan_14_2" d="M59.0472 81.074C59.6403 80.4957 59.6523 79.546 59.074 78.9529C58.4957 78.3597 57.546 78.3477 56.9528 78.926L59.0472 81.074ZM43.0471 78.926C42.454 78.3477 41.5043 78.3597 40.926 78.9529C40.3477 79.546 40.3597 80.4957 40.9528 81.074L43.0471 78.926ZM50 87.8L48.9528 88.874C49.5354 89.442 50.4646 89.442 51.0471 88.874L50 87.8ZM56.9528 78.926L48.9528 86.726L51.0471 88.874L59.0472 81.074L56.9528 78.926ZM51.0471 86.726L43.0471 78.926L40.9528 81.074L48.9528 88.874L51.0471 86.726Z" fill="#D9CBAD"/><path id="knock-RaidPlan_15_1" d="M83.9048 71.1102C83.9152 70.2818 83.2522 69.6018 82.4239 69.5913C81.5955 69.5808 80.9155 70.2438 80.905 71.0722L83.9048 71.1102ZM71.0722 80.905C70.2438 80.9155 69.5808 81.5955 69.5913 82.4239C69.6018 83.2522 70.2818 83.9152 71.1102 83.9048L71.0722 80.905ZM82.2635 82.2635L82.2824 83.7633C83.096 83.753 83.753 83.096 83.7633 82.2824L82.2635 82.2635ZM80.905 71.0722L80.7636 82.2445L83.7633 82.2824L83.9048 71.1102L80.905 71.0722ZM82.2445 80.7636L71.0722 80.905L71.1102 83.9048L82.2824 83.7633L82.2445 80.7636Z" fill="#D9CBAD"/><path id="knock-RaidPlan_16_2" d="M78.8136 66.019C78.8241 65.1906 78.1611 64.5106 77.3327 64.5001C76.5043 64.4896 75.8243 65.1526 75.8138 65.981L78.8136 66.019ZM65.981 75.8138C65.1527 75.8243 64.4896 76.5043 64.5001 77.3327C64.5106 78.161 65.1906 78.8241 66.019 78.8136L65.981 75.8138ZM77.1723 77.1723L77.1913 78.6722C78.0048 78.6619 78.6619 78.0048 78.6722 77.1913L77.1723 77.1723ZM75.8138 65.981L75.6724 77.1533L78.6722 77.1913L78.8136 66.019L75.8138 65.981ZM77.1533 75.6724L65.981 75.8138L66.019 78.8136L77.1913 78.6722L77.1533 75.6724Z" fill="#D9CBAD"/></g>
 <linearGradient id="cueGold" x2="0" y2="1"><stop stop-color="#fffbcf"/><stop offset=".45" stop-color="#ffcb3d"/><stop offset="1" stop-color="#eb6512"/></linearGradient>
 <linearGradient id="cueRed"><stop stop-color="#a92115"/><stop offset=".4" stop-color="#ff763e"/><stop offset=".7" stop-color="#ed3826"/><stop offset="1" stop-color="#a41917"/></linearGradient>
 <filter id="glow" x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur stdDeviation="3.3"/></filter>
`
// A waymark at a position in game coordinates. Its sign stays upright when a
// picture turns the arena, so the place can be given separately.
const markOrder='A1B2C3D4'
function waymark(name,x,z,at=[(x-100)*unit,(z-100)*unit]){
 const i=markOrder.indexOf(name),letter=i%2===0,tone=wayColors[i>>1],size=letter?30:23
 const half=(letter?wayHalf.circle:wayHalf.square)*unit
 const shape=attrs=>letter?'<circle r="'+half+'" '+attrs+'/>':
  '<rect x="'+(-half)+'" y="'+(-half)+'" width="'+(2*half)+'" height="'+(2*half)+'" '+attrs+'/>'
 const base=shape('fill="'+tone+'" fill-opacity=".28" stroke="'+tone+'" stroke-width="4" stroke-opacity=".6" filter="url(#glow)"')+
  shape('fill="#091225" fill-opacity=".44" stroke="'+tone+'" stroke-width="2.2"')+
  shape('fill="none" stroke="white" stroke-width=".76" stroke-opacity=".84"')
 return g(at,'<g data-waymark="'+name+'" data-base="'+(letter?'circle':'square')+'"><title>'+name+'　X '+x+'　Z '+z+'</title>'+base+sprite(waySrc(name),-size/2,-size/2,size,size)+'</g>')
}
