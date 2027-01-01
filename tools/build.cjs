// Builds the pages, or runs the same engine through a site's checks.
//   node tools/build.cjs [site…]           writes index.html and the one-page guides
//   node tools/build.cjs --test [site…]    walks through every mechanic
const fs=require('node:fs'),path=require('node:path')
const sites=require('./sites.cjs'),texts=require('./texts.cjs')
process.chdir(sites.root)
const args=process.argv.slice(2),testing=args.includes('--test'),names=args.filter(a=>!a.startsWith('-'))
const chosen=sites.published().filter(site=>!names.length||names.includes(site.id))
if(!chosen.length)throw Error('No such site: '+names)
for(const site of chosen){
 console.log(site.short+(testing?' checks':' pages'))
 if(testing){
  const stub=`const assert=require('node:assert/strict'),svgStub={},document={querySelector:q=>(svgStub[q]??={})},siteFolder='docs/${site.id}/';let follow=-1\n`
  const checks=['../../tools/status-checks',...site.checks||['checks'],...site.scenes?['../../tools/scene-rules','../../tools/scene-checks']:[]]
  Function('require','process',stub+[...sites.engine(site),...checks.map(name=>path.posix.join('sites',site.id,name+'.js'))].map(sites.read).join('\n'))(require,process)
 }else for(const [name,html] of Object.entries(texts.of(site.id).pages()))fs.writeFileSync(path.join('docs',site.id,name),html)
}
if(!testing)fs.writeFileSync('docs/index.html',sites.homePage())
