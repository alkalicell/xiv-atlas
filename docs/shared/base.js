// Shared by every fight: page helpers, geometry, colours and the list of walkthroughs.
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const roles=['MT','ST','H1','H2','D1','D2','D3','D4']
const blue='#568eff',green='#2cd998',red='#ff626f',gold='#ffd065',purple='#c47afa',cyan='#5ce8ff'
const cols=[blue,blue,green,green,red,red,red,red],O=[0,0],seq=n=>Array.from({length:n},(_,i)=>i)
const pt=(deg,r=150)=>[r*Math.sin(deg*Math.PI/180),-r*Math.cos(deg*Math.PI/180)]
const offset=(p,x,y)=>[p[0]+x,p[1]+y]
const between=(a,b,u)=>[a[0]*(1-u)+b[0]*u,a[1]*(1-u)+b[1]*u]
// Texts can have line breaks. Pictures, names and the time bar show them in one line.
const oneLine=text=>text.replaceAll('<br>',' ')
const ramp=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)))
const angleOf=p=>Math.atan2(p[0],-p[1])*180/Math.PI
const turnTo=(a,b,t)=>a+((b-a+540)%360-180)*t
// Coordinates stay in the arena's 20-yalm reference frame. Every ground run
// consumes actual distance. A short run can finish before the mechanic resolves.
const runSpeed=6
const spanOf=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const all=seq(8)
const unit=205/20
// The rows beside the map stand in two blocks. A row without steps, or with the steps
// of rule(0), says who stands where and who goes first. A row with [0] is something to
// do at that step.
const rule=(...at)=>Object.assign(at,{rule:true})
const wayColors=['#ff6b75','#ffdf48','#5fc6ff','#c27bff']
// Waymarks, role frames and signs are the same in every fight. A site keeps the
// rest of its pictures in its own folder.
const fileAt=path=>(/^assets\/(mark|frame|role|sign)-/.test(path)?'../shared/':'')+path
const sprite=(path,x,y,w,h)=>`<image href="${fileAt(path)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`
const waySrc=name=>'assets/mark-'+name+'.png'
// Base sizes in yalms, measured on the rectified in-game screenshot
// (reference/waymarks.jpg): squares are 2.25 wide, circles have a 1.28 radius.
const wayHalf={circle:1.28,square:1.125}
// Every walkthrough of the fight: phase, ID, title, names, introduction, steps,
// comparison rows, and the names of its patterns.
const data=[]
function add(p,id,title,en,intro,steps,rows,variants){
 data.push({p,id,title,en,intro,steps,rows,variants})
}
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
// A frame's second can be the same for all guides or one for each.
const shotTime=(time,k)=>Array.isArray(time)?time[k]:time
