// Finds every piece of Chinese text in the sources, so that the local editor can
// tell which line of which file a word on the page comes from.
//
// In edit mode each piece is served with one invisible character behind it. That
// character is its number. The page can join, cut and move the text as usual, and
// the editor still reads where every part came from. The published files never
// contain these characters.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto')
const sites=require('./sites.cjs'),{root}=sites
const firstMark=0xE000,lastMark=0xF8FF
const marks=/[\uE000-\uF8FF]/g
// Orders such as H1 → MT have no Chinese in them but are texts too.
const chinese=/[\u3400-\u9fff→]/

// A small JavaScript tokenizer. It only has to be right about where strings,
// templates, comments and regular expressions begin and end.
function tokenize(src){
 const lists=[]
 function list(i,nested){
  const out=[]
  lists.push(out)
  const push=(t,start,end,more)=>{out.push({t,v:src.slice(start,end),start,end,...more});i=end}
  let depth=0
  while(i<src.length){
   const c=src[i],two=src.slice(i,i+2),last=out.at(-1)
   if(/\s/.test(c)){i++;continue}
   if(two==='//'){i=src.indexOf('\n',i);if(i<0)i=src.length;continue}
   if(two==='/*'){i=src.indexOf('*/',i)+2;continue}
   if(c==="'"||c==='"'){
    let j=i+1
    while(src[j]!==c)j+=src[j]==='\\'?2:1
    push('str',i,j+1,{quote:c,parts:[[i+1,j]]});continue
   }
   if(c==='`'){
    const start=i,parts=[]
    let j=i+1,from=j
    while(src[j]!=='`'){
     if(src[j]==='\\')j+=2
     else if(src[j]==='$'&&src[j+1]==='{'){
      parts.push([from,j])
      j=list(j+2,true);from=j
     }else j++
    }
    parts.push([from,j])
    push('str',start,j+1,{quote:c,parts});continue
   }
   if(c==='/'&&(!last||last.t==='p'&&!/[)\]]/.test(last.v)||last.t==='id'&&/^(return|typeof|case|in|of|delete|void)$/.test(last.v))){
    let j=i+1,set=false
    while(src[j]!=='/'||set){
     if(src[j]==='\\')j++
     else if(src[j]==='[')set=true
     else if(src[j]===']')set=false
     j++
    }
    j++
    while(/[a-z]/.test(src[j]||''))j++
    push('re',i,j);continue
   }
   const word=/^[\p{L}\p{N}_$]+/u.exec(src.slice(i,i+80))
   if(word){
    let j=i
    while(j<src.length&&/[\p{L}\p{N}_$]/u.test(src[j]))j++
    push('id',i,j);continue
   }
   const op=/^(===|!==|==|!=|\.\.\.)/.exec(src.slice(i,i+3))
   if(op){push('p',i,i+op[0].length);continue}
   if(nested){
    if(c==='{')depth++
    if(c==='}'&&!depth--)return i+1
   }
   push('p',i,i+1)
  }
  return i
 }
 list(0,false)
 return lists
}

// The text of a stretch of source, with the place in the file of each character.
const escapes={n:'\n',t:'\t',r:'\r',b:'\b',f:'\f',v:'\v',0:'\0','\n':''}
function cook(src,start,end,html){
 const out=[]
 for(let i=start;i<end;){
  let j=i+1,ch=src[i]
  if(ch==='\\'&&!html){
   const hex=/^\\(?:x([\da-f]{2})|u([\da-f]{4})|u\{([\da-f]+)\})/i.exec(src.slice(i,i+12))
   if(hex){ch=String.fromCodePoint(parseInt(hex[1]||hex[2]||hex[3],16));j=i+hex[0].length}
   else{ch=escapes[src[i+1]]??src[i+1];j=i+2}
  }
  out.push({ch,start:i,end:j})
  i=j
 }
 return out
}

