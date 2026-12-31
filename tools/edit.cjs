// Local preview with a text editor. It serves docs/ as it is, and adds the
// editor to the pages on the way out. The editor is therefore not part of the
// published site: GitHub Pages only has the files in docs/.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const texts=require('./texts.cjs'),sites=require('./sites.cjs')
const names=sites.published().map(site=>site.id)
const port=+process.argv[2]||8000,docs=path.join(texts.root,'docs')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.txt':'text/plain'}

// One numbered copy per site and state of the sources. Its pages are built on demand.
const latest={}
function current(id){
 const found=texts.of(id).index()
 if(latest[id]?.version!==found.version)latest[id]={...found,numbered:texts.marked(found)}
 return latest[id]
}
// 'top/lily.html' belongs to the site 'top'. The home page belongs to none.
const siteOf=name=>names.find(id=>name.startsWith(id+'/'))
function editable(id,name){
 const state=current(id),pages=()=>state.pages??=texts.of(id).pages(state.numbered)
 return name.endsWith('.html')?pages()[path.posix.basename(name)]:state.numbered['docs/'+name]
}
function page(name,edit){
 const id=siteOf(name)
 let html=edit&&id&&editable(id,name)||fs.readFileSync(path.join(docs,name),'utf8')
 if(!id)return html
 // Skill names switch language by rewriting the page, which would lose track of
 // the texts, so the editor always shows the Chinese ones. The shared scripts
 // are numbered per site.
 if(edit)html=html.replace(/<script src="[./\w-]*\/names\.js"><\/script>/,'').replace(/<script src="([./\w-]+\.js)">/g,'<script src="$1?edit='+id+'">')
 const at=html.lastIndexOf('</body>')
 return html.slice(0,at)+'<script src="/__text/client.js" data-site="'+id+'"></script>'+html.slice(at)
}

function save({site:id,version,edits}){
 if(!names.includes(id))return [400,{error:'找不到這個網站。'}]
 const state=current(id)
 if(version!==state.version)return [409,{error:'專案檔案在編輯期間有變動，已重新對應，請再按一次保存。'}]
 if(!Array.isArray(edits)||!edits.length)return [400,{error:'沒有要保存的修改。'}]
 const next=texts.change(state,edits),writes=Object.entries(next).filter(([f,src])=>src!==state.sources[f])
 // Words of the shared files stand in the pages of every site.
 for(const other of writes.some(([f])=>!f.includes('/'+id+'/'))?names:[id]){
  const site=texts.of(other),sources=Object.fromEntries(site.files.map(f=>[f,next[f]??sites.read(f)]))
  for(const [name,html] of Object.entries(site.pages(sources)))writes.push(['docs/'+other+'/'+name,html])
 }
 writes.push(['docs/index.html',sites.homePage(next)])
 const before=writes.map(([f])=>[f,fs.readFileSync(path.join(texts.root,f),'utf8')])
 try{for(const [f,src] of writes)fs.writeFileSync(path.join(texts.root,f),src)}
 catch(error){
  for(const [f,src] of before)fs.writeFileSync(path.join(texts.root,f),src)
  throw error
 }
 const files=writes.filter(([,src],i)=>src!==before[i][1]).map(([f])=>f)
 console.log('已保存 '+edits.length+' 處：'+files.join('、'))
 return [200,{count:edits.length,files}]
}

const server=http.createServer((req,res)=>{
 const send=(code,type,body)=>{res.writeHead(code,{'content-type':type+(/text|json/.test(type)?'; charset=utf-8':''),'cache-control':'no-store'});res.end(body)}
 const json=(code,value)=>send(code,'application/json',JSON.stringify(value))
 // Only pages opened from this computer, under its own name, may talk to it.
 const host=req.headers.host||''
 if(!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host))return send(403,'text/plain','Local use only')
 let url,name
 try{url=new URL(req.url,'http://'+host);name=decodeURIComponent(url.pathname).slice(1);if(!name||name.endsWith('/'))name+='index.html'}
 catch{return send(400,'text/plain','Bad address')}
 try{
  if(name==='__text/save'){
   if(req.method!=='POST'||req.headers.origin!=='http://'+host||!/^application\/json/.test(req.headers['content-type']||''))return json(403,{error:'只能從本機頁面保存。'})
   let body='',size=0
   req.setEncoding('utf8')
   req.on('data',part=>{size+=part.length;if(size>4e6)req.destroy();else body+=part})
   req.on('end',()=>{
    try{json(...save(JSON.parse(body)))}
    catch(error){console.error(error);json(422,{error:'沒有保存，檔案維持原樣。'+error.message})}
   })
   return
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return send(405,'text/plain','')
  if(name==='__text/client.js')return send(200,types['.js'],fs.readFileSync(path.join(__dirname,'edit-client.js')))
  if(name==='__text/texts.json'){
   const id=url.searchParams.get('site')
   if(!names.includes(id))return json(404,{error:'找不到這個網站。'})
   const {version,sources,texts:list}=current(id),starts={}
   for(const [f,src] of Object.entries(sources)){starts[f]=[0];for(let i=src.indexOf('\n');i>=0;i=src.indexOf('\n',i+1))starts[f].push(i+1)}
   let file,line
   return json(200,{version,texts:list.map(t=>{
    if(t.file!==file){file=t.file;line=0}
    while(starts[file][line]<=t.start)line++
    while(starts[file][line-1]>t.start)line--
    return [t.file,line,t.text,t.breaks||0]
   })})
  }
  const file=path.join(docs,name),edit=url.searchParams.has('edit')
  // A folder without its slash would send the page looking in the wrong place.
  if(names.includes(name)){res.writeHead(301,{location:'/'+name+'/'+url.search});return res.end()}
  if(!file.startsWith(docs+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return send(404,'text/plain','Not found')
  const type=types[path.extname(file)]||'application/octet-stream'
  if(name.endsWith('.html'))return send(200,type,page(name,edit))
  send(200,type,edit&&name.endsWith('.js')&&editable(url.searchParams.get('edit'),name)||fs.readFileSync(file))
 }catch(error){console.error(error);send(500,'text/plain',error.message)}
})
server.on('error',error=>{
 console.error(error.code==='EADDRINUSE'?'連接埠 '+port+' 已經有程式在用。先關掉它，或改用別的，例如 npm start -- 8001':error.message)
 process.exit(1)
})
server.listen(port,'127.0.0.1',()=>console.log('攻略網站（可編輯文字）：http://localhost:'+port+'/　按 Ctrl+C 結束'))
