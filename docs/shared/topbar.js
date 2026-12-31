// The bar at the top of the player and of the sheets. It always stays on
// screen: whole at the very top of the page, one short row further down.
// It floats, and the page keeps the room of the whole bar, so nothing below
// moves while it shrinks or grows.
const topBar=(()=>{
 const root=document.documentElement,body=document.body
 const bar=document.querySelector('.top')||document.querySelector('body>header')
 const inner=bar.firstElementChild,button=document.getElementById('foldTop')
 // These stay visible in the short row. Everything else fades.
 const kept=[button,bar.querySelector('.toHome'),bar.querySelector('h1,.tabs')]
 const min=47,leave=16,arrive=4,slack=60
 let folded=false,away=false,manual=false,openedAt=null
 function measure(){
  root.style.setProperty('--bar-full',inner.offsetHeight+1+'px')
  for(const el of kept)el.style.setProperty('--lift',(min-1)/2-el.offsetTop-el.offsetHeight/2+'px')
 }
 function show(){
  const label=folded?'展開頂部選單':'收合頂部選單'
  body.classList.toggle('barFolded',folded)
  body.classList.toggle('barManual',manual)
  button.setAttribute('aria-expanded',String(!folded))
  button.setAttribute('aria-label',label)
  button.title=label
  if(!folded)for(const menu of document.querySelectorAll('.quickMenu:popover-open'))menu.hidePopover()
 }
 function follow(){
  const y=scrollY
  if(y<=arrive){
   if(!away)return
   away=folded=manual=false
   openedAt=null
   show()
  }else if(y>leave){
   away=true
   // Opened by hand further down, it waits until the page really moves on.
   if(openedAt!==null&&Math.abs(y-openedAt)<=slack)return
   openedAt=null
   if(!folded){folded=true;show()}
  }
 }
 button.onclick=()=>{
  folded=!folded
  if(away)openedAt=folded?null:scrollY
  else manual=folded
  show()
 }
 measure()
 follow()
 if('ResizeObserver' in window)new ResizeObserver(measure).observe(inner)
 addEventListener('scroll',follow,{passive:true})
 // Restored scroll positions and links into the page start folded at once.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{follow();body.classList.add('barReady')}))
 return {min,measure}
})()
