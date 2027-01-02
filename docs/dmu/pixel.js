// The pictures this fight draws itself, as pixel art (see pixelArt in shared/draw.js).
// Small ones are rows of letters. Large ones, and those that turn, follow a rule that
// says which letter a cell gets, so the cells stand upright in every direction. The
// rules count in cells from the middle. `key` names everything that changes the look.
const cells=(key,reach,ink)=>shapeRows('dmu '+key,reach*pixelCell,(x,y)=>ink(x/pixelCell,y/pixelCell))
// The cell (x, y) as it lies in a picture that was turned by `deg` and grew by `size`.
const unturn=(x,y,deg,size=1)=>{const a=deg*Math.PI/180,c=Math.cos(a)/size,s=Math.sin(a)/size;return [x*c+y*s,y*c-x*s]}
// A dark line wherever one part of a picture meets the next. A letter and its capital
// are two shades of one part, and so are those in `same`. O(cells), then from memory.
const seamed=new WeakMap()
function seams(rows,same=''){
 if(seamed.has(rows))return seamed.get(rows)
 const part=c=>same.includes(c)?same[0]:c.toLowerCase(),out=rows.map((row,y)=>[...row].map((c,x)=>c!=='.'&&[[1,0],[-1,0],[0,1],[0,-1]].some(([d,e])=>{
  const n=rows[y+e]?.[x+d]
  return n&&n!=='.'&&part(c)<part(n)
 })?'0':c).join(''))
 seamed.set(rows,out)
 return out
}
// How far q is from the line a-b.
const fromLine=([x,y],[ax,ay],[bx,by])=>{
 const dx=bx-ax,dy=by-ay,u=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)))
 return Math.hypot(x-ax-dx*u,y-ay-dy*u)
}

// The orbs: blue and white when it is real, dark red with a question mark when false.
const realOrb=['..lllll..','.lLLWLLb.','lLLWWWLbb','lLWWWWWLb','lLLWWWLLb','lLLLWLLbb','lLLLLLbbd','.bbbbbbd.','..bbddd..']
const falseOrb=['..ooooo..','.orYYYrr.','orYYrYYrr','orrrrYYrr','orrrYYrrr','orrrYrrrd','orrrrrrrd','.rrrYrrd.','..rrddd..']
const orbInk={l:'#a8e4ff',L:'#5fb4ff',b:'#2c62d8',d:'#173a94',W:'#ffffff',o:'#ff6a4a',r:'#a81c1c',Y:'#ffe27a'}
const orbArt=(p,real)=>pixelArt(p,real?realOrb:falseOrb,real?orbInk:{...orbInk,d:'#5c0c12'})

// The rings around him. Two strokes swell up to the orb at their end. Fire throws up
// tongues, ice has splinters that stick out, lightning runs in a zigzag.
const ringInk={火:{W:'#fff3b0',L:'#ffb02e',D:'#e0540f',K:'#8c2407'},冰:{W:'#ffffff',L:'#9deaff',D:'#3fa9e6',K:'#1c5c9c'},雷:{W:'#f6e8ff',L:'#bb7dff',D:'#7a35e8',K:'#43189a'}}
const ringStep=15
function ringRows(name,r,turn,way,beat){
 const R=Math.round(r/pixelCell),half=R+5
 return cells(['ring',name,R,turn,way,beat].join(),half,(x,y)=>{
  const far=Math.hypot(x,y),a=(((Math.atan2(y,x)*180/Math.PI-turn)*way)%360+360)%360,u=(a%180)/166
  let mid=R
  if(name==='雷')mid+=1.5*(Math.abs(((a+beat*12)%24)/12-1)*2-1)
  const w=u>1?0:4.4*Math.sin(Math.PI*Math.min(.84,u*.84+.04)),d=Math.abs(far-mid)
  if(d<w*.24)return 'W'
  if(d<w*.5)return 'L'
  if(name==='火'&&far>mid){
   const k=((a*way+turn+beat*11)%22+22)%22/22,tall=(u<1?4.2:2)*(1-k)
   if(far-mid<w*.5+tall)return far-mid<w*.5+tall*.45?'L':'D'
  }
  if(name==='冰'&&far>mid){
   const k=Math.abs(((a+15)%30)/15-1)
   if(far-mid<4.6&&k<.34*(1-(far-mid)/5.4))return far-mid>3?'W':'L'
  }
  return d<.6?'D':'.'
 })
}
// The ring and its two orbs, apart, so that no ring covers an orb.
function magicRing(p,name,real,r,now,way){
 const step=Math.floor(now*3),turn=((step*ringStep*way)%360+360)%360
 return [pixelArt(p,ringRows(name,r,turn,way,step%2),ringInk[name]),[168,348].map(a=>{const q=(turn+a*way)*Math.PI/180;return orbArt(plus(p,[Math.round(Math.cos(q)*r),Math.round(Math.sin(q)*r)]),real)}).join('')]
}

