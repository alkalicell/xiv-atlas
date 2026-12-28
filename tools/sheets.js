// Status reference for both examples in each row. Each entry pairs the sheet ID and the label.
function posterEffects(id,frames){
 const s=frames[0][1],v=frames[0][2]||0
 const mid=[3427,'故障：中'],remote=[3428,'故障：遠'],filters=[[3499,'防護程序M'],[3500,'防護程序F']]
 const worlds=[[3442,'近世界'],[3443,'遠世界']],stack=n=>[3444,n+' 層',n]
 const shine=[[3446,'光芒 · 可回充'],[3448,'光輝 · 已使用']]
 return ({
  loop:[[3004,'第一'],[3005,'第二'],[3006,'第三'],[3451,'第四'],[3456,'循環程序'],[3401,'體力衰減']],
  panto:s===0?[[3004,'第一'],[3005,'第二'],[3006,'第三'],[3451,'第四']]:[[3424,'跟蹤導彈P'],[3507,'大功率波動炮P']],
  fire:filters,party:s>=3?[v?mid:remote]:s===2?[]:[...filters,mid,remote],knock:frames[1][2]!==v?[mid,remote]:[v?remote:mid],
  arms:[[3425,'紫圈單吃'],[3426,'白圈分攤']],
  hw:s===2||s===3||s===10?[[2530,'破滅之印：叁',2],[3516,'魔法受傷加重',2],[2941,'大圈與分攤易傷']]:[[3525,'大圈'],[3524,'分攤'],[3503,'近線預兆'],[3441,'遠線預兆']],
  tv:s===3?[]:[[3452,'小電視 · 左右圖示相同，看角色身側的面板']],
  delta:[[3440,'近線預兆'],[3504,'遠線預兆'],[3529,'近線'],[3530,'遠線'],...worlds],
  dworld:s===4?[stack(1)]:s===1?[[3452,'小電視'],[3529,'近線'],...worlds]:s===2?[[2941,'魔法受傷加重'],[2534,'破滅之印：貳'],[3529,'近線'],...worlds]:[[3529,'近線'],[2941,'魔法受傷加重'],...worlds,stack(1)],
  sigma:[mid,remote],stower:[mid,remote,[3456,'循環程序']],
  sworld:s===4?[stack(1),stack(2)]:[...worlds,stack(1),stack(2)],
  omega:[[3004,'第一'],[3005,'第二'],...worlds,stack(1),stack(2)],
  oworld:[[3004,'第一'],...worlds,stack(2),stack(3)],
  olast:s>=2?[stack(3)]:[[3005,'第二'],...worlds,stack(3)],
  memory:frames[1][1]===0?[stack(3)]:[stack(3),[3446,'潛能量的光芒']],arrow:[[3446,'潛能量的光芒']],exa:[[3446,'潛能量的光芒']],agun:[[3446,'潛能量的光芒']],
  dive:shine,meteor:shine,magic:[[3532,'魔數'],...shine]
 })[id]||[]
}
const fs=require('node:fs')
const dist='docs/'
const stub={},document={querySelector:q=>(stub[q]??={})}
let follow=-1
const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const fmt=(x,y,v,n,c,anchor='start',w=700)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}" font-size="${n}" font-weight="${w}" font-family="Noto Sans CJK TC, Arial, sans-serif">${escape(v)}</text>`
const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`
const fit=(v,max=925,sz=29)=>Math.min(sz,Math.floor(max/[...v].reduce((x,c)=>x+(c.charCodeAt(0)<128?.65:1),.2)))
const prefix=(s,p)=>s.replace(/id="([\w-]+)"/g,'id="'+p+'$1"').replaceAll('url(#','url(#'+p).replaceAll('href="#','href="#'+p)
const fade='#a7bbd3',white='#f1f6ff'
function posterLB(late){
 return late?'暗黑騎士優先，其次 MT、ST。補師依 H1 → H2 施放。':'開場坦克三級極限技順位為戰士 ＞ 騎士 ＞ 暗黑騎士 ＞ 絕槍戰士。'
}
// Render the same rules as the web cards into the full, single-guide and
// paired downloads. Keep sign images vector-positioned until JPEG export.
function printSigns(id,k,compact){
 const book=p5Assignments[id][k],W=compact?440:898
 const ink=['#89ecf8','#ffbf91','#c8c2ff'][k],size=compact?21:26
 const pad=compact?12:19,step=compact?28:36,placeH=compact?34:43
 const parts=[]
 let y=compact?7:14
 const label=str=>{
  parts.push(fmt(pad,y+size,str,size,ink))
  y+=step
 }
 label('頭標順位'+(k===2?'・常用示例':''))
 const add=value=>{
  parts.push(fmt(pad,y+size,value,fit(value,W-pad*2,size),white))
  y+=step
 }
 for(const rule of book.rules){
  if(compact&&fit(rule,W-pad*2,size)<19){
   const units=rule.split(/(?<=[，。　])/)
   let line=''
   for(const u of units){
    if(line&&fit(line+u,W-pad*2,size)<19){add(line);line=''}
    line+=u
   }
   if(line)add(line)
  }else add(rule)
 }
 y+=compact?7:12
 parts.push(box(pad,y,W-pad*2,1,'#304358'))
 y+=compact?6:10
 label('站點・'+book.axis)
 const cols=compact?1:2
 const col=(W-pad*2)/cols
 book.places.forEach(([keys,text],i)=>{
  const x=pad+(i%cols)*col,top=y+Math.floor(i/cols)*placeH
  let dx=0
  for(const key of keys.split(' ')){
   if(!key||key==='△'||key==='＋'){
    parts.push(fmt(x,top+placeH*.72,key||'無標',size,ink))
    dx+=key?size*1.4:size*2.3
   }else{
    parts.push(sprite(signFile(key),x+dx,top+3,placeH-6,placeH-6).replace('none','xMidYMid meet'))
    dx+=placeH-3
   }
  }
  const span=i===book.places.length-1&&i%cols===0?cols:1
  parts.push(fmt(x+dx+6,top+placeH*.72,text,fit(text,span*col-dx-10,size),white))
 })
 const height=y+Math.ceil(book.places.length/cols)*placeH+pad
 return {height,svg:box(0,0,W,height,'#091625',12)+parts.join('')}
}
function build(k){
 jobPair=[1,3];chosenRounds=''
 const lily=k===0,title=guides[k],accent=k===1?'#ffba90':lily?'#67e8f3':'#b4b3ff',key=['lily','moogle','tuufless'][k],base=dist+key
 const blocks=[],phaseAnchors=[],map=[],chunks=[],W=1000
 let y=0,part=0,defs='',ix=0
 const sideBit=1<<tvProfile(k,0).marked[1]
 const tvExample=w=>w===1?tvDefault|sideBit:tvDefault&~sideBit
 const path=(id,s,v=0,w=0,f=.67)=>'./#m='+id+'&g='+k+'&v='+v+'&mode=0&step='+(s+1)+'&at='+f+(id==='sworld'&&w?'&legs=cross':id==='tv'&&w===3?'&priority=htdh':id==='tv'&&w?'&shoulders='+tvExample(w)+'&screen=2':'&weapon='+w)
 const label=(x,h,str,n,c)=>fmt(x,y+h,str,n,c)
 const phase=p=>{
  if(part===p)return
  part=p;phaseAnchors.push(y)
  makeField(p)
  defs+=prefix(stub['#defs'].innerHTML+'<g id="floor">'+stub['#floor'].innerHTML+'</g>'+(p===5?[1,3].map(turn=>'<g id="floorTurn'+turn+'">'+turnedFloor(turn)+'</g>').join(''):''),'p'+p)
  chunks.push(box(0,y,W,98,k===1?'#452620':lily?'#103443':'#292747'),label(35,67,'P'+p,52,accent),label(143,65,phases[p-1],44,white),fmt(959,y+63,title,28,accent,'end'))
  y+=98
 }
 const capture=(id,s,v,f,w)=>{
  sigmaCross=id==='sworld'?w:0
  weapon=id==='tv'?0:w
  jpMonitorOrder=id==='tv'&&w===3?'htdh':'tdh'
  tvLeft=id==='tv'&&w&&w!==3?tvExample(w):tvDefault
  const pic=scenePose(id,s,k,v,f)
  if(id==='tv'&&w&&w!==3)pic.onlyScreen=2
  return id==='oworld'?monitorUp(pic):pic
 }
 const diagram=(id,s,v,f,w,cx)=>{
  const pic=capture(id,s,v,f,w)
  const body=floorFor(pic.turn)+stillLayers(pic,f)
  return g([cx,y+343],'<g transform="scale(.94)">'+prefix(body,'p'+part)+'</g>')
 }
 const rayRow=(id,emit=row)=>{
  const r=solarRound(id),n=r.n,one=roles[r.first],two=roles[r.second]
  const frames=solarHits[id].map((sec,i)=>{
   const s=n?[0,4,4,2][n]:i
   return [(i?'第二擊　'+two:'第一擊　'+one),s,0,poseAt(id,s,sec+.08)]
  })
  const lines=[]
  if(!n){
   lines.push('本圖以 MT '+tankNames[jobPair[0]]+'、ST '+tankNames[jobPair[1]]+'示範。四組各讀條一次，兩擊約隔 3 秒。')
   lines.push(raySummary()+'。'+rayNote())
  }
  if(n)lines.push(['','六人一層。準備 Σ。','四人兩層、四人一層。準備 Ω。','全員三層。補滿接線者，盲信結束前將 F 壓到 20% 以下。'][n])
  if(r.prepare)lines.push('上一組兩擊都結束後，讀條前將一仇交給 '+one+'。')
  lines.push(r.swap?'雙坦分開開減傷。'+two+' 讀條中挑釁，'+one+' 退避。第二擊不再讀條。':one+' 在正北開'+r.skill+'吃兩擊。'+roles[1-r.first]+' 在王背後跟人群站，兩擊之間不挑釁。')
  lines.push('兩擊後仍有普攻。圖中由 '+two+' 接續承受。')
  if(r.handoff>=0)lines.push('兩擊結束後，下一組讀條前由 '+roles[r.handoff]+' 挑釁接回一仇。')
  emit(id,frames,lines,'太陽射線　'+rayWhen[n]+'・'+(r.swap?'換坦':'無敵'),true)
 }


 const row=(id,frames,lines,heading,common=false)=>{
  const item=data.find(a=>a.id===id)
  phase(item.p)
  if(k===1){

   if(id==='kyrios')lines[1]='由西經南到東　D3、H1、D1、D2、H2、D4'


   if(id==='magic')lines[0]='預排兩組坦克和補師，每人各用一次三級極限技。'
  }


  if(id==='memory'&&frames[1][1]===2)lines=[
   ['巨集指定 ST 開坦克三級極限技。','雙坦依陣容議定，讀條前半開坦克三級極限技。',posterLB(false)][k],
   '搭配團減與護盾。之後才獲得個人回充，開場坦仍可負責魔數。',
   '本例 MT 北內、ST 在 2 號標點稍外接普攻，六人西南內。']
  if(id==='magic')lines[0]=['MT → H1 → ST → H2。','雙坦先議定順序，H1 再 H2。暗黑騎士採復活打法時先開。',posterLB(true)][k]
  frames=frames.map(([cap,s,v=0,f=.67,w=0])=>{
   const shots=hitTargets(capture(id,s,v,f,w))
   const hits=shots.length?swingLabel(id,shots):''
   return [cap+(hits?'・'+hits:'')+'  ·  '+atTime(id,s+f),s,v,f,w]
  })

  if(['exa','agun'].includes(id)&&frames[1][1]===3)lines.push('分攤後 ST 回到 2 號標點稍外側，與 MT 接兩次普攻。')
  ix++
  const effects=posterEffects(id,frames), gap=effects.length?55:0
  const signs=frames[0][1]===0&&p5Assignments[id]?printSigns(id,k,false):null
  const inset=signs?signs.height+30:0
  const h=628+gap+lines.length*43+inset,name=(heading||item.title)+(common?' ・ 共通':'')
  chunks.push(box(0,y,W,h,'#0b1220'),box(25,y+18,950,h-28,common?'#303339':'#121e30',19))
  chunks.push(label(52,70,String(ix).padStart(2,'0'),27,accent),label(109,70,name,fit(name,477,35),white),fmt(947,y+68,item.en,fit(item.en,390,22),fade,'end'))
  if(signs){
   chunks.push(g([51,y+90],signs.svg))
   y+=inset
  }
  frames.forEach(([cap,s,v=0,f=.67,w=0],j)=>{
   const x=j?736:264
   chunks.push(fmt(x,y+114,cap,fit(cap,441,28),accent,'middle'),diagram(id,s,v,f,w,x))
   map.push({y:y-inset,h,l:j,name:name+'　'+cap,url:path(id,s,v,w,f)})
  })
  if(effects.length){
   const widths=effects.map(([,name])=>75+25*[...name].length)
   const total=widths.reduce((a,b)=>a+b,0)
   let x=500-total/2
   chunks.push(box(49,y+579,902,52,'#0a1423',10))
   effects.forEach(([value,name,count],i)=>{
    chunks.push(sprite(statusSrc(value,count),x+13,y+581,36,48),label(x+54,614,name,24,'#dfebfd'))
    x+=widths[i]
   })
  }
  lines.forEach((str,j)=>chunks.push(label(51,610+gap+j*43,str,fit(str,886,28),j===0?white:fade)))
  blocks.push({p:item.p,id,name,ix,lines,effects,hasSigns:!!signs,frames:frames.map(([cap,s,v=0,f=.67,w=0])=>{
   const pic=capture(id,s,v,f,w)
   const svg=prefix(floorFor(pic.turn)+stillLayers(pic,f),'p'+part)
   return {cap,url:path(id,s,v,w,f),svg}
  })})
  y+=h-inset
 }
 const order='H1 → MT → ST → D1 → D2 → D3 → D4 → H2'
 chunks.push(box(0,0,W,302,'#0b1220'),box(39,41,9,142,accent,4),label(75,75,'最終幻想 XIV　/　絕境戰',25,accent),label(72,145,'歐米茄絕境驗證戰',59,white),label(74,191,title+'　P1 – P6   一圖流',32,accent),label(42,244,'基本順位　'+order,28,white),label(42,280,'時間從機制動畫起算。站位依攻略圖文示範，未取得八人同場軌跡。',24,fade))
 y=302
 row('pull',[['A 側・第 2 次',0,0,poseAt('pull',0,pullHits[1]+.1)],['MT 讀條中回人群',1,0,.79]],['MT 穿過場心，讓王面朝 A。七人留在 C 側。','開場三次普攻都打在一仇身上。讀條開始後 MT 回到人群。'],'開場普攻與循環程序',true)
 row('pull',[['C 側・第 4 次',2,0,poseAt('pull',2,pullHits[3]+.1)],['第 5 次',2,0,poseAt('pull',2,pullHits[4]+.1)]],['王從起讀到第四塔結束都朝 A。讀完後，MT 在 C 側再接兩次普攻。'],'循環程序　讀條後',true)
 row('loop',[['八人先在南側集合',0,0,.025],['3 號一起往正前方攔線',0,0,.16]],['每個麻將號碼各有兩人。先確認自己的號碼和同號搭檔。','3 號站在人群和王之間，其餘六人原地等。','同號只比兩人　'+order],'循環程序　南側起手',true)
 row('loop',[['兩名 3 號都已接到線',0,0,.24],['1 號踩塔，3 號拉開',0]],['北 → 東 → 南 → 西，找兩座塔與兩個空位。A 稍偏西也算北塔。','同號高順位取第一個，低順位取第二個。3 號各截一條線再往外拉。','踩塔順序　1 → 2 → 3 → 4　　　接線順序　3 → 4 → 1 → 2'],undefined,true)
 row('loop',[['4 號走入原來的線',1,0,.15],['線頭轉交，再往空位拉',1,0,.25]],['等上一輪線爆炸，4 號切進王與 3 號之間。看線頭改連自己再拉開。','本例 D3 接 MT 的線拉南，H2 接 D1 的線拉西。ST 踩北，D4 踩東。','接線後生命上限暫降至 1%。兩輪後要踩塔，先確認已補血。'],'循環程序　交接',true)
 row('loop',[['第 3 輪・1 號接線',2,0,.24],['第 4 輪・2 號拉開',3,0,.67]],['下一組從旁邊切入。先確認連線轉手，再分頭走。','第 3、4 輪踩塔者原先都接過線，生命上限恢復後先補血。'],'循環程序　後兩輪',true)
 const pantoOpening=(v,first)=>[[first,0,v,poseAt('panto',0,74.6)],['第二對火扇，確認轉向',0,v,poseAt('panto',0,75.86)]]
 row('panto',[['中央散站，確認新麻將',0,0,poseAt('panto',0,69.4)],['A、C 安全，高北低南',0,0,poseAt('panto',0,74.6)]],[
  '八人在中央附近散站。新麻將出現後比對同號順位，等第一對火扇決定安全區。',
  '第一對火扇在東西，四名高順位去北，四名低順位去南。第二對出現才判斷轉向。',
  '導彈順序　1 → 2 → 3 → 4　　　光束順序　3 → 4 → 1 → 2'
 ],'全能之主　南北安地',true)
 const highSide=lily?'東 B':'西 D',lowSide=lily?'西 D':'東 B'
 row('panto',pantoOpening(1,'高順位'+highSide+'、低順位'+lowSide),[
  '火扇完全蓋住 A、C 時，同號高順位去'+highSide+'，低順位去'+lowSide+'。',
  k===2?'高順位先看西北，低順位先看東南。基準被蓋就順時針找下一塊安地。':'只蓋住部分 A、C 時，仍按高北、低南分組。',
  '本例 1 號　'+pantoTeams.map((team,i)=>roles[team[0]]+' 在'+(i?lowSide:highSide)).join('，')+'。'
 ],'全能之主　正東西安地')
 row('panto',[['1 號直接往前放圈',1,0,poseAt('panto',1,pantoLock(-1)+.02)],['第 1 輪導彈與光束',1,0,.68]],['1 號貼前方火扇後緣，其他三人貼後方火扇前緣，隨火扇逐次前進。','第一輪 1 號單吃導彈，3 號引直線，和 2、4 號一起分攤。'],'全能之主　第一輪',true)
 row('panto',[['第一批，2 號先跟隊',2,0,poseAt('panto',2,pantoLock(1)+.02)],['第二批，2 號切內',2,0,poseAt('panto',2,pantoLock(2)+.02)]],['1 號從外側回隊。2 號先跟著隊伍放一批地火，再從內圈超車。','每一批各自鎖定、原地爆炸。等圈出現就讓開，避開上一批。'],'全能之主　地火',true)
 row('panto',[['第三批，2 號到前方',2,0,poseAt('panto',2,pantoLock(3)+.02)],['第 2 輪導彈與光束',2,0,.68]],['紅圈只在該輪導彈爆炸時出現。2 號單吃，1、3、4 分攤光束。','約 6 秒一輪，接著換 3、4 號。4 號留前方避地火。'],'全能之主　導彈',true)
 row('panto',[['第 3 輪・3 號導彈',3,0,.68],['第 4 輪・4 號導彈',4,0,.68]],['第 3 輪由 1 號引光束，第 4 輪由 2 號引光束。','最後一輪導彈結束後，4 號在前方避開地火。'],'全能之主　後兩輪',true)
 row('panto',[['最後一批地火爆炸',4,0,poseAt('panto',4,pantoLock(pantoLast)+3.19)],['4 號留前方',4,0,poseAt('panto',4,100.87)]],['4 號在前方避開腳下圈。1、2、3 號分攤後繼續躲地火。'],'全能之主　末輪',true)
 row('kyrios',[['雙坦在北，六人圈內',1,0,poseAt('kyrios',1,107.95)],['首批三人吃直線',1,0,poseAt('kyrios',1,108.09)]],['雙坦北側重疊開無敵，連吃五次扇形。其他六人分兩批吃直線。','由西經南到東　'+(lily?'D3、D1、H1、H2、D2、D4':'H1、D1、D3、D4、D2、H2')])
 row('fire',[['雙坦北，兩補南',0,0,.1],['防禦程序生效，確認目標',1,0,.1]],['例　M 側 MT、H1、D1、D3　／　F 側 ST、H2、D2、D4','防護程序M 就打 F，防護程序F 就打 M。先維持站位，等雙坦吃完死刑。'],'防禦程序　四人一組',true)
 row('fire',[['兩王各自讀條 5 秒',2,0,.37],['雙坦紅圈，其他人遠離',2,0,.54]],['一王一坦，各打一仇。雙坦分開開減傷，其他人遠離兩個半徑 5 公尺的紅圈。','太陽射線結束後再排協同順位。'],'太陽射線　雙坦同時受擊',true)
 const psFar=partyPlan(k,true),psMid=partyPlan(k,false)
 row('party',[[k===1?'面向 A 橫排':'同列重複，下方換邊',0],['第一次分組',1,0,.995]],[
  ...(k===1?['面向 A，由左到右　'+order,'每對同圖形各比一次，左邊進左組，右邊進右組。']:
   ['由北往南，左列 H1、MT、D1、D3，右列 H2、ST、D2、D4。','同列重複時，較南的人換組。本例 MT（○）往右，D2（□）往左。']),
  '本例 □　'+roles[psFar.left[3]]+' 在左組，'+roles[psFar.right[3]]+' 在右組。'
 ],'協作程序PT　圖形分組')
 row('party',[['盾 ＋ 刀腳',2,0,.7,0],['盾 ＋ 普通腿',2,0,.7,1]],['外側 M 和正對面的 F 成對。先躲武器，暫時不用拉開配對線。','盾要靠近 M。刀腳站在正面窄道，普通腿避開十字。'],'協作程序PT　M 持盾',true)
 row('party',[['劍 ＋ 刀腳',2,0,.7,3],['劍 ＋ 普通腿',2,0,.7,2]],['劍要離開 M 的圓。刀腳靠 F 的正面，普通腿站側面。'],'協作程序PT　M 持劍',true)
 row('party',[['兩列同序',4,1,.08],['火圈與眼炮',4,1,.69]],[
  '大眼為北，從靠眼到遠離眼，兩列都是 ○ × △ □。',
  '同圖搭檔相距 20～26。火圈判定後等眼炮通過再回中。'
 ],'協作程序PT　中線散開',true)
 row('party',[['右列　'+rightSymbols(psFar),4,0,.08],['頭尾靠眼炮邊界',4,0,.69]],[
  '大眼為北，左列 ○ × △ □，右列 '+rightSymbols(psFar)+'。',
  k===2?'右列只對調 ○ 和 □，中間兩人仍是 × 在前、△ 在後。':'右列四個圖形反序，中間兩人是 △ 在前、× 在後。',
  '同圖搭檔相距至少 35。頭尾靠近眼炮邊界，中間兩人往場邊拉開。'
 ],'協作程序PT　遠線散開')
 row('knock',[['中線・右側雙標',0,0],['遠線・右側雙標',0,1]],[
  '雙標同側，離眼較遠的標記者與同圖搭檔換組。左右各一標就不換。',
  '中線　'+swapHint(psMid)+'。','遠線　'+swapHint(psFar)+'。'
 ],'協作程序PT　遠線換組')
 row('knock',[['中線・左西右南',3,0],['遠線・左西右東',3,1]],[
  '換組後，找出排成一列的三個 M，以中間的 M 為北。圖中是 B。',
  '左組往西。右組中線往南，遠線往東。落地後四人重疊分攤，保持配對距離。'
 ],'協作程序PT　擊退分攤',true)
 row('limit',[['MT 拉 M，F 留在中央',0,0,.28],['兩王在場中重合',0,0,.42]],['擊退分攤後先確認仇恨。原本負責 M 的坦克接回 M，穿過場心將 M 拉中。','F 本來就在中央。協作程序LB 後，F 自行移到北方讀條。'],'協作程序LB　雙體回場',true)
 row('limit',[['第一組',0,0,poseAt('limit',0,66.12)],['M 停手',0,0,poseAt('limit',0,74.32)]],['兩王回場後，M 和 F 各打自己的一仇。M 準備護盾時，F 仍會攻擊另一坦。'],'協作程序LB　雙坦普攻',true)
 row('limit',[[k===1?'A 側引弓':'真南引弓',1,0,poseAt('limit',1,87.48)],['雙坦拉開劍線',1,0,poseAt('limit',1,90.56)]],[
  ['真南引弓。MT 接西半含 A，ST 接東半含 C。','真北 A 側引弓。MT 接北半往 A，ST 接南半往 C。','真南引弓。MT 接北半，ST 接南半。'][k],
  ['此例 MT 接西南，ST 接東北，兩坦順時針拉。','此例 MT 接東北，ST 接西南，兩坦逆時針拉。','此例 MT 接東北，ST 接西南，兩坦順時針拉。'][k]
 ],'協作程序LB　東北與西南線')
 row('limit',[['線先連非坦克',1,1,poseAt('limit',1,87.48)],['兩坦直接接線',1,1,poseAt('limit',1,88.25)]],['六人留在引弓位，雙坦各截一條，確認劍線轉移後拉開。','線在西北與東南時，MT 接西北，ST 接東南，兩坦順時針拉。'],'極限技　接劍線',true)
 row('limit',[['盾連擊S・MT 中盾',3,0,.672],['MT 繞外、ST 回中',4,0,.32]],['雙坦面向持盾的 M 分開引盾。本例 MT 在左，ST 在右。','中盾坦沿目標圈外側繞行，另一坦回中，和其餘六人分攤能量投射。'],'協作程序LB　盾連擊S',true)
 row('limit',[['七人分攤',4,0,.68],['宇宙記憶',5,0,poseAt('limit',5,120.42)]],['雙坦一人繞外，一人回中。七人一起開減傷處理核爆與能量投射。','宇宙記憶由大眼施放，全隊補滿並開團減。'],'協作程序LB　分攤與宇宙記憶',true)
 row('limit',[[p2Kill.M,6,0,poseAt('limit',6,121.35)],[p2Kill.F,6,0,poseAt('limit',6,125.6)]],[p2GuardHint],'協作程序LB　擊破雙體',true)
 // Use encounter seconds for handovers and brief damage windows. The link
 // and the still then refer to the same pose even when a step is retimed.
 const still34=(id,caption,sec,v=0,w=0)=>{
  const at=timeMap(id,sec,true),step=Math.floor(at)
  return [caption,step,v,at-step,w]
 }
 const armShot=(caption,sec)=>still34('arms',caption,sec)
 row('arms',[armShot(k===1?'先看狀態，原地標記':'橫排，同類各自數順位',k===1?10.8:9.9),armShot('四人散開，兩組配對',17.8)],
  k===1?['先看狀態，各自標好再移動。紫圈標攻擊 1～4，由西繞南到東。','白圈標鎖鏈，無點名標禁止。同號分攤，1 去西北，2 去東北。']:
  ['由左至右　'+order,'紫圈依序去西、西南、東南、東。白圈和無標各自排序。','白圈與無標同順位配對。第一組西北，第二組東北。'],
  k===1?'轉場　原地標記':'轉場　橫排分組',false)
 row('arms',[armShot('第一輪・貼邊等第三圈',18.46),armShot('第二輪・先看哪批拳頭炸',26.64)],[
  '第一輪等第三圈炸完，往內短切躲第四圈，再回場邊。',
  '第二輪等第一批拳頭和第三圈都炸完，斜切進兩者重疊處。'],'轉場　兩輪擴散環',true)
 row('arms',[armShot('白圈與無標分攤',27.35),armShot('紫圈散開，避第二批拳頭',28.94)],[
  '兩組白圈先分攤，四個紫圈約 1.1 秒後各自承傷。',
  '最外圈後還有第二批拳頭，等拳頭結算再集合。'],'轉場　狙擊與拳頭',true)
 const hwShot=(caption,sec)=>still34('hw',caption,sec)
 row('hw',[hwShot('讀條結束・起手八方',41.35),hwShot('大圈走外側，分攤沿王圈',46.4)],[
  '北起順時針　'+all.slice().sort((a,b)=>turnTV(hwStartAngles(k)[a])-turnTV(hwStartAngles(k)[b])).map(i=>roles[i]).join(' → '),
  '王朝 MT。拿到狀態後再分路，交會時保持間距。'
 ],'你好，世界　起手八方')
 row('hw',[hwShot('塔組繞行，線組在內',57.1),hwShot('塔組就位，線組出圈',62.1)],[
  hwTraffic+'塔組就位後，線組再出圈。',
  '本例藍毒配大圈，紅毒配分攤。找同色塔，避開其他帶毒的人。'],
  '你好，世界　分路與入塔',true)
 const firstHW=hwEvents(0,k),lastHW=hwEvents(3,k)
 row('hw',[hwShot('大圈與分攤，接下輪任務',firstHW.tower+.04),hwShot('等分攤易傷消失',firstHW.tower+.83)],[
  '紅綠線在塔外吃大圈。藍線夾在兩座分攤塔之間，各跟一人分攤。',
  '吃到大圈或分攤就接手下輪任務。紅毒和藍毒要碰到塔主才會傳。'],'你好，世界　前 3 輪',true)
 row('hw',[hwShot('拉開藍線，穿過分攤接毒',firstHW.remote.hit+.14),hwShot('破滅之印與易傷消失',firstHW.remote.clear+.06)],[
  hwHandover[k],'本例 D1 找 MT、D2 找 ST。D3、D4 等易傷消失，再分別穿過 H1、H2。'],'你好，世界　接毒',true)
 row('hw',[hwShot('從內側合斷紅綠線',firstHW.local.hit+.11),hwShot('原塔主留在原處等毒爆',firstHW.expiry+.06)],[
  '藍線斷後全隊有兩層破滅之印和兩層魔法受傷加重。都消失再合紅綠線。',
  '離開原塔主周圍 5 公尺，舊毒炸完再換路。新毒各自倒數 27 秒。'],'你好，世界　避開舊毒',true)
 row('hw',[hwShot('第 2 輪・看新塔位置',hwTimes[1]-.65),hwShot('第 3 輪・看新塔位置',hwTimes[2]-.65)],[
  '大圈改藍線，分攤改紅綠線。上一輪紅綠線接大圈，藍線接分攤。',
  '每輪重新看塔色與位置，圖中方位僅為示例。'],'你好，世界　輪替',true)
 row('hw',[hwShot('紅綠線一生效就斷',lastHW.local.hit+.11),hwShot('大圈單吃，兩組三人分攤',lastHW.tower+.04)],[
  '兩個大圈各自單吃，另外六人在分攤側。紅綠線先靠攏，線一生效就斷。',
  '破滅之印和易傷消失後，兩組各三人分攤。第四輪不用再傳毒。'],'你好，世界　第四輪',true)
 row('hw',[hwShot('一起往場中，等易傷消失',lastHW.clear-.06),hwShot('從內側向兩邊拉斷藍線',lastHW.remote.hit+.11)],[
  '分攤後藍線一起往中央，易傷消失後向兩側拉斷，避開分攤塔主和舊毒。',
  '全員集合補血，確認有上溢免疫抵消嚴重錯誤的大圈。'],'你好，世界　結束',true)
 const tvShot=(caption,sec,v=0,w=0)=>still34('tv',caption,sec,v,w)
 const tvLine=tvProfile(k,0),tvNames=list=>list.map(i=>roles[i]).join(' → ')
 if(lily)row('tv',[tvShot('TDH・王照東',170.05),tvShot('HTDH・王照東',170.05,0,3)],[
  'TDH　MT ＞ ST ＞ D1 ＞ D2 ＞ D3 ＞ D4 ＞ H1 ＞ H2',
  'HTDH　H1 ＞ MT ＞ ST ＞ D1 ＞ D2 ＞ D3 ＞ D4 ＞ H2',
  '有小電視和無點名各自排序。本例 TDH 為 MT、D1、H1，HTDH 為 H1、MT、D1。'
 ],'探測式波動炮　アスト式順位')
 else row('tv',[tvShot(k===1?'場標 4 往 3 排':'由北往南排',162.8),tvShot('王照東・看兩組順位',170.05)],[
  '排隊　'+tvNames(tvLine.order),
  '有小電視和無點名各自從 1 開始數。'+(k===1?'不用手標。':''),
  '小電視　'+tvNames(tvLine.marked)+'　　無點名　'+tvNames(tvLine.free)],'探測式波動炮　排隊',false)
 row('tv',[tvShot(lily?'TDH・王照東':'王照東',170.8),tvShot(lily?'TDH・王照西':'王照西',170.8,1)],
  k===1?['小電視 2、3 固定西側 D 點上下。無點名 2、3 固定東側，2 踩王圈、3 貼邊。',
   '王照東選無點名 2、3，照西選小電視 2、3。小電視 1 貼北側場邊照另一組。',
   '無點名 1、4、5 偏安全側。1、4 踩王圈，5 貼南側場邊。']:
  ['小電視 2、3 站安全側，無點名 2、3 站王照側。王改照另一側就左右對調。',
   '王照無點名 2、3。小電視 1 朝外照小電視 2、3。無點名 1、4、5 偏安全側。',
   ...(k===2?['無點名 2 靠場心，3 靠 B 或 D。小電視 2、3 稍斜，避開無點名 3。']:[])],
  k===1?'探測式波動炮　東西固定':'探測式波動炮　依王換側',false)
 const two=tvPlan('tv',k,0)[2],who=roles[two.owner],duo=two.targets.map(i=>roles[i]).join('、')
 row('tv',[tvShot(who+' 左側・面'+tvDirection(two.aim+90),170.8,0,1),tvShot(who+' 右側・面'+tvDirection(two.aim-90),170.8,0,2)],[
  '白箭頭指角色正面，藍箭頭指小電視照向。2 照北，3 照南。',
  '本例只標出 2 號小電視的半場。'+who+' 兩種面向都照到 '+duo+'。'],'小電視　左右轉身',true)
 row('tv',[tvShot('四面電視，各中兩人',171.54),tvShot('電視後',174.76)],[
  '每面照兩人，每人只中一次。保持面向到結算，別站進別人的圓。',
  '電視後仍有兩次普攻，留意一仇坦克血量。'],'探測式波動炮　結算',true)
 const p4Shot=(caption,sec)=>still34(sec<29?'blue':'rings',caption,sec)
 row('blue',[p4Shot('左列雙標・MT 和 H1',21.9),p4Shot('H1 往右，D2 補左',23.3)],[
  '左列　MT、D3、H1、D1　　　右列　ST、D4、H2、D2',
  '同側雙標，較南的標記者與對面近戰互換。等個人直線打完，再到 C 兩側分攤。'],'波動炮　第一輪',true)
 row('rings',[p4Shot('第二圈後，等個人直線',32.34),p4Shot('切進空地，躲第三圈',33.75)],[
  '第二輪 D1、D4 各在一側，兩組都不用換人。',
  '第二圈與個人直線都打完才切入。等第三圈炸完再回外側分攤。'],'速射式波動炮　第二輪',true)
 row('rings',[p4Shot('右列雙標・D4 和 D2',42.35),p4Shot('D2 往左，D1 補右',43.62)],[
  '第三輪 D4 留右，D2 與左列 D1 換組。先等個人直線打完，再往南側走。'],'波動炮　第三輪',true)
 row('rings',[p4Shot('第二輪・第三圈後回外分攤',37.34),p4Shot('第三輪・先在外分攤',47.64)],[
  '第二輪在第三圈炸過的位置分攤。第三輪先在外側分攤，再等第二圈炸完進去。',
  '藍屏讀完前把王的血量壓到 20% 以下。'],'速射式波動炮　兩輪分攤時機',true)
 rayRow('ray')
 // Derive the example chains from the same party positions as the two diagrams.
 const relay=(id,s,v=0)=>{
  const {P}=capture(id,s,v,.5,0)
  const [near,far]=id==='dworld'?[0,1]:worldOrder(id,k).slice(4,6)
  const chain=(i,distant)=>worldHops(P,i,distant).map(n=>roles[n]).join(' → ')
  return '本例　近 '+chain(near,false)+'　／　遠 '+chain(far,true)
 }
 const blueLong=k===2?'外':'內',blueShort=k===2?'內':'外'
 row('delta',[[k===1?'蟲側紅綠線・光頭側藍線':'蟲側藍線・光頭側紅綠線',1,0,poseAt('delta',1,53.55)],
  [k===1?'同色換外組':'同色換內組',1,0,poseAt('delta',1,60.7)]],[
  ['ハムカツ式，內外先到先選。藍線在蟲側，內長外短。紅綠線在光頭側。',
   '眼為北。兩條紅綠線在蟲側斜標附近拉開。光頭側藍線內長外短。',
   '眼為北。藍線在蟲側，外長內短。光頭側兩條紅綠線都拉開。'][k],
  k===1?'相鄰同色，外組上下互換。藍外組往內平移一小步，維持短線。':'相鄰同色，內組上下互換，外組不換。紅綠線別碰斷。'
 ],'Δ　分邊與換拳')
 row('delta',[[blueLong+'藍斷線後往'+blueShort+'組疊拳',2,0,poseAt('delta',2,63.38)],
  [blueShort+'藍斷線・內組引盾',3,0,poseAt('delta',3,66.94)]],[
  '藍線'+blueLong+'組先斷，往'+blueShort+'組靠。'+blueShort+'組原地等，黃拳和藍拳疊在一起。',
  '等魔法受傷加重消失、拳圈出現，再離開拉斷短藍線。',
  '藍內組引盾，藍外組和四名紅綠線各引一隻手。看場邊六手轉向。'
 ],'Δ　長短藍線與引手')
 row('dworld',[['王電視向北・小電視向南',1,0,.56],['紅綠線四人吃電視',1,0,.67]],[
  '王電視照 D1、D3。H2 左側有小電視，面西照南，照到 D2、D4。',
  '中盾的 H1 往光頭側單站，另三名藍線分攤。中盾和小電視可能同人。'
 ],'Δ　電視與分攤',true)
 row('dworld',[[k===2?'內綠等易傷與印消失':'外綠等易傷與印消失',2,0,poseAt('dworld',2,77.9)],
  [['外綠不接世界','外綠穿過搭檔到場邊','內綠斷後安全側貼邊'][k],2,0,poseAt('dworld',2,86.41)]],[
  '安全側先不動。危險側等魔法受傷加重和全隊破滅之印：貳都消失，再靠近搭檔斷線。',
  ['外綠合斷後不接世界。內綠順時針繞，北側去東南場邊，南側去蟲腳下。',
   '外綠安全側守 3 號標，危險側穿過搭檔走到場邊。兩人接近世界。',
   '內綠危險側停在 3 號標，原安全側斷線後才往場邊。兩人接近世界。'][k],
  '蟲從西向北掃 210°。眼旁沒有安全區，八人都要在斜邊以南。'
 ],'Δ　第一條紅綠線與蟲炮')
 row('dworld',[['遠近世界起點',3,0,.02],['遠近世界・兩次傳遞',3,0,poseAt('dworld',3,89.06)]],[
  ['近世界給無世界藍線，遠世界給內綠。外綠兩人零層。',
   '近世界給外綠，遠世界給內綠。無世界藍線在 2 號標外重疊，零層。',
   '近世界給內綠，遠世界給外綠。無世界藍線在 2 號標外重疊，零層。'][k],
  ...(lily?['H1 在 C 偏 3 號側接第一跳，H2 在 C 偏 2 號側貼邊接第二跳。']:[]),
  '綠箭頭是近世界，金箭頭是遠世界。兩組各傳兩次。'
 ],'Δ　一傳與零層分工')
 row('dworld',[['先靠近，保留間隔',3,0,poseAt('dworld',3,93.65)],['易傷消失後合斷',3,0,poseAt('dworld',3,deltaSecond(k)+.04)]],[
  ['接遠世界的兩人分站王圈外左右，等全隊魔法受傷加重消失才合斷。',
   '最後一對在王圈兩側稍偏南，其餘人回圈內。等全隊魔法受傷加重消失才合斷。',
   '最後一對保持距離，等全隊魔法受傷加重消失、線剩約 2 秒時合斷。'][k],
  '六人一層，兩人零層。零層的兩人下一輪都要拿層。'
 ],'Δ　最後一條紅綠線',true)
 rayRow('dworld')
 row('sigma',[[['北側 M 前排兩列','北側排兩橫排','兩臂之間排兩列'][k],0,0,poseAt('sigma',0,130.55)],
  [k===1?'出標後比左右':'出標後比上下',1,0,.38]],[
  ['手臂為南。在北側 M 面前排兩列，從北往南 ○ × △ □。',
   '手臂為南。全員往北排兩橫排，從左往右 ○ × △ □。',
   '手臂為南。在兩臂之間面北排兩列，從北往南 ○ × △ □。'][k],
  p5Assignments.sworld[k].rules[0]+'。',
  '同圖形互看紅色倒錐。本例雙標 ○、△，單標 ×、□。兩類各自比順位。',
  k===1?'雙標左組上北下南，右組上西下東。單標左組無標西北、右組無標東北。':
   '雙標上對左北右南，下對左西右東。單標上對無標'+(lily?'東北、下對無標西北。':'西北、下對無標東北。')
 ],'Σ　圖形與點名順位')
 const [sigmaBait,sigmaFirst,sigmaSecond]=sigmaRules[k]
 row('sigma',[['中線・站地標圈',2,0,.98],['遠線・貼場邊',2,1,.98]],[
  '以 M 為北，單標與雙標分開比'+(k===1?'左右。':'上下。')+'無標者引手，有標搭檔去對角。',
  sigmaBait+'　／　'+sigmaFirst+'　／　'+sigmaSecond
 ],'Σ　八方與引手')
 row('stower',[['中線・認領六塔',1,0,.97],['遠線・認領五塔',1,1,.97]],[
  k===2?'以星尖為北。本例星尖在 A，密側在 C，依原地標認領。':
   '順時針轉 22.5°，跳過正外側的塔，選最近的一座。等距時選雙人塔。',
  '從最北一排左側起順時針讀。＋ 表示兩人同塔。',
  '中線　'+towerLists(false)[k],'遠線　'+towerLists(true)[k]
 ],k===2?'Σ　依地標認塔':'Σ　順時針 22.5° 認塔')
 row('stower',[['中線・落在塔心',3,0,.54],['遠線・靠塔外緣',3,1,.54]],[
  '回中朝目標塔走出一段，預留 13 單位擊退。遠線同塔兩人分開微調。',
  '圖中小標是上一輪散開的地標。確認塔內人數和搭檔距離。'
 ],'Σ　擊退落點')
 const run=(cap,sec,cross=0,v=1)=>[cap,1,v,poseAt('sworld',1,sec),cross]
 row('sworld',[['順轉・起跑位',0,1,.93],['尾炮開始旋轉',1,1,.06]],[
  ['近世界南內。遠世界看轉向，跟攻擊 4 站同側內圈。',
   '近世界南內，遠世界跟攻擊 4 站同側內圈。兩人都站第三環。',
   '攻擊 1、2 和禁止 1 往 F，其他五人去對面。兩名引手者可事先約好方向。'][k]
 ],'Σ　以 F 為北分組')
 row('sworld',[run('刀腳・跟炮進中線',173.71),run('普通腿・斜外等十字',173.71,1)],[
  '刀腳跟在尾炮後進中線。普通腿先在斜外側等十字消失。',
  '尾炮每 0.6 秒轉 9°。各自沿途離隊，前往引手或接世界的位置。'
 ],'Σ　看腿躲尾炮',true)
 row('sworld',[run('沿途分流',176.98),run('引手落位・以 F 為北',179.94)],[
  sigmaHandRules[k].replace('\n','，')+'。'+(k===0?'反轉時兩人不換邊。':'從 F 往兩側各走一個場標。'),
  ['攻擊 3 從北、4 從南順著轉向各走兩個場標。遠世界跟 4 站內側，近世界固定南內。',
   '攻擊 1 從北、4 從南順著轉向各走兩個場標。遠世界跟 4 站內側，近世界固定南內。',
   '禁止 1、2 固定北外、南外。鎖鏈組與近世界從南順著轉向換側，遠世界固定南內。'][k]
 ],'Σ　旋轉炮引手')
 row('sworld',[['二傳・遠近世界起點',2,1,.02],['二傳・兩次傳遞',2,1,.79]],[
  ['引手的攻擊 1、2 不接世界。本例無標接近世界，攻擊 3、4 接遠世界。',
   '引手的攻擊 2、3 不接世界。本例禁止 1、2 接近世界，攻擊 1、4 接遠世界。',
   '引手的攻擊 1、2 不接世界。鎖鏈 1、2 接近世界，禁止 1、2 接遠世界。'][k],
  relay('sworld',2,1),'結算後四人兩層、四人一層。'
 ],'Σ　順轉二傳')
 rayRow('sworld')
 row('omega',[['第一組・盾＋刀腳・A',1,0,.88],['第二組・劍＋杖・B',2,0,.89]],[
  'F 刀腳　M 持盾站 M 側近（M1），持劍站 F 側近（F1）。',
  'F 持杖　M 持盾站 M 側中（M3），持劍站 M 側遠（M7）。',
  '避開中央掃射，第二輪轉 90°，遠點間開疾跑。F 普攻只命中一仇坦克。'
 ],'Ω M／F 連擊',true)
 row('oworld',[['王電視照東',0,0,.85],['電視命中 D1、D2',1,0,.18]],[
  ['攻擊 1、2 吃電視，不接世界。遠世界右內，近世界後內偏右。',
   '本例禁止 1、2 吃電視。鎖鏈 1 補右外，鎖鏈 2 補後右。',
   '王電視換邊時只換東西，南北不變。'][k],
  '圖以電視側朝上。'
 ],'Ω　王電視分標')
 row('oworld',[['三傳・遠近世界起點',1,0,.02],['三傳・兩次傳遞',1,0,.79]],[
  ['面向電視，遠世界右內、近世界後內偏右。攻擊 3、4 接遠世界。',
   '面向電視，遠世界左內、近世界後內偏右。攻擊 1～4 從左繞後到右。',
   '近世界在電視對側內圈，鎖鏈接近世界。遠世界固定南內，禁止接遠世界。'][k],
  relay('oworld',1),jumpOrder,'三傳後兩人三層、六人兩層。三層者下一輪各接一條線。'
 ],'Ω　三傳')
 row('olast',[['三層者各截一條線',0,0,omegaBlasterMoments(k).at(-3)[0]],['接到後分到蟲的左右',0,0,omegaBlasterMoments(k).at(-2)[0]]],[
  '接線者走進蟲和原持線者之間，確認線頭轉到自己後再拉開。'
 ],'Ω　重新分標與接蟲線')
 row('olast',[['四傳・遠近世界起點',1,0,.02],['四傳・兩次傳遞',1,0,.79]],[
  k===2?'面向蟲，近世界後內偏左。線炸後接線者往內退，遠世界移到正右內圈。':k===1?'面向蟲，遠世界左內，近世界後內偏右。':'面向蟲，近世界後內偏右，遠世界右內。線炸完才微調位置。',
  relay('olast',1),jumpOrder,'全員三層。接線者血量上限恢復就補滿，準備下一組太陽射線。'
 ],'Ω　四傳')
 rayRow('olast')
 row('olast',[['盲信・目標圈南緣集合',3,0,poseAt('olast',3,299.46)],['擊退至南側場邊',3,0,.68]],[
  '盲信讀完前，F 的體力要低於 20%。全員集合，往正南被擊退。',
  '落地後進入過場。從擊退到 P6 能選取王約 55 秒。'
 ],'盲信　擊退與過場',true)
 const at6=still34
 const compass=clockOrders[k].map(i=>roles[i]).join('、')
 const focal=['A 站 MT，B 站 H2，C 站 ST，4 站 D3。','A 站 MT，B 站 ST，C 站 H2，4 站 D3。','A 站 D3，B 站 H2，C 站 ST，4 站 MT。'][k]
 const stack=k===2?'東 B 王圈內':'南 C'
 row('memory',[at6('memory','過場結束・南側起點',54.71),at6('memory','MT 往 A，ST 往 2 外',61.74)],[
  'MT 直接往北穿過場心，ST 在 2 號標點稍外接最遠普攻。六人直走西南內圈。',
  ...(lily?['巨集原文為 ST 東外。本例往 2 號側調整，方便治療。']:[])
 ],'宇宙記憶　開場站位',true)
 row('memory',[at6('memory','坦克三級極限技',65.12),at6('memory','一仇與最遠',72.85)],[],'宇宙記憶　開場坦克分工')
 row('arrow',[at6('arrow','天箭內先亮',81.88),at6('arrow','第一次宇宙龍炎',99.38)],[
  '六人西南。天箭炸過後，MT 從西北提前切北，ST 從東南切東。',
  '宇宙龍炎時 MT 北內、ST 東內吃最近，六人留西南最遠。普攻前 ST 退到 2 號稍外。'
 ],'宇宙天箭與宇宙龍炎',true)
 row('arrow',[at6('arrow','內先亮・第二拍',86.28),at6('arrow','外先亮・第二拍',86.28,1)],['兩組直線先後出現，先躲第一組，再往剛才炸過的位置移動。'],'天箭　兩種起手',true)
 row('exa',[at6('exa','第三圈與首發地火',124.55),at6('exa','第六圈鎖定',129.96)],[
  '全員在中央引第一圈。首發通過後往生成方向轉彎，第六圈固定就各自散開。'
 ],'地火　引導六圈',true)
 row('exa',[at6('exa','八方向散開',135.96),at6('exa','雙坦在前・'+stack,144.38)],[
  '北起順時針　'+compass,focal+'兩批直線結束後往'+stack+'集合。'
 ],'地火與波動炮　散開與分攤')
 row('exa',[at6('exa','首批隨機四人',136.06),at6('exa','其餘四人',138.06)],['每批四人，第一批打完先維持散開。圖中 MT、ST、H2、D1 先中炮，實際點名隨機。'],'地火後　兩批波動炮',true)
 row('agun',[at6('agun','數字場標・兩人一組',158.09),at6('agun','搭檔分開・八方就位',169.88)],[
  k===2?'4 號的 D3 往 A，MT 留在 4。其他三組由坦補移動。':'坦補走到相鄰的字母場標，輸出留在數字場標。',
  k===1?'1 號 ST 往 B，2 號 H2 往 C。':'1 號 H2 往 B，2 號 ST 往 C。'
 ],'宇宙天箭　從配對到散開')
 row('agun',[at6('agun','天箭最後一拍',172.78,1),at6('agun','雙坦在前・'+stack,178.28,1)],[
  '兩批直線和最後一拍天箭都結束後到'+stack+'分攤。雙坦在前，六人在後。'
 ],'宇宙天箭與波動炮　擋槍')
 row('agun',[at6('agun','第一批直線',169.98),at6('agun','第二批直線',171.96)],['先打坦補是這次的例子。等第二批與最後一拍天箭結束再集合。'],'天箭　兩批波動炮',true)
 row('dive',[at6('dive','第六圈鎖定後，雙坦切入',208.6),at6('dive','原方向分攤',212.48)],[
  '第六圈固定後面向王，MT 走左前、ST 走右前。六人留在外側分攤。',
  k===0?'近戰三級極限技的時機依隊伍安排，巨集未指定。':'輸出安排　第一位近戰走出第六圈後放三級極限技，另一位等量表回滿再放。'
 ],'地火與宇宙龍炎',true)
 row('dive',[at6('dive','第一次',220.2),at6('dive','第二次',223.3)],[
  '本例安地在北。六人原方向往內，ST 沿原方向退到目標圈外。主仇恨和最遠者接兩次普攻後回中。'
 ],'第二次宇宙龍炎後　兩次普攻',true)
 row('meteor',[at6('meteor','D3 北、MT 西北',234.99),at6('meteor','法系瞄準中央五顆小隕石',237.62)],[
  k===1?'ST 在 B、H2 在 C。':'H2 在 B、ST 在 C。',
  '北起順時針　'+clockOrders[k].map(i=>roles[k!==2?(i===0?6:i===6?0:i):i]).join('、')
 ],'宇宙流星　八方站位')
 row('meteor',[at6('meteor','散開第 1 批',236.78),at6('meteor','散開第 2 批',237.78)],['首輪兩批各四人，兩批相隔約一秒。第一批之後約六秒，下一輪開始。'],'宇宙流星　分批判定',true)
 row('meteor',[at6('meteor','散開第 3 批',242.78),at6('meteor','散開第 4 批',243.78)],['新一輪點名會重抽。兩批相隔約一秒，第一批四人中招後，接著換其餘四人。'],'宇宙流星　第二輪',true)
 row('meteor',[at6('meteor','D3 有核爆，五人往南',253.6),at6('meteor','D3 無核爆，五人往北',253.6,1)],['D3 留在北側施放極限技。核爆標記出現就分頭就位，三人散開、五人分攤。'],'宇宙流星　依 D3 調整',true)
 row('magic',[at6('magic','第一組・坦克三級極限技',264.8),at6('magic','第二組・坦克三級極限技',281.17)],[
  '','各組由坦克先擋傷害，看到魔數倒數後補師才開三級極限技。最後一次由近戰收尾。'
 ],'魔數　兩組極限技順序')
 chunks.push(box(0,y,W,158,'#101b2c'),label(42,54,'歐米茄絕境驗證戰　/　'+title+'　　非官方繁中整理',29,accent),label(42,96,k===1?'依莫古力攻略組修正版一圖流及影片整理　BV1Fk4y1n7MD / BV1vz4y1B7xP':lily?'日野主流　りりど ／ 検知アスト ／ Δ ハムカツ ／ Σ 22.5°':'依 Tuufless 的 Elemental 圖解整理　ffxiv.tuufless.com/elemental/top/',23,white),label(42,133,'場圖 © 莫古力攻略組 Nanjolno灰　遊戲圖示 © SQUARE ENIX',23,fade))
 y+=158
 const svg=`<svg width="1000" height="${y}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${chunks.join('')}</svg>`
 fs.writeFileSync('.build/'+key+'.svg',svg)

 console.log(key,svg.length,y)
 web({key,title,k,defs,blocks,accent,rayRow,capture})
}
// A second, position-only view uses the comparison frames. It deliberately
// excludes the lesson text, common beats, status strips and timing captions.
function comparisonFrame(g,href,svg,note,label,round){
 const name=guides[g]
 const printed=round&&printSigns(round,g,true)
 const desc=round?signGuideHTML(round,g)+'<template data-sign-print><svg viewBox="0 0 440 '+printed.height+'" xmlns="http://www.w3.org/2000/svg">'+printed.svg+'</svg></template>':'<strong>'+escape(note)+'</strong>'
 return '<a class="toFrame" data-guide="'+g+'" href="'+escape(href)+'" aria-label="開啟動畫　'+name+'　'+label+'"><b>'+name+'</b><svg viewBox="-245 -245 490 490" aria-label="'+label+'" role="img">'+svg+'</svg>'+desc+'</a>'
}
// The sheet drops the later relay cells, so the sign cells carry the relay's name.
const sheetNames={'Σ・旋轉炮引手（F 為北）':'Σ・二傳','Ω・電視分標':'Ω・三傳','Ω・蟲線分標':'Ω・四傳'}
function sheetComparisons(id){
 // Later relays inherit their positions from the preceding assignment, so one
 // cell shows the signs, both jumps and every blast. The Blaster holders of the
 // fourth relay still move after their lines break: use the relay's own moment.
 // Who pairs up for the second arrows is not essential here. The site keeps it.
 const shots=positionShots(id).filter(([name])=>name!=='宇宙天箭・配對')
 if(!relayStep[id]||id==='dworld')return shots
 const [sign,relay]=shots
 return [[sheetNames[sign[0]],(id==='olast'?relay:sign)[1],...sign.slice(2),true]]
}
const floorFor=turn=>'<use href="#floor'+(turn?'Turn'+turn:'')+'"/>'
function positionsEdition(k,key,title,accent,defs){
 const groups={},parts=[]
 let y=140
 parts.push(box(0,0,1000,140,'#101c30'),fmt(34,57,'歐米茄絕境驗證戰',38,white),fmt(34,108,title+'　／　站位差異',31,accent))
 for(let p=1;p<=6;p++){
  const shots=data.filter(it=>it.p===p).flatMap(({id})=>sheetComparisons(id).map(([label,time,v,captions,merged],n)=>{
   const pose=timeMap(id,time,true),step=Math.floor(pose)
   const href='./#m='+id+'&g='+k+'&step='+(step+1)+'&v='+v+'&at='+(pose-step)
   const svg=prefix(floorFor(merged&&id==='oworld'&&monitorTurn())+positionDiagram(id,time,k,v,merged),'p'+p)
   // Compare the actual slot assignments. Identical captions share one
   // layout, even when the example players happened to roll different jobs.
   const round=!n&&p5Assignments[id]?id:null
   const peers=captions.map((other,g)=>{
    if(other===captions[k])return ''
    const peerHref=href.replace('&g='+k+'&','&g='+g+'&')
    const peerSvg=prefix(floorFor(merged&&id==='oworld'&&monitorTurn())+positionDiagram(id,time,g,v,merged),'p'+p)
    return '<template data-peer="'+g+'">'+comparisonFrame(g,peerHref,peerSvg,other,label,round)+'</template>'
   }).join('')
   return {label,n,id,href,svg,round,printed:round&&printSigns(round,k,true),note:captions[k],peers,diff:positionDifference(captions,k)}
  }))
  if(!shots.length){groups[p]='';continue}
  parts.push(box(0,y,1000,84,'#1a2b42'),fmt(34,y+56,'P'+p+'　'+phases[p-1],37,accent))
  y+=84
  groups[p]='<div class="positionGrid">'+shots.map(({id,n,href,svg,round,printed,note,label,diff,peers},i)=>{
   const x=i%2?745:255,at=y,notes=note.split('\n')
   const extra=Math.max(...shots.slice(i-i%2,i-i%2+2).map(r=>r.printed?r.printed.height:22*(r.note.split('\n').length-1)))
   parts.push(box(x-235,at+14,470,600+extra,'#101e30',14),fmt(x,at+58,label,fit(label,440,31),white,'middle'),
     g([x,at+292],'<g transform="scale(.91)">'+svg+'</g>'),...(printed?[g([x-220,at+524],printed.svg)]:notes.map((line,j)=>fmt(x,at+551+j*22,line,fit(line,440,notes.length>1?21:30),accent,'middle'))),
     fmt(x,at+589+extra,diff,fit(diff,440,25),'#b6cce0','middle',500))
   if(i%2||i===shots.length-1)y+=626+extra
   const slug='pos-'+id+'-'+n
   return '<section id="'+slug+'" class="positionShot" hidden><h3>'+label+'</h3>'+comparisonFrame(k,href,svg,note,label,round)+peers+'</section>'
  }).join('')+'</div>'
 }
 fs.writeFileSync('.build/'+key+'-diff.svg','<svg width="1000" height="'+(y+15)+'" xmlns="http://www.w3.org/2000/svg"><defs>'+defs+'</defs>'+box(0,0,1000,y+15,'#0a1321')+parts.join('')+'</svg>')
 return groups
}
function web({key,title,k,defs,blocks,accent,rayRow,capture}){
 const combos=[0,1,2,3].flatMap(j=>[0,1,2,3].filter(l=>l!==j).map(l=>[j,l]))
 const choicesByJobs=Object.fromEntries(combos.map(pair=>[pair.join(''),rayChoices(pair)]))
 const templates=[],plans={}
 const rows=blocks.filter(o=>o.name.startsWith('太陽射線　')&&o.p===5)
 const remember=svg=>{
  let n=templates.indexOf(svg)
  if(n<0)n=templates.push(svg)-1
  return n
 }
 for(const pair of combos){
  for(const choice of rayChoices(pair)){
   jobPair=pair;chosenRounds=choice
   const code=pair.join('')+choice
   const option={r:[],source:rayNote(),omegaTank:roles[solarRound('sworld').second]}
   option.label=solarRounds().map(r=>[r.summary,r.swap?roles[r.first]+' → '+roles[r.second]:r.skill])
   for(const id of rayIds)rayRow(id,(id,frames,lines,name)=>{
    const pics=frames.map(([caption,s,v,f])=>{
     const pic=capture(id,s,v,f,0)
     const svg=prefix('<use href="#floor"/>'+pic.art+linkedPlayers(pic,pic.P,f)+drawPartyMembers(pic,pic.P,true,true)+pic.casts,'p5')
     return [caption+'  ·  '+atTime(id,s+f),remember(svg)]
    })
    option.r.push({lines,name:name+' ・ 共通',pics})
   })
   plans[code]=option
  }
 }
 chosenRounds='';jobPair=[1,3]
 const select=(id,title,labels)=>'<label>'+title+'<select id="'+id+'" aria-label="'+title+'">'+labels.map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('')+'</select></label>'
 const tankControls=`<section class="tankTools"><div class="tankHead"><b>太陽射線 · 雙坦分工</b><a href="#${rows[3].id}-${rows[3].ix}">盲信前 ↓</a></div><div class="selection">${select('mtJob','MT',tankNames)}<button type="button" id="reverseJobs" aria-label="交換 MT 與 ST 職業" title="交換 MT 與 ST 職業">⇄</button>${select('stJob','ST',tankNames)}${select('roundMenu','無敵輪次',[])}</div><div id="pairSource" aria-live="polite"></div><div class="rayHeading"><span>時機</span><span>處理</span><span>技能或換坦順序</span></div><div id="rayLinks"></div><small>點選組別跳至判定圖。下載長圖採用騎士與絕槍戰士的預設示例。</small></section>`
 const planData=JSON.stringify({choicesByJobs,plans,templates,rows:rows.map(o=>o.id+'-'+o.ix)})


 const src=k===1?'https://www.bilibili.com/opus/800287973844189204':k===0?'https://jp.finalfantasyxiv.com/lodestone/character/34120564/blog/5178791/':'https://ffxiv.tuufless.com/elemental/top/'
 const posterLinks=`<nav class="switcher" aria-label="切換攻略"><a href="lily.html" ${k===0?'aria-current="page"':''}>日野主流</a><a href="moogle.html" ${k===1?'aria-current="page"':''}>莫古力</a><a href="tuufless.html" ${k===2?'aria-current="page"':''}>Tuufless</a></nav>`
 // One reusable image for each legal quadrant, weapon and cannon axis.
 // The two rounds are selected independently on the page.
 const times={},omegaTemplates={},omegaFrame=blocks.find(b=>b.id==='omega')
 function omegaPic(id,f){
  const u=new URLSearchParams(f.url.split('#')[1])
  const s=+u.get('step')-1,at=+u.get('at')
  const pic=capture(id,s,+u.get('v'),at,0)
  let art=stillLayers(pic,at)
  if(id==='omega'&&s===1){
   art=art.replace(omegaClones(omegaActive().rounds[1],false),'')
  }
  return prefix(floorFor(pic.turn)+art,'p5')
 }
 for(let m=0;m<4;m++)for(let w=0;w<4;w++)for(let axis=0;axis<2;axis++){
  for(let n=0;n<2;n++){
   omegaCode=n?[(m+3)%4,0,0,w,1-axis,0,0].join(''):[m,0,w,0,axis,0,0].join('')
   // Different enmity owners need different flash positions and stacking order.
   for(jobPair of (n?[[1,3],[3,1]]:[[1,3]])){
    const tank=n?roles[solarRound('sworld').second]:''
    omegaTemplates['r'+[n,m,w,axis].join('')+tank]=omegaPic('omega',omegaFrame.frames[n])
   }
   jobPair=[1,3]
  }
 }
 const worldBlocks=blocks.filter(({id,frames})=>id==='oworld'||id==='olast'&&+new URLSearchParams(frames[0].url.split('#')[1]).get('step')<=2)
 for(let tv=0;tv<2;tv++)for(let bug=0;bug<4;bug++){
  omegaCode='30020'+tv+bug
  for(const b of worldBlocks){
   const key=b.ix+'-'+tv+bug
   const adjust=b.id==='olast'&&b.frames[0].url.includes('step=1')
   if(adjust)times[key]=omegaBlasterMoments(k).slice(-3,-1).map(([p])=>[p,atTime('olast',p)])
   omegaTemplates[key]=b.frames.map((f,n)=>{
    const url=adjust?f.url.replace(/&at=[^&]+/,'&at='+times[key][n][0]):f.url
    return omegaPic(b.id,{url})
   })
  }
 }
 omegaCode=omegaKit.base
 const omegaData=JSON.stringify({times,imgs:omegaTemplates,ix:omegaFrame.ix,world:worldBlocks.map(b=>[b.ix,b.id])}).replaceAll('<','\\u003c')
 const omegaSettings='<section class="omegaTool"><b>Ω　機制變化</b><div class="omegaSettings" id="omegaOptions"></div><p id="omegaAnswer" aria-live="polite"></p><small>點圖可播放所選組合。下載長圖採用預設示例。</small></section>'


 const quick=positionsEdition(k,key,title,accent,defs)
 const flow=blocks.map(({p,id,name,frames,lines,effects,ix,hasSigns},i)=>{
  const cross=name.endsWith(' ・ 共通')?'':'<nav class="otherGuides" aria-label="同一站位的攻略比較">'+['lily','moogle','tuufless'].map((key,n)=>n===k?'':'<a href="'+key+'.html#'+id+'-'+ix+'">'+guides[n]+'</a>').join('')+'</nav>'
  const header=blocks[i-1]?.p===p?'':`<h2 id="p${p}"><span>P${p}</span> ${phases[p-1]}</h2>${quick[p]}`
  return header+(id==="omega"?omegaSettings:"")+(ix===rows[0].ix?tankControls:"")+`<article id="${id}-${ix}"${name.endsWith(" ・ 共通")?' class="common"':""}><div class="sheetHeading"><h3><span>${String(ix).padStart(2,'0')}</span>${name}</h3>${cross}</div><p class="castNames">${data.find(d=>d.id===id).en}</p>${hasSigns?signGuideHTML(id,k):''}<div class="frames">${frames.map(({svg,url,cap})=>`<a href="${url.replaceAll('&','&amp;')}" aria-label="開啟動畫　${name} ${cap}"><strong>${cap}</strong><svg viewBox="-245 -245 490 490" role="img" aria-label="${cap}">${svg}</svg></a>`).join('')}</div>${effects.length?`<div class="effectStrip" aria-label="相關狀態對照">${effects.map(([n,label,stacks])=>`<span title="${statusNames[n][0]}　#${n}">${statusIcon(n,stacks)}${label}</span>`).join('')}</div>`:''}<ul>${lines.map(x=>'<li>'+escape(x)+'</li>').join('')}</ul></article>`
 }).join('')
 const html=`<!doctype html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex"><title>${title} 一圖流｜歐米茄絕境驗證戰</title>
<link rel="stylesheet" href="posters.css"><link rel="icon" href="data:,"></head>
<body style="--ac:${accent}"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>
<div class="top"><div class="wrap"><div class="links"><b>${title}　／　一圖流</b><a id="back" href="./#m=pull&amp;g=${k}">← 動畫攻略</a><div class="skillSwitch" data-skill-switch role="group" aria-label="招式名稱語言"><span>招式</span><button type="button" lang="zh-Hant" data-skills="zh" title="繁體中文" aria-label="招式名稱・繁體中文" aria-pressed="true">中</button><button type="button" lang="en" data-skills="en" title="English" aria-label="招式名稱・English" aria-pressed="false">EN</button><button type="button" lang="ja" data-skills="ja" title="日本語" aria-label="招式名稱・日本語" aria-pressed="false">日</button></div><button type="button" id="foldShared" aria-pressed="false" aria-controls="comparison">比較差別</button><a class="download" href="${key}.jpg" download="TOP-${title}.jpg">下載長圖 ↓</a><button type="button" id="foldTop" aria-expanded="true" aria-label="收合頂部選單" title="收合頂部選單"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg></button></div><nav class="tabs" aria-label="階段">${phases.map((x,i)=>`<a href="#p${i+1}">P${i+1}<span> ${x}</span></a>`).join('')}</nav>
<div id="comparison" hidden>
 <label>主攻略<select id="primaryGuide" aria-label="主攻略"></select></label>
 <button type="button" id="swapGuides" aria-label="互換主攻略與對照攻略" title="互換主攻略與對照攻略">⇄</button>
 <label>對照攻略<select id="secondGuide" aria-label="對照攻略"></select></label>
 <span id="pairCount" role="status"></span>
</div></div></div>
<script src="topbar.js"></script>
<main class="wrap"><header><small>最終幻想 XIV　/　絕境戰</small><h1>歐米茄絕境驗證戰</h1>${posterLinks}<p>基本順位　H1 → MT → ST → D1 → D2 → D3 → D4 → H2</p><p>灰底為共通步驟。選「比較差別」可並排查看兩套攻略的不同站位。點站位圖可回到動畫。</p><button id="zoom" aria-pressed="false">放大站位圖</button><a href="${src}" target="_blank" rel="noreferrer">${k===0?'りりど巨集':'攻略原文'} ↗</a>${k===0?' <a href="https://youtu.be/u8WJpR5TIak" target="_blank" rel="noreferrer">Δ ハムカツ ↗</a> <a href="https://jp.finalfantasyxiv.com/lodestone/character/50244190/blog/5745542/" target="_blank" rel="noreferrer">Σ 22.5° ↗</a>':''}</header>${flow}<p class="credit">P3、P4 地板取自 Tuufless。外緣與其他場地取自莫古力攻略組一圖流。雙股連線依實戰以向量繪製。箭頭、擊退及核爆使用 RaidPlan 圖示，倒錐採用 Tabler。<a href="credits.txt" target="_blank" rel="noopener">素材來源及授權</a>。場標、職能與狀態圖示取自 XIVAPI，隊員標記取自 FFXIV Online Wiki。FINAL FANTASY XIV © SQUARE ENIX。</p><footer>${title}　/　非官方繁中圖解　<a href="#top">回頁首 ↑</a></footer></main>
<script>
function updateTanks(data){
 const {choicesByJobs,plans,templates,rows}=data
 const pref='omega-party-v2',params=new URLSearchParams(location.search)
 let saved={}
 try{saved=JSON.parse(localStorage.getItem(pref))||{}}catch{}
 const raw=params.get('axis')||'',old=/^[0-2][0-3]{2}$/.test(raw)
 const legacy=old?raw.slice(1):params.get('jp')==='1'?'23':null
 const valid=s=>typeof s==='string'&&Object.hasOwn(choicesByJobs,s)
 const linked=[params.get('jobs'),legacy].find(valid)
 let jobs=linked||[saved.jobs,'13'].find(valid)
 let rays=params.get('rays')||(!linked&&saved.rays)
 const el=id=>document.getElementById(id)
 const menu=el('roundMenu'),selectors=[el('mtJob'),el('stJob')],tabs=el('rayLinks')
 function syncParty(q){
  q.delete('jp');q.delete('axis')
  q.set('jobs',jobs);q.set('rays',rays)
 }
 function redraw(){
  const choices=choicesByJobs[jobs]
  if(!choices.includes(rays))rays=choices[0]
  const plan=plans[jobs+rays]
  selectors.forEach((sel,i)=>{
   sel.value=jobs[i]
   for(const opt of sel.options)opt.disabled=opt.value===jobs[1-i]
  })
  menu.replaceChildren(...choices.map(c=>new Option('第 '+c[0]+'、'+c[1]+' 組',c)))
  menu.value=rays
  menu.closest('label').hidden=choices.length===1
  el('pairSource').textContent=plan.source
  document.querySelector('.tankTools').dataset.omegaTank=plan.omegaTank
  try{localStorage.setItem(pref,JSON.stringify({jobs,rays}))}catch{}
  const page=new URL(location.href)
  syncParty(page.searchParams)
  try{history.replaceState(null,'',page)}catch{}
  for(const a of document.querySelectorAll('.switcher a,.otherGuides a')){
   const u=new URL(a.href)
   syncParty(u.searchParams)
   a.href=u.href
  }
  for(const a of document.querySelectorAll('.frames a,.toFrame,#back')){
   const [path,hash]=a.getAttribute('href').split('#'),q=new URLSearchParams(hash)
   syncParty(q)
   a.setAttribute('href',path+'#'+q)
  }
  tabs.replaceChildren()
  rows.forEach((id,i)=>{
   const a=el(id),r=plan.r[i]
   const jump=document.createElement('a')
   jump.href='#'+id
   const title=document.createElement('b')
   title.textContent=['Δ 前','Σ 前','Ω 前','盲信前'][i]
   const label=document.createElement('strong'),move=document.createElement('span')
   label.textContent=plan.label[i][0];move.textContent=plan.label[i][1]
   jump.append(title,label,move)
   tabs.append(jump)
   a.querySelector('h3').lastChild.textContent=r.name
   a.querySelector('ul').replaceChildren(...r.lines.map(line=>{
    const li=document.createElement('li')
    li.textContent=line
    return li
   }))
   a.querySelectorAll('.frames a').forEach((frame,n)=>{
    const [label,num]=r.pics[n]
    frame.querySelector('strong').textContent=label
    frame.setAttribute('aria-label','開啟動畫　'+r.name+' '+label)
    const svg=frame.querySelector('svg')
    svg.setAttribute('aria-label',label)
    svg.innerHTML=templates[num]
   })
  })
 }
 menu.onchange=()=>{rays=menu.value;redraw()}
 for(const sel of selectors)sel.onchange=()=>{
  const next=selectors.map(a=>a.value).join('')
  if(valid(next)){jobs=next;rays=choicesByJobs[jobs][0]}
  redraw()
 }
 el('reverseJobs').onclick=()=>{jobs=jobs[1]+jobs[0];redraw()}
 redraw()
}

updateTanks(${planData})
${makeOmegaKit.toString()}
function setupOmega(kit,{times,imgs,ix,world}){
 let code=kit.normal(new URLSearchParams(location.search).get('omega'))
 const bar=document.getElementById('omegaOptions')
 const current=document.getElementById('omega-'+ix)
 const tankTools=document.querySelector('.tankTools')
 function render(){
  const {rounds,shift,tv,bug}=kit.evaluate(code)
  bar.innerHTML=kit.controls(code)
  document.getElementById('omegaAnswer').textContent=rounds[0].note+'　→　'+shift+' 90°　→　'+rounds[1].note
  const apply=(card,pictures,captions,stamps)=>{
   card.querySelectorAll('.frames a').forEach((a,n)=>{
    const title=a.querySelector('strong')
    if(stamps){
     a.setAttribute('href',a.getAttribute('href').replace(/&at=[^&]+/,'&at='+stamps[n][0]))
     title.textContent=title.textContent.split('·')[0].trim()+'  ·  '+stamps[n][1]
     a.setAttribute('aria-label','開啟動畫　'+title.textContent)
     a.querySelector('svg').setAttribute('aria-label',title.textContent)
    }
    if(captions){
     const label=captions[n]+'  ·  '+title.textContent.split('·').at(-1).trim()
     title.textContent=label
     a.setAttribute('aria-label','開啟動畫　'+label)
     a.querySelector('svg').setAttribute('aria-label',label)
    }
    a.querySelector('svg').innerHTML=pictures[n]
   })
  }
  apply(current,rounds.map(r=>imgs['r'+[r.n,r.m,r.w,+r.blockNS].join('')+(r.n?tankTools.dataset.omegaTank:'')]),rounds.map(r=>r.tag+'・'+r.aim+(r.n?'・普攻 → '+tankTools.dataset.omegaTank:'')))
  world.forEach(([i,id],j)=>apply(document.getElementById(id+'-'+i),imgs[i+'-'+tv+bug],j?null:[tv?'王電視照西':'王電視照東','電視命中 D1、D2'],times[i+'-'+tv+bug]))
  for(const a of document.querySelectorAll('.switcher a,.otherGuides a')){
   const url=new URL(a.href)
   if(code===kit.base)url.searchParams.delete('omega')
   else url.searchParams.set('omega',code)
   a.href=url.href
  }
  for(const a of document.querySelectorAll('.frames a,#back')){
   const current=a.getAttribute('href').replace(/&omega=[0-3]{7}/g,'')
   const updated=current+(code===kit.base?'':'&omega='+code)
   if(updated!==a.getAttribute('href'))a.setAttribute('href',updated)
  }
 }
 bar.onclick=event=>{
  const b=event.target.closest('[data-omega]')
  if(!b)return
  code=kit.change(code,b.dataset.omega,b.dataset.value)
  const url=new URL(location.href)
  if(code===kit.base)url.searchParams.delete('omega')
  else url.searchParams.set('omega',code)
  try{history.replaceState(null,'',url)}catch{}
  render()
 }
 tankTools.addEventListener('change',()=>queueMicrotask(render))
 document.getElementById('reverseJobs').addEventListener('click',()=>queueMicrotask(render))
 render()
}


setupOmega(makeOmegaKit(),${omegaData})

const zoom=document.getElementById('zoom')
zoom.onclick=()=>{const big=document.body.classList.toggle('big');zoom.setAttribute('aria-pressed',big);zoom.textContent=big?'恢復雙欄':'放大站位圖'}
const heads=[...document.querySelectorAll('h2')],links=[...document.querySelectorAll('.tabs a')]
function track(){
 let current=0
 heads.forEach((h,i)=>{if(h.getBoundingClientRect().top<topBar.min+26)current=i})
 links.forEach((a,i)=>a.classList.toggle('here',i===current))
}
addEventListener('scroll',track,{passive:true});track()
</script><script src="compare.js"></script><script src="names.js"></script></body></html>`
 fs.writeFileSync(dist+key+'.html',html)
}

build(0)
build(1)
build(2)
