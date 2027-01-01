// What only this fight has: the names of its patterns, its sources and its help.
const caseNames={finish:'第一次讀條',lance:'安全區',staff:'騎士方向',comet:'彗星點名',finale:'第一刀',dive:'連旋',fourtower:'塔的位置',wrath:'白龍側',death:'戰士位置',breath1:'發光',wings1:'聖龍的頭',wroth:'邪龍部位',wings2:'組合',breath2:'發光',cauterize:'俯衝位置',exa7:'劍與地火',akh7:'劍色',giga:'爆炸順序',exa7b:'劍與地火',akh7b:'劍色',gigab:'爆炸順序',exa7c:'劍與地火',akh7c:'劍色'}
// What the table of differences says in words beside its pictures: rows by their name,
// steps by their number, from 0.
const wordsBeside={
 open:['坦克分工','連線'],heel:['天踵'],symbols:['○ 的左右'],wings:['引導順序','引導左右',1,2,3],
 dive:['箭頭'],soul:['死刑'],lance:['安全區','散開',2],staff:['跳斬分組','人數調整',2,3],comet:['換位','外塔優先','內塔優先'],
 mirage:['第一次','第二次','第三次'],rescue:[3],wrath:['藍點','連線',3],death:['×','△ □'],meteors:['LB','分工'],
 breath1:['負責交換'],wroth:['分攤（白＋無）','分散（紫）','順位'],breath2:['坦克單吃'],cauterize:[3],akh7:['TLB3','輪迴後接刀'],exa7:['地火後接刀'],giga:['火光後接刀'],exa7b:['地火後接刀'],akh7b:['TLB3','輪迴後接刀'],gigab:['火光後接刀'],exa7c:['地火後接刀'],akh7c:['輪迴後接刀']}
