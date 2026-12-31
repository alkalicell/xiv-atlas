// The rows of the one-page guides. tools/rows.js draws them.
// [mechanic, steps it covers, heading, [caption, second, pattern]...]. The
// second is one of the phase's clock, just before the hit it shows.
const commonRows=[
 ['ruin',[0,1],'兩坦各吃一下',['一仇吃第一下',15.5],['二仇吃第二下',18.6]],
 ['image1',[0,1],'被推進安全區',['被連線的往北等',34.9],['火要分散',38.2],['火要分攤',38.2,1]],
 ['image1',[2,3],'波動砲、踩塔、傳陷阱',['排成一排',42.4],['補塔',45.9],['傳陷阱',49.6]],
 ['image1',[4],'躲冰和雷',['去最近的安全區',53.6]],
 ['hyper',[0,1],'一仇吃三下',['其他人離他 5 米以上',65.7]],
 ['image2',[0,1,2],'第 1 輪',['重力彈',87.1],['岩石彈',91.1]],
 ['image2',[3,4],'死刑，第 2 輪',['第二下死刑',100.1],['重力彈',105.7],['岩石彈',109.7]],
 ['image2',[5],'傳陷阱，踩紫圈',['傳陷阱',118],['踩掉紫圈',120.9]],
 ['image3',[0,1],'放傳送陣',['放第一支',159.3],['排好的樣子',162.5]],
 ['image3',[2,3],'傳陷阱，混亂睡眠',['傳陷阱',167.7],['站開',173.3]],
 ['last1',[0,1,2],'分散或分攤',['火要分散',187],['火要分攤',187,1]]
]
// Status icons under a sheet's pictures.
const sheetStatus={image1:[5078,2941]}
// The original guides, and where the pictures come from.
const sheetSources=[
 [['ふうc 圖解','https://fuucdayo.com/battle/8500/'],['ヤーン速報','https://yan-flash.com/ultimate/yosei-ranbu']],
 [['攻略文件','https://github.com/mmw-devs/mmw-review-system/pull/106']]]
const sheetText=k=>({
 order:groups[1],
 sources:sheetSources[k].map(([name,url])=>'<a href="'+url+'" target="_blank" rel="noreferrer">'+name+' ↗</a>').join(' ・ '),
 credit:'場地、狀態圖示和真假球取自 wtfdig 攻略圖。分攤與擊退使用 RaidPlan 圖示，倒錐採用 Tabler。<a href="credits.txt" target="_blank" rel="noopener">素材來源及授權</a>。場標、職能與狀態圖示取自遊戲資料。FINAL FANTASY XIV © SQUARE ENIX。'
})
// The other methods of MMW, on its own sheet: [mechanic, method, steps, frames].
const wayRows=[
 ['image1',1,[0,2],['連坦補時左右交換',34.9,1],['各在自己的半場排開',42.4,1]],
 ['image2',1,[0,1,2,4,5],['重力彈',87.1],['岩石彈',91.1],['第 2 輪岩石彈',109.7],['傳陷阱',118]],
 ['image2',2,[0,1,2,4,5],['重力彈',87.1],['岩石彈',91.1],['第 2 輪重力彈',105.7],['傳陷阱',118]],
 ['image3',1,[1,2,3],['排好的樣子',162.5],['傳陷阱',167.7],['站開',173.3]],
 ['image3',2,[1,2,3],['排好的樣子',162.5],['傳陷阱',167.7],['站開',173.3]],
 ['last1',1,[0,1],['火要分散',187]],
 ['last1',2,[0,1],['火要分散',187],['火要分攤',187,1]]
]
const withOthers=commonRows.flatMap((entry,n)=>commonRows[n+1]?.[0]===entry[0]?[entry]:[entry,...wayRows.filter(([id])=>id===entry[0]).map(([id,way,steps,...frames])=>Object.assign([id,steps,'其他解法・'+ways[id][way],...frames],{edition:way+2}))])
let sheetRows=commonRows
guides.forEach((_,k)=>{sheetRows=isMmw(k)?withOthers:commonRows;buildRows(k)})
