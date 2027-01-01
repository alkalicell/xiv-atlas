// The sites of this project. A folder in sites/ with a site.cjs is a site, and
// everything the browser gets of it is in docs/ under the same name.
const fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'..')
const read=file=>fs.readFileSync(path.join(root,file),'utf8')
const run=(source,file)=>{const module={exports:{}};Function('module',source+'\n//# sourceURL='+file)(module);return module.exports}
const home=()=>run(read('sites/home.cjs'),'sites/home.cjs')
const load=(id,source=read('sites/'+id+'/site.cjs'))=>({id,project:home().title,rights:home().rights,...run(source,'sites/'+id+'/site.cjs')})
const all=(sources={})=>home().groups.flatMap(g=>g.sites).map(id=>load(id,sources['sites/'+id+'/site.cjs']))
const published=()=>all().filter(site=>site.ready!==false)
// 'guide' and '../shared/app' as seen from the pages of a site.
const file=(id,name)=>path.posix.normalize('docs/'+id+'/'+name+'.js')
const engine=site=>site.engine.map(name=>file(site.id,name))
// Sites written as scenes only list their rows. Others build the sheets themselves.
const sheets=site=>['tools/sheet.js',...site.scenes?['tools/rows.js']:[],'sites/'+site.id+'/sheets.js']

const fill=(html,values)=>html.replace(/\{\{(\w+)\}\}/g,(_,key)=>{
 if(values[key]===undefined)throw Error('Nothing to put at '+key)
 return values[key]
})
const script=name=>'<script src="'+name+'.js"></script>'
function indexPage(site,template,guides){
 return fill(template,{...site,phaseRow:site.phaseRow||4,guides:guides.join('、'),guideCount:guides.length,tools:site.tools||'',
  state:site.state?'<small class="siteState">'+site.state+'</small>':'',
  guideButtons:guides.map((name,k)=>'<button type="button" data-pick-guide="'+k+'">'+name+'</button>').join(''),
  guideOptions:guides.map((name,k)=>'<option value="'+k+'">'+name+'</option>').join(''),
  scripts:[...site.engine,...site.page].map(script).join('')})
}
// `sources` holds changed files that are not saved yet.
function homePage(sources){
 const {groups,...names}=home(),sites=all(sources)
 const card=site=>{
  const open=site.ready!==false,text='<div><b>'+site.name+'</b>'+(open?'':'<span>準備中</span>')+'<small lang="en">'+site.english+'</small>'+(site.state?'<em class="siteState">'+site.state+'</em>':'')+'</div>'
  return open?'<a class="site" href="'+site.id+'/"><i style="--art:url(\'../'+site.id+'/assets/'+site.art+'\')"><img src="'+site.id+'/assets/boss.png" alt="" width="192" height="168"></i>'+text+'</a>':'<div class="site soon"><i>'+site.short+'</i>'+text+'</div>'
 }
 return fill(read('tools/home.html'),{...names,groups:groups.map(({title,sites:ids})=>'<section><h2>'+title+'</h2><div class="sites">\n'+ids.map(id=>card(sites.find(s=>s.id===id))).join('\n')+'\n</div></section>').join('\n')})
}
module.exports={root,read,home,load,all,published,file,engine,sheets,indexPage,homePage}
