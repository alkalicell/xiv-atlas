// Status ID → [name, icon, what it means].
const statuses={
 5078:['連環環陷阱',214406,'倒數結束時炸半徑 6，要剛好四人分攤，另外三人會被推開 14 米。陷阱接著傳給被打到的其中一人。第 1 次 5 秒，第 2 次 68 秒，第 3 次 49 秒。'],
 2941:['魔法受傷加重',215057,'被波動砲、岩石彈、火或陷阱打到就會中。帶著它不能踩塔，也不能連吃第二下。'],
 1600:['混沌之炎',215902,'結束時炸自己腳下半徑 5。火水晶接著對離它最近的兩人各放一個半徑 4 到 10 的環。'],
 1601:['混沌之水',215903,'結束時放半徑 4 到 10 的環。水水晶接著對離它最近的兩人各放一個半徑 5 的圓。'],
 1602:['混沌之逆風',215904,'68 秒。面對擊退來源被推開才會解除。結束時還在身上就會引發龍捲，要兩人分攤。'],
 1603:['混沌之風',215905,'68 秒。背對擊退來源被推開才會解除。結束時還在身上就會引發龍捲，要兩人分攤。'],
 5454:['混沌之土',215907,'受到致命傷時留下 1 血並解除，之後全體受傷。1 號 72 秒、2 號 106 秒、3 號 139 秒。'],
 1604:['混沌之泥土',215906,'補滿血才會解除，解除時全體受傷。'],
 3004:['第一目標',215401,'混沌之土 1 號，標攻擊 1 到 3。'],
 3005:['第二目標',215402,'混沌之土 2 號，標鎖鏈 1 到 3。'],
 3006:['第三目標',215403,'混沌之土 3 號，標禁止 1、2。'],
 5545:['水屬性壓縮',215696,'結束時以自己為中心半徑 8。真的要三人分攤，假的要分散。'],
 5544:['叉形閃電',215623,'結束時以自己為中心半徑 8。真的要分散，假的要三人分攤。'],
 5546:['加速度炸彈',215727,'結束時真的不能動，假的一定要動，做錯會被炸飛。'],
 5543:['詛咒之嚎',215588,'結束時真的會石化看著他的人，假的會石化沒看著他的人。第 1 次 60 秒，第 2 次 69 秒。'],
 5547:['混沌之炎',215902,'結束時落在腳下，5 秒後爆。真的是半徑 6 的圓，假的是 6 米外的環。'],
 5548:['混沌之水',215903,'結束時落在腳下，5 秒後爆。真的是 6 米外的環，假的是半徑 6 的圓。'],
 5541:['生者之傷',215782,'決定白色是自己的顏色。'],
 5542:['死者之傷',215783,'決定黑色是自己的顏色。'],
 5464:['超越死亡',215780,'倒數結束就會死，要先受到致命傷才會解除。'],
 2902:['火屬性耐性大幅降低',215595,'20 秒。期間不能踩火屬性的塔。'],
 2903:['冰屬性耐性大幅降低',215596,'20 秒。期間不能踩冰屬性的塔。'],
 2998:['雷屬性耐性大幅降低',215597,'20 秒。期間不能踩雷屬性的塔。'],
 454:['亞拉戈領域',215590,'把受到的傷害存起來，結束時放大 10 倍打全體。']
}
const effectInfo=Object.fromEntries(Object.entries(statuses).map(([id,[name,,desc]])=>[id,[id,name,desc]]))
const statusSrc=id=>'reference/'+statuses[id][1]+'.png'

const phaseStates=[[5078,2941],[],[1600,1601,1603,1602,5454,1604,3004,3005,3006],[5545,5544,5546,5543,5547,5548,5464,454,5541,5542],[2902,2903,2998,2941]]
function statusEntry(id){
 const [name,icon,text]=statuses[id]
 return `<article class="statusEntry"><header>${statusIcon(id)}<strong>${name}</strong><span>減益</span></header><p>${text}</p><div class="statuslinks">${link('https://v2.xivapi.com/api/sheet/Status/'+id+'?fields=Name,Description,Icon,StatusCategory','#'+id+' · '+id.toString(16).toUpperCase())}${link('https://v2.xivapi.com/api/asset?path=ui/icon/'+Math.floor(icon/1000)+'000/'+icon+'_hr1.tex&format=png','查閱圖示 ↗')}</div></article>`
}
const numbers=[],stackStatus=[],leadingStatus=[]
const libraryIntro=()=>'<p>列出本階段會影響走位的玩家狀態。按編號查閱資料列，編號依序為十進位及十六進位。</p>'
const libraryEmpty=''
function floorDetails(){
 const points=markSets.all[method]
 return `<div class="mapLayout"><svg viewBox="-245 -245 490 490" aria-label="地標位置與空場圖"><use href="#floor"/></svg><div class="coords"><div>標點</div><div>X</div><div>Z</div>${points.map(([x,z],i)=>`<b style="color:${wayColors[i>>1]}"><img src="${fileAt(waySrc(markNames[i]))}" width="24" height="24" alt="">${markNames[i]}</b><div>${x}</div><div>${z}</div>`).join('')}</div></div>
 <p>場心 X 100、Z 100，北方 Z 較小。五個階段都是半徑 20 米的圓形場地。A 北、B 東、C 南、D 西，1 西北、2 東北、3 東南、4 西南。</p>
 <p>日野的八個場標都離場中 13 米，排成圓形。MMW 的字母離場中 12 米，數字在同一個正方形的四角。數字取自中國 8 場、日本 7 場通關紀錄。</p>
 <p>地板取自 wtfdig 的攻略圖，去除圖上的站位後作為底圖，花紋還沒和實機比對。紅色大環是目標圈，缺口為背面，三角為正面。</p>
 ${link(guideUrl[0],'日野主流・圖解 ↗')}${link(guideUrl[1],'MMW・攻略文件 ↗')}`
}

// Nobody has published the damage of this fight in a form we can cite.
const damageDefaults=null
