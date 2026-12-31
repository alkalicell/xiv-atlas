(()=>{
 const url=new URL(location.href)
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
 document.addEventListener('comparisonplaced',showWay)
})()
