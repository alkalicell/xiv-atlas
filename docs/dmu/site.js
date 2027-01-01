// What only this fight has: the names of its patterns, its sources and its help.
const caseNames={image1:'連線與火',image2:'第 1 輪連線',image3:'箭頭與連線',last1:'火的效果',forsaken1:'例子',forsaken2:'例子',forsaken3:'例子',trine:'例子',crystals:'先判定的',vacuum:'先判定的',blaster:'衝鋒方向',quake:'例子',holes1:'例子',holes2:'例子',holes3:'例子',holes4:'例子',stomp:'先分攤的',cross:'例子',naught:'例子',water1:'第一輪',water2:'第二輪',release:'放出',flood:'轉的方向',celestriad:'例子',apoc:'例子'}
// Comparison rows shown next to the pictures.
const wordsBeside={}
const yan='https://yan-flash.com/ultimate/yosei-ranbu'
const yanGuide=['ヤーン速報',yan],kanatan=(p,n)=>['貫たん P'+p,'https://kanatan.info/archives/'+n+'.html']
const phaseSources=[
 [[yanGuide],[]],
 [[['P2（ぴれん式）','https://note.com/suri_ko/n/nba321d0f0683'],yanGuide],[['融合改 2222','https://docs.qq.com/doc/DTFBPRkJ0bVFoeGVV'],['盜火','https://docs.qq.com/doc/DSG5ST0J3bGFQR05i']]],
 [[yanGuide,kanatan(3,41970818)],[['夜音式','https://www.bilibili.com/video/BV1aPE56rE9f'],['黑洞接線','https://www.bilibili.com/video/BV12CjN6KEHt/']]],
 [[kanatan(4,41960996),yanGuide],[]],
 [[kanatan(5,41984416),yanGuide],[]]
]
const guideUrl=['https://fuucdayo.com/battle/8500/','https://github.com/mmw-devs/mmw-review-system/pull/106']
const links=list=>list.map(([name,url])=>link(url,name+' ↗')).join('')
const cactbotUrl='https://github.com/OverlayPlugin/cactbot/blob/main/ui/raidboss/data/07-dt/ultimate/dancing_mad.txt'
const bossmodUrl='https://github.com/awgil/ffxiv_bossmod/tree/master/BossMod.Ultimate/Dawntrail/Ultimate/UMAD'
function sourcesBody(){
 const [hino,mmw]=phaseSources[item.p-1]
 return `<h3>P${item.p}　${item.title}</h3><p>比較依各作者公開的攻略整理。招募可能採混合解，進場前請核對隊伍巨集。</p>
 <h3>日野主流　日本野團</h3>
 ${link(guideUrl[0],'ふうc・野良主流圖解 ↗')}${links(hino)}
 <p>以ふうc整理的野良主流圖解為準，再用日本 8 場通關紀錄核對實際站位。</p>
 <h3>MMW　中國大陸</h3>
 ${link(guideUrl[1],'MMW・妖星亂舞絕境戰 攻略文件 ↗')}${links(mmw)}
 <p>文件每個機制常列出兩三種解法，P1 到 P3 都能在攻略方式下面切換。預設是中國 8 場通關紀錄採用的那一種，其他解法進隊先確認。站位從文件的圖解和通關紀錄量出。</p>
 <h3>時間軸與判定</h3><p>動畫的秒數採公開戰鬥時間軸，再用通關紀錄核對。範圍、距離與判定次序參照機制紀錄。各階段以轉階事件重新計時，省略因隊伍輸出而變動的等待。站位的誤差約 0.5 公尺。沒有公開數據的走動路線為教學示意。</p>
 ${link(cactbotUrl,'戰鬥時間軸 ↗')}${link(bossmodUrl,'機制紀錄 ↗')}
 <h3>招式名稱</h3><p>頂欄可切換招式名稱。繁體中文版還沒有這個副本，副本名和一部分招式名是暫譯，其餘採繁體中文版用戶端裡同名招式的名稱。</p>${link('https://github.com/thewakingsands/ffxiv-datamining-tc/blob/master/Action.csv','中文招式資料表 ↗')}${link('https://github.com/xivapi/ffxiv-datamining/blob/master/csv/en/Action.csv','English ↗')}${link('https://github.com/xivapi/ffxiv-datamining/blob/master/csv/ja/Action.csv','日本語 ↗')}
 <h3>場地與圖示</h3><p>地板、狀態圖示和真假球取自 wtfdig 攻略圖，地板去除圖上的站位後作為底圖。場標、職能方框、狀態與頭標採遊戲圖示。分攤與擊退使用 RaidPlan 圖示，倒錐採 Tabler。</p>${link('credits.txt','素材來源及授權 ↗')}
 <p>FINAL FANTASY XIV © SQUARE ENIX。圖解素材 © 各攻略作者。</p>`
}
// Another method of MMW. The scripts are written again, since the mechanics
// after this one start where it ends.
function chooseWay(id,n){
 for(const part of waysOf(id))chosen[part]=n
 written.clear()
}
// The jobs of the two tanks. They decide who is invulnerable when, see invuln.js.
const partyKey='dancing-mad-party'
const isCrew=code=>typeof code==='string'&&/^[0-3]{2}$/.test(code)&&code[0]!==code[1]
function setParty(code){
 if(!isCrew(code))return
 jobPair=code.split('').map(Number)
 written.clear()
}
function saveParty(){
 try{localStorage.setItem(partyKey,JSON.stringify({jobs:jobPair.join(''),chosen:true}))}catch{}
}
// The sheet edits a draft. Only its button applies it.
function openRoster(){
 const resume=playing
 setPlaying(false)
 const choices=selected=>tankNames.map((name,i)=>'<option value="'+i+'"'+(selected===i?' selected':'')+'>'+name+'</option>').join('')
 $('#modaltitle').textContent='隊伍組成'
 $('#modalbody').innerHTML='<form id="rosterForm">'+
  '<p>雙坦職業決定無敵軸，兩套攻略共通。點一列就跳到那個機制。</p>'+
  '<fieldset><legend>雙坦職業</legend><div class="rosterGrid">'+jobPair.map((job,i)=>'<label>'+roles[i]+'<select data-slot="'+i+'">'+choices(job)+'</select></label>').join('')+'</div><div role="status" class="rosterStatus" id="crewNote"></div></fieldset>'+
  '<div class="rosterActions"><button type="button" data-act="close">取消</button><button type="submit">套用設定</button></div></form>'
 const form=$('#rosterForm'),slots=Array.from(form.querySelectorAll('[data-slot]')),readPair=()=>slots.map(el=>+el.value)
 const notes=()=>{$('#crewNote').innerHTML=axisRows(readPair())}
 let previous=jobPair.slice()
 form.onchange=e=>{
  const i=+e.target.dataset.slot
  if(slots[i].value===slots[1-i].value)slots[1-i].value=previous[i]
  previous=readPair()
  notes()
 }
 form.onsubmit=e=>{
  e.preventDefault()
  setParty(readPair().join(''))
  saveParty()
  refresh();sync();modal.close()
 }
 notes()
 modal.addEventListener('close',()=>{if(resume&&!modal.open)setPlaying(true)},{once:true})
 modal.showModal()
 modal.scrollTop=0
}
function playAxis(id){
 const at=invulnMoments[id][3]-5
 setPlaying(false);preserveBranch()
 const pose=timeMap(id,at,true)
 enter(partAt(id,pose))
 t=frame*pose
 rebuild();setPlaying(true);revealField()
}
const site={
 store:'dancing-mad',
 sheets:['ふうc 圖解　／　ヤーン速報','中國大陸　／　MMW 攻略文件'],
 caseNames,wordsBeside,moments,
 // The methods of MMW
 guideStyle:()=>method===1&&ways[item.id]&&['解法','way',ways[item.id].map((_,n)=>n),ways[item.id],chosenWay(item.id)],
 configure(x){
  if(x.way==null)return false
  chooseWay(item.id,+x.way)
  showField(item.id)
  return true
 },
 onVariant(id,v){for(const part of casesOf(id))branches.set(part,v)},
 stepTitle:(it,i)=>it.id==='ruin'&&i===1&&invulnTank('ruin')===0?'MT 連吃兩下':wayText(it.steps[i][0],it.id,method),
 caseState:()=>[JSON.stringify(chosen),jobPair.join('')],
 timelineState:()=>[JSON.stringify(chosen),jobPair.join('')],
 briefRows:it=>[...invulnRows(it.id),...brief[it.id].filter(([,label])=>!(it.id==='ruin'&&label==='第二下'&&invulnTank('ruin')!==undefined))],
 axisLink:id=>invulnTank(id)!==undefined,
 actions:{partySetup:openRoster},
 click(b,x){if(x.axis!=null){playAxis(x.axis);return true}},
 sheetQuery:()=>'jobs='+jobPair.join(''),
 rowWords:(id,values)=>values.length>1&&guides.map((_,k)=>wayText(values,id,k)),
 shotName:(id,ids)=>[...new Set(ids.map(k=>editionName(id,k)))].join(' · '),
 // Pressing a picture of another method also chooses it.
 openGuide(k,id){
  if(k>1)chooseWay(id,k-2)
  return isMmw(k)?1:0
 },
 query(){
  const own=Object.entries(chosen).filter(([,n])=>n).map(([id,n])=>id+'.'+n)
  return [...own.length?['way='+own.join('_')]:[],'jobs='+jobPair.join('')]
 },
 readLink(init){
  let saved=null
  try{saved=JSON.parse(localStorage.getItem(partyKey))}catch{}
  setParty([init.get('jobs'),saved?.jobs].find(isCrew))
  for(const [id,n] of (init.get('way')||'').split('_').map(x=>x.split('.')))if(ways[id]?.[n])for(const part of waysOf(id))chosen[part]=+n
 },
 sources:sourcesBody,
 help:()=>playerHelp({
  jumps:'各次判定',examples:'點名、方向和塔位',
  signs:[['stack','分攤','朝內的金色箭頭。與同組隊員集合。'],['knock','擊退','箭頭從擊退來源向外。']],
  marks:'戰術圖右上角列出本步的點名與主要狀態，點選可核對編號與圖示。左上角的藍球代表真的魔法，帶問號的紅球代表假的。',
  legend:'圓形代號是敵人，有缺口的外圈是目標圈，缺口為背面，正前方有三角記號。A 北、B 東、C 南、D 西。需要轉向時，示例會標出新的參照方向。',
  areas:'色帶代表作用範圍，金環是塔。五人以上重疊時合併成一格，寫出人數。',
  terms:'坦補是坦克和補師，輸出是近戰和遠程。',more:groups[1]+'。'
 })
}
// The scripts follow each other within a phase, so a pattern chosen for one
// mechanic decides where the next one starts.
shownVariant=it=>branch(it)