// The ball of light at the statue, with sparks that jump from place to place.
const ballInk={purple:{W:'#ffffff',L:'#c9b4ff',M:'#7d55ff',D:'#4a25cf',K:'#2b1285'},yellow:{W:'#ffffff',L:'#fff09a',M:'#ffcb1f',D:'#d88a00',K:'#8a5200'}}
const ballRows=beat=>cells('ball'+beat,11,(x,y)=>{
 const far=Math.hypot(x,y),a=((Math.atan2(y,x)*180/Math.PI+beat*24)%72+72)%72
 const bolt=Math.abs(a-36-(Math.floor(far)%4<2?6:-6))*far*Math.PI/180
 if(far<2.6)return 'W'
 if(far>3.4&&far<11&&bolt<.75)return far>8.3?'L':'W'
 if(far>8.3)return '.'
 const lit=Math.hypot(x+2,y+2)
 return lit<4.4?'L':lit<7?'M':lit<9?'D':'K'
})
const statueBall=(p,purple,now)=>pixelArt(p,ballRows(Math.floor(now*4)%3),ballInk[purple?'purple':'yellow'],{outline:purple?'#1a0a55':'#5c3600'})

// The eye of the statue. Purple with a burning white middle: look away. Yellow with a
// question mark: look at it.
const askRows=['.RRRRR.','RRR.RRR','RR...RR','.....RR','....RR.','...RR..','...RR..','.......','...RR..','...RR..']
const asks=(x,y)=>askRows[y+5]?.[x+3]==='R'
const eyeRows=(away,beat)=>cells('eye'+away+beat,15,(x,y)=>{
 const inside=8.6*(1-Math.pow(Math.abs(x)/15.6,1.45))-Math.abs(y),far=Math.hypot(x,y)
 if(inside<0)return '.'
 if(!away&&asks(x,y))return 'R'
 if(!away&&seq(9).some(n=>asks(x+n%3-1,y+Math.floor(n/3)-1)))return 'W'
 if(inside<1.15)return 'L'
 if(away&&far<4.9)return far<2.3+beat*.6?'W':far<3.8?'M':'L'
 if(far<6.6)return away?'D':'L'
 return inside<2.3?'D':away?'K':'M'
})
const statueEye=(p,away,now)=>pixelArt(p,eyeRows(away,Math.floor(now*3)%2),away?{W:'#ffffff',L:'#dcb0ff',M:'#a54dff',D:'#6a1fc4',K:'#310a5c'}:{W:'#fff7cf',L:'#ffe27a',M:'#e89a10',D:'#b96d00',R:'#d3201f'},{outline:away?'#16032e':'#4a2a00'})