const you='https://youtu.be/',moogleAt=(p,s)=>'https://www.bilibili.com/video/BV1cr4y1j7cN/?p='+p+(s?'&t='+s:'')
const phaseSources=[
 [[['P1 解說（ぬけまる）',you+'0nWgcU9OqGs']],[['P1 影片',moogleAt(1)]]],
 [[['P2 解說（ぬけまる）',you+'Fbb3L-aPJ3A'],['聖杖解說（ハムカツ）',you+'P9LXhhRxbF0'],['聖杖實戰',you+'GK96pk2c1Nc']],[['P2 影片',moogleAt(2)]]],
 [[['P3 解說（ハムカツ）',you+'Xd9DQojqmWA'],['實戰一',you+'JQr73hyralc'],['實戰二',you+'dbN5wpqMuLQ']],[['P3 影片',moogleAt(3)]]],
 [[['P4 解說（ハムカツ）',you+'GU918hNeju8'],['邪眼實戰',you+'jwEHtHYDgp0'],['拯救奧爾什方（ぬけまる）',you+'3M8dUee9b8Q']],[['P4 影片',moogleAt(4)]]],
 [[['P5 解說（ハムカツ）',you+'C_X1gKHM8co'],['風槍實戰',you+'biN5YkjijIs'],['死刻解說（はいじあ）',you+'eCixBQKH6w4']],[['P5 採用的影片','https://www.bilibili.com/video/BV1ML4y1w7S6/']]],
 [[['P6 解說（ハムカツ）',you+'tcUENqWFH4g'],['邪念之炎實戰',you+'wl89c94CE0Y'],['冰火線第一次',you+'ELUNLCyfC1g'],['冰火線第二次・腦死',you+'dWs4ym2njzg']],[['P6 影片',moogleAt(5)]]],
 [[['P7 解說（ハムカツ）',you+'pRkdxw9YOLo']],[['P7 影片',moogleAt(6)],['百京火光劍近戰走位',moogleAt(7)]]]
]
const guideUrl=['https://jp.finalfantasyxiv.com/lodestone/character/34120564/blog/5178834/','https://docs.qq.com/doc/DUnhlTUhLSG9qU2h1','https://ffxiv.tuufless.com/elemental/dsr/']
const links=list=>list.map(([name,url])=>link(url,name+' ↗')).join('')
const cactbotUrl='https://github.com/OverlayPlugin/cactbot/blob/main/ui/raidboss/data/06-ew/ultimate/dragonsongs_reprise_ultimate.txt'
const bossmodUrl='https://github.com/awgil/ffxiv_bossmod/tree/master/BossMod.Ultimate/Endwalker/Ultimate/DSW2'
function sourcesBody(){
 const [lily,moogle]=phaseSources[item.p-1]
 return `<h3>P${item.p}　${item.title}</h3><p>比較依各作者公開的攻略整理。招募可能採混合解，進場前請核對隊伍巨集。</p>
 <h3>日野主流　日本野團</h3>
 ${link(guideUrl[0],'Lily Doll・絕龍詩巨集 ↗')}${links(lily)}
 <p>以巨集標題的「ゼ基ペア、↓DB↑固定、4塔近接、赤鎖D、息吹1△2腦死、アクモーン2TLB」為準。巨集標明與影片不同的地方，採巨集的寫法。</p>
 <h3>莫古力攻略組　中國大陸</h3>
 ${link(guideUrl[1],'攻略文件 ↗')}${link('https://docs.qq.com/doc/DSkpLTVNTT2doT2Rz','巨集、減傷與場標 ↗')}${links(moogle)}
 <p>採文件的圖解與站位巨集。部分招式沿用文件內標明的原作者影片。</p>
 <h3>Tuufless　日服 Elemental 英語圈</h3>
 ${link(doc(item.p),'本階段逐步圖解 ↗')}${link(guideUrl[2],'完整巨集與地標 ↗')}${link('https://ffxiv.tuufless.com/elemental/dsr/mitigation/','減傷範例 ↗')}
 <p>以 Elemental 公開解法為準。Mana 版的處理不同，沒有收錄。</p>
 <h3>死亡輪迴劍 1-1-6</h3><p>採「116+直穿式攻略」（土豆 fzt，2023.5.9）的站位和無敵順序。文件建議第一輪用 3-3-2，第二、三輪才用 1-1-6。各種雙坦組合的無敵軸也取自這份文件，攻略寫明由誰開的照攻略。公開的通關紀錄裡，國服三份和北美一份都是這樣，日服三份全用 3-3-2。Tuufless 原文是 3-3-2，本站第二、三輪預設 1-1-6。</p>
 <h3>核對用的資料</h3>
 ${link('https://fuucdayo.com/battle/3414/','ふうc 圖解 ↗')}${link('https://forum.gamer.com.tw/C.php?bsn=17608&snA=22571','巴哈姆特討論串 ↗')}${link('https://docs.google.com/document/d/1FH0xTnmol0Wy0WSsEBME0BKs2lUShaWKKgcCXAXmS7w/edit','Tuufless 繁中翻譯文件 ↗')}
 <h3>時間軸與判定</h3><p>動畫的秒數採公開戰鬥時間軸。範圍、距離與判定次序參照機制紀錄。各階段以轉階事件重新計時，省略因隊伍輸出而變動的等待。沒有公開數據的走動路線為教學示意。</p>
 ${link(cactbotUrl,'戰鬥時間軸 ↗')}${link(bossmodUrl,'機制紀錄 ↗')}
 <h3>招式名稱</h3><p>頂欄可切換招式名稱。以遊戲的招式編號對照三種語言，中文採繁體中文版用戶端的名稱。攻略內的簡稱、狀態名稱和職位維持原樣。</p>${link('https://github.com/thewakingsands/ffxiv-datamining-tc/blob/master/Action.csv','中文招式資料表 ↗')}${link('https://github.com/xivapi/ffxiv-datamining/blob/master/csv/en/Action.csv','English ↗')}${link('https://github.com/xivapi/ffxiv-datamining/blob/master/csv/ja/Action.csv','日本語 ↗')}
 <h3>場地與圖示</h3><p>P2、P3、P4、P5、P6、P7 的地板取自 Tuufless 攻略圖，P1 與拯救奧爾什方取自莫古力影片，去除圖上的站位後作為底圖。場標、職能方框、狀態與頭標採遊戲圖示。分攤與擊退使用 RaidPlan 圖示，倒錐採 Tabler。</p>${link('credits.txt','素材來源及授權 ↗')}
 <p>FINAL FANTASY XIV © SQUARE ENIX。圖解素材 © 各攻略作者。</p>`
}
// Another way to share the towers, for the guide that is shown. The scripts are
// written again, since the skill after the towers starts where they end.
function chooseSplit(id,k,way){
 chosenSplit[splitRound(id)][k]=way
 written.clear()
}
// The jobs of the two tanks. They decide who is invulnerable when, see invuln.js.
const partyKey='dragonsong-party'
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
  '<p>無敵軸照雙坦職業排，攻略寫明由誰開的照攻略。下面是'+guides[method]+'的軸，P6、P7 跟著死亡輪迴劍的分攤方法變。點一列就跳到那個機制。</p>'+
  '<fieldset><legend>雙坦職業</legend><div class="rosterGrid">'+jobPair.map((job,i)=>'<label>'+roles[i]+'<select data-slot="'+i+'">'+choices(job)+'</select></label>').join('')+'</div><div role="status" class="rosterStatus" id="crewNote"></div></fieldset>'+
  '<div class="rosterActions"><button type="button" data-act="close">取消</button><button type="submit">套用設定</button></div></form>'
 const form=$('#rosterForm'),slots=Array.from(form.querySelectorAll('[data-slot]')),readPair=()=>slots.map(el=>+el.value)
 const notes=()=>{$('#crewNote').innerHTML=axisRows(method,readPair())}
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
 store:'dragonsong',
 sheets:['ゼロ式基準　／　腦死冰火線','中國大陸　／　繁中整理','Elemental　／　繁中整理'],
 caseNames,wordsBeside,moments,
 renamed:{round2:'exa7b',round3:'exa7c'},
 // Guides with the same words stay apart where they can share the towers differently,
 // or where another tank is invulnerable.
 methodGroups:()=>splitRound(item.id)||new Set(guides.map((_,k)=>invulnTanks(item.id,k).join())).size>1?guides.map((_,k)=>[k]):null,
 guideStyle:()=>splitParts[item.id]&&['分攤','way',[0,1],splitNames,splitOf(item.id,method)],
 configure(x){
  if(x.way==null)return false
  chooseSplit(item.id,method,+x.way)
  showField(item.id)
  return true
 },
 stepTitle:(it,i)=>wayText(it.steps[i][0],it.id,method),
 caseState:()=>[JSON.stringify(chosenSplit),jobPair.join('')],
 timelineState:()=>[JSON.stringify(chosenSplit),jobPair.join('')],
 axisLink:id=>id in invulnMoments,
 actions:{partySetup:openRoster},
 click(b,x){if(x.axis!=null){playAxis(x.axis);return true}},
 sheetQuery:()=>'jobs='+jobPair.join(''),
 rowWords:(id,values)=>values.length>1&&guides.map((_,k)=>wayText(values,id,k)),
 // A link names a round, and a guide in one of its two ways.
 query(){
  const own=Object.keys(splitParts).flatMap(id=>guides.flatMap((_,k)=>chosenSplit[id][k]===splitUsual[id][k]?[]:[id+'.'+(k+3*chosenSplit[id][k])]))
  return [...own.length?['way='+own.join('_')]:[],'jobs='+jobPair.join('')]
 },
 readLink(init){
  let saved=null
  try{saved=JSON.parse(localStorage.getItem(partyKey))}catch{}
  setParty([init.get('jobs'),saved?.jobs].find(isCrew))
  for(const [id,n] of (init.get('way')||'').split('_').map(x=>x.split('.')))if(splitParts[id]&&/^[0-5]$/.test(n))chooseSplit(id,n%3,Math.floor(n/3))
 },
 sources:sourcesBody,
 help:()=>playerHelp({
  jumps:'各次判定',examples:'點名、方向和塔位',
  signs:[['stack','分攤','朝內的金色箭頭。與同組隊員集合。'],['knock','擊退','箭頭從擊退來源向外。'],['area-prox','距離衰減','紅環從爆心擴散，僅表示命中瞬間。離中心越遠傷害越低。']],
  marks:'戰術圖右上角列出本步的點名與主要狀態，點選可核對編號與圖示。未列出所有同時存在的增減益。',
  legend:'圓形代號是敵人，有缺口的外圈是目標圈，缺口為背面，正前方有三角記號。A 北、B 東、C 南、D 西。P3 麻將時左上角的「西1」是一號、負責西側的塔，其他依此類推。P7 左上角的「一仇」「二仇」是兩名坦克當下的仇恨順位。數字點的位置三套攻略不同，切換攻略會跟著換，點頁尾的「地標」可檢查空場圖。需要轉向時，示例會標出新的參照方向。',
  areas:'色帶代表作用範圍，金環是塔。五人以上重疊時合併成一格，寫出人數。出局或犧牲的隊員變淡。',
  terms:'無職是沒有被點名的人。',more:groups[1]+'。'
 })
}
// The scripts follow each other within a phase, so a pattern chosen for one
// mechanic decides where the next one starts.
shownVariant=it=>branch(it)
