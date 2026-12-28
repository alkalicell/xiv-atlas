// The current sheet owns the left column. Each matching frame on the right
// uses its own guide's roles, directions, timestamp and animation link.
(()=>{
 const $=id=>document.getElementById(id)
 const pages=[...document.querySelectorAll('.switcher a')]
 const keys=['lily','moogle','tuufless']
 const primary=pages.findIndex(a=>a.hasAttribute('aria-current'))
 const panel=$('comparison'),toggle=$('foldShared'),other=$('secondGuide')
 const top=document.querySelector('.top'),download=document.querySelector('.download')
 const sections=[...document.querySelectorAll('.positionShot')]
 const phases=[...document.querySelectorAll('h2[id^="p"]')]
 const url=new URL(location.href)
 const target=$(url.hash.slice(1))
 const preference='omega-comparison-'+keys[primary]
 const phaseOf=el=>phases.filter(h=>h.compareDocumentPosition(el)&4).at(-1)
 const currentPhase=()=>phases.filter(h=>h.getBoundingClientRect().top<top.offsetHeight+26).at(-1)
 const read=key=>{try{return localStorage.getItem(key)}catch{return null}}
 const save=(key,value)=>{try{localStorage.setItem(key,value)}catch{}}
 const valid=n=>n>=0&&n<pages.length&&n!==primary
 const requested=keys.indexOf(url.searchParams.get('compare'))
 let peer=[requested,keys.indexOf(read(preference)),0,1].find(valid)
 let active=false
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
 function measure(){
  document.documentElement.style.setProperty('--top-size',top.offsetHeight+'px')
 }
 // Folded, the pinned bar keeps only the phase links and this button.
 const foldTop=$('foldTop')
 function setFold(value){
  const label=value?'展開頂部選單':'收合頂部選單'
  top.classList.toggle('compact',value)
  foldTop.setAttribute('aria-expanded',String(!value))
  foldTop.setAttribute('aria-label',label)
  foldTop.title=label
  measure()
 }
 foldTop.onclick=()=>{
  const value=!top.classList.contains('compact')
  setFold(value)
  save('omega-compact-top',value?'1':'0')
 }
 setFold(read('omega-compact-top')==='1')
 if('ResizeObserver' in window)new ResizeObserver(measure).observe(top)
 function render(value,keep){
  const current=keep&&[...document.querySelectorAll('article,.positionShot')].find(el=>el.offsetHeight&&el.getBoundingClientRect().bottom>top.offsetHeight)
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
   const args=new URLSearchParams(frame.hash.slice(1))
   for(const key of ['jobs','rays'])if(left.has(key))args.set(key,left.get(key))
   frame.hash=args.toString()
   section.append(frame)
   counts[phases.indexOf(phaseOf(section))]++
  }
  empty.forEach((item,i)=>{item.hidden=!active||counts[i]>0})
  $('pairCount').textContent=counts.reduce((a,b)=>a+b,0)+' 處差異'
  const address=new URL(location.href)
  if(active)address.searchParams.set('compare',keys[peer])
  else address.searchParams.delete('compare')
  const focus=id&&document.querySelector(active?'[id^="pos-'+id+'-"]:not([hidden])':'article[id^="'+id+'-"]')
  if(keep){
   save(preference,keys[peer])
   save('omega-hide-common',active?'1':'0')
   if(address.hash&&!/^#p[1-6]$/.test(address.hash))address.hash=focus?.id||phase?.id||''
  }
  try{history.replaceState(null,'',address)}catch{}
  measure()
  if(keep&&phase)(focus||phase).scrollIntoView({block:'start'})
  document.dispatchEvent(new Event('editionchange'))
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
 addEventListener('pageshow',()=>{$('primaryGuide').value=String(primary);other.value=String(peer)})
 // Download only the two visible guides, in the selected action language.
 download.addEventListener('keydown',e=>{
  if(active&&(e.key===' '||e.key==='Enter')){e.preventDefault();download.click()}
 })
 download.addEventListener('click',async e=>{
  if(!active)return
  e.preventDefault()
  if(download.getAttribute('aria-busy')==='true')return
  const original='下載長圖 ↓'
  download.setAttribute('aria-busy','true')
  download.textContent='產生中…'
  try{
   const filename=keys[primary]+'-'+keys[peer]+'-'+(document.documentElement.dataset.skills||'zh')
   const rows=sections.filter(s=>!s.hidden).map(s=>({
    title:phaseOf(s).id.toUpperCase()+'　'+s.querySelector('h3').textContent,
    frames:[...s.querySelectorAll('a.toFrame')].map(a=>({
     name:a.querySelector('b').textContent,
     text:a.querySelector('strong')?.textContent||'',
     signs:a.querySelector('[data-sign-print]')?.content.firstElementChild.cloneNode(true),
     svg:a.querySelector('svg').cloneNode(true)
    }))
   }))
   await exportPair(rows,filename)
  }catch{
   download.textContent='重新下載'
   download.title='長圖產生失敗，請重新下載或使用瀏覽器列印'
   return
  }finally{download.removeAttribute('aria-busy')}
  download.textContent=original
 })
 async function exportPair(rows,filename){
  const assets=new Map(),serializer=new XMLSerializer()
  const imageUrl=async path=>{
   if(!assets.has(path))assets.set(path,fetch(path).then(r=>{
    if(!r.ok)throw Error('Missing '+path)
    return r.blob()
   }).then(blob=>new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=reject
    reader.readAsDataURL(blob)
   })))
   return assets.get(path)
  }
  async function inline(svg){
   await Promise.all([...svg.querySelectorAll('image')].map(async image=>{
    const src=image.getAttribute('href')
    if(src&&!src.startsWith('data:'))image.setAttribute('href',await imageUrl(src))
   }))
  }
  const canvas=document.createElement('canvas')
  canvas.width=768
  let height=0
  for(const row of rows){
   row.top=height
   for(const frame of row.frames){
    if(frame.signs){
     frame.signHeight=Math.ceil(368*frame.signs.viewBox.baseVal.height/440)
     frame.lines=[]
     continue
    }
    const note=frame.text,mid=Math.ceil(note.length/2)
    frame.lines=note.includes('\n')?note.split('\n'):note.length>19?[note.slice(0,mid),note.slice(mid)]:[note]
   }
   height+=448+Math.max(48,...row.frames.map(f=>f.signHeight||24*f.lines.length))
  }
  canvas.height=height
  const g=canvas.getContext('2d')
  g.fillStyle='#0a111e'
  g.fillRect(0,0,canvas.width,canvas.height)
  g.textAlign='center'
  const text=(s,x,y,w,size,fill)=>{
   g.fillStyle=fill
   g.font='bold '+size+'px sans-serif'
   g.fillText(s,x,y,w)
  }
  const defs=document.querySelector('body>svg>defs').cloneNode(true)
  await inline(defs)
  async function draw(svg,x,y,w,h){
   await inline(svg)
   svg.setAttribute('width',w)
   svg.setAttribute('height',h)
   const img=new Image()
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(serializer.serializeToString(svg))
   await img.decode()
   g.drawImage(img,x,y,w,h)
  }
  for(const row of rows){
   const top=row.top
   g.fillStyle='#192b43'
   g.fillRect(0,top,768,44)
   text(row.title,384,top+30,730,22,'#eef4ff')
   for(const [n,{name,svg,lines,signs,signHeight}] of row.frames.entries()){
    const x=192+n*384,color=n?'#ffcb94':'#8aebff'
    text(name,x,top+73,350,20,color)
    svg.prepend(defs)
    await draw(svg,x-175,top+79,350,350)
    if(signs)await draw(signs,x-184,top+435,368,signHeight)
    lines.forEach((line,j)=>text(line,x,top+459+24*j,368,19,color))
   }
  }
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.92))
  if(!blob)throw Error('JPEG')
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download='TOP-'+filename+'.jpg'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
})()