// The crystals of phase 3 in the frames they have in the game, and the one of earth.
const facet=(x,y)=>x+y<-3?'L':x+y<3?'M':'D'
const crystalRows={
 火:cells('火',7,(x,y)=>{const w=(y+7)*.62;return y>5||Math.abs(x)>w?'.':Math.abs(x)>w-1.1||y>4?(x<0?'W':'L'):facet(x,y)}),
 水:cells('水',5,(x,y)=>Math.max(Math.abs(x),Math.abs(y))>4.5?(x<4.5&&y<4.5?'W':'L'):facet(x,y)),
 風:cells('風',7,(x,y)=>{const d=Math.abs(x)+Math.abs(y);return d>7?'.':d>5.9?(x+y<0?'W':'L'):facet(x,y)})
}
const crystalInk={
 火:{W:'#ffe3bd',L:'#ffad72',M:'#ff7a3d',D:'#d94d1c'},
 水:{W:'#e4f6ff',L:'#8ccfff',M:'#4aa8f2',D:'#2377c8'},
 風:{W:'#dcffe6',L:'#8be8a8',M:'#43c774',D:'#1f9350'}
}
const earthRows=['GG.........GG','gGGG.....GGGg','.gGGGGGGGGGg.','..gGoOOOoGg..','..gGOWOOoGg..','...gOOOooG...','...gGoooGg...','....gGGGg....','.....gGg.....','.....gGg.....','......g......']
const earthInk={G:'#ffc933',g:'#b97a12',W:'#fff6d0',O:'#ff9d2b',o:'#c9610f'}

// A black hole, two yalms in radius when it has grown. Its rim turns.
const holeArt=(p,now,age)=>{
 const r=Math.max(2,Math.min(7,Math.round(2+age*12))),beat=Math.floor(now*3)%4
 return pixelArt(p,cells('hole'+r+','+beat,7,(x,y)=>{
  const far=Math.hypot(x,y),a=((Math.atan2(y,x)*180/Math.PI-beat*22.5-far*24)%90+90)%90
  return far>r+.3?'.':far>r-.8?(a<45?'L':'M'):far>r-2?(a<40?'M':'D'):far>r-3.4&&a<26?'D':'K'
 }),{L:'#bfa8ff',M:'#6c5cf0',D:'#33239a',K:'#07030f'})
}

// Arrows: the panels that carry someone off, and where a row of fire comes in.
const panelArrow=['...W...','..WWW..','.WWWWW.','WWWWWWW','..WWw..','..WWw..','..WWw..']
const arrowTurn={上:0,右:90,下:180,左:270}
const arrowShape=(p,way)=>pixelArt(p,panelArrow,{W:'#fff4d0',w:'#e8c26a'},{turn:arrowTurn[way],outline:'#4a1d05'})
const twoCorners=['....OO....','....OO....','....OO....','....OO..WW','OOOOOO..WW','OOOOOO..WW','........WW','........WW','...WWWWWWW','...WWWWWWW']
const rowArrow=(p,east)=>pixelArt(px(p),twoCorners,{W:'#ffe0b8',O:'#ff8f3c'},{flip:!east})

