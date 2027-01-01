// What only this fight has: the names of its patterns, its sources and its help.
const caseNames={cyclone:'王的顏色',utopia:'王的顏色',cyclone2:'王的顏色',halos:'大圈與獵物',faith:'四條線',towers:'王的顏色',dust:'招式與點名',holy:'鏡像的方位',twin:'第一下',mirror:'光球數',banish2:'光球數',relativity:'冰在誰身上',darklit:'線的形狀',crystallize:'紫線的方向',wings:'翅膀的順序'}
const wordsBeside={}
const you='https://youtu.be/',bili='https://www.bilibili.com/video/'
const phaseSources=[
 [[],[['P1 影片',bili+'BV1YdA4ecESw/']]],
 [[['中央塔（貫たん）','https://kanatan.info/archives/38569803.html']],[['P2 影片',bili+'BV1Aj9LYdEBr/']]],
 [[['時間壓縮・絕 頭標巨集','https://jp.finalfantasyxiv.com/lodestone/character/13307902/blog/5491265/'],['P3（貫たん）','https://kanatan.info/archives/38569805.html']],[['P3 影片',bili+'BV1oa9LYyEHM/']]],
 [[['P4 解說（ぬけまる）',you+'nX2kfaMnCiU'],['P4（貫たん）','https://kanatan.info/archives/38608367.html']],[['P4 影片',bili+'BV1VaRMYxEBf/']]],
 [[['P5 解說（ぬけまる）',you+'nzpOdfOyUNo']],[['P5 影片',bili+'BV1H6RnYBExs/']]]
]
const guideUrl=['https://jp.finalfantasyxiv.com/lodestone/character/34120564/blog/5500375/','https://docs.qq.com/doc/DUW9PQ3BNekd6anVH']
const links=list=>list.map(([name,url])=>link(url,name+' ↗')).join('')
const cactbotUrl='https://github.com/OverlayPlugin/cactbot/blob/main/ui/raidboss/data/07-dt/ultimate/futures_rewritten.txt'
const bossmodUrl='https://github.com/awgil/ffxiv_bossmod/tree/master/BossMod.Ultimate/Dawntrail/Ultimate/FRU'
function sourcesBody(){
 const [lily,mmw]=phaseSources[item.p-1]
 return `<h3>P${item.p}　${item.title}</h3><p>比較依各作者公開的攻略整理。招募可能採混合解，進場前請核對隊伍巨集。</p>
 <h3>日野主流　日本野團</h3>
 ${link(guideUrl[0],'Lily Doll・P1 到 P3 巨集 ↗')}${link('https://fuucdayo.com/battle/5758/','野良主流圖解 ↗')}${links(lily)}
 <p>P1 到 P3 採 Lily Doll，P4、P5 採ぬけまる。招募寫法是「P123リリドP45ぬけまる」。P1 到 P3 的方位和順序照巨集，再與野良主流圖解逐張核對，離場中多遠另參考同一套走位的 Tuufless 圖解。P4、P5 的站位從影片的圖解量出。</p>
 <h3>MMW　中國大陸</h3>
 ${link(guideUrl[1],'MMW×莫古力 聯合攻略 ↗')}${links(mmw)}
 <p>採正式版文件，站位從文件的圖解量出。文件缺少的 P3 啟示、P4 光與暗的龍詩和時間結晶，改從官方講解影片量出。</p>
 <h3>時間軸與判定</h3><p>動畫的秒數採公開戰鬥時間軸。範圍、距離與判定次序參照機制紀錄。各階段以轉階事件重新計時，省略因隊伍輸出而變動的等待。站位的誤差約 0.3 米。沒有公開數據的走動路線為教學示意。</p>
 ${link(cactbotUrl,'戰鬥時間軸 ↗')}${link(bossmodUrl,'機制紀錄 ↗')}
 <h3>招式名稱</h3><p>頂欄可切換招式名稱。以遊戲的招式編號對照三種語言，中文採繁體中文版用戶端的名稱。攻略內的簡稱、狀態名稱和職位維持原樣。</p>${link('https://github.com/thewakingsands/ffxiv-datamining-tc/blob/master/Action.csv','中文招式資料表 ↗')}${link('https://github.com/xivapi/ffxiv-datamining/blob/master/csv/en/Action.csv','English ↗')}${link('https://github.com/xivapi/ffxiv-datamining/blob/master/csv/ja/Action.csv','日本語 ↗')}
 <h3>場地與圖示</h3><p>地板與狀態圖示取自 Tuufless 攻略圖，去除圖上的站位後作為底圖。場標、職能方框、狀態與頭標採遊戲圖示。分攤與擊退使用 RaidPlan 圖示，倒錐採 Tabler。</p>${link('credits.txt','素材來源及授權 ↗')}
 <p>FINAL FANTASY XIV © SQUARE ENIX。圖解素材 © 各攻略作者。</p>`
}
const site={
 store:'futures',
 sheets:['Lily Doll　／　ぬけまる','中國大陸　／　MMW 正式版文件'],
 caseNames,wordsBeside,moments,
 // The parts between ｜ stand next to each other and never break inside.
 words:(_,text)=>text.split('<br>').map(line=>line.includes('　｜　')?line.split('　｜　').map(part=>'<span style="display:inline-block;vertical-align:top;margin-right:1.4em">'+part+'</span>').join(''):line).join('<br>'),
 // The guides are one tab where the rules and the steps are both the same.
 methodGroups:()=>groupSame(guides.map((_,k)=>unmarked(JSON.stringify(section().parts.map(({it})=>brief[it.id].map(([,label,value])=>[label,briefText(value,k)])))))).map(g=>g.ids),
 readLink:readJobs,
 query:()=>[jobsQuery()],
 timelineState:()=>jobPair,
 axisLink:id=>momentOf(id)>=0,
 actions:{partySetup:()=>openParty('雙坦職業決定整場的無敵軸，兩套攻略共通。')},
 click(b,x){if(x.axis!=null){playAxis(x.axis);return true}},
 sources:sourcesBody,
 help:()=>playerHelp({
  jumps:'各次判定',examples:'點名、方向和塔位',
  signs:[['stack','分攤','朝內的金色箭頭。與同組隊員集合。'],['knock','擊退','箭頭從擊退來源向外。']],
  marks:'戰術圖右上角列出本步的點名與主要狀態，點選可核對編號與圖示。未列出所有同時存在的增減益。',
  legend:'圓形代號是敵人，有缺口的外圈是目標圈，缺口為背面，正前方有三角記號。A 北、B 東、C 南、D 西，數字兩套攻略不同。需要轉向時，示例會標出新的參照方向。',
  areas:'色帶代表作用範圍，金環是塔。五人以上重疊時合併成一格，寫出人數。',
  terms:'獵物是被點名分攤的人。',more:groups[1]+'。'
 })
}
// The scripts follow each other within a phase, so a pattern chosen for one
// mechanic decides where the next one starts.
shownVariant=it=>branch(it)
