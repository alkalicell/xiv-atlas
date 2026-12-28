const fs=require('fs'),{Resvg}=require('@resvg/resvg-js')
const dist='docs/'
const lang=process.argv[2],key=process.argv[3],base=lang==='zh'?key:key+'-'+lang
const source=fs.readFileSync(dist+'names.js','utf8')
const word=lang==="zh"?s=>s:Function(source.slice(source.indexOf(' const table'),source.indexOf(' const originals'))+' const chosen='+({ja:2,en:1}[lang])+'\n'+source.slice(source.indexOf(' function word'),source.indexOf(' function localize'))+'\nreturn word')()
const images={}
const inlineImages=svg=>svg.replace(/href="((?:assets|reference)\/[^"]+)"/g,(_,file)=>images[file]??=(images[file]='href="data:image/'+(file.endsWith('.png')?'png':'jpeg')+';base64,'+fs.readFileSync(dist+file).toString('base64')+'"'))
const units=s=>Array.from(s).reduce((n,c)=>n+(c.charCodeAt(0)>255?1:/[ilI .,]/.test(c)?.32:/[A-Z]/.test(c)?.76:.60),.2)
const raw=fs.readFileSync('.build/'+key+'.svg','utf8')
const h=Number(raw.match(/height="(\d+)"/)[1])
let count=0
const svg=raw.replace(/<text x="([^"]*)"[^>]*?font-size="([^"]*)"[^>]*>([^<]+)<\/text>/g,(m,x,size,label)=>{
 const tr=x==='143'&&label==='藍屏'?label:word(label)
 if(label===tr)return m
 const max=key.endsWith('-diff')&&[255,745].includes(+x)?440:({109:460,947:374,264:430,736:430,51:872,143:565})[x]
 if(!max&&Number(size)===24)return m // status rows
 const width=max||(label==='循環程序'?162:(units(label)+.7)*size)
 const target=Math.min(+size,width/units(tr))
 const style=max?'Noto Sans CJK TC, Arial, sans-serif':'Arial, Noto Sans CJK TC, sans-serif'
 count++
 return m.replace('>'+label+'</text>','>'+tr+'</text>').replace('font-size="'+size+'"','font-size="'+target.toFixed(2)+'"')
})
if(!svg.includes(word('全能之主'))||!svg.includes(word('探測式波動炮'))||!key.endsWith('-diff')&&!svg.includes(word('波動炮：限制解除')))throw Error(base)

console.log('start',base,count,h)
// macOS otherwise falls back to a thin CJK face inside bold Arial labels.
// List the bold cut first so that it is the fallback.
const home=require('os').homedir()+'/Library/Fonts/NotoSansCJKtc-',arial='/System/Library/Fonts/Supplemental/Arial'
const macFonts=[arial+' Bold.ttf',arial+'.ttf',...['Bold','Regular','Medium','Black'].map(w=>home+w+'.otf')]
const fontSet=macFonts.every(f=>fs.existsSync(f))?{loadSystemFonts:false,fontFiles:macFonts}:{}
const out=new Resvg(inlineImages(svg),{font:{defaultFontFamily:'Noto Sans CJK TC',...fontSet},fitTo:{mode:'width',value:900}}).render()
require('sharp')(Buffer.from(out.pixels),{raw:{width:out.width,height:out.height,channels:4}}).jpeg({quality:84,chromaSubsampling:'4:4:4'}).toFile(dist+base+'.jpg').then(res=>console.log('complete',base,res.width,res.height))
