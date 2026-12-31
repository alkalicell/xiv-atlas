// The sites of this project. A folder in sites/ with a site.cjs is a site, and
// everything the browser gets of it is in docs/ under the same name.
const fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'..')
const read=file=>fs.readFileSync(path.join(root,file),'utf8')
const run=(source,file)=>{const module={exports:{}};Function('module',source+'\n//# sourceURL='+file)(module);return module.exports}
const home=()=>run(read('sites/home.cjs'),'sites/home.cjs')
const load=(id,source=read('sites/'+id+'/site.cjs'))=>({id,...run(source,'sites/'+id+'/site.cjs')})
const all=()=>home().groups.flatMap(g=>g.sites).map(id=>load(id))
const published=()=>all().filter(site=>site.ready!==false)
// 'guide' and '../shared/app' as seen from the pages of a site.
const file=(id,name)=>path.posix.normalize('docs/'+id+'/'+name+'.js')
const engine=site=>site.engine.map(name=>file(site.id,name))
// Where a site has its own version of a sheet builder, it stands in its folder.
const sheets=site=>['tools/sheet.js',...site.rows===false?[]:['tools/rows.js'],'sites/'+site.id+'/sheets.js']

const fill=(html,values)=>html.replace(/\{\{(\w+)\}\}/g,(_,key)=>{
 if(values[key]===undefined)throw Error('Nothing to put at '+key)
 return values[key]
})
const script=name=>'<script src="'+name+'.js"></script>'
function indexPage(site,template,guides){
 return fill(template,{...site,phaseRow:site.phaseRow||4,guides:guides.join('、'),tools:site.tools||'',
  styles:site.styles?'<link rel="stylesheet" href="site.css">':'',
  scripts:[...site.engine,...site.page].map(script).join('')})
}
function homePage(template,home,sites){
 const card=site=>{
  const open=site.ready!==false,inner='<b>'+site.name+'</b><small lang="en">'+site.english+'</small><span>'+(open?'P1–P'+site.phases:'準備中')+'</span>'
  return open?'<a class="site" href="'+site.id+'/" style="--art:url(\''+site.id+'/'+(site.art||'assets/p1.jpg')+'\')">'+inner+'</a>':'<div class="site soon">'+inner+'</div>'
 }
 return fill(template,{...home,groups:home.groups.map(({title,sites:ids})=>'<section><h2>'+title+'</h2><div class="sites">\n'+ids.map(id=>card(sites.find(s=>s.id===id))).join('\n')+'\n</div></section>').join('\n')})
}
module.exports={root,read,home,load,all,published,file,engine,sheets,indexPage,homePage}
