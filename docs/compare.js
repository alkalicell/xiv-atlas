// The current sheet owns the left column. Each matching frame on the right
// uses its own guide's roles, directions, timestamp and animation link.
(()=>{
 const $=id=>document.getElementById(id)
 const pages=[...document.querySelectorAll('.switcher a')]
 const keys=['lily','moogle','tuufless']
 const primary=pages.findIndex(a=>a.hasAttribute('aria-current'))
 const panel=$('comparison'),toggle=$('foldShared'),other=$('secondGuide')
 const sections=[...document.querySelectorAll('.positionShot')]
 const phases=[...document.querySelectorAll('h2[id^="p"]')]
 const url=new URL(location.href)
 const target=$(url.hash.slice(1))
 const preference='omega-comparison-'+keys[primary]
 const phaseOf=el=>phases.filter(h=>h.compareDocumentPosition(el)&4).at(-1)
 const currentPhase=()=>phases.filter(h=>h.getBoundingClientRect().top<topBar.min+26).at(-1)
 const read=key=>{try{return localStorage.getItem(key)}catch{return null}}
 const save=(key,value)=>{try{localStorage.setItem(key,value)}catch{}}
 const valid=n=>n>=0&&n<pages.length&&n!==primary
 const requested=keys.indexOf(url.searchParams.get('compare'))
 let peer=[requested,keys.indexOf(read(preference)),0,1].find(valid)
 let active=false
 // Which of Lily's three monitor versions the pictures show.
 const ways=['tdh','htdh','cross']
 let way=ways.find(v=>v===url.searchParams.get('priority'))||'tdh'
 const priority=(args,on=way!=='tdh')=>on?args.set('priority',way):args.delete('priority')
 function showWay(){
  document.body.dataset.monitors=way
  for(const menu of document.querySelectorAll('[data-monitor-menu]'))menu.value=way
  // Pictures of one version already link to it. The others follow the menu.
  for(const a of document.querySelectorAll('.wayFrame a')){
   const args=new URLSearchParams(a.hash.slice(1))
   priority(args)
   a.hash=args.toString()
  }
  for(const a of document.querySelectorAll('.switcher a,.otherGuides a')){
   const link=new URL(a.href)
   priority(link.searchParams)
   a.href=link.href
  }
  const address=new URL(location.href)
  priority(address.searchParams)
  try{history.replaceState(null,'',address)}catch{}
 }
 document.addEventListener('change',e=>{
  if(!e.target.matches('[data-monitor-menu]'))return
  // Keep the picture in place when the articles around it have other heights.
  const holder=e.target.closest('article')
  const top=e.target.getBoundingClientRect().top
  way=e.target.value
  showWay()
  if(!holder)return
  const n=[...document.querySelectorAll('article[data-monitor-way="'+holder.dataset.monitorWay+'"]')].indexOf(holder)
  const menu=document.querySelectorAll('article[data-monitor-way="'+way+'"]')[n]?.querySelector('select')
  if(!menu)return
  scrollBy({top:menu.getBoundingClientRect().top-top,behavior:'instant'})
  menu.focus({preventScroll:true})
 })
 for(const [i,page] of pages.entries()){
  $('primaryGuide').add(new Option(page.textContent,i,false,i===primary))
  if(valid(i))other.add(new Option(page.textContent,i,false,i===peer))
 }
 const empty=phases.map(h=>{
  const p=document.createElement('p')
  p.className='pairEmpty'
  p.textContent='這兩套攻略的站位相同。'
  h.after(p)
  return p
 })
 function render(value,keep){
  const current=keep&&[...document.querySelectorAll('article,.positionShot')].find(el=>el.offsetHeight&&el.getBoundingClientRect().bottom>topBar.min)
  const phase=currentPhase()
  const id=current?.id?.replace(/^pos-/,'').split('-')[0]
  active=value
  document.body.classList.toggle('foldCommon',active)
  toggle.setAttribute('aria-pressed',String(active))
  panel.hidden=!active
  other.value=String(peer)
  const counts=phases.map(()=>0)
  for(const section of sections){
   section.querySelector('.peerFrame')?.remove()
   const source=active&&section.querySelector('template[data-peer="'+peer+'"]')
   section.hidden=!source
   if(!source)continue
   const frame=source.content.firstElementChild.cloneNode(true)
   frame.classList.add('peerFrame')
   const left=new URLSearchParams(section.querySelector('a').hash.slice(1))
   const link=frame.matches('a')?frame:frame.querySelector('a')
   const args=new URLSearchParams(link.hash.slice(1))
   for(const key of ['jobs','rays'])if(left.has(key))args.set(key,left.get(key))
   link.hash=args.toString()
   section.append(frame)
   counts[phases.indexOf(phaseOf(section))]++
  }
  empty.forEach((item,i)=>{item.hidden=!active||counts[i]>0})
  $('pairCount').textContent=counts.reduce((a,b)=>a+b,0)+' 處差異'
  showWay()
  const address=new URL(location.href)
  if(active)address.searchParams.set('compare',keys[peer])
  else address.searchParams.delete('compare')
  const focus=id&&[...document.querySelectorAll(active?'[id^="pos-'+id+'-"]:not([hidden])':'article[id^="'+id+'-"]')].find(el=>el.offsetHeight)
  if(keep){
   save(preference,keys[peer])
   save('omega-hide-common',active?'1':'0')
   if(address.hash&&!/^#p[1-6]$/.test(address.hash))address.hash=focus?.id||phase?.id||''
  }
  try{history.replaceState(null,'',address)}catch{}
  topBar.measure()
  if(keep&&phase)(focus||phase).scrollIntoView({block:'start'})
 }
 function changeMain(next){
  if(!valid(next))return
  const address=new URL(pages[next].href)
  address.searchParams.set('compare',keys[next===peer?primary:peer])
  address.hash=currentPhase()?.id||''
  location.assign(address)
 }
 $('primaryGuide').onchange=e=>changeMain(+e.target.value)
 $('swapGuides').onclick=()=>changeMain(peer)
 other.onchange=()=>{peer=+other.value;render(true,true)}
 toggle.onclick=()=>render(!active,true)
 const deep=target?.matches('.positionShot')
 render(valid(requested)||deep||(!target?.matches('article')&&read('omega-hide-common')==='1'),false)
 if(deep||target?.matches('article'))requestAnimationFrame(()=>{
  const anchor=target.hidden?phaseOf(target):target
  anchor.scrollIntoView({block:'start'})
 })
 addEventListener('pageshow',()=>{$('primaryGuide').value=String(primary);other.value=String(peer);showWay()})
})()