const entity={'&gt;':'>','&lt;':'<','&amp;':'&','&nbsp;':'\u00a0'}
const decode=s=>s.replace(/&(gt|lt|amp|nbsp);/g,m=>entity[m])
const unread=/^(script|style|title|option|textarea)$/i
// Spaces typed at the edge of a line are kept as no-break or em spaces. These two
// are part of the text, so that they can be removed again.
const blank=/[ \t\r\n\f\v\u3000\ufeff]/
// The pieces of text between tags. Attributes and embedded scripts are left out.
// Lines joined by <br> all count when one of them has Chinese in it, and each
// knows how many line breaks stand before it.
function pieces(src,parts,html){
 const found=[]
 let line=[]
 const finish=()=>{if(line.some(p=>chinese.test(p.text)))found.push(...line);line=[]}
 let inside=false,hidden='',first=true
 for(const [start,end] of parts){
  const chars=cook(src,start,end,html),text=chars.map(c=>c.ch).join('')
  if(first&&!html)inside=/^[^<>]*[\w-]=["']/.test(text)||/^["'][^<>]*(>|$)/.test(text)
  first=false
  let from=inside||hidden?-1:0,at=0
  const flush=to=>{
   if(from<0)return
   let a=from,b=to
   while(a<b&&blank.test(text[a]))a++
   while(b>a&&blank.test(text[b-1]))b--
   if(a<b){
    const piece={start:chars[a].start,end:chars[b-1].end,text:decode(text.slice(a,b)),coded:/&(gt|lt|amp|nbsp);/.test(text.slice(a,b))}
    const breaks=line.length?/^(?:<br>)+$/.exec(src.slice(line.at(-1).end,piece.start)):null
    if(breaks)piece.breaks=breaks[0].length/4
    else finish()
    line.push(piece)
   }
   from=-1
  }
  // Offsets into the joined text match the list, except for astral escapes.
  while(at<text.length){
   if(inside){
    if(text[at]==='>'){inside=false;if(!hidden)from=at+1}
    at++;continue
   }
   const tag=/^<(\/?)([a-zA-Z!][\w-]*)/.exec(text.slice(at,at+30))
   if(tag){
    flush(at)
    inside=true
    if(tag[1]&&tag[2]===hidden)hidden=''
    else if(!tag[1]&&!hidden&&unread.test(tag[2]))hidden=tag[2]
    at+=tag[0].length;continue
   }
   if(text[at]==='\n'&&!hidden){flush(at);from=at+1}
   at++
  }
  if(!inside&&!hidden)flush(text.length)
 }
 finish()
 return found
}

const lookups=/^(includes|indexOf|lastIndexOf|split|replace|replaceAll|startsWith|endsWith|match|get|has|set|delete|querySelector|querySelectorAll|getElementById|closest|matches|getItem|setItem|Error|RegExp)$/
// Tables whose words the code looks up elsewhere by their exact wording.
const tables=['hwCycle','wordsBeside','splitRaids','deltaTVHits'],sceneTables=[...tables,'rowSteps','enemyWindows']
// Where each such table starts and ends in a list of tokens.
function tableSpans(list,tables){
 return list.flatMap((token,i)=>{
  if(!tables.includes(token.v)||list[i-1]?.v!=='const')return []
  let j=i+2,depth=0
  do{if(/^[[{]$/.test(list[j].v))depth++;if(/^[\]}]$/.test(list[j].v))depth--;j++}while(depth)
  return [[i,j]]
 })
}
// Skill names in effects.js, in rows such as ['fire','波動砲',…] and calls such
// as add(143.8,'超能脈衝',…). The damage table is searched by them.
function namesSkill(list,i){
 if(list[i-1]?.v!==',')return false
 if(list[i-2]?.t==='str'&&list[i-3]?.v==='[')return true
 for(let j=i-2,depth=0;j>=0&&j>i-30;j--){
  if(list[j].v===')')depth++
  if(list[j].v==='('&&!depth--)return list[j-1]?.v==='add'
  if(list[j].v===','&&!depth)return false
 }
 return false
}
// In scenes.js only the captions and labels are texts, that is what stands in a
// call of say or pill. The rest names a foe, a skill or a sign.
function spoken(list,i){
 for(let j=i-1,depth=0;j>=0;j--){
  if(list[j].v===')')depth++
  if(list[j].v==='('&&!depth--)return /^(say|pill)$/.test(list[j-1]?.v)
 }
 return false
}
// Some words also work as names inside the code, such as the skill names the
// damage table is looked up by. Those stay as they are, and so do single
// characters, which mostly stand for a colour, a side or a lane.
function reserved(tokensByFile,scenes){
 const names=new Set(),endings=new Set(),own=new Set()
 for(const [file,lists] of Object.entries(tokensByFile))for(const list of lists){
  const spans=tableSpans(list,scenes?sceneTables:tables)
  list.forEach((token,i)=>{
  const before=list[i-1]?.v,after=list[i+1]?.v,equal=/^[!=]==?$/
  const key=after===':'&&(before==='{'||before===',')
  if(token.t==='id'){if(key&&chinese.test(token.v))names.add(token.v);return}
  if(token.t!=='str')return
  const text=token.v.slice(1,-1).trim()
  const call=before==='('&&lookups.test(list[i-2]?.v)?list[i-2].v:''
  // A list that is searched, such as ['攻1','攻2'].includes(label).
  let end=i
  while(/^(str|id)$/.test(list[end+1]?.t)||list[end+1]?.v===',')end++
  const searched=list[end+1]?.v===']'&&list[end+2]?.v==='.'&&/^(includes|indexOf)$/.test(list[end+3]?.v)
  if(key||searched||spans.some(([a,b])=>i>a&&i<b)||/\/effects\.js$/.test(file)&&namesSkill(list,i)||/\/scenes\.js$/.test(file)&&!spoken(list,i)||equal.test(before)||equal.test(after)||before==='case'||before==='...'||call){
   own.add(token)
   if(call==='endsWith')endings.add(text)
   else names.add(text)
  }
  })
 }
 return {skip:(token,text,lines)=>own.has(token)||!lines&&([...text].length<2||names.has(text)||[...endings].some(end=>text.endsWith(end)))}
}

// A sheet carries a script of its own inside a template. Its lines are code, and a
// number behind one of them would stop the whole script.
const codeLine=/[A-Za-z_$]\w*\(|=>|\.\w+=/
// How to read a file: with tags, as a script, or not at all.
const isScript=f=>/\.c?js$/.test(f)
function indexOf(files,sources,scenes){
 const tokens=Object.fromEntries(Object.entries(sources).filter(([f])=>isScript(f)).map(([f,s])=>[f,tokenize(s)]))
 const {skip}=reserved(tokens,scenes),texts=[]
 for(const file of files){
  const src=sources[file],add=p=>texts.push({file,...p})
  if(file.endsWith('.html'))pieces(src,[[0,src.length]],true).forEach(add)
  else for(const list of tokens[file])for(const token of list)if(token.t==='str'){
   const list=pieces(src,token.parts,false).filter(p=>token.quote!=='`'||!codeLine.test(p.text))
   list.forEach((p,i)=>{if(!skip(token,p.text.trim(),p.breaks||list[i+1]?.breaks))add({...p,quote:token.quote})})
  }
 }
 if(firstMark+texts.length>lastMark)throw Error('Too many texts to number: '+texts.length)
 const version=crypto.createHash('sha1').update(JSON.stringify(sources)).digest('hex').slice(0,16)
 return {sources,texts,version}
}

function marked({sources,texts}){
 const out={...sources}
 const byFile=Map.groupBy(texts.map((t,id)=>({...t,id})),t=>t.file)
 for(const [file,list] of byFile){
  let src=out[file]
  for(const t of list.sort((a,b)=>b.end-a.end))src=src.slice(0,t.end)+String.fromCharCode(firstMark+t.id)+src.slice(t.end)
  out[file]=src
 }
 return out
}

// New words must never turn into code or markup. Line breaks and spaces stay as
// typed: a page would otherwise join several spaces and drop those at the edges.
function clean(text){
 return text.replace(marks,'').replace(/\r\n?|[\u2028\u2029]/g,'\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g,' ')
  .replaceAll('<','＜').replaceAll('&','＆').replace(/^\n+|\n+$/g,'')
  .replace(/^[ \u3000]+|[ \u3000]+$/gm,s=>s.replaceAll(' ','\u00a0').replaceAll('\u3000','\u2003'))
  .replace(/ {2,}/g,s=>'\u00a0'.repeat(s.length-1)+' ')
}
function encode(text,{quote,coded}){
 text=clean(text)
 if(coded||!quote)text=text.replaceAll('>','&gt;').replaceAll('\u00a0','&nbsp;')
 if(!quote)return text.replaceAll('\n','<br>')
 text=text.replaceAll('\\','\\\\').replaceAll(quote,'\\'+quote)
 if(quote==='`')text=text.replaceAll('${','\\${')
 return text.replaceAll('\n','<br>')
}
// The lines that follow a text within the same paragraph.
function chain(texts,id){
 const out=[]
 while(texts[++id]?.breaks)out.push(id)
 return out
}
function change({sources,texts},edits){
 const out={...sources},seen=new Set()
 const list=edits.map(({id,from,to})=>{
  const t=texts[id]
  if(!t||t.text!==from||typeof to!=='string'||seen.has(id))throw Error('找不到要改的原文：'+from)
  seen.add(id)
  return {...t,id,to}
 })
 // A line left empty goes away together with the line breaks before it.
 const now=new Map(list.map(t=>[t.id,clean(t.to)])),value=i=>now.get(i)??texts[i].text
 const joined=i=>{
  if(!texts[i]?.breaks)return false
  if(!value(i))return true
  let j=i-1
  while(!value(j)&&texts[j].breaks)j--
  return !value(j)
 }
 const near=new Set(list.flatMap(t=>[t.id,...chain(texts,t.id)]))
 for(const i of near)if(joined(i))list.push({file:texts[i].file,start:texts[i].start-4*texts[i].breaks,end:texts[i].start,cut:true})
 list.sort((a,b)=>b.start-a.start)
 for(const t of list)out[t.file]=out[t.file].slice(0,t.start)+(t.cut?'':encode(t.to,t))+out[t.file].slice(t.end)
 for(const [file,src] of Object.entries(out))if(isScript(file)&&src!==sources[file]&&!file.endsWith('/sheets.js'))new vm.Script(src,{filename:file})
 return out
}

// One site: the files its words come from, and the pages made of them.
const cache=new Map()
function of(id){
 if(cache.has(id))return cache.get(id)
 const site=sites.load(id),engine=sites.engine(site),builders=sites.sheets(site),own='sites/'+id+'/site.cjs'
 const more=[...site.page,...(site.sheetScripts||[]),'../shared/compare','../shared/topbar'].filter(n=>!/(skills|names)$/.test(n)).map(n=>sites.file(id,n))
 const files=[...new Set([...engine,...more,'tools/page.html',own,...builders])]
 const readAll=()=>Object.fromEntries(files.map(f=>[f,sites.read(f)]))
 // The page and the one-page guides, from the given sources and without writing them.
 const pages=(sources=readAll())=>{
  const site=sites.load(id,sources[own]),out={}
  const make=Function('site','save',[...engine,...builders].map(f=>sources[f]).join('\n')+'\nreturn {guides}')
  const {guides}=make(site,(name,html)=>{out[name]=html})
  return {'index.html':sites.indexPage(site,sources['tools/page.html'],guides),...out}
 }
 const found={id,site,files,engine,readAll,index:(sources=readAll())=>indexOf(files,sources,site.scenes),pages}
 cache.set(id,found)
 return found
}
module.exports={root,marks,firstMark,of,marked,change,clean}