// The giant Kefka, seen from above as if he stood in the north, in cells: down is into
// the arena. -1 is the west, where he wears his yellow glove, 1 the east.
const clownInk={W:'#fbf6ec',w:'#cfc4b6',R:'#8e1622',Y:'#f2c235',y:'#b8821a',C:'#c42a34',c:'#861522',H:'#f6da5c',h:'#c29a24',P:'#5b3fa8',p:'#3c2578',V:'#c6c3ef',v:'#8f8ccc',0:'#1c0f14'}
const fingers=[[-4.6,2.6,-5.6,7.6],[-1.5,3.4,-1.8,9.6],[1.5,3.4,1.7,9.8],[4.5,2.6,5.3,8]]
const handRows=(side,deg,size)=>seams(cells(['hand',side,deg,size].join(),Math.ceil(13*size),(i,j)=>{
 const [sx,y]=unturn(i,j,deg,size),x=-side*sx
 // The thumb is on his inner side.
 for(const [n,[ax,ay,bx,by]] of [...fingers,[4.6,-.6,8.6,3.2]].entries())
  if(fromLine([x,y],[ax,ay],[bx,by])<1.02&&(n===4||y>2.4))return Math.hypot(x-bx,y-by)<1.5&&(n===4?x>bx-.7:y>by-.6)?'R':n%2?'W':'w'
 if(y<-3.2&&y>-6.6&&Math.abs(x)<4.6)return y<-5?'Y':'y'
 if(Math.abs(x)>5.3+Math.min(0,y)*.35||y<-3.3||y>3.2)return '.'
 return side<0?(i-j*.4<2.6?'Y':'y'):i-j*.4<3?'W':'w'
}))
// A shadow on the floor: every second cell, so that the floor shows through.
const pixelShade=(p,rx,ry,deg)=>pixelArt(p,cells(['shade',rx,ry,deg].join(),Math.ceil(Math.max(rx,ry)),(x,y)=>{
 const [a,b]=unturn(x,y,deg)
 return (x+y)%2===0&&(a/rx)**2+(b/ry)**2<1?'x':'.'
}),{x:'#03050a'},{outline:false})
// A sleeve from one point to another, both in units of the picture.
function sleeveArt(a,b,wide,narrow){
 const c=n=>Math.round(n/pixelCell),mid=[c((a[0]+b[0])/2),c((a[1]+b[1])/2)],A=[c(a[0])-mid[0],c(a[1])-mid[1]],B=[c(b[0])-mid[0],c(b[1])-mid[1]]
 const n=Math.ceil(Math.max(...A.map(Math.abs),...B.map(Math.abs))+wide),d=[B[0]-A[0],B[1]-A[1]],len=Math.hypot(...d)||1
 const rows=cells(['sleeve',A,B,wide,narrow].join(),n,(x,y)=>{
  const u=((x-A[0])*d[0]+(y-A[1])*d[1])/len/len,off=((y-A[1])*d[0]-(x-A[0])*d[1])/len,w=wide+(narrow-wide)*u
  if(u<0||u>1||Math.abs(off)>w)return '.'
  const lit=(x-A[0]-d[0]*u)+(y-A[1]-d[1]*u)
  return u*len%5<1?'y':lit>w*.55?'y':'Y'
 })
 return pixelArt(mid.map(x=>x*pixelCell),rows,clownInk)
}
// He lies face down: the head in the arena, plume and cape behind him. The picture
// counts in yalms, its middle lies `bodyMid` north of the middle of the arena.
const bodyMid=11.5
const bodyRows=deg=>seams(cells('body'+deg,45,(i,j)=>{
 const u=unit/pixelCell,[a,b]=unturn(i,j,deg),x=a/u,y=b/u-bodyMid,ax=Math.abs(x),dark=i+j
 if(Math.hypot(x,y+4)<2.7)return Math.abs(Math.round(a))%3===1?'h':'H'
 if(y>-19&&y<-6&&ax<.9+(-6-y)*.17)return Math.abs(Math.round(a))%4<2?'V':'v'
 if(fromLine([ax,y],[4.4,-10],[7.2,-5])<1.3)return fromLine([x-.35,y-.35],[Math.sign(x)*4.4,-10],[Math.sign(x)*7.2,-5])>1.15?'y':'Y'
 if(y>-12.2&&y<-5.3&&ax<5-Math.max(0,-10.6-y)*.9-Math.max(0,y+6.6)*.9)
  return x<-2.2?(Math.round(a)%3===0&&Math.round(b)%3===0?'C':'P'):Math.floor((y+20)/1.15)%2?'C':'Y'
 if(y<=-11&&y>-22.5&&ax<4+(-12-y)*.3)return ax>3.2+(-12-y)*.3||Math.round(a)%6===0?'c':'C'
 return '.'
}))
// Dust that flies outwards.
const dustArt=(p,r)=>pixelArt(p,cells('dust'+r,r+2,(x,y)=>Math.abs(Math.hypot(x,y)-r)<1.1&&((x*7+y*13)%5+5)%5<3?'w':'.'),clownInk,{outline:false})
// His shoe with the red stripes, the heel to the north.
const shoeRows=(deg,size)=>seams(cells(['shoe',deg,size].join(),Math.ceil(15*size),(i,j)=>{
 const [x,y]=unturn(i,j,deg,size),round=n=>4.6*Math.sqrt(Math.max(0,1-n*n)),wide=y<-9?round((y+9)/5):y>8?round((y-8)/5.6):4.6
 if(Math.abs(x)>wide||y<-14||y>13.6)return '.'
 if(y<-4)return Math.hypot(x,y+9)<2.2?'P':i<2?'C':'c'
 return Math.floor((y+4)/2)%3===2?(i<2?'C':'c'):i<2?'W':'w'
}),'cCwW')
