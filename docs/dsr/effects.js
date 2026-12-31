// Status ID → [name, icon, group, what it means].
const statuses={
 2661:['蒼天刻印',215446,'倒數結束時在腳下留下地雷，約 3 秒後爆炸。'],
 2662:['空間牢獄',215447,'移動變慢，走出圈外即死。'],
 2733:['動搖',215449,'受到的傷害增加 50%。'],
 562:['獵物',215026,'被彗星盯上，神聖隕星會連續落在腳下。'],
 3004:['第一目標',215401,'第一個處理。'],3005:['第二目標',215402,'第二個處理。'],3006:['第三目標',215403,'第三個處理。'],
 2755:['鎖定目標：黑暗高跳',215389,'塔生成在腳下。'],2756:['鎖定目標：黑暗破碎衝',215390,'塔生成在面前 14 米。'],2757:['鎖定目標：黑暗迴避跳躍',215391,'塔生成在背後 14 米。'],
 2775:['邪龍之爪',215734,'紅線。受到傷害時削弱左眼。'],2776:['邪龍之牙',215735,'藍線。受到傷害時恢復右眼。'],2777:['爪牙不變',215454,'紅藍不再互換。'],
 3131:['突刺耐性降低',215065,'再吃一次幻象衝會倒下。'],
 2833:['雷翼',215597,'倒數結束時對周圍造成雷屬性傷害。'],
 2976:['死亡宣告',215503,'倒數歸零時倒下，踩白圈可以解除。'],
 769:['烈焰鏈',215666,'被鎖鏈連住，要拉開才會斷。'],
 2896:['滅殺的誓言',215457,'持續扣血、補量降低。倒數結束時傳給一起分攤的人。'],2897:['滅殺的贖罪',215458,'已經接過，不能再接。'],
 3133:['灼傷',215979,'最大體力降低，受到的傷害增加。'],
 2758:['復仇之炎',215452,'紫色標記，倒數結束時各自分散。'],2759:['同歸於盡之炎',215453,'白色標記，倒數結束時兩人分攤。'],
 2898:['逐漸升溫',215459,'結束時變成熱病。要被冰打中才會抵銷。'],2899:['逐漸結冰',215238,'結束時被凍住。要被火打中才會抵銷。'],
 960:['熱病',215647,'一有動作就受到火屬性傷害。'],2658:['凍結',215637,'無法行動。']
}
const effectInfo=Object.fromEntries(Object.entries(statuses).map(([id,[name,,desc]])=>[id,[id,name,desc]]))
const statusSrc=id=>'reference/'+statuses[id][1]+'.png'

const phaseStates=[[2661,2662,2733],[562],[3004,3005,3006,2755,2756,2757],[2775,2776,2777,3131,3133,2661,2662],[2833,2976,769],[2896,2897,2758,2759,2898,2899,960,2658],[]]
function statusEntry(id){
 const [name,icon,text]=statuses[id]
 return `<article class="statusEntry"><header>${statusIcon(id)}<strong>${name}</strong><span>減益</span></header><p>${text}</p><div class="statuslinks">${link('https://v2.xivapi.com/api/sheet/Status/'+id+'?fields=Name,Description,Icon,StatusCategory','#'+id+' · '+id.toString(16).toUpperCase())}${link('https://v2.xivapi.com/api/asset?path=ui/icon/'+Math.floor(icon/1000)+'000/'+icon+'_hr1.tex&format=png','查閱圖示 ↗')}</div></article>`
}
const numbers=[3004,3005,3006],stackStatus=[],leadingStatus=[]
const libraryIntro=()=>'<p>列出本階段會影響走位的玩家狀態。按編號查閱資料列，編號依序為十進位及十六進位。</p>'
const libraryEmpty='<h3>光、暗耐性降低</h3><p>三劍一體會讓前面的坦克疊暗耐性降低、另一名坦克疊光耐性降低，最近的人兩種各一層並附加物理受傷加重。每多一層傷害增加約 1.5 萬，所以坦克每兩刀換位、其他六人輪流接刀。</p>'
function floorDetails(){
 const id=item.id,vault=markSetOf(id)==='vault',points=markSets[markSetOf(id)][method],[,,reach,round]=reachOf(id)
 return `<div class="mapLayout"><svg viewBox="-245 -245 490 490" aria-label="地標位置與空場圖"><use href="#floor"/></svg><div class="coords"><div>標點</div><div>X</div><div>Z</div>${points.map(([x,z],i)=>`<b style="color:${wayColors[i>>1]}"><img src="${fileAt(waySrc(markNames[i]))}" width="24" height="24" alt="">${markNames[i]}</b><div>${x}</div><div>${z}</div>`).join('')}</div></div>
 <p>場心 X 100、Z 100，北方 Z 較小。本場地是${round?'半徑 '+reach+' 米的圓形':'邊長 '+2*reach+' 米的正方形'}。MapID 788。</p>
 <p>絕龍詩要準備兩組場標：教皇廳用一組（P1 與拯救奧爾什方），騎神托爾丹之後用另一組。目前顯示${guides[method]}的${vault?'教皇廳':'P2 之後'}場標，切換攻略會跟著換。</p>
 <p>P2、P5、P7 的地板取自 Tuufless 攻略圖，P1 取自莫古力影片，去除圖上的站位後作為底圖。紅色大環是目標圈，缺口為背面，三角為正面。</p>
 ${link('https://ffxiv.tuufless.com/elemental/dsr/','Tuufless・地標資料 ↗')}${link(guideUrl[0],'日野主流・巨集與場標 ↗')}${link(guideUrl[1],'莫古力・攻略文件 ↗')}`
}

const damageDefaults={enabled:false,hp:58000,tankHP:93000,shield:0}
