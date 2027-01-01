const statusNames={"3401":["HP衰減","","HP衰減",2,215076],"2530":["破滅之印：參","","破滅之印：參",2,219861],"2941":["魔法受傷加重","","魔法受傷加重",2,215057],"2534":["破滅之印：貳","","破滅之印：貳",2,219861],"671":["無敵","","無敵",2,215024],"2976":["死亡宣告","","死亡宣告",2,215503],"3004":["第一目標","","第一目標",2,215401],"3005":["第二目標","","第二目標",2,215402],"3006":["第三目標","","第三目標",2,215403],"3451":["第四目標","","第四目標",2,215118],"3456":["循環程式","","循環程式",2,215892],"3424":["追蹤飛彈P","","追蹤飛彈P",2,215126],"3425":["狙擊式波動砲","","狙擊式波動砲",2,215127],"3426":["狙擊式大功率波動砲","","狙擊式大功率波動砲",2,215128],"3427":["故障：中","","故障：中",2,215129],"3428":["故障：遠","","故障：遠",2,215130],"3429":["嚴重錯誤：效能","","嚴重錯誤：效能",2,215131],"3430":["修復錯誤：共享","","修復錯誤：共享",2,215918],"3431":["修復錯誤：溢位","","修復錯誤：溢位",2,215919],"3432":["修復錯誤：下溢","","修復錯誤：下溢",2,215920],"3433":["修復錯誤：效能","","修復錯誤：效能",2,215132],"3434":["潛在錯誤：共享","","潛在錯誤：共享",2,215133],"3435":["潛在錯誤：效能","","潛在錯誤：效能",2,215134],"3436":["程式碼異常：共享","","程式碼異常：共享",2,215135],"3437":["程式碼異常：溢位","","程式碼異常：溢位",2,215136],"3438":["程式碼異常：下溢","","程式碼異常：下溢",2,215137],"3439":["程式碼異常：效能","","程式碼異常：效能",2,215138],"3440":["程式碼異常：近端","","程式碼異常：近端",2,215139],"3441":["程式碼異常：遠端","","程式碼異常：遠端",2,215140],"3442":["Hello World：近端","","Hello World：近端",2,215141],"3443":["Hello World：遠端","","Hello World：遠端",2,215142],"3444":["潛能量高漲","","潛能量高漲",1,219657],"3446":["潛能量的光芒","","潛能量的光芒",1,215143],"3448":["潛能量的光輝","","潛能量的光輝",1,215145],"3452":["探測式波動砲","","探測式波動砲",2,215146],"3453":["探測式波動砲","","探測式波動砲",2,215146],"3495":["追蹤飛彈P","","追蹤飛彈P",2,215126],"3496":["追蹤飛彈P","","追蹤飛彈P",2,215126],"3497":["追蹤飛彈P","","追蹤飛彈P",2,215126],"3499":["防護程式M","","防護程式M",2,215911],"3500":["防護程式F","","防護程式F",2,215912],"3503":["程式碼異常：近端","","程式碼異常：近端",2,215139],"3504":["程式碼異常：遠端","","程式碼異常：遠端",2,215140],"3507":["大功率波動砲P","","大功率波動砲P",2,215026],"3508":["大功率波動砲P","","大功率波動砲P",2,215026],"3509":["大功率波動砲P","","大功率波動砲P",2,215026],"3510":["大功率波動砲P","","大功率波動砲P",2,215026],"3516":["魔法受傷加重","","魔法受傷加重",2,218021],"3524":["嚴重錯誤：共享","","嚴重錯誤：共享",2,215915],"3525":["嚴重錯誤：溢位","","嚴重錯誤：溢位",2,215916],"3526":["嚴重錯誤：下溢","","嚴重錯誤：下溢",2,215917],"3527":["潛在錯誤","","潛在錯誤",2,215921],"3528":["潛在錯誤：下溢","","潛在錯誤：下溢",2,215922],"3529":["迴歸方程：近","","迴歸方程：近",2,215923],"3530":["迴歸方程：遠","","迴歸方程：遠",2,215924],"3532":["魔數","","魔數",2,215171]}
// The identifiers here are decimal Status sheet row numbers. Labels are teaching shorthand.
const effectInfo={
 2530:['印','破滅之印：參','斷線時兩端各造成一次「更新」，全隊各疊兩層。再疊到第三層會被附加死亡宣告。等印和魔法受傷加重一起消失再斷下一條。'],
 2941:['傷','魔法受傷加重','Hello, World 的大圈或分攤命中後，藍線組等此圖示消失再拉開。Δ 的電視和遠近世界命中後，此圖示會保留約 5 秒。最後一對紅綠線等全隊圖示消失再靠近。'],
 2534:['印','破滅之印：貳','累積兩層會附加死亡宣告。Δ 的第一對紅綠線等這個狀態消失後再合斷。'],
 // The row this fight uses is not known. Every Doom a boss gives shares this icon.
 671:['無','無敵','M 舉盾時 F 身上的狀態，打不動。M 倒下後解除。'],
 2976:['死','死亡宣告','破滅之印疊滿時附加，倒數結束就會倒下。'],
 3004:['Ⅰ','第一目標','P1 第 1 輪處理踩塔或飛彈。P5 Ω 的第一組世界在電視時結算。'],
 3005:['Ⅱ','第二目標','P1 第 2 輪處理踩塔或飛彈。P5 Ω 的第二組世界在蟲放線時結算。'],
 3006:['Ⅲ','第三目標','循環程式第 1 輪接線、第 3 輪踩塔。全能之主重新抽號。'],
 3451:['Ⅳ','第四目標','循環程式第 2 輪接線、第 4 輪踩塔。全能之主重新抽號。'],
 3401:['衰','HP衰減','衝擊波爆炸後，兩名持線者的生命上限降到 1%，持續 9 秒。消失後上限恢復，但體力仍然很低，要立刻補滿。循環程式要趕在踩塔前，Ω 四傳要趕在太陽射線前。'],
 3456:['塔','循環程式','在個人倒數結束前，進入自己的單人塔並等塔消失。'],
 3424:['彈','追蹤飛彈P','倒數歸零時以持有者為中心炸半徑 5。每組一人離隊放圈。'],
 3507:['砲','大功率波動砲P','倒數歸零時王朝目標打出寬 6 的直線。目標和兩名隊友站在同一直線上承傷。'],
 3499:['M','防護程式M','對歐米茄 M 造成的傷害為零。改打 F。變身時重新確認目標。'],
 3500:['F','防護程式F','對歐米茄 F 造成的傷害為零。改打 M。變身時重新確認目標。'],
 3427:['中','故障：中','和同圖形搭檔保持 20～26 單位。太近或太遠都會增加承傷。'],
 3428:['遠','故障：遠','拉開同圖形搭檔，太近會增加承傷。P2 依 Tuufless 的站法拉至 35 以上，Σ 往場邊拉。'],
 3425:['紫','狙擊式波動砲','四人各自單吃半徑 6 的圓。持有者提前倒下會立刻改點其他人。'],
 3426:['白','狙擊式大功率波動砲','兩人各與一名無標者分攤半徑 6 的圓。結算後有魔法受傷加重，兩組不可重疊。'],
 3436:['分','程式碼異常：共享','初始 3 秒後轉為共享錯誤，準備雙人分攤。'],
 3437:['大','程式碼異常：溢位','初始 3 秒後轉為溢位錯誤，準備放大圈。'],
 3438:['紅','程式碼異常：下溢','初始 3 秒後轉成可接觸傳遞的紅色錯誤。'],
 3439:['藍','程式碼異常：效能','初始 3 秒後轉成可接觸傳遞的藍色錯誤。'],
 3524:['分','嚴重錯誤：共享','半徑 5 分攤。前三輪與一名遠線者分攤，讓對方取得下一輪共享。'],
 3525:['大','嚴重錯誤：溢位','半徑 20 大圈。前三輪只覆蓋指定的近線者，讓對方接手。第四輪完全分開。'],
 3526:['紅','嚴重錯誤：下溢','紅色，持續 27 秒。接觸可傳色或蓋掉藍色。存活到期爆炸，可消除紅塔的潛在錯誤。'],
 3429:['藍','嚴重錯誤：效能','藍色，持續 27 秒。接觸可傳色或蓋掉紅色。存活到期爆炸，可消除藍塔的潛在錯誤。'],
 3503:['近','程式碼異常：近端 · P3','倒數結束轉為近線。線實體化前先保持距離。'],
 3441:['遠','程式碼異常：遠端 · P3','倒數結束轉為遠線。線實體化前先在分攤側靠近。'],
 3440:['近','程式碼異常：近端 · Δ','紅綠線。先分內外，避免兩人過早相遇。與 P3 同名，狀態編號不同。'],
 3504:['遠','程式碼異常：遠端 · Δ','藍線。先分內外，按攻略約定的次序拉開。與 P3 同名，狀態編號不同。'],
 3529:['近','迴歸方程：近','紅綠線實體化後，靠近另一端觸發全隊傷害。必須在時限內斷線。'],
 3530:['遠','迴歸方程：遠','藍線實體化後，遠離另一端觸發全隊傷害。必須在時限內斷線。'],
 3527:['大','潛在錯誤','第一輪近線者需要被指定的大圈命中，消除倒數。'],
 3434:['分','潛在錯誤：共享','70 秒內需要吃到共享分攤清除。漏吃會在到期時引爆。'],
 3528:['紅','潛在錯誤：下溢','站紅塔取得。必須帶紅色錯誤並活到它爆炸，才能解除。'],
 3435:['藍','潛在錯誤：效能','站藍塔取得。必須帶藍色錯誤並活到它爆炸，才能解除。'],
 3430:['分','修復錯誤：共享','處理完共享後獲得，阻止再次取得共享錯誤。'],
 3431:['大','修復錯誤：溢位','阻擋下一次溢位後消耗。保留到嚴重錯誤 才能抵銷全隊溢位。'],
 3432:['紅','修復錯誤：下溢','紅色結算後阻止再感染紅色錯誤。'],
 3433:['藍','修復錯誤：效能','藍色結算後阻止再感染藍色錯誤。'],
 3516:['傷','魔法受傷加重','斷線受到「更新」後，全隊短暫獲得兩層魔法受傷加重和兩層破滅之印：參。'],
 3452:['右','探測式波動砲','小電視照角色右邊的半場。要照北，角色面西。要照南，角色面東。'],
 3453:['左','探測式波動砲','小電視照角色左邊的半場。要照北，角色面東。要照南，角色面西。'],
 3442:['近','Hello World：近端','持有者先吃半徑 8 的圓，再跳給最近者，接著以新目標為中心再找最近者。後兩下半徑 4。'],
 3443:['遠','Hello World：遠端','持有者先吃半徑 8 的圓，再跳給最遠者，接著以新目標為中心再找最遠者。後兩下半徑 4。'],
 3444:['層','潛能量高漲','每輪兩條世界鏈各三人，各得一層。進 P6 前八人都需要三層。'],
 3446:['輝','潛能量的光芒','減少受到的傷害。個人第一次使用極限技後，返還剛消耗的格數，並轉為「潛能量的光輝」。'],
 3448:['光','潛能量的光輝','保留減傷，已用過個人回充。再次使用極限技會消耗量表。倒下會失去潛能量保護。'],
 3532:['6秒','魔數','兩次全體傷害後各出現一次。六秒內由 H1 LB3、H2 LB3 各消除一次。等狀態實際出現才施放。']
}
const variantsOf={3424:[3424,3495,3496,3497],3507:[3507,3508,3509,3510]}
// Shown with their count, and first in a player's row.
const stackStatus=[3444],leadingStatus=[3444,3446]
// Words of the descriptions that get a status icon, besides the full names.
const statusWords={
 // Elsewhere 無敵 is the tank's own cooldown.
 all:{無敵:null},
 pull:{'1～4 號':[3004,3005,3006,3451],生命上限降至:3401},
 panto:{飛彈:3424,直線光束:3507,光束寬:3507,魔法受傷加重:2941},
 kyrios:{魔法受傷加重:2941},
 fire:{debuff:[3499,3500]},
 limit:{防護程式:[3499,3500],無敵:671},
 arms:{紫圈:3425,白圈:3426,魔法受傷加重:2941},
 // 大圈 and 分攤 are also the hits and the people, so only the heading counts.
 hw:{紅大圈:[3525,3526],藍大圈:[3525,3429],'大圈：':3525,'分攤：':3524,'毒：':[3526,3429],紅毒:3526,藍毒:3429,紅綠線:3529,藍線:3530,魔法受傷加重:3516,潛在錯誤:[3528,3435],免疫:3431},
 tv:{小電視:3453},
 ray:{魔法受傷加重:2941},
 delta:{紅綠線:3529,藍線:3530},
 dworld:{'近、遠世界':[3442,3443],近世界:3442,遠世界:3443,潛能量:3444,紅綠線:3529},
 sigma:{'近、遠世界':[3442,3443]},
 sworld:{'近、遠世界':[3442,3443],潛能量:3444},
 omega:{'近、遠世界':[3442,3443],'麻將 Ⅰ':3004,'麻將 Ⅱ':3005},
 oworld:{'近、遠世界':[3442,3443],潛能量:3444,'麻將 Ⅰ':3004,'麻將 Ⅱ':3005},
 olast:{生命上限降至:3401,潛能量:3444,'麻將 Ⅱ':3005},
 memory:{潛能量:3444,魔數:null},
 magic:{'魔數：':null}
}
const libraryIntro=phase=>'<p>列出本階段的主要玩家狀態。按編號查閱資料列，編號依序為十進位及十六進位。狀態名依國服資料表轉為繁體，另附攻略常用簡稱。</p>'+(phase===3?'<p>四種免疫雖能阻止再感染，在遊戲資料中分類為減益。</p>':'')
const libraryEmpty='<h3>分攤標記與擴散波</h3><p>P4 的分攤用頭頂點名判斷，地板攻擊看擴散順序。這兩種提示沒有對應的個人分組狀態。</p>'
const numbers=[3004,3005,3006,3451],filters=[3499,3500],world=[3442,3443,3444],monitors=[3452,3453],shine=[3446,3448]
const hwCycle=[['大圈','遠線','分攤','近線'],['分攤','近線','大圈','遠線'],['近線','大圈','遠線','分攤'],['遠線','分攤','近線','大圈']]
const hwGroups=[[3437,3436,3438,3439,3434,3527],[3525,3524,3503,3441],[3526,3429,3528,3435,3530],[3529,2941,2530,3516,3432,3433],[3529,3530,3431,3430]]
const phaseStates=[numbers.concat([3456,3401,3424,3507]),[...filters,3427,3428],[3425,3426,...hwGroups.flat(),...monitors],[],[2534,2941,3440,3504,3529,3530,2530,3516,...monitors,3427,3428,3456,3004,3005,3401,...world],[3444,...shine,3532]]
const statusSrc=(id,count=1)=>'reference/'+(statusNames[id][4]+([3444,2530,3516].includes(id)?count-1:0))+'.png'
const allStacks=()=>[1,2,3].map(n=>statusIcon(3444,n)).join('')
function liveReference(){
 const stills=[['local','紅綠線',1075],['remote','藍線',1300]]
 return `<details class="realTethers"><summary>實戰截圖 · Δ 連線</summary><div>${stills.map(([key,label,time])=>`<a href="https://www.bilibili.com/video/BV1vz4y1B7xP/?p=1&amp;t=${time}" target="_blank" rel="noopener noreferrer"><img src="${fileAt('reference/'+key+'.jpg')}" loading="lazy" width="480" height="270" alt="莫古力實戰視角 · ${label}">${label}　查看影片 ↗</a>`).join('')}</div><p>截圖來自莫古力攻略組 Δ 實戰影片預覽。這裡只比對連線外觀，分組以各自攻略為準。</p></details>`
}
const stackStage=['dworld','sworld','oworld','olast']
function statusEntry(id){
 const [,,cn,cat,ico]=statusNames[id], [code,title,description]=effectInfo[id]
 const ids=variantsOf[id]||[id]
 return `<article class="statusEntry"><header>${id===3444?allStacks():statusIcon(id,id===2530?2:1)}<strong>${title}</strong><span class="${cat===1?'buff':''}">${cat===1?'增益':'減益'}</span></header>${title!==cn?'<small>狀態名　'+cn+'</small>':''}<p>${description}</p><div class="statuslinks">${ids.map(n=>link('https://v2.xivapi.com/api/sheet/Status/'+n+'?fields=Name,Description,Icon,StatusCategory','#'+n+' · '+n.toString(16).toUpperCase())).join('')}${link('https://v2.xivapi.com/api/asset?path=ui/icon/'+Math.floor(ico/1000)+'000/'+ico+'_hr1.tex&format=png','查閱圖示 ↗')}</div></article>`
}
function floorDetails(){
 const phase=item.p
 return `<div class="mapLayout"><svg viewBox="-245 -245 490 490" aria-label="地標位置與空場圖"><use href="#floor"/></svg><div class="coords"><div>標點</div><div>X</div><div>Z</div>${marks.map(([m,x,z],i)=>`<b style="color:${wayColors[i>>1]}"><img src="${fileAt(waySrc(m))}" width="24" height="24" alt="">${m}</b><div>${x}</div><div>${z}</div>`).join('')}</div></div>
 <p>場心 X 100、Z 100，半徑 20。北方 Z 較小。A 至 D 距場心 13，斜角採用預設座標的小數三位。所有標點的 Y 均為 0，MapID 908。</p>
 <p>三欄共用 Tuufless 的座標。日野主流與莫古力圖解可核對八方排列，兩者的獨立座標檔尚未核實。</p>
 <h3>實戰場標 · P1</h3>
 <a href="${fileAt('reference/waymarks.jpg')}" target="_blank" rel="noopener" class="referencePhoto"><img src="${fileAt('reference/waymarks.jpg')}" alt="Tuufless 實戰場標，近側為 C，遠側為 A"></a>
 <p>點照片可放大。遊戲內英文字母為圓形底座，數字為方形底座。俯視圖只顯示底座與字形。</p>
 <details class="original"><summary>P${phase} 地板紋理對照 · Tuufless</summary><img loading="lazy" src="${fileAt('reference/arena-'+phase+'.jpg')}" alt="Tuufless 的 P${phase} 場地與範例站位"><p>這張圖保留原攻略的站位，僅用於核對紋理。不同解法的分工請看各自的動畫。</p></details>
 <p>P3、P4 的地板採用 Tuufless 的轉場及 Hello, World 攻略原圖，取相同位置未被角色遮住的區域對齊。場地外緣和其他階段底圖來自莫古力攻略組一圖流。雙股連線依實戰與攻略圖的配色繪製。部分紋路經拼接，光效與實戰有差異。紅色大環是目標圈，角色中心為站位示例。</p>
 ${link('https://ffxiv.tuufless.com/images/ultimates/top/markers.jpg','實戰截圖來源 ↗')}${link('https://ffxiv.tuufless.com/images/ultimates/top/'+floorRefs[phase-1]+'.jpg','本階段參考圖 ↗')}${link('https://ffxiv.tuufless.com/elemental/top/','地標資料 ↗')}${link('https://www.bilibili.com/opus/800287973844189204','莫古力一圖流 ↗')}`
}
function weaponViews(){
 return `<div class="weaponstrip">${weaponTypes.map((label,i)=>{
 const w=weapons(i,true)
 return `<button data-weapon="${i}" aria-pressed="${weapon===i}"><svg viewBox="-245 -245 490 490" aria-label="${label}，綠圈標示可站位置"><use href="#floor"/><g clip-path="url(#clip)">${w.fx}</g>${w.core}</svg><strong>${label.replace(/[MF] /g,'')}</strong></button>`
 }).join('')}</div>`
}
// What to do about the lines right now, as [order, status to wait out, kind]. The order
// goes to the caption. The status shows at the top right until it is gone.
function tetherPrompt(id,k,now){
 const wait=(text,status=0)=>[text,status,'wait']
 const move=text=>[text,0,'move']
 if(id==='hw'){
  const e=hwEvents(hwRound(now),k)
  const {tower:T,remote,clear,near,far,last}=e
  const debuff=hwWindow(e,now)
  if(last&&now>=e.towerStatus&&now<e.leave)return wait('藍線一起往場中',now<clear?2941:0)
  if(debuff==='tower')return wait('等魔法受傷加重消失',2941)
  if(debuff==='remote'&&!last)return wait('紅綠線等破滅之印與易傷消失')
  if(last){
   if(now>=e.go&&now<near)return move('紅綠線先靠攏，實體化就斷')
   if(now>=near&&now<T)return wait('紅綠線已斷，準備三人分攤')
   if(now>=clear&&now<far)return move('從內側向左右拉開藍線')
  }else{
   if(now>=Math.max(e.goLocal,e.goFar)+1.15&&now<T)return wait('藍線靠近，紅綠線保持距離')
   if(now>=clear&&now<far)return move('藍線穿過分攤接毒')
   if(now>=far&&now<remote.hit)return wait('藍線已斷')
   if(now>=remote.clear&&now<near)return move('印與易傷已消失，紅綠線靠近')
  }
 }
 if(id==='delta'){
  if(now>=61.2&&now<61.2+patchDuration)return wait('短藍線等魔法受傷加重消失',3516)
  if(now>=61.2+patchDuration&&now<63.2)return wait('短藍線等拳圈出現')
  if(now>=63.2&&now<64.9)return move('離開拳圈，拉斷短藍線')
 }
 if(id==='dworld'){
  const first=k===2?'內組':'外組'
  if(now>=deltaMonitor&&now<deltaMagicClear)return wait(first+'等魔法受傷加重消失',2941)
  if(now>=deltaMagicClear&&now<deltaClear)return wait(first+'再等全隊破滅之印：貳消失',2534)
  if(now>=deltaClear&&now<deltaFirst(k))return move(k===2?'印已消失，內組靠近合斷（線剩約 15 秒）':'印已消失，危險側靠近合斷')
  if(now>=deltaWorldStart&&now<deltaWorldClear)return wait('等魔法受傷加重消失',2941)
  if(now>=deltaWorldClear&&now<deltaSecond(k))return move(k===2?'易傷已消失，線剩約 2 秒時合斷':'易傷已消失，靠近合斷紅綠線')
  if(now>=deltaSecond(k)&&now<deltaSecond(k)+.82)return move('最後一條紅綠線已斷')
 }
 return null
}
// What the moment adds to the caption at the bottom right: its own words in
// place of the step's, and a count or a reading after them.
let stageNote={say:'',tail:''}
function drawStatus(id,s,k,v,f,pic){
 const now=timeMap(id,s+f),pass=hwPass(s)
 if(id==='hw')s=hwPart(s)
 const pills=[]
 // The top right holds statuses only. What to do goes to the caption below.
 const show=(name,id,style='')=>pills.push([name,id,style])
 let said='',tail=[]
 const say=text=>said=text,add=text=>tail.push(text)
 const people=a=>a.map(i=>roles[i]).join(' ')
 // One or two players are named, more are counted.
 const who=a=>a.length===8?'全員':a.length>2?a.length+' 人':people(a)
 const give=(name,ids,status,style)=>ids.length&&show(name+' '+who(ids),status,style)
 const marked=b=>all.filter(i=>pic.badges[i]===b)
 const nearCode=pic.bonds.filter(b=>b[2]==='local'),blueCode=pic.bonds.filter(b=>b[2]==='remote')
 const snap=id==='sworld'?2:id==='dworld'?3:1
 const distance=(id==='party'?!v:v)?3428:3427
 if(id==='loop'){
  if(!s&&now<loopBlasts[0]-5)give('循環程式',all,3456,'silver')
  give('踩塔',loopPairs[s],numbers[s],'yellow')
  if(now<loopBlasts[s])give('接線',carrier(s),numbers[(s+2)%4],'violet')
 }else if(id==='panto'){
  const {time,drops,stage}=pic.panto,n=Math.max(0,Math.floor(time/3)+1)
  if(stage===2&&!drops.some(d=>d.visible||d.burst)&&time<=9)say(rotation===1?'火扇順時針':'火扇逆時針')
  if(time>9.14)say('4 號往外避地火')
  if(time<9){
   const job=(name,n,style)=>give(name,pantoTeams.map(team=>team[n]),numbers[n],style)
   job('飛彈',n,'red');job('光束',(n+2)%4,'sky')
  }
 }else if(id==='fire'&&s){
  give('防護程式M',marked('M'),3499,'sky');give('防護程式F',marked('F'),3500,'yellow')
 }else if(['party','knock','sigma','stower'].includes(id)){
  if(id==='party'&&s===2)add(weaponTypes[weapon])
  if(id==='party'||pic.badges.some(b=>symbolColor[b]))show('○ × △ □ 各 2 人',0,'silver')
  if(id!=='sigma'||now>=124.8){
   give(distance===3427?'故障：中':'故障：遠',all,distance,'silver')
   if(id==='stower'&&s===1&&k!==2)add('順時針 22.5°，站兩標之間')
  }
 }else if(id==='limit'){
  if(!s)say(now<62.2?'分攤後回場中':now<67.68?roles[maleTank()]+' 拉 M 回中，F 原地':now<77.4?'M 與 F 重合':'全員引弓')
  else if(s===3&&now>=106.7)add(roles[shieldTank]+' 中盾')
  else if(s===4)add(roles[shieldTank]+' 繞外，'+roles[1-shieldTank]+' 靠盾 M 側')
  else if(s===5)add(p2Kill.M)
  else if(s===6)say(p2Kill[p2Target(now)]||'雙體已擊破')
  give('劍連線',pic.bonds.filter(b=>b[2]==='blade').map(b=>b[1]),0,'yellow')
  if(now>=p2Finish.cast&&now<p2Finish.male)show('無敵 F',671,'silver')
 }else if(id==='arms'){
  if(now<sniperHit-1e-6){
   give('紫圈',marked('紫'),3425,'violet')
   give('白圈',marked('白'),3426,'silver')
   give('無點名',all.filter(i=>!pic.badges[i]),0,'silver')
   if(k===1&&now>=armMark&&now<armMove)say('各自標記')
  }else if(now>=28.9)say('第二批拳頭')
 }else if(id==='hw'){
  if(s===5){if(now<150.1)give('溢位免疫',all,3431,'yellow')}
  else{
   const round=hwEvents(pass,k),{last,appear,tower,near,far,expiry,contact}=round
   const reached=x=>now>=x-1e-6,color=j=>(j===0)===!!v?'紅':'藍'
   const next=reached(expiry+.18)&&!last
   if(!reached(tower)||next){
    // The four tasks, by the icon each player shows.
    const jobs=hwPairs(next?pass+1:pass),task=(name,j,style)=>{
     const tile=assignment(pic,jobs[j][0])
     if(tile?.id)give(name,jobs[j],tile.id,style)
    }
    task(color(0)+'大圈',0,'violet');task(color(1)+'分攤',1,'yellow')
    task('紅綠線',2,'local');task('藍線',3,'remote')
   }else{
    give('紅綠線',nearCode.flatMap(b=>b.slice(0,2)),3529,'local')
    give('藍線',blueCode.flatMap(b=>b.slice(0,2)),3530,'remote')
    // The old holders keep the rot until the lines have taken it.
    if(!last&&!reached(contact))for(const j of [0,1])give(color(j)+'毒',hwPairs(pass)[j],color(j)==='紅'?3526:3429,color(j)==='紅'?'red':'sky')
   }
   // Only while somebody still has a line to break.
   if(hwWindow(round,now)===(last?'local':'remote'))show('破滅之印：參',2530,'patchMark')
   if(reached(expiry)){
    if(last&&now>=expiry+.85)give('溢位免疫',all,3431,'yellow')
    else say(now<expiry+.85?'舊毒爆炸':'依新分工換路')
   }else if(reached(far)&&last)say('藍線已斷')
   else if(reached(tower)&&last)say('三人分攤 × 2')
   else if(!reached(tower)&&!last&&now>appear-1&&now<round.go&&(pass||now<44.4||reached(appear)))say('線組在圈內等')
  }
 }else if(isDelta(id)){
  const marks=deltaEffects(pic),held=n=>all.filter(i=>marks[i].some(m=>m.id===n))
  for(const [list,label,style,ready,active] of [[nearCode,'紅綠線','local',3440,3529],[blueCode,'藍線','remote',3504,3530]])
   give(label,list.flatMap(b=>b.slice(0,2)),list[0]?.[3]?active:ready,style)
  if(now<worldStart.dworld){give('近世界',[0],3442,'mint');give('遠世界',[1],3443,'yellow')}
  if(now<deltaSecond(k))give('魔法受傷加重',held(2941),2941,'red')
  if(now>=deltaMonitor)give('破滅之印：貳',held(2534),2534,'violet')
  if(now>=worldStart.dworld&&now<worldStart.dworld+3.42)add(['起爆','第一跳','第二跳'][Math.min(2,f<.46?0:f<.74?1:2)])
 }else if(id==='tv'){
 }else if(stackStage.includes(id)){
  if(id==='sworld'&&s<=1){
   const n=sigmaShot(now)
   if(n){
    say(now<173.92?(sigmaCross?'F 十字，外側等候':'F 刀腳，進中線'):now<178.76?'按分工移動':'準備引手')
    add('尾砲 '+n+' / 14')
   }else if(now>=158.6)add(sigmaCross?'F 十字':'F 刀腳')
  }
  if(s===snap)add(['起爆','第一跳','第二跳'][f<.46?0:f<.74?1:2])
  if(id==='olast'&&now<beetleBlast)give('衝擊波連線',pic.bonds.filter(b=>b[2]==='blast').map(b=>b[1]),0,'red')
 }else if(id==='omega'){
  const n=now>=omegaTime.hit1+.055?1:0,r=omegaActive().rounds[n]
  if(now>=omegaTime.pair1){
   if(n||now<omegaTime.light)say(r.tag)
   if(now>=omegaTime.light)add('掃'+r.axis+'　'+r.note)
  }
 }else if(sectionOf.get(id).p===6){
  if(id==='exa'&&s<=1||id==='dive'&&s===0&&now<meleeExample[0][0]){
   const clock=now-firstBait(id),idx=puddleTimes().filter(t=>t<=clock+1e-5).length
   if(!idx)add('外圈地火 '+Math.min(4,Math.floor(clock+5+1e-6)+1)+' / 4')
   else if(clock>9.62)say(id==='exa'?'八方散開':'雙坦切入，六人留外')
   else add('腳下圈 '+idx+' / 6')
  }else if(id==='exa'&&s===2){
   if(now>=136&&now<138.65)add(now<138?'第一批':'第二批')
  }else if(id==='arrow'||id==='agun'){
   const n=arrowHit(id,now),max=v?7:8
   if(n>=0&&n<max)add('天箭 '+(n+1)+' / '+max)
   if(id==='arrow'&&now>=99.3&&now<100.2)say('雙坦＋六人分攤')
  }else if(id==='meteor'&&s===1){
   const hit=[236.7,237.7,242.7,243.7].findIndex(t=>now>=t-1e-5&&now<t+.55)
   if(now>=237.82)say('H2 去場中刷盾抬血')
   else if(hit>=0)say('法系清小隕石')
   if(hit>=0)add('四人分散 '+(hit+1)+' / 4')
  }else if(id==='meteor'&&s===3){
   say(now>=meteorClock.hit?'核爆＋五人分攤':v?'D3 無核爆，五人北 A':'D3 有核爆，五人南 C')
  }else if(id==='memory'&&s===0){
   if(now<61.8)say('MT 往 A，ST 往 2 外')
   else if(now>=64.25&&now<67.8)say(tankLabel(k)+' TLB3')
  }
  else if(id==='magic'){
   // The status is on everyone for six seconds after each of the two hits.
   const n=[266.7,282.8].findIndex(at=>now>=at-1e-6&&now<at+6)
   if(n>=0){give('魔數',all,3532,'red');say(['H1','H2'][n]+' LB3 清除')}
  }
  else if(id==='dive'){
   const lb=meleeExample.findIndex(([a,b])=>now>=a&&now<b)
   if(lb>=0)add('輸出示例：第'+(lb?'二':'一')+'位近戰 LB3')
   else if(now>=meleeExample[0][1]&&now<meleeExample[1][0])add('等極限技量表回滿')
  }
 }
 // Worlds of Sigma and Omega, until they go off. Omega hands out two sets at once.
 const sets=['sigma','stower','sworld'].includes(id)?[['sworld']]:['omega','oworld','olast'].includes(id)?[['oworld',3004],['olast',3005]]:[]
 const waiting=sets.filter(([at])=>now<worldStart[at]-1e-6).map(([at,number])=>{
  const order=worldOrder(at,k)
  return {near:order[4],far:order[5],number}
 })
 if(waiting.length>1)for(const {near,far,number} of waiting)show('近世界 '+roles[near]+'　遠世界 '+roles[far],number,number===3004?'sky':'violet')
 else for(const {near,far} of waiting){give('近世界',[near],3442,'mint');give('遠世界',[far],3443,'yellow')}
 // The stacks decide who does what next, so they show when all have landed.
 if(stackStage.includes(id)&&now>=worldStart[id]+2&&now<(solarHits[id]?.[0]??Infinity)-5){
  const count=all.map(i=>dynamisStacks(pic,i)),levels=[3,2,1].filter(n=>count.includes(n))
  show('潛能量　'+levels.map(n=>n+' 層 '+who(all.filter(i=>count[i]===n))).join('、'),3444,'yellow')
 }
 give('HP衰減',all.filter(i=>hpPenalty(pic,i)?.left),3401,'red')
 const mark=tellWindow(id,now,k,v)
 if(mark)give({stack:'分攤',wave:'波動砲',lock:'波動砲P',flare:'核爆'}[mark.kind],mark.ids,0,mark.kind==='stack'?'yellow':'red')
 if(tvActive(id,now)){
  const rows=tvPlan(id,k,v),focus=tvReady(id,now)?tvFocus:-1
  const hit=now>=tvEnd(id)-1e-6
  const tv=rows.find(row=>row.owner>=0&&row.owner===follow)
  const chosen=focus>=0?rows[focus]:tv
  // Following one player keeps everyone's monitor in the list.
  if(!hit)for(const code of monitors){
   const a=rows.filter(r=>r.status===code).map(r=>r.owner)
   give((code===3452?'右':'左')+'側小電視',a,code,chosen&&a.includes(chosen.owner)?'sky':'mint')
  }
  if(chosen){
   const {owner,status,face,aim,targets}=chosen
   const label=owner<0?'王電視':roles[owner]+' '+(status===3452?'右':'左')+'側小電視'
   if(!hit)say(label+(owner>=0?(tvReady(id,now)?'面':'定位後面')+tvDirection(face)+'，':'')+'照'+tvDirection(aim)+'的 '+people(targets))
  }else{
   if(!hit)add('電視照'+tvDirection(rows[0].aim))
  }
 }
 if(id==='olast'&&s===3){
  say(now<exitClock.clear?'目標圈南緣集合':now<exitClock.push?'盲信結束':now<exitClock.land?'擊退':now<exitClock.cut?'南側落地':'過場動畫')
 }
 const ray=solarAt(id,now,k)
 if(ray&&!(id==='fire'&&ray.hit)){
  const targets=ray.targets.map(i=>roles[i]).join('、')
  if(ray.simultaneous||ray.hit||!ray.swap);
  else if(ray.index)say('新一仇 '+targets+' 接第二擊')
  else if(ray.provoke)say(roles[1-ray.first]+' 挑釁，'+targets+' 退避')
 }
 if(rayIds.includes(id)&&now>=solarHits[id][1]+.66&&now<normalSwings[id].at(-1)+.63){
  const {handoff}=solarRound(id)
  if(handoff>=0){
   const next=roles[handoff]+' 接下一組'
   say('兩擊結束，'+next)
  }
 }
 showDamage(pic)
 const prompt=tetherPrompt(id,k,now)
 if(prompt){
  const [order,status]=prompt
  if(status&&id!=='dworld')give('魔法受傷加重',all,status,'red')
  if(order){say(order);tail=[]}
 }
 stageNote={say:said,tail:tail.join('　')}
 if(typeof stageCaption==='function')stageCaption()
 // The marks between clauses are where a long label may break.
 const words=name=>'<b class="words">'+(name.includes('<')?name:name.replace(/ ?・ ?|，|　/g,'<b class="cut">$&</b>'))+'</b>'
 const h=pills.map(([name,code,style])=>{
 if(style==='patchMark')return `<button class="patchMark" data-effect="2530"><b class="words">${statusIcon(2530,2)}${name}</b><b class="words">${statusIcon(3516,2)}魔法受傷加重 全員</b></button>`
 const label=code?statusNames[code][2]:name
 return code?`<button class="${style}" data-effect="${code}" title="${label}">${style==='local'||style==='remote'?strandPreview(style,46):statusIcon(code,code===3516?2:code===3444?+name.match(/\d/)[0]:1)}${words(name)}</button>`:`<span class="${style}">${words(name)}</span>`
 }).join('')
 if(h!==previousHUD){previousHUD=h;$('#hud').innerHTML=h}
}

