// The local text editor must never change what the site does, only its words.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const texts=require('./texts.cjs'),sites=require('./sites.cjs')
const names=process.argv.slice(2)
const bare=s=>s.replace(texts.marks,'')
// Machines disagree on the last digits of sines and cosines, so a sheet built
// elsewhere counts as up to date when its numbers agree to six decimals.
const rounded=s=>s.replace(/-?\d+\.\d{7,}(e-?\d+)?/g,n=>String(+(+n).toFixed(6)+0))
for(const {id,short} of sites.published())if(!names.length||names.includes(id)){
const site=texts.of(id),{pages}=site,index=(sources)=>site.index(sources)
const found=index(),numbered=texts.marked(found)
// Nothing in the project uses the private characters itself.
for(const [file,src] of Object.entries(found.sources)){
 assert.equal(bare(src),src,file)
 assert.equal(bare(numbered[file]),src,file)
 if(file.startsWith('docs/')&&file.endsWith('.js'))new vm.Script(numbered[file],{filename:file})
}
// Saving every text unchanged leaves each file as it was.
const every=found.texts.map((t,id)=>({id,from:t.text,to:t.text}))
assert.deepEqual(texts.change(found,every),found.sources)
// Quotes, code and tags typed by hand stay plain words.
const odd='他說\'好\'"對"`${1}`\\ <b>&nbsp;'
for(const quote of ["'",'`',undefined]){
 const id=found.texts.findIndex(t=>t.quote===quote),{file,text}=found.texts[id]
 const out=texts.change(found,[{id,from:text,to:odd}])
 assert.notEqual(out[file],found.sources[file])
 if(quote)assert(index(out).texts.some(t=>t.text===texts.clean(odd)))
}
// Line breaks and spaces survive a save, each line can be edited again, and an
// emptied line takes its line break with it.
{
 const id=found.texts.findIndex((t,i)=>t.quote==="'"&&!t.breaks&&!found.texts[i+1].breaks),{file,text}=found.texts[id]
 const save=(state,...edits)=>index(texts.change(state,edits.map(([i,to])=>({id:id+i,from:state.texts[id+i].text,to}))))
 const lines=(state,n)=>state.texts.slice(id,id+n).map(t=>[t.text,t.breaks||0])
 const three=save(found,[0,'\n甲  乙 \nMT D1\n\n　丙丁\n'])
 assert(three.sources[file].includes("甲\u00a0 乙\u00a0<br>MT D1<br><br>\u2003丙丁"))
 assert.deepEqual(lines(three,4),[['甲\u00a0 乙\u00a0',0],['MT D1',1],['\u2003丙丁',2],[found.texts[id+1].text,0]])
 assert.deepEqual(lines(save(three,[1,'']),2),[['甲\u00a0 乙\u00a0',0],['\u2003丙丁',2]])
 assert.deepEqual(lines(save(three,[0,''],[1,'']),1),[['\u2003丙丁',0]])
 assert.deepEqual(save(three,[0,text],[1,''],[2,'']).sources,found.sources)
}
// A line break never gets into a picture, where it would cut the drawing off.
{
 const broken=texts.change(found,found.texts.flatMap((t,id)=>/^docs\/[\w-]+\/(guide|arena|brief)/.test(t.file)?[{id,from:t.text,to:t.text+'\n字'}]:[]))
 for(const [name,html] of Object.entries(pages(broken))){
  assert(html.includes('<br>字'),name)
  assert(!/<text [^>]*>[^<]*<br>/.test(html),name+' has a line break inside a picture')
 }
}
assert.throws(()=>texts.change(found,[{id:0,from:'不是原文',to:'x'}]))
assert.throws(()=>texts.change(found,[{id:-1,from:'x',to:'x'}]))
// The numbered sheets are the published ones. Only label boxes and letter sizes
// depend on the length of a text and may differ.
const sized=s=>bare(s).replace(/ (x|y|width|font-size|stroke-width|textLength)=(\\?")[^"]*"/g,' $1')
const plain=pages(found.sources),edit=pages(numbered)
assert.equal(Object.keys(plain).length,1+plain['index.html'].match(/data-pick-guide/g).length)
for(const [name,html] of Object.entries(plain)){
 // The numbers stay inside the strings, so every script of an edited page still runs.
 for(const [,kind,code] of edit[name].matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g))if(!/src=|json/.test(kind))new vm.Script(code,{filename:id+'/'+name})
 assert(rounded(html)===rounded(fs.readFileSync(path.join(texts.root,'docs',id,name),'utf8')),id+'/'+name+' is out of date, run npm run build')
 const a=sized(html),b=sized(edit[name])
 if(a!==b){let i=0;while(a[i]===b[i])i++;assert.fail(name+' changes when numbered: '+a.slice(i-80,i+80)+' >>> '+b.slice(i-80,i+80))}
}
console.log('OK '+short+' text editing keeps '+found.texts.length+' texts in place')
}
assert(sites.homePage()===sites.read('docs/index.html'),'docs/index.html is out of date, run npm run build')
