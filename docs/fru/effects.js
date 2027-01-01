// Status ID → [name, icon, what it means].
const statuses={
 4166:['連鎖爆印',214234,'倒數結束或本人倒下時，自己和最近的一人各炸一個半徑 10 的圓。'],
 1051:['獵物',215026,'遊戲裡不顯示秒數。最後炸半徑 6，要四人分攤。獵物倒下會觸發死爆印，全滅。'],
 4157:['無盡光之鎖',214227,'10 秒後變成無盡光之束縛。'],
 4158:['無盡光之束縛',214228,'和連線的人太近就會斷線，全滅。'],
 4159:['強光之兆',214229,'倒數結束時炸半徑 5，要四人分攤，每人加一層過量光。'],
 2253:['光之鎖',215239,'7 秒後變成光之束縛。'],
 2255:['光之束縛',215240,'和連線的人太近或太遠就會斷線，全滅。'],
 2257:['過量光',217091,'累積到五層就全滅。'],
 2455:['延遲詠唱：黑暗大火焰',215984,'倒數結束時以自己為中心炸半徑 8。'],
 2454:['延遲詠唱：黑暗神聖',215983,'倒數結束時炸半徑 6，要五人分攤。'],
 2462:['延遲詠唱：黑暗大暴雪',215307,'倒數結束時以自己為中心放圓環，腳邊安全。'],
 2460:['延遲詠唱：暗炎噴發',215305,'倒數結束時以自己為中心炸半徑 6。'],
 2461:['延遲詠唱：黑暗大水花',215306,'倒數結束時炸半徑 6，要四人分攤。'],
 2456:['延遲詠唱：暗影之眼',215986,'倒數結束時，看著這個人的人會中死亡宣告。'],
 2464:['延遲詠唱：回返',215313,'倒數結束時記下當時的位置，變成回返。'],
 4208:['延遲詠唱：回返',215313,'倒數結束時記下當時的位置，變成回返。'],
 2452:['回返',215304,'倒數結束時被拉回記下的位置，面向不變。'],
 2463:['延遲詠唱：黑暗大勁風',215308,'倒數結束時炸半徑 15，把旁邊的人推開 30 公尺。'],
 4174:['延遲詠唱：寂滅',215341,'倒數結束時造成全體傷害，每有一份就多打一次。'],
 3263:['聖龍爪',215241,'紅色。撞龍頭解除，時間到之前沒撞就會倒下。'],
 3264:['聖龍牙',215242,'藍色。踩龍頭留下的白圈解除，時間到之前沒踩就會倒下。'],
 // Common ones. Only the descriptions show them, so no phase lists them.
 4162:['物理受傷加重',215053,'受到的物理傷害增加，康復可以解除。'],
 2940:['物理受傷加重',215053,'受到的物理傷害增加。'],
 2941:['魔法受傷加重',215057,'受到的魔法傷害增加。'],
 2951:['出血',215530,'持續受到傷害。'],
 2516:['死亡宣告',215503,'倒數結束時倒下。'],
 2304:['浮游拘束',215301,'浮在空中，不能移動。'],
 4163:['眩暈',215004,'不能做任何動作。'],
 911:['冰面',215615,'一移動就會滑出去。'],
 775:['無敵',215024,'不會受到傷害。'],
 4164:['光屬性耐性大幅降低',214232,'受到的光屬性傷害大幅增加。'],
 3323:['暗屬性耐性大幅降低',215485,'受到的暗屬性傷害大幅增加。']
}
const effectInfo=Object.fromEntries(Object.entries(statuses).map(([id,[name,,desc]])=>[id,[id,name,desc]]))
// The picture of 過量光 has the number of layers on it.
const statusSrc=(id,count=1)=>'reference/'+(statuses[id][1]+(stackStatus.includes(+id)?count-1:0))+'.png'

const phaseStates=[[4166,1051],[4157,4158,4159,2257],[2455,2454,2462,2460,2461,2456,2464,2452],[2257,2253,2255,2461,3263,3264,2462,2463,2454,2460,4174,4208,2452],[]]
function statusEntry(id){
 const [name,icon,text]=statuses[id]
 return `<article class="statusEntry"><header>${statusIcon(id)}<strong>${name}</strong><span>減益</span></header><p>${text}</p><div class="statuslinks">${link('https://v2.xivapi.com/api/sheet/Status/'+id+'?fields=Name,Description,Icon,StatusCategory','#'+id+' · '+id.toString(16).toUpperCase())}${link('https://v2.xivapi.com/api/asset?path=ui/icon/'+Math.floor(icon/1000)+'000/'+icon+'_hr1.tex&format=png','查閱圖示 ↗')}</div></article>`
}
const numbers=[],stackStatus=[2257],leadingStatus=[]
// Words of the descriptions that get a status icon, besides the full names.
const statusWords={
 all:{連鎖爆印銘刻:null,爆印:4166,黑暗大火焰:2455,黑暗大暴雪:2462,黑暗神聖:2454,黑暗大水花:2461,黑暗大勁風:2463,暗炎噴發:2460,暗影之眼:2456,寂滅:4174},
 faith:{浮空:2304},
 holy:{結冰:911},
 twin:{結冰:911},
 apocalypse:{暗炎噴發:null},
 morn:{無敵:null},
 crystallize:{冰:2462,風:2463,水:2461,暗炎:2460},
 blade:{光或:4164},
 strikes:{光或:4164}
}
const libraryIntro=()=>'<p>列出本階段會影響走位的玩家狀態。按編號查閱資料列，編號依序為十進位及十六進位。</p>'
const libraryEmpty='<h3>光、暗屬性耐性大幅降低</h3><p>星靈之劍每一輪擋在最前面的人會中一層，所以四輪要換四組人擋，擋過的人換到另一排。</p>'
function floorDetails(){
 const points=markSets.all[method]
 return `<div class="mapLayout"><svg viewBox="-245 -245 490 490" aria-label="地標位置與空場圖"><use href="#floor"/></svg><div class="coords"><div>標點</div><div>X</div><div>Z</div>${points.map(([x,z],i)=>`<b style="color:${wayColors[i>>1]}"><img src="${fileAt(waySrc(markNames[i]))}" width="24" height="24" alt="">${markNames[i]}</b><div>${x}</div><div>${z}</div>`).join('')}</div></div>
 <p>場心 X 100、Z 100，北方 Z 較小。五個階段都是半徑 20 公尺的圓形場地。場標離場中 10 公尺，A 北、B 東、C 南、D 西。數字兩套不同：日野 1 東北、2 東南、3 西南、4 西北，MMW 1 西北、2 東北、3 東南、4 西南。</p>
 <p>日野也有 1 在左上的版本，進隊先看一眼。</p>
 <p>地板取自 Tuufless 攻略圖，去除圖上的站位後作為底圖，花紋還沒和實機比對。紅色大環是目標圈，缺口為背面，三角為正面。</p>
 ${link('https://ffxiv.tuufless.com/mana/fru/','Tuufless・地標資料 ↗')}${link(guideUrl[0],'日野主流・巨集與場標 ↗')}${link(guideUrl[1],'MMW・攻略文件 ↗')}`
}

// Nobody has published the damage of this fight in a form we can cite.
const damageDefaults=null