// Player hits on a successful pull. Times are local to each phase.
function damage12(pic,add){
 switch(pic.mechanic){
 case 'loop':
 case 'panto':{
  // The two mechanics reuse the same numbers, with a fresh draw.
  const loop=pic.mechanic==='loop'
  for(let n=0;n<4;n++){
   const at=loop?29.1+9*n:81.3+6*n
   const lead=(n+1)+'麻',opposite=((n+2)%4+1)+'麻'
   add(at,loop?'清除記憶污染S':'追蹤飛彈P',lead)
   add(at,loop?'衝擊波':'大功率波動砲P',loop?opposite:opposite+'（各 3 人分攤）')
  }
  break
 }
 case 'kyrios':
  for(const at of [108,110.1,112.1,114.2,116.3])add(at,'擴散波動砲P',[0,1])
  add(108,'波動砲P',[2,3,7])
  add(116.8,'波動砲P',[6,4,5])
  break
 case 'fire':
  add(solarHits.fire[0],'太陽射線',[0,1])
  break
 case 'party':
  add(47.7,'歐米茄・中火焰','全體（分散）')
  break
 case 'knock':{
  // Discharger is a displacement only. Spotlight lands on the two marked groups.
  const {targets}=partyPlan(pic.k,!!pic.v)
  add(59.1,'聚光燈',targets.map(i=>roles[i]).join('、')+'（各 4 人分攤）')
  break
 }
 case 'limit':
  add(95.6,'歐米茄刀光劍舞',[0,1])
  add(106.7,'盾連擊S',[shieldTank])
  add(109.7,'歐米茄隕石流星','全體（近距離三核爆）')
  add(110,'能量投射','除 '+roles[shieldTank]+' 外 7 人分攤')
  // 118.8 is the end of the clones' cast. The Optical Unit hits 1.5 s later.
  add(120.3,'宇宙記憶','全體')
  break
 }
}
function damage34(pic,add,preview){
 const {mechanic:id,now,k,v}=pic
 switch(id){
 case 'arms':
  add(sniperHit,'狙擊式大功率波動砲','白圈＋無標（兩人分攤）')
  add(sniperHit,'狙擊式波動砲','紫圈')
  break
 case 'hw':{
  add(41.3,'Hello, World','全體')
  const round=hwEvents(hwRound(now),k)
  // In round four the local pair joins the stacks after breaking early.
  add(round.tower,'嚴重錯誤：上溢',round.last?'大圈':'大圈＋紅綠線',patchDuration)
  add(round.tower,'嚴重錯誤：同步',round.last?'分攤＋藍線＋紅綠線':'分攤＋藍線',patchDuration)
  // Each end deals one raidwide at the same instant. Use the path-dependent
  // damage time, not the timer expiry or the moment the tether disappears.
  for(const ev of round.events)add(ev.hit,'更新','全體（兩端）',ev.clear-ev.hit)
  add(150.1,'嚴重錯誤','全體')
  break
 }
 case 'tv':{
  const rows=tvPlan(id,k,v),focus=pic.onlyScreen??tvFocus
  const selected=rows[focus]
  if(selected){
   add(tvEnd(id),'探測式波動砲',selected.targets)
  }else{
   add(tvEnd(id),'探測式波動砲（王）',rows[0].targets)
   add(tvEnd(id),'探測式波動砲（小電視）',rows.slice(1).flatMap(row=>row.targets))
  }
  break
 }
 case 'blue':
 case 'rings':{
  // The repeated beams hit the old positions. Only the initial spread and
  // the two stacks hit players. Resolve the groups after any side swap.
  const wave=bluePattern(now),prior=preview&&bluePattern(now-cueLifetime)
  for(const {shot,share,left,right} of prior&&prior.wave!==wave.wave?[prior,wave]:[wave]){
   add(shot,'波動砲','全體（分散）')
   add(share,'波動砲（左）',left)
   add(share,'波動砲（右）',right)
  }
  if(id==='rings')add(61.6,'藍屏','全體')
  break
 }
 }
}
function damage5(pic,add,preview){
 const {mechanic:id,now,k,v}=pic
 if(rayIds.includes(id)){
  const {first,second}=solarRound(id)
  const [a,b]=solarHits[id]
  add(a,'太陽射線',[first])
  add(b,'太陽射線',[second])
 }
 // Keep hits visible across contiguous chapter boundaries.
 if(id==='ray'||id==='delta')add(40,'代碼：＊能＊（德爾塔）','全體')
 if(id==='sigma'||id==='stower'){
  add(143.8,'超能脈衝',all.filter(i=>!sigmaTargets.includes(i)))
  add(144,'波動砲',sigmaTargets)
 }
 if(id==='stower'||id==='sworld')add(156.4,'清除記憶污染S','全體（踩塔）')
 switch(id){
 case 'delta':
  for(const t of [61.2,64.9])add(t,'更新','全體（兩端）',patchDuration)
  break
 case 'dworld':{
  add(deltaShield,'盾連擊S',[2])
  const rows=tvPlan(id,k,v),selected=rows[pic.onlyScreen??tvFocus]
  if(selected)add(tvEnd(id),'探測式波動砲',selected.targets)
  else{
   add(tvEnd(id),'探測式波動砲（王）',rows[0].targets)
   add(tvEnd(id),'探測式波動砲（小電視）',rows[1].targets)
  }
  add(deltaShare,'能量投射','MT、ST、H2 分攤')
  for(const t of [deltaFirst(k),deltaSecond(k)])add(t,'更新','全體（兩端）',patchDuration)
  break
 }
 case 'sigma':
  add(121.7,'代碼：＊能＊（西格瑪）','全體')
  break
 case 'sworld':
  add(180.6,'超能脈衝',worldOrder(id,k).slice(0,2))
  break
 case 'omega':
  add(210.7,'代碼：＊能＊（歐米茄）','全體')
  break
 case 'oworld':
  add(tvEnd(id),'探測式波動砲',tvPlan(id,k,v)[0].targets)
  break
 case 'olast':
  add(beetleBlast,'衝擊波',worldOrder(id,k).slice(0,2))
  add(exitClock.push,'盲信','全體')
  break
 }
 // Use the same carrier slots and distance ordering as the world paths.
 // The first hit is debuff-based. Only the jumps choose recipients by distance.
 const start=worldStart[id]
 if(start!==undefined&&now>=start-(preview?cueLead:0)-1e-6&&now<start+2+(preview?cueLifetime:1)){
  const [near,far]=id==='dworld'?[0,1]:worldOrder(id,k).slice(4,6)
  // A forecast must not pick a different jumper as the formation changes.
  for(let n=0;n<=2;n++){
   const P=n?fightScripts[id].at(start+n,k,v).P:null
   for(const [skill,carrier,distant] of [['Hello, World：近端',near,false],['Hello, World：遠端',far,true]]){
    add(start+n,skill,n?[worldHops(P,carrier,distant)[n]]:distant?'遠世界持有者':'近世界持有者',1)
   }
  }
 }
}
function damage6(pic,add){
 const id=pic.mechanic
 switch(id){
 case 'memory':add(67.8,'宇宙記憶','全體');break
 case 'arrow':
 case 'dive':{
  const t=id==='arrow'?99.3:212.4
  add(t,'宇宙龍炎（近）',[0,1])
  add(t,'宇宙龍炎（分攤）','H1、H2、D1～D4')
  break
 }
 case 'exa':
 case 'agun':{
  for(const [at,ids] of cannonHits[id])add(at,'波動砲',ids)
  const share=id==='exa'?144.3:178.2
  add(share,'波動砲（前排）',[0,1])
  add(share,'波動砲（分攤）','H1、H2、D1～D4')
  break
 }
 case 'meteor':{
  for(const [at,ids] of meteorHits)add(at,'宇宙流星',ids,1)
  const flare=meteorFlares(pic.v)
  add(meteorClock.hit,'宇宙流星（核爆）',flare)
  add(meteorClock.hit,'宇宙流星（分攤）',all.filter(i=>!flare.includes(i)))
  break
 }
 case 'magic':
  for(const at of [266.7,282.8])add(at,'魔數','全體')
 }
}
// Per-player planning values in thousands. Use the post-passive value for
// tank-only mechanics, before active mitigation, shields, invulns and LB.
// Last Agous M (tank EV), with cross-checks documented in the guide below.
// [mechanic ids, skill, amount, audience, qualifier, table only]
const damageBook=[
 ['pull','普攻',38.4,'T'],
 ['loop','清除記憶污染S',35,'','踩塔'],
 ['loop','衝擊波',35,'','接線，另有生命上限降低'],
 ['panto','追蹤飛彈P',63,'','單吃'],
 ['panto','大功率波動砲P',62,'','每組 3 人'],
 ['kyrios','擴散波動砲P',56,'T','每道扇形，連續 5 輪'],
 ['kyrios','擴散波動砲P 雙扇',112,'T','雙坦重疊，每輪兩道推估',true,'double'],
 ['kyrios','波動砲P',34],
 ['fire','太陽射線',200,'T','M、F 各一擊'],
 ['fire limit','普攻',39.2,'T','M、F 各計'],
 ['party','歐米茄・中火焰',34],
 ['knock','聚光燈',56,'','每組 4 人'],
 ['limit','歐米茄刀光劍舞',224,'T','每坦一條線'],
 ['limit','盾連擊S',25.6,'T'],
 ['limit','歐米茄隕石流星',45,'','每顆近距離，隨距離衰減'],
 ['limit','能量投射',44,'','7 人分攤'],
 ['limit','三核爆＋能量投射',155,'','中間 7 人，連段樣本',true,'meteors'],
 ['limit','宇宙記憶',95],
 ['arms','狙擊式大功率波動砲',79,'','2 人分攤'],
 ['arms','狙擊式波動砲',79,'','紫圈'],
 ['hw tv','普攻',38.4,'T'],
 ['hw','普攻',35.2,'T','117 秒',false,'light'],
 ['hw','Hello, World',76,'','法系區間上緣'],
 ['hw','嚴重錯誤：上溢',42,'','大圈'],
 ['hw','嚴重錯誤：同步',42,'','前 3 輪，每組 2 人'],
 ['hw','嚴重錯誤：同步',28,'','末輪每組 3 人推估',false,'six'],
 ['hw delta dworld','更新',23,'','每次斷線，兩端合計'],
 ['hw','大圈或分攤＋兩次更新',88,'','前 3 輪或末輪大圈，中途不補血',true,'round'],
 ['hw','三人分攤＋兩次更新',74,'','末輪分攤，中途不補血',true,'lastRound'],
 ['hw','嚴重錯誤',96],
 ['tv dworld oworld','探測式波動砲',70,'','每人吃一道'],
 ['blue rings','波動砲',40,'','分散'],
 ['blue rings','波動砲',60,'','每組 4 人',false,'share'],
 ['rings','藍屏',80],
 ['ray dworld sworld olast','太陽射線',304,'T','每擊，連續 2 擊'],
 ['ray dworld sworld olast omega oworld','普攻',40,'T'],
 ['ray','代碼：＊能＊（德爾塔）',140],
 ['dworld','盾連擊S',32],
 ['dworld','能量投射',50,'','3 人分攤'],
 ['dworld sworld oworld olast','Hello, World：近端',52,'','每跳'],
 ['dworld sworld oworld olast','Hello, World：遠端',52,'','每跳'],
 ['sigma','代碼：＊能＊（西格瑪）',140],
 ['sigma sworld','超能脈衝',70],
 ['sigma','波動砲',74],
 ['stower','清除記憶污染S',36],
 ['omega','代碼：＊能＊（歐米茄）',140],
 ['olast','衝擊波',48],
 ['olast','盲信',60,'','成功轉場'],
 ['memory','宇宙記憶',375,'','TLB3 前'],
 ['memory arrow exa agun dive','普攻',38.4,'T','一仇、最遠各一擊'],
 ['arrow dive','宇宙龍炎（近）',280,'T'],
 ['arrow dive','宇宙龍炎（分攤）',100,'','6 人分攤'],
 ['exa agun','波動砲',90,'','每批 4 人'],
 ['exa agun','波動砲（前排）',374,'T','坦克樣本上緣'],
 ['exa agun','波動砲（分攤）',110,'','後排 6 人，法系區間上緣'],
 ['meteor','宇宙流星',110,'','每批 4 人'],
 ['meteor','宇宙流星（核爆）',85,'','法系區間上緣，隨距離變動'],
 ['meteor','宇宙流星（分攤）',85,'','5 人組，採末段全體參考'],
 ['magic','魔數',300,'','每次，TLB3 前']
].map(([ids,skill,amount,role,note,summary,key=''])=>({
 ids:ids.split(' '),skill,damage:Math.round(amount*1000),tank:role==='T',note,summary,key
}))
// The hits of Delta's second walkthrough that fall before its first World.
const deltaTVHits=['盾連擊S','能量投射','探測式波動砲']
function damageOf({it,from,to}){
 const list=damageBook.filter(e=>e.ids.includes(it.id))
 return it.id==='dworld'?list.filter(e=>deltaTVHits.includes(e.skill)===!from):list
}
// The words beside an amount. The meteors come down with a shared beam, so near
// it one line tells both.
function amountNote(row,rows){
 const {skill,profile,sequence}=row
 if(skill==='歐米茄隕石流星'&&rows.some(row=>row.skill==='能量投射'))return '近距離每顆約 '+damageNumber(profile.damage)+' · 三顆接分攤'
 const unit=skill==='更新'?' 兩端合計':skill==='擴散波動砲P'?'／道':skill==='歐米茄隕石流星'?'／顆':''
 return amountText(row,unit,sequence&&(skill==='擴散波動砲P'?'雙扇':sequence.key==='meteors'?'連段':'含兩次更新')+' '+damageNumber(sequence.damage))
}
const damageDefaults={enabled:false,hp:68000,tankHP:110000,shield:0}
function damageProfile(id,skill,at){
 // A few events span two contiguous animation chapters.
 if(id==='delta'&&at===40)id='ray'
 if(id==='stower'&&at<145)id='sigma'
 if(id==='sworld'&&at===156.4)id='stower'
 let key=''
 if(skill.endsWith('普攻')){
  skill='普攻'
  if(id==='hw'&&at===117)key='light'
 }else if(skill.startsWith('探測式波動砲'))skill='探測式波動砲'
 else if(skill.startsWith('波動砲（')&&(id==='blue'||id==='rings')){
  key='share';skill='波動砲'
 }else if(skill==='嚴重錯誤：同步'&&at>127)key='six'
 return damageBook.find(e=>e.skill===skill&&e.key===key&&e.ids.includes(id))
}
function damageRows(pic,preview=false){
 const id=pic.mechanic,rows=[]
 function add(at,skill,to,duration=1.5){
  // Leave enough room for the next preview in tightly spaced sequences.
  if(preview)duration=skill.endsWith('普攻')?cueAuto:
   (id==='olast'&&skill==='衝擊波'||id==='hw'&&skill==='更新')?1.8:cueLifetime
  if(pic.now<at-(preview?cueLead:0)-1e-6||pic.now>=at+duration-1e-6)return
  const target=Array.isArray(to)?to.map(i=>roles[i]).join('、'):to
  let profile=damageProfile(id,skill,at)
  // The P5 pulse / monitor / world examples can select just the tanks.
  if(profile&&!profile.tank&&Array.isArray(to)&&to.length&&to.every(i=>i<2)){
   profile={...profile,damage:Math.round(profile.damage*.8),tank:true,basis:profile}
  }
  let combo
  if(skill==='擴散波動砲P')combo='double'
  if(id==='limit'&&(skill==='能量投射'||skill==='歐米茄隕石流星'))combo='meteors'
  if(skill==='嚴重錯誤：上溢'||skill==='嚴重錯誤：同步')combo=profile.key==='six'?'lastRound':'round'
  const sequence=combo?damageBook.find(e=>e.summary&&e.key===combo):null
  const row={at,skill,target,profile,sequence}
  if(preview)row.end=at+duration
  rows.push(row)
 }
 damage12(pic,add)
 damage34(pic,add,preview)
 damage5(pic,add,preview)
 damage6(pic,add)
 const shots=hitTargets(pic,preview?cueAuto:1.14,preview?cueLead:0)
 if(id==='fire'||id==='limit'){
  for(const h of shots)add(h.at,h.source+' 普攻',[h.owner])
 }else if(shots.length)add(shots[0].at,'普攻',shots.map(h=>h.owner))
 return rows
}
function damageCues(pic,previous){
 const rows=damageRows(pic,true)
 // Preserve a tail across two consecutive chapters, including their
 // intermission, but never carry it over a phase reset or a manual jump.
 if(previous&&previous.p===sectionOf.get(pic.mechanic).p&&pic.now<timing[previous.id].at(-1)[1]+cueLifetime){
  const prior=damageRows({mechanic:previous.id,k:pic.k,v:previous.v,now:pic.now},true)
  for(const e of prior)if(!rows.some(r=>r.at===e.at&&r.skill===e.skill))rows.push(e)
 }
 const lines=[]
 for(const e of rows.sort((a,b)=>a.at-b.at)){
  // Successive world hits arrive one second apart. Share the skill and
  // amount, but give each receiver their own preview and impact time.
  if(e.skill==='Hello, World：近端'||e.skill==='Hello, World：遠端'){
   const line=lines.find(l=>l.skill===e.skill&&l.profile.damage===e.profile.damage)
   if(line){line.chain.push(e);continue}
   lines.push({...e,chain:[e]})
  }else lines.push(e)
 }
 return lines
}
