// Shows skills in Chinese, English or Japanese. The names stand in the site's skills.js.
// Only names of actions are localized. Instructions, nicknames and status labels remain Chinese.
(()=>{
 const {table,store:storageKey}=skillNames
 const terms=new Map(Object.values(table).map(row=>[row[0],row]))
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 const match=new RegExp(Array.from(terms.keys()).sort((a,b)=>b.length-a.length).map(escape).join('|'),'gu')
 const choices=['zh','en','ja']
 const originals=new WeakMap(),controls=document.querySelector('[data-skill-switch]')
 if(!controls)return
 const labels=['title','aria-label']
 const protectedSelector='[data-victim],#phases,#phaseMenu,#quickPhase,.tabs,h2[id^=p],script,style,noscript,textarea,select,option,defs,[data-skill-switch],.effectStrip,.statusIndex,.effectList,[data-effect],.statusMini,.credit,.statusEntry'
 let chosen=0
 function word(str){
  if(!chosen)return str
  return str.replace(match,(key,i)=>{
   let label=terms.get(key)[chosen]
   if(chosen===1){
    if(/[\u3400-\u9fff\dA-Za-z]/.test(str[i-1]||''))label=' '+label
    if(/[\u3400-\u9fff\dA-Za-z]/.test(str[i+key.length]||''))label+=' '
   }
   return label
  })
 }
 function localize(node,key){
  const txt=key==='text'
  const val=txt?node.data:node.getAttribute(key)
  if(!val)return
  const saved=originals.get(node)||{}
  const record=saved[key]
  const source=record&&record.rendered===val?record.source:val
  const rendered=!txt&&node.id==='mechs'?source:word(source)
  if(rendered===val)return
  saved[key]={source,rendered}
  originals.set(node,saved)
  if(!txt){node.setAttribute(key,rendered);return}
  node.data=rendered
  const tag=node.parentElement
  if(tag?.localName==='text'&&tag.ownerSVGElement){
   // Preserve the footprint of compact cast bars and mechanic labels.
   const n=+tag.getAttribute('font-size')||14
   const units=s=>Array.from(s).reduce((sum,c)=>sum+(c.charCodeAt(0)>255?1:c===' '?.3:.59),0)
   if(chosen&&units(rendered)>units(source)+.65){
    tag.setAttribute('textLength',Math.max(5,units(source)+.8)*n)
    tag.setAttribute('lengthAdjust','spacingAndGlyphs')
   }else{
    tag.removeAttribute('textLength');tag.removeAttribute('lengthAdjust')
   }
  }
 }
 function visit(node){
  if(node.nodeType===3){localize(node,'text');return}
  if(node.nodeType!==1||node.matches(protectedSelector))return
  if(node.hasAttribute('title'))localize(node,'title')
  if(node.hasAttribute('aria-label'))localize(node,'aria-label')
  for(const child of node.childNodes)visit(child)
 }
 function reposition(){
  const nav=document.getElementById('mechs'),active=nav?.querySelector('.active')
  if(nav&&active&&(active.offsetLeft<nav.offsetLeft+nav.scrollLeft||active.offsetLeft+active.offsetWidth>nav.offsetLeft+nav.scrollLeft+nav.clientWidth))nav.scrollLeft=active.offsetLeft-nav.offsetLeft-4
 }
 const watch=new MutationObserver(changes=>{
  let nav=false
  for(const change of changes){
   const parent=change.target.nodeType===3?change.target.parentElement:change.target
   if(!parent?.isConnected||parent.closest(protectedSelector))continue
   if(change.type==='attributes')localize(parent,change.attributeName)
   else if(change.type==='characterData')localize(change.target,'text')
   else{
    for(const node of change.addedNodes){
     if(!node.isConnected)continue
     if(parent.id==='mechs')nav=true
     // Ignore paths, images, gradients and player-only groups on animation frames.
     if(node.nodeType===1&&node.namespaceURI==='http://www.w3.org/2000/svg'&&!/[\u3400-\u9fff]/.test(node.textContent))continue
     visit(node)
    }
   }
  }
  if(nav)reposition()
 })
 function setLanguage(code,persist){
  const next=choices.indexOf(code)
  if(next<0)return
  watch.disconnect()
  chosen=next
  document.documentElement.dataset.skills=code
  controls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.skills===code)))
  visit(document.body)
  if(chosen)watch.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:labels})
  reposition()
  if(persist)try{localStorage.setItem(storageKey,code)}catch{}
 }
 controls.addEventListener('click',event=>{
  const button=event.target.closest('button')
  if(button)setLanguage(button.dataset.skills,true)
 })
 window.addEventListener('storage',e=>{if(e.key===storageKey)setLanguage(e.newValue||'zh',false)})
 let initial='zh'
 try{initial=localStorage.getItem(storageKey)||'zh'}catch{}
 setLanguage(choices.includes(initial)?initial:'zh',false)
})()
