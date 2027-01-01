// The text editor on the local preview. tools/edit.cjs adds it to the pages.
//
// In edit mode every Chinese text carries one invisible character that says which
// source text it is. This script turns each into a <text-bit> that can be edited
// and keeps the changes until they are saved or dropped.
(async()=>{
 const site=document.currentScript.dataset.site
 const here=new URL(location.href),editing=here.searchParams.has('edit')
 const store=site+'-text-edits',place=site+'-text-place'
 const read=(box,key)=>{try{return JSON.parse(box.getItem(key))}catch{return null}}
 const write=(box,key,value)=>{try{value?box.setItem(key,JSON.stringify(value)):box.removeItem(key)}catch{}}
 const make=(tag,props={},...children)=>{const el=Object.assign(document.createElement(tag),props);el.append(...children);return el}
 document.head.append(make('style',{textContent:`
#textEditOn{margin:0;border:1px solid #3d5c78;border-radius:9px;background:#13233a;color:#d9ecff;font:inherit;font-size:.86rem;padding:7px 12px;cursor:pointer;white-space:nowrap}
#textEditOn[hidden],#textBar [hidden]{display:none}
#textEditOn:hover{border-color:#5ce8ff}
#textEditOn.inBar{position:absolute;left:50%;transform:translateX(-50%);z-index:1;transition:opacity .2s,visibility .2s}
.barFolded #textEditOn.inBar{opacity:0;visibility:hidden}
#textEditRow{display:flex;justify-content:center;padding:10px 8px 0}
#textEditRow:has([hidden]),#textEditRow:empty{display:none}
#textBar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483000;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 12px;box-sizing:border-box;width:max-content;max-width:calc(100vw - 20px);padding:10px 14px;border:1px solid #5ce8ff;border-radius:14px;background:#0b1829;color:#e8f3ff;box-shadow:0 8px 30px #000a;font-size:14px;line-height:1.5}
#textBar *{margin:0;letter-spacing:normal}
#textBar small{color:#a9bfd6;font-size:13px}
#textBar button{border:1px solid #3d5c78;border-radius:9px;background:#13233a;color:#e8f3ff;font:inherit;padding:6px 16px;cursor:pointer}
#textBar button:disabled{opacity:.45;cursor:default}
#textBar .save{border-color:#5ce8ff;background:#5ce8ff;color:#062033;font-weight:700}
#textBar .drop.sure{border-color:#ff8a8a;background:#5a1d25}
#textBar .bad{color:#ffb3b3}
text-bit{outline:1px dashed #5ce8ff66;outline-offset:1px;border-radius:2px;pointer-events:auto!important;cursor:text}
text-bit:hover{outline-color:#5ce8ff}
text-bit:focus{outline:2px solid #5ce8ff;background:#5ce8ff1c}
text-bit,#textBox{white-space-collapse:preserve}
text-bit[hidden]{display:none}
text-bit:empty:not([hidden]){display:inline-block;min-width:1.5em;min-height:1em}
tspan[data-text-id]{text-decoration:underline dotted;pointer-events:auto!important;cursor:text}
[data-text-changed]{outline-color:#ffd477!important;background:#ffd4771f}
tspan[data-text-changed]{fill:#ffd477}
#textPen{position:fixed;z-index:2147483001;width:28px;height:28px;padding:0;border:1px solid #5ce8ff;border-radius:8px;background:#0b1829;color:#5ce8ff;font-size:16px;line-height:1;cursor:pointer}
#textBox{position:fixed;z-index:2147483001;box-sizing:border-box;padding:7px 9px;border:2px solid #5ce8ff;border-radius:8px;background:#0b1829;color:#fff;font:16px/1.5 Arial,"Noto Sans CJK TC",sans-serif;resize:none;field-sizing:content;min-height:42px;box-shadow:0 8px 30px #000a}
html.textEditing [data-skill-switch]{opacity:.4;pointer-events:none}`}))
 const go=edit=>{
  // Pausing also writes the current moment into the address.
  if(typeof setPlaying==='function')setPlaying(false)
  const url=new URL(location.href)
  if(edit)url.searchParams.set('edit','')
  else url.searchParams.delete('edit')
  write(sessionStorage,place,{y:scrollY})
  history.replaceState(null,'',url)
  location.reload()
 }
 const kept=read(localStorage,store)
 const open=make('button',{id:'textEditOn',type:'button',hidden:editing,textContent:kept?.edits.length?'文字編輯（'+kept.edits.length+' 處未保存）':'文字編輯',title:'修改頁面上的文字，保存後寫回專案檔案。只有本機看得到這個按鈕。',onclick:()=>go(true)})
 // The button stands in the middle of the bar at the top, or in a row of its own
 // below the bar where something else already stands there.
 const topRow=document.querySelector('body>header .head,.top .links'),topHost=topRow.closest('header,.top')
 const ownRow=make('div',{id:'textEditRow'})
 topHost.after(ownRow)
 function placeOpen(){
  topHost.append(open)
  open.classList.add('inBar')
  const middle=document.body.offsetWidth/2,reach=open.offsetWidth/2+12,line=document.createRange()
  const taken=[...topRow.querySelectorAll('a,button:not(#quickNav *),b,h1,.skillSwitch,.brand div div')].filter(el=>el.offsetParent&&!el.closest('#quickNav'))
  const free=taken.every(el=>{line.selectNodeContents(el);const own=el.matches('b,h1,div')?line.getBoundingClientRect():el.getBoundingClientRect();return own.right<middle-reach||own.left>middle+reach})
  open.style.top=topRow.offsetTop+(topRow.offsetHeight-open.offsetHeight)/2+'px'
  if(!free){open.classList.remove('inBar');ownRow.append(open)}
 }
 if(editing)document.documentElement.classList.add('textEditing')
 else{
  placeOpen()
  addEventListener('resize',placeOpen)
  document.fonts?.ready.then(placeOpen)
 }
 const back=read(sessionStorage,place)
 write(sessionStorage,place,null)
 const settle=()=>{if(back)requestAnimationFrame(()=>requestAnimationFrame(()=>scrollTo({top:back.y,behavior:'instant'})))}
 if(!editing){
  settle()
  if(back?.note){
   const bar=make('div',{id:'textBar',role:'status',textContent:back.note})
   document.body.append(bar)
   setTimeout(()=>bar.remove(),7000)
  }
  return
 }
 const pause=()=>{if(typeof setPlaying==='function')setPlaying(false)}
 pause()
 document.body.style.paddingBottom='110px'

 const {version,texts}=await (await fetch('/__text/texts.json?site='+site,{cache:'no-store'})).json()
 // id → new text, whole. Changes made before the files last changed are matched
 // again by their old wording, nearest line first.
 const changes=new Map()
 let lost=0
 for(const {file,line,from,to,id} of kept?.edits||[]){
  const same=i=>texts[i]?.[0]===file&&texts[i][2]===from&&!changes.has(i)
  const now=kept.version===version&&same(id)?id:texts.map((_,i)=>i).filter(same).sort((a,b)=>Math.abs(texts[a][1]-line)-Math.abs(texts[b][1]-line))[0]
  if(now===undefined)lost++
  else changes.set(now,to)
 }
 const keep=()=>write(localStorage,store,changes.size?{version,edits:[...changes].map(([id,to])=>({id,file:texts[id][0],line:texts[id][1],from:texts[id][2],to}))}:null)
 keep()

 const mark=/[\uE000-\uF8FF]/,allMarks=/[\uE000-\uF8FF]/g
 // The same as in tools/texts.cjs, which has the last word.
 const clean=s=>s.replace(allMarks,'').replace(/\r\n?|[\u2028\u2029]/g,'\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g,' ')
  .replaceAll('<','＜').replaceAll('&','＆').replace(/^\n+|\n+$/g,'')
  .replace(/^[ \u3000]+|[ \u3000]+$/gm,s=>s.replaceAll(' ','\u00a0').replaceAll('\u3000','\u2003'))
  .replace(/ {2,}/g,s=>'\u00a0'.repeat(s.length-1)+' ')
 const bits=id=>document.querySelectorAll('[data-text-id="'+id+'"]')
 // A bit may show only the end of its text, when the page cut off the start.
 const shown=new WeakMap()
 // Some panels draw the arrows of an order as >.
 const drawn=(bit,text)=>'textArrow' in bit.dataset?text.replaceAll('→','>'):text
 const value=id=>changes.get(id)??texts[id][2]
 const written=(bit,text)=>text===shown.get(bit)?value(+bit.dataset.textId):texts[bit.dataset.textId][2].slice(0,bit.dataset.skip)+clean('textArrow' in bit.dataset?text.replaceAll('>','→'):text)
 function show(bit){
  const id=+bit.dataset.textId,skip=+bit.dataset.skip,from=texts[id][2],to=changes.get(id)
  const fits=to!==undefined&&to.startsWith(from.slice(0,skip))
  const text=drawn(bit,fits?to.slice(skip):from.slice(skip))
  shown.set(bit,text)
  if(bit.textContent!==text)bit.textContent=text
  bit.toggleAttribute('data-text-changed',fits)
  showBreaks(bit)
 }
 // Lines of one paragraph are texts of their own with line breaks between them.
 // A line that is left empty goes away together with the breaks before it.
 function breaksBefore(bit){
  const count=+bit.dataset.skip?0:texts[bit.dataset.textId][3],list=[]
  let node=bit
  while(count&&!node.previousSibling&&node.parentNode?.localName==='text-row')node=node.parentNode
  while(list.length<count){
   node=node.previousSibling
   if(node?.localName!=='br')return null
   list.push(node)
  }
  if(!count)return null
  node=node.previousSibling
  if(node?.localName==='text-row')node=node.lastChild
  return {list,bit:+node?.dataset?.textId===bit.dataset.textId-1?node:null}
 }
 function showBreaks(bit){
  const id=+bit.dataset.textId
  if(!texts[id][3])return
  let j=id-1
  while(!value(j)&&texts[j][3])j--
  const gone=!value(id)||!value(j),breaks=breaksBefore(bit)
  if(!breaks)return
  for(const br of breaks.list)br.hidden=gone
  bit.hidden=!value(id)
 }
 // Moves a line up to the end of the one before it.
 function join(bit){
  const count=texts[bit.dataset.textId][3]
  let to=breaksBefore(bit)?.bit
  while(to&&!value(+to.dataset.textId))to=breaksBefore(to)?.bit
  if(!to)return false
  const start=value(+to.dataset.textId),rest=value(+bit.dataset.textId)
  closeBox(false)
  if(bit===document.activeElement){bit.textContent='';bit.blur()}
  set(+to.dataset.textId,start+'\n'.repeat(count-1)+rest)
  set(+bit.dataset.textId,'')
  const at=to.textContent.length-rest.length
  if(direct(to)==='inline'){to.focus();getSelection().collapse(to.firstChild||to,Math.max(0,at))}
  else{openBox(to);box.setSelectionRange(at,at)}
  return true
 }
 // How a text opens: in place, in a box on a click, or with the pen where the
 // click itself still has to work, such as on buttons and links to other pages.
 const direct=bit=>{
  const holder=bit.closest('button,a,summary,label')
  if(!holder)return bit.closest('svg')?'box':'inline'
  if(holder.matches('.frames a,.toFrame,[aria-current="step"]')||holder.localName==='a'&&holder.origin!==location.origin)return 'box'
  return 'pen'
 }
 // Pictures, headings and most buttons have room for one line only.
 const oneLine=bit=>!!bit.closest('svg,h1,h2,h3,h4')||direct(bit)==='pen'&&!bit.closest('.step')
 function split(node){
  let parent=node.parentNode
  if(!parent)return
  if(/^(option|title|style|script|textarea)$/i.test(parent.nodeName)){node.data=node.data.replace(allMarks,'');return}
  // The page wrote new text into one of the bits.
  if(parent.dataset?.textId){
   if(parent===document.activeElement)return
   parent.replaceWith(node)
   parent=node.parentNode
  }
  const svg=parent.namespaceURI==='http://www.w3.org/2000/svg',out=[]
  let from=0
  for(const {index} of node.data.matchAll(allMarks)){
   const part=node.data.slice(from,index),id=node.data.charCodeAt(index)-0xE000,source=texts[id]?.[2]||''
   let n=0,arrow=false
   for(;n<part.length&&n<source.length;n++){
    const a=part[part.length-1-n],b=source[source.length-1-n]
    if(a==='>'&&b==='→')arrow=true
    else if(a!==b)break
   }
   if(part.length>n)out.push(part.slice(0,part.length-n))
   if(n){
    const bit=svg?document.createElementNS(parent.namespaceURI,'tspan'):document.createElement('text-bit')
    bit.dataset.textId=id;bit.dataset.skip=source.length-n
    if(arrow)bit.dataset.textArrow=''
    show(bit)
    out.push(bit)
   }
   from=index+1
  }
  if(from<node.data.length)out.push(node.data.slice(from))
  // Several parts stay together where the parent lays out its children in a row.
  if(!svg&&out.length>1){const row=document.createElement('text-row');row.append(...out);node.replaceWith(row)}
  else node.replaceWith(...out)
  for(const bit of out)if(bit.dataset&&direct(bit)==='inline'){
   bit.contentEditable='plaintext-only'
   bit.spellcheck=false
  }
 }
 const attributes=['title','aria-label','alt','placeholder']
 const strip=(el,name)=>{const value=el.getAttribute(name);if(value&&mark.test(value))el.setAttribute(name,value.replace(allMarks,''))}
 function scan(top){
  if(top.nodeType===3){if(mark.test(top.data))split(top);return}
  if(top.nodeType!==1)return
  const walk=document.createTreeWalker(top,NodeFilter.SHOW_TEXT),found=[]
  while(walk.nextNode())if(mark.test(walk.currentNode.data))found.push(walk.currentNode)
  found.forEach(split)
  for(const el of [top,...top.querySelectorAll('[title],[aria-label],[alt],[placeholder]')])for(const name of attributes)strip(el,name)
 }
 new MutationObserver(list=>{
  for(const change of list){
   // The page put other words into a bit, so it no longer stands for its text.
   const bit=change.type!=='attributes'&&(change.target.nodeType===3?change.target.parentElement:change.target)
   if(bit&&shown.has(bit)&&bit.isConnected&&bit!==document.activeElement&&bit.textContent!==shown.get(bit)&&!mark.test(bit.textContent))bit.replaceWith(...bit.childNodes)
   if(change.type==='attributes')strip(change.target,change.attributeName)
   else if(change.type==='characterData'){if(change.target.isConnected)scan(change.target)}
   else for(const node of change.addedNodes)if(node.isConnected)scan(node)
  }
 }).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes})
 scan(document.documentElement)
 // Stay in edit mode on the other local pages.
 const stay=a=>{
  if(a.origin!==location.origin||a.getAttribute('href').startsWith('#'))return
  const url=new URL(a.href)
  url.searchParams.set('edit','')
  a.setAttribute('href',url.pathname+url.search+url.hash)
 }
 document.querySelectorAll('a[href]').forEach(stay)

 // Guides that say the same share one caption in the comparisons, so equal
 // captions of one picture change together. Elsewhere the bar offers it.
 const twins=id=>texts.flatMap(([file,line,text],i)=>i!==id&&file===texts[id][0]&&line===texts[id][1]&&text===texts[id][2]?[i]:[])
 const status=make('span',{role:'status'}),hint=make('small'),more=make('button',{type:'button',hidden:true})
 const saveButton=make('button',{type:'button',className:'save',textContent:'保存'}),dropButton=make('button',{type:'button',className:'drop',textContent:'放棄'})
 document.body.append(make('div',{id:'textBar',role:'group',ariaLabel:'文字編輯'},status,hint,more,saveButton,dropButton))
 let unsure
 function bar(message,bad){
  clearTimeout(unsure)
  dropButton.classList.remove('sure');dropButton.textContent='放棄'
  saveButton.disabled=!changes.size
  status.textContent='文字編輯中，已改 '+changes.size+' 處'
  hint.textContent=message||'點有虛線的字就能改，Enter 換行，改完點旁邊。按鈕上的字，移過去再按 ✎。'
  hint.classList.toggle('bad',!!bad)
 }
 function set(id,text){
  const group=texts[id][0]==='docs/arena.js'?[id,...twins(id)]:[id]
  for(const i of group){
   if(text===texts[i][2])changes.delete(i)
   else changes.set(i,text)
   for(const bit of bits(i))if(bit!==document.activeElement)show(bit)
   for(let j=i+1;texts[j]?.[3];j++)bits(j).forEach(showBreaks)
  }
  keep();bar()
  const rest=twins(id).filter(i=>(changes.get(i)??texts[i][2])!==text)
  more.hidden=!rest.length
  more.textContent='旁邊另有 '+rest.length+' 處相同的字，一起改'
  more.onclick=()=>{for(const i of rest)set(i,text);more.hidden=true}
 }
 const typed=bit=>written(bit,oneLine(bit)?bit.textContent.replace(/\s*\n\s*/g,' '):bit.textContent)

 // A floating box for words inside pictures, links and buttons.
 let box,boxBit
 function closeBox(save){
  if(!box)return
  const old=box,bit=boxBit
  box=null
  const text=written(bit,oneLine(bit)?old.value.replace(/\s*\n\s*/g,' '):old.value)
  old.remove()
  if(save)set(+bit.dataset.textId,text)
 }
 function placeBox(){
  if(!box||!boxBit.isConnected)return
  const r=boxBit.getBoundingClientRect(),width=Math.min(innerWidth-16,Math.max(260,Math.min(r.width+30,560)))
  box.style.width=width+'px'
  box.style.left=Math.max(8,Math.min(r.left-9,innerWidth-width-8))+'px'
  box.style.top=Math.max(8,Math.min(r.top-9,innerHeight-box.offsetHeight-8))+'px'
 }
 const layer=bit=>bit.closest('dialog[open]')||bit.closest('[popover]')||document.body
 function openBox(bit){
  closeBox(true)
  pen.remove()
  pause()
  boxBit=bit
  const value=bit.textContent
  box=make('textarea',{id:'textBox',rows:1,value,spellcheck:false,ariaLabel:'修改文字'})
  box.onblur=()=>closeBox(true)
  box.oninput=placeBox
  layer(bit).append(box)
  placeBox()
  box.focus({preventScroll:true});box.select()
 }
 addEventListener('scroll',placeBox,{passive:true,capture:true})
 const pen=make('button',{id:'textPen',type:'button',textContent:'✎',title:'修改這段文字',ariaLabel:'修改這段文字'})
 let penBit,penTimer
 const bitAt=target=>target instanceof Element?target.closest('[data-text-id]'):null
 addEventListener('pointerover',e=>{
  const bit=bitAt(e.target)
  if(e.target===pen){clearTimeout(penTimer);return}
  if(!bit||direct(bit)!=='pen'){clearTimeout(penTimer);penTimer=setTimeout(()=>pen.remove(),500);return}
  clearTimeout(penTimer)
  penBit=bit
  const r=bit.getBoundingClientRect()
  pen.style.left=Math.min(innerWidth-32,r.right-4)+'px'
  pen.style.top=Math.max(4,r.top-20)+'px'
  layer(bit).append(pen)
 })
 // The page must not react to clicks and keys that belong to the editor.
 const ours=e=>e.target instanceof Element&&!!e.target.closest('#textBox,#textPen,#textBar')
 for(const type of ['pointerdown','mousedown','pointerup','mouseup','click','dblclick'])addEventListener(type,e=>{
  if(ours(e)){
   e.stopImmediatePropagation()
   // Buttons of the bar keep their own handlers, which would not run otherwise.
   if(type==='pointerdown'&&e.target===pen)e.preventDefault()
   if(type==='click'){
    if(e.target===pen){e.preventDefault();openBox(penBit)}
    else e.target.closest('#textBar button:not(:disabled)')?.onclick?.()
   }
   return
  }
  const bit=bitAt(e.target)
  if(!bit||direct(bit)!=='box'){
   const link=type==='click'&&e.target.closest?.('a[href]')
   if(link)stay(link)
   return
  }
  e.preventDefault();e.stopImmediatePropagation()
  if(type==='click')openBox(bit)
 },true)
 for(const type of ['keydown','keyup','keypress'])addEventListener(type,e=>{
  const inline=e.target.isContentEditable&&bitAt(e.target)
  if(!inline&&!ours(e))return
  e.stopImmediatePropagation()
  if(type!=='keydown'||e.isComposing||e.keyCode===229)return
  if(!inline&&e.target!==box)return
  const bit=inline||boxBit
  // At the start of a line, Backspace joins it to the one above.
  if(e.key==='Backspace'&&texts[bit.dataset.textId][3]){
   const picked=getSelection()
   const first=inline?picked.isCollapsed&&caret(bit)===0:!box.selectionStart&&!box.selectionEnd
   if(first&&join(bit))e.preventDefault()
   return
  }
  if(e.key!=='Enter'&&e.key!=='Escape')return
  e.preventDefault()
  if(e.key==='Enter'&&!oneLine(bit)&&!e.metaKey&&!e.ctrlKey){
   if(!inline){box.setRangeText('\n',box.selectionStart,box.selectionEnd,'end');placeBox();return}
   // The last line break only shows with another one behind it.
   const range=getSelection().getRangeAt(0)
   range.deleteContents()
   const at=caret(bit),text=bit.textContent,rest=text.slice(at)
   bit.textContent=text.slice(0,at)+'\n'+(rest||'\n')
   getSelection().collapse(bit.firstChild,at+1)
   set(+bit.dataset.textId,typed(bit))
   return
  }
  if(!inline)closeBox(e.key==='Enter')
  else{
   if(e.key==='Escape')e.target.textContent=e.target.dataset.before
   e.target.blur()
   // Otherwise the next keys would still land in the text.
   getSelection().removeAllRanges()
  }
 },true)
 function caret(bit){
  const range=getSelection().getRangeAt(0).cloneRange()
  range.setStart(bit,0)
  return range.toString().length
 }
 addEventListener('focusin',e=>{
  if(!e.target.isContentEditable||!bitAt(e.target))return
  pause()
  e.target.dataset.before=e.target.textContent
 })
 addEventListener('input',e=>{
  const bit=e.target.isContentEditable&&bitAt(e.target)
  if(bit&&!e.isComposing)set(+bit.dataset.textId,typed(bit))
 })
 addEventListener('focusout',e=>{
  const bit=e.target.isContentEditable&&bitAt(e.target)
  if(!bit)return
  const text=typed(bit),id=+bit.dataset.textId
  setTimeout(()=>{if(text!==(changes.get(id)??texts[id][2]))set(id,text);show(bit)})
 })

 const leave=note=>{
  changes.clear();keep()
  go(false)
  write(sessionStorage,place,{y:scrollY,note})
 }
 saveButton.onclick=async()=>{
  closeBox(true)
  if(!changes.size)return
  saveButton.disabled=true
  hint.textContent='保存中…'
  let answer,ok
  try{
   const r=await fetch('/__text/save',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({site,version,edits:[...changes].map(([id,to])=>({id,from:texts[id][2],to}))})})
   ok=r.ok;answer=await r.json()
   if(r.status===409){go(true);write(sessionStorage,place,{y:scrollY,note:answer.error});return}
  }catch{answer={error:'連不到本機伺服器，修改還留在這裡。確認 npm start 還開著，再按一次保存。'}}
  if(ok)leave('已保存 '+answer.count+' 處，寫入 '+answer.files.join('、'))
  else bar(answer.error,true)
 }
 dropButton.onclick=()=>{
  if(changes.size&&!dropButton.classList.contains('sure')){
   dropButton.classList.add('sure');dropButton.textContent='確定放棄 '+changes.size+' 處？'
   unsure=setTimeout(()=>bar(),4000)
   return
  }
  leave(changes.size?'已放棄修改，檔案沒有變動':'')
 }
 bar(back?.note||(lost?lost+' 處先前的修改找不到原文，沒有帶過來。':''),lost)
 settle()
})()
