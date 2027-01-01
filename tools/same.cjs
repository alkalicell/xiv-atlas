// Shows what a change to the shared files does to every site. It walks the
// committed pages and the changed ones alike, through each guide, pattern and
// second, and lists the moments that differ:
//   node tools/same.cjs                 against the last commit
//   node tools/same.cjs v1 top dsr      against another state, only these sites
// It needs Playwright and Chromium, so it is not part of the tests.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execSync}=require('node:child_process')
const {chromium}=require('playwright'),sites=require('./sites.cjs')
const [ref='HEAD',...names]=process.argv.slice(2),every=+process.env.EVERY||4
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript'}
const serve=root=>new Promise(done=>{
 const server=http.createServer((q,r)=>{
  let file=path.join(root,decodeURIComponent(q.url.split('?')[0]))
  if(file.endsWith(path.sep))file+='index.html'
  if(!file.startsWith(root)||!fs.existsSync(file)){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});r.end(fs.readFileSync(file))
 }).listen(0,()=>done(server))
})
// Runs in the page. Random picks repeat, so both sides see the same pull.
const walk=async({guide,every})=>{
 let seed=7
 Math.random=()=>(seed=seed*16807%2147483647)/2147483647
 const out={},rest=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,0))))
 const sign=s=>{let a=5381,b=52711;for(let i=0;i<s.length;i++){a=a*33^s.charCodeAt(i);b=b*31^s.charCodeAt(i)}return a+'/'+b}
 const plain=s=>s.replaceAll(' class=""','').replace(/(id="skipCut"[^>]*hidden=""[^>]*>)[^<]*/,'$1')
 const tell=(name,...parts)=>out[name]=sign(plain(parts.map(q=>document.querySelector(q).outerHTML).join('')))
 const buttons=()=>[...document.querySelectorAll('#caseRows button,#strategyCard button')]
 // changeMethod() would stay on the first guide where the guides do the same, and
 // choose() goes back to the preferred one.
 setPlaying(false);method=preferredGuide=guide;rebuild()
 for(const block of blocksOfFight){
  choose(block);setPlaying(false);await rest()
  for(let n=-1;n<buttons().length;n++){
   const button=buttons()[n]
   if(n>=0){if(button.disabled||button.closest('#methods'))continue;button.click();setPlaying(false);await rest()}
   if(method!==guide)throw Error(block.title+' shows '+guides[method]+' in place of '+guides[guide])
   const name=guides[guide]+'　'+block.title+(button?'　'+button.textContent.trim():'')
   tell(name+'　page','header','main')
   const {segments:[first]}=playTrack()
   for(let s=first.at-first.prep;s<=lengthSec();s+=n<0?every:every*7+.3){positionAt(s);sync();await null;tell(name+'　'+s.toFixed(1)+'s','#board','#info')}
  }
 }
 return out
}
;(async()=>{
 const old=fs.mkdtempSync(path.join(os.tmpdir(),'same-'))
 execSync('git archive '+ref+' docs | tar -x -C "'+old+'"',{cwd:sites.root})
 const servers=await Promise.all([serve(path.join(old,'docs')),serve(path.join(sites.root,'docs'))]),browser=await chromium.launch()
 let odd=0
 for(const {id,short} of sites.published())if(!names.length||names.includes(id)){
  const count=(fs.readFileSync(path.join(sites.root,'docs',id,'index.html'),'utf8').match(/data-pick-guide/g)||[]).length
  await Promise.all([...Array(count).keys()].map(async guide=>{
   const [a,b]=await Promise.all(servers.map(async server=>{
    const page=await browser.newPage({viewport:{width:1300,height:950}})
    page.on('pageerror',error=>{odd++;console.log(short+'　'+error.message)})
    await page.goto('http://localhost:'+server.address().port+'/'+id+'/')
    return page.evaluate(walk,{guide,every})
   }))
   const all=[...new Set([...Object.keys(a),...Object.keys(b)])],other=all.filter(k=>a[k]!==b[k])
   odd+=other.length
   console.log(short+'　'+all.length+' moments, '+other.length+' differ'+other.slice(0,12).map(k=>'\n  '+k).join(''))
  }))
 }
 await browser.close();servers.forEach(s=>s.close());fs.rmSync(old,{recursive:true})
 process.exitCode=odd?1:0
})()
