// Builds the one-page guides of fights written as scripts. A site gives
// `sheetRows`, `sheetStatus` and `sheetText`. Every picture is a moment of the
// animation. A row writes its own short notes:
//   [id, {notes:['for every guide', ['for one', 'for the other']]}, heading, ...pictures]
// An empty text leaves the note out for that guide. A row that lists steps in
// place of notes takes the words of those steps and of the rows beside the map.
const placesAt=(id,k,v,time)=>teamAt(sceneOf(id,k,v),time).map(p=>p.map(n=>n.toFixed(1))).join()
// A row beside the map that only repeats the steps is left out. The
// measure is the share of its pairs of neighbouring characters found there.
const pairs=text=>{const c=[...unmarked(text).replace(/<br>|[\s，。、：；｜（）＞→・　]/g,'')];return c.slice(1).map((x,n)=>c[n]+x)}
const repeats=(row,notes)=>{const own=pairs(row),told=new Set(pairs(notes));return own.filter(x=>told.has(x)).length>=.55*own.length}
// A guide with several methods has a text for each. `k` then says which one.
const guideText=(o,id,k)=>typeof wayText==='function'?wayText(o,id,k):Array.isArray(o)?o[k]:o
const sheetLines=(id,steps,k,first)=>{
 const it=data.find(a=>a.id===id),note=(o,g)=>guideText(o,id,g)
 if(steps.notes)return steps.notes.map(o=>note(o,k)).filter(Boolean)
 const told=g=>steps.map(n=>note(it.steps[n][0],g)+note(it.steps[n][1],g)).join('')
 const notes=steps.map(n=>'<b>'+oneLine(note(it.steps[n][0],k))+'</b>　'+note(it.steps[n][1],k))
 const rows=brief[id].filter(([at,,value])=>(at?steps.includes(at[0]):first)&&!guides.every((_,g)=>repeats(briefText(value,g),told(g)))).map(([,label,value])=>'<b>'+label+'</b>　'+briefText(value,k))
 return [...notes,...rows]
}
function buildRows(k){
 const floorsUsed=new Map(),blocks=[],started=new Set()
 // Each arena is drawn once and reused by all of its pictures.
 const floorAt=id=>{
  const name=floorOf(id)
  if(!floorsUsed.has(name)){
   currentFloor=''
   makeField(id,k)
   floorsUsed.set(name,prefix(stub['#defs'].innerHTML+'<g id="floor">'+stub['#floor'].innerHTML+'</g>',name))
  }
  return name
 }
 const link=(g,id,time,v)=>{
  const pose=timeMap(id,time,true),step=Math.floor(pose)
  return './#m='+id+'&g='+(guides[g]?g:k)+'&v='+v+'&step='+(step+1)+'&at='+Number((pose-step).toFixed(7))+(guides[g]?'':'&way='+id+'.'+(g-guides.length))
 }
 // A row can show another method of this guide only. It has no counterpart in the
 // other guides and does not count: after row 4 come 4-2 and 4-3.
 let count=0,extra=1
 for(const entry of sheetRows){
  const [id,steps,heading,...frames]=entry,{edition}=entry
  if(edition){
   const name=floorAt(id),it=data.find(a=>a.id===id)
   blocks.push({p:it.p,id,ix:count+'-'+ ++extra,alone:true,name:it.title+'　'+heading,lines:sheetLines(id,steps,edition,false),effects:[],
    frames:frames.map(([cap,at,v=0])=>({cap,url:link(edition,id,at,v),svg:prefix('<use href="#floor"/>'+positionDiagram(id,at,edition,v),name)}))})
   continue
  }
  const n=count++
  extra=1
  const it=data.find(a=>a.id===id),name=floorAt(id),first=!started.has(id)
  started.add(id)
  const said=guides.map((_,g)=>unmarked(sheetLines(id,steps,g,first).join('|'))+frames.map(([,at,v=0])=>placesAt(id,g,v,at)).join('|'))
  blocks.push({p:it.p,id,ix:n+1,name:it.title+(heading?'　'+heading:''),common:new Set(said).size===1,lines:sheetLines(id,steps,k,first),effects:(first?sheetStatus[id]||[]:[]).map(n=>({id:n,name:effectInfo[n][1],label:effectInfo[n][1]})),
   frames:frames.map(([cap,at,v=0])=>({cap,url:link(k,id,at,v),svg:prefix('<use href="#floor"/>'+positionDiagram(id,at,k,v),name)}))})
 }
 const quick=positionsEdition(k,link,floorAt)
 const flow=blocks.map((b,i)=>(blocks[i-1]?.p===b.p?'':sheetPhase(b.p,quick[b.p-1]))+sheetArticle({...b,common:b.common||b.alone,name:b.name+(b.common?' ・ 共通':''),k})).join('')
 sheetPage({k,defs:[...floorsUsed.values()].join(''),flow,...sheetText(k)})
}
// A second, position-only view uses the pictures of the comparison table.
function positionsEdition(k,link,floorAt){
 return phases.map((_,p)=>{
  const shots=data.filter(it=>it.p===p+1).flatMap(({id})=>positionShots(id).map(([label,time,v,texts],n)=>{
   const captions=texts.slice(0,guides.length)
   const keys=shotKeys(id,captions)
   const frame=g=>'<a class="toFrame" data-guide="'+g+'" href="'+link(g,id,time,v).replaceAll('&','&amp;')+'" aria-label="開啟動畫　'+guides[g]+'　'+label+'"><b>'+guides[g]+'</b><svg viewBox="-245 -245 490 490" aria-label="'+label+'" role="img">'+
    prefix('<use href="#floor"/>'+positionDiagram(id,time,g,v),floorAt(id))+'</svg><strong>'+captions[g]+'</strong></a>'
   const peers=captions.map((_,g)=>keys[g]===keys[k]?'':'<template data-peer="'+g+'">'+frame(g)+'</template>').join('')
   return '<section id="pos-'+id+'-'+n+'" class="positionShot" hidden><h3>'+label+'</h3>'+frame(k)+peers+'</section>'
  }))
  return shots.length?'<div class="positionGrid">'+shots.join('')+'</div>':''
 })
}
