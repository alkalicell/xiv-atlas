// FFXIV Action.csv rows. Keys are game action IDs; array order is zh-Hant, en, ja.
// Only names of actions are localized. Instructions, nicknames and status labels remain Chinese.
(()=>{
 const table={"27536":["雷光鏈","Chain Lightning","チェインライトニング"],"29752":["異史終結","Alternative End","アルティメットエンド・オルタナ"],"30":["神聖領域","Hallowed Ground","インビンシブル"],"43":["死鬥","Holmgang","ホルムギャング"],"870":["攻擊","attack","攻撃"],"872":["攻擊","attack","攻撃"],"3638":["行屍走肉","Living Dead","リビングデッド"],"7531":["鐵壁","Rampart","ランパート"],"7533":["挑釁","Provoke","挑発"],"7535":["雪仇","Reprisal","リプライザル"],"16152":["超火流星","Superbolide","ボーライド"],"25292":["光輝劍的決意","Brightblade's Steel","美剣の覚悟"],"25293":["戰爭狂的決意","The Bull's Steel","戦狂の覚悟"],"25294":["光芒劍","Shining Blade","シャイニングブレード"],"25295":["明光散裂","Bright Flare","ブライトフレア"],"25296":["至聖祥光","Holiest Hallowing","ホリエストブレッシング"],"25297":["聖盾猛擊","Holy Shield Bash","ホーリーシールドバッシュ"],"25298":["聖光劍舞","Holy Bladedance","ホーリーブレードダンス"],"25299":["聖光劍舞","Holy Bladedance","ホーリーブレードダンス"],"25300":["至聖","Holiest of Holy","ホリエストホーリー"],"25301":["處刑","Execution","エクスキューション"],"25302":["多維空間斬","Hyperdimensional Slash","ハイパーディメンション"],"25303":["多維空間斬","Hyperdimensional Slash","ハイパーディメンション"],"25304":["次元波","Dimensional Torsion","次元波"],"25305":["次元引爆","Dimensional Purgation","次元誘爆"],"25306":["無維空間","Empty Dimension","エンプティディメンション"],"25307":["全維空間","Full Dimension","フルディメンション"],"25308":["堅定信仰","Faith Unmoving","フェイスアンムーブ"],"25309":["蒼天熾焰","Heavensblaze","ヘヴンブレイズ"],"25310":["天火","Heavensflame","ヘヴンフレイム"],"25311":["天火","Heavensflame","ヘヴンフレイム"],"25312":["聖鎖","Holy Chain","ホーリーチェーン"],"25313":["空間牢獄","Planar Prison","ディメンションジェイル"],"25314":["戰女神之槍","Spear of the Fury","スピア・オブ・ハルオーネ"],"25315":["衝擊波","Shockwave","衝撃波"],"25316":["純潔心靈","Pure of Heart","ピュア・オブ・ハート"],"25365":["多維空間斬","Hyperdimensional Slash","ハイパーディメンション"],"25366":["蒼天光翼","Brightwinged Flight","蒼天の光翼"],"25368":["衝擊波","Shockwave","衝撃波"],"25369":["光翼閃","Brightwing","光翼閃"],"25370":["蒼天刻印","Skyblind","蒼天の刻印"],"25531":["攻擊","attack","攻撃"],"25533":["萬物終結","Ultimate End","アルティメットエンド"],"25534":["萬物終結","Ultimate End","アルティメットエンド"],"25536":["奮力一揮","Broad Swing","大振り"],"25537":["奮力一揮","Broad Swing","大振り"],"25538":["奮力一揮","Broad Swing","大振り"],"25539":["乙太爆發","Aetheric Burst","エーテルバースト"],"25541":["阿斯卡隆之威","Ascalon's Might","アスカロンマイト"],"25542":["古代大地槌","Ancient Quaga","エンシェントクエイガ"],"25543":["天踵","Heavenly Heel","ヘヴンリーヒール"],"25544":["阿斯卡隆之仁・隱秘","Ascalon's Mercy Concealed","インビジブル・アスカロンメルシー"],"25545":["阿斯卡隆之仁・隱秘","Ascalon's Mercy Concealed","インビジブル・アスカロンメルシー"],"25546":["阿斯卡隆之仁・揭示","Ascalon's Mercy Revealed","レベレーション・アスカロンメルシー"],"25547":["阿斯卡隆之仁・揭示","Ascalon's Mercy Revealed","レベレーション・アスカロンメルシー"],"25548":["百雷","Lightning Storm","百雷"],"25549":["百雷","Lightning Storm","百雷"],"25550":["邪龍魔炎","the Dragon's Rage","邪竜の魔炎"],"25551":["邪龍魔炎","the Dragon's Rage","邪竜の魔炎"],"25552":["龍眼之邪","the Dragon's Gaze","竜の邪眼"],"25553":["龍眼之邪","the Dragon's Gaze","竜の邪眼"],"25554":["邪龍目光","the Dragon's Glory","邪竜の眼光"],"25555":["蒼天之陣：雷槍","Strength of the Ward","蒼天の陣：雷槍"],"25556":["螺旋刺","Spiral Thrust","スパイラルスラスト"],"25557":["沉重衝擊","Heavy Impact","ヘヴィインパクト"],"25558":["沉重衝擊","Heavy Impact","ヘヴィインパクト"],"25559":["沉重衝擊","Heavy Impact","ヘヴィインパクト"],"25560":["沉重衝擊","Heavy Impact","ヘヴィインパクト"],"25561":["沉重衝擊","Heavy Impact","ヘヴィインパクト"],"25562":["沉重衝擊","Heavy Impact","ヘヴィインパクト"],"25563":["空間破碎","Dimensional Collapse","ディメンションクラッシュ"],"25564":["空間破碎","Dimensional Collapse","ディメンションクラッシュ"],"25565":["穿天","Skyward Leap","スカイワードリープ"],"25566":["信仰","Conviction","コンヴィクション"],"25567":["信仰","Conviction","コンヴィクション"],"25568":["永恆信仰","Eternal Conviction","エターナルコンヴィクション"],"25569":["蒼天之陣：聖杖","Sanctity of the Ward","蒼天の陣：聖杖"],"25570":["光芒劍","Shining Blade","シャイニングブレード"],"25571":["神聖裂斬","Sacred Sever","セイクリッドカット"],"25572":["聖壇火光","Altar Flare","アルターフレア"],"25573":["聖壇火光","Altar Flare","アルターフレア"],"25574":["嚴冬風暴","Hiemal Storm","ハイマルストーム"],"25575":["嚴冬風暴","Hiemal Storm","ハイマルストーム"],"25576":["神聖隕星","Holy Comet","ホーリーコメット"],"25577":["神聖隕星","Holy Comet","ホーリーコメット"],"25578":["神聖星屑衝擊","Holy Impact","ホーリーコメットインパクト"],"25579":["聖盾猛擊","Holy Shield Bash","ホーリーシールドバッシュ"],"25580":["空間牢獄","Planar Prison","ディメンションジェイル"],"25581":["圓桌騎士","Knights of the Round","ナイツ・オブ・ラウンド"],"25582":["多維空間斬","Hyperdimensional Slash","ハイパーディメンション"],"26376":["滅絕之詩","Final Chorus","終焉の竜詩"],"26377":["滅絕之詩","Final Chorus","終焉の竜詩"],"26378":["武神槍","Geirskogul","ゲイルスコグル"],"26379":["騰龍槍","Drachenlance","ドラッケンランス"],"26380":["騰龍槍","Drachenlance","ドラッケンランス"],"26381":["墮天龍炎衝","Dive from Grace","堕天のドラゴンダイブ"],"26382":["黑暗高跳","Dark High Jump","ダークハイジャンプ"],"26383":["黑暗破碎衝","Dark Spineshatter Dive","ダークスパインダイブ"],"26384":["黑暗迴避跳躍","Dark Elusive Jump","ダークイルーシブジャンプ"],"26385":["黑暗龍炎衝","Darkdragon Dive","ダークドラゴンダイブ"],"26386":["牙尾連旋","Gnash and Lash","牙尾の連旋"],"26387":["尾牙連旋","Lash and Gnash","尾牙の連旋"],"26388":["暴君之瞳","Eye of the Tyrant","アイ・オブ・タイラント"],"26389":["銳牙大迴旋","Gnashing Wheel","大車輪・咬牙"],"26390":["邪尾大迴旋","Lashing Wheel","大車輪・邪尾"],"26391":["黑暗龍炎衝","Darkdragon Dive","ダークドラゴンダイブ"],"26392":["黑暗龍炎衝","Darkdragon Dive","ダークドラゴンダイブ"],"26393":["黑暗龍炎衝","Darkdragon Dive","ダークドラゴンダイブ"],"26394":["黑暗龍炎衝","Darkdragon Dive","ダークドラゴンダイブ"],"26395":["黑暗龍炎衝","Darkdragon Dive","ダークドラゴンダイブ"],"26396":["追魂砲","Soul Tether","ソウルテザー"],"26402":["絕命怒嚎","Revenge of the Horde","最期の咆哮"],"26409":["烈焰十字爆","Flame Blast","フレイムブラスト"],"26416":["攻擊","attack","攻撃"],"26810":["苦悶怒嚎","Resentment","苦悶の咆哮"],"26811":["攻擊","attack","攻撃"],"26813":["憤怒波動","Steep in Rage","憤怒の波動"],"26814":["邪龍爪牙","Hatebound","邪竜爪牙"],"26815":["耀星","Flare Star","フレアスター"],"26816":["耀星","Flare Star","フレアスター"],"26817":["火光災禍","Flare Nova","フレアディザスター"],"26818":["火光災禍","Flare Nova","フレアディザスター"],"26819":["幻象衝","Mirage Dive","ミラージュダイブ"],"26820":["幻象衝","Mirage Dive","ミラージュダイブ"],"26821":["盟友的思念","Soul of Friendship","盟友の想い"],"26822":["巫女的思念","Soul of Devotion","巫女の想い"],"26823":["暗影侵蝕","Creeping Shadows","影の侵食"],"26971":["貫穿","Pierce","貫通"],"27526":["聖徒洗禮","Incarnation","聖徒化"],"27527":["龍眼之光","the Dragon's Eye","竜の眼"],"27528":["乙太爆發","Aetheric Burst","エーテルバースト"],"27529":["至天之陣：風槍","Wrath of the Heavens","至天の陣：風槍"],"27530":["螺旋槍","Spiral Pierce","スパイラルピアス"],"27531":["旋風衝","Twisting Dive","ツイスターダイブ"],"27532":["旋風","Twister","ツイスター"],"27533":["漆黑俯衝","Cauterize","カータライズ"],"27534":["潔白俯衝","Cauterize","カータライズ"],"27535":["雷光鏈","Chain Lightning","チェインライトニング"],"27536":["雷光鏈","Chain Lightning","チェインライトニング"],"27537":["蒼天火液","Liquid Heaven","ヘブンリキッド"],"27538":["至天之陣：死刻","Death of the Heavens","至天の陣：死刻"],"27539":["戰女神之槍","Spear of the Fury","スピア・オブ・ハルオーネ"],"27540":["死亡風暴","Deathstorm","デスストーム"],"27541":["救世之翼","Wings of Salvation","サルヴェーションウィング"],"27542":["救世之翼","Wings of Salvation","サルヴェーションウィング"],"27543":["隕石聖星","Holy Meteor","ホーリーメテオ"],"27544":["隕石衝擊","Meteor Impact","メテオインパクト"],"27937":["絕命怒嚎","Revenge of the Horde","最期の咆哮"],"27938":["真龍爪擊","Wyrmclaw","ウィルムクロウ"],"27939":["神聖之翼","Hallowed Wings","ホーリーウィング"],"27940":["神聖之翼","Hallowed Wings","ホーリーウィング"],"27941":["神聖之翼","Hallowed Wings","ホーリーウィング"],"27942":["神聖之翼","Hallowed Wings","ホーリーウィング"],"27943":["神聖之翼","Hallowed Wings","ホーリーウィング"],"27944":["神聖之翼","Hallowed Wings","ホーリーウィング"],"27945":["神聖之羽","Hallowed Plume","ホーリーフェザー"],"27946":["真龍爪擊","Wyrmclaw","ウィルムクロウ"],"27947":["燃燒之翼","Hot Wing","ヒートウィング"],"27948":["燃燒之翼","Hot Wing","ヒートウィング"],"27949":["燃燒之尾","Hot Tail","ヒートテイル"],"27950":["燃燒之尾","Hot Tail","ヒートテイル"],"27952":["滅殺的誓言","Mortal Vow","滅殺の誓い"],"27953":["滅殺的誓言","Mortal Vow","滅殺の誓い"],"27954":["邪龍的吐息","Dread Wyrmsbreath","邪竜の息吹"],"27955":["邪龍的吐息","Dread Wyrmsbreath","邪竜の息吹"],"27956":["聖龍的吐息","Great Wyrmsbreath","聖竜の息吹"],"27957":["聖龍的吐息","Great Wyrmsbreath","聖竜の息吹"],"27958":["烈焰吐息","Flame Breath","フレイムブレス"],"27959":["冰寒吐息","Ice Breath","コールドブレス"],"27960":["暴雪環","Swirling Blizzard","ブリザードサークル"],"27961":["暗天球","Dark Orb","ダークオーブ"],"27962":["神聖球","Holy Orb","ホーリーオーブ"],"27963":["黑暗吐息","Dark Breath","ダークブレス"],"27964":["神聖吐息","Holy Breath","ホーリーブレス"],"27965":["交錯吐息","Staggering Breath","スタッガーブレス"],"27966":["邪炎俯衝","Cauterize","カータライズ"],"27967":["聖力俯衝","Cauterize","カータライズ"],"27968":["空降","Touchdown","タッチダウン"],"27969":["無盡輪迴","Akh Afah","アク・アファー"],"27970":["無盡輪迴","Akh Afah","アク・アファー"],"27971":["無盡輪迴","Akh Afah","アク・アファー"],"27972":["無盡輪迴","Akh Afah","アク・アファー"],"27973":["邪念之炎","Wroth Flames","邪念の炎"],"27974":["死亡輪迴","Akh Morn","アク・モーン"],"27975":["死亡輪迴","Akh Morn","アク・モーン"],"28049":["阿斯卡隆之焰","Flames of Ascalon","フレイム・オブ・アスカロン"],"28050":["阿斯卡隆之冰","Ice of Ascalon","アイス・オブ・アスカロン"],"28051":["死亡輪迴劍","Akh Morn's Edge","騎竜剣アク・モーン"],"28052":["死亡輪迴劍","Akh Morn's Edge","騎竜剣アク・モーン"],"28053":["死亡輪迴劍","Akh Morn's Edge","騎竜剣アク・モーン"],"28054":["死亡輪迴劍","Akh Morn's Edge","騎竜剣アク・モーン"],"28055":["死亡輪迴劍","Akh Morn's Edge","騎竜剣アク・モーン"],"28056":["死亡輪迴劍","Akh Morn's Edge","騎竜剣アク・モーン"],"28057":["十億火光劍","Gigaflare's Edge","騎竜剣ギガフレア"],"28058":["十億火光劍","Gigaflare's Edge","騎竜剣ギガフレア"],"28059":["百京火光劍","Exaflare's Edge","騎竜剣エクサフレア"],"28060":["百京火光劍","Exaflare's Edge","騎竜剣エクサフレア"],"28061":["百京火光劍","Exaflare's Edge","騎竜剣エクサフレア"],"28062":["三劍一體","Trinity","トリニティ"],"28063":["三劍一體","Trinity","トリニティ"],"28064":["三劍一體","Trinity","トリニティ"],"28065":["三劍一體","Trinity","トリニティ"],"28114":["十億火光劍","Gigaflare's Edge","騎竜剣ギガフレア"],"28115":["十億火光劍","Gigaflare's Edge","騎竜剣ギガフレア"],"28206":["無盡頓悟劍","Morn Afah's Edge","騎竜剣モーン・アファー"],"28207":["無盡頓悟劍","Morn Afah's Edge","騎竜剣モーン・アファー"],"28208":["無盡頓悟劍","Morn Afah's Edge","騎竜剣モーン・アファー"],"28209":["無盡頓悟劍","Morn Afah's Edge","騎竜剣モーン・アファー"],"28590":["蒼天火刑","Heavens' Stake","ヘヴンステイク"],"28591":["蒼天火刑","Heavens' Stake","ヘヴンステイク"],"28592":["蒼天火刑","Heavens' Stake","ヘヴンステイク"],"28650":["信仰","Conviction","コンヴィクション"],"28651":["信仰","Conviction","コンヴィクション"],"28903":["空降","Touchdown","タッチダウン"],"29156":["衝擊波","Shockwave","衝撃波"],"29346":["穿天","Skyward Leap","スカイワードリープ"],"29452":["死亡輪迴劍","Akh Morn's Edge","騎竜剣アク・モーン"],"29453":["死亡輪迴劍","Akh Morn's Edge","騎竜剣アク・モーン"],"29454":["死亡輪迴劍","Akh Morn's Edge","騎竜剣アク・モーン"],"29455":["無盡頓悟劍","Morn Afah's Edge","騎竜剣モーン・アファー"],"29456":["無盡頓悟劍","Morn Afah's Edge","騎竜剣モーン・アファー"],"29457":["無盡頓悟劍","Morn Afah's Edge","騎竜剣モーン・アファー"],"29563":["信仰","Conviction","コンヴィクション"],"29564":["信仰","Conviction","コンヴィクション"],"29739":["復仇之炎","Spreading Flames","復讐の炎"],"29740":["同歸於盡之炎","Entangled Flames","道連れの炎"],"29741":["同歸於盡之大火焰","Entangled Pyre","道連れの爆炎"],"29750":["絕命怒嚎","Revenge of the Horde","最期の咆哮"],"29751":["暴雪","Blizzard","ブリザド"],"29752":["異史終結","Alternative End","アルティメットエンド・オルタナ"]}
 const terms=new Map(Object.values(table).map(row=>[row[0],row]))
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 const match=new RegExp(Array.from(terms.keys()).sort((a,b)=>b.length-a.length).map(escape).join('|'),'gu')
 const choices=['zh','en','ja'],storageKey='dragonsong-action-language'
 const originals=new WeakMap(),controls=document.querySelector('[data-skill-switch]')
 if(!controls)return
 const labels=['title','aria-label']
 const protectedSelector='[data-victim],#phases,#phaseMenu,#quickPhase,.tabs,h2[id^=p],script,style,noscript,textarea,select,option,defs,[data-skill-switch],.effectStrip,.statusIndex,.effectList,[data-effect],.statusMini,.credit,.statusEntry'
 let chosen=0
 function word(str){
  if(!chosen)return str
  return str.replace(match,(key,i)=>{
   let label=terms.get(key)[chosen]
   if(chosen===1){
    if(/[\u3400-\u9fff\dA-Za-z]/.test(str[i-1]||''))label=' '+label
    if(/[\u3400-\u9fff\dA-Za-z]/.test(str[i+key.length]||''))label+=' '
   }
   return label
  })
 }
 function localize(node,key){
  const txt=key==='text'
  const val=txt?node.data:node.getAttribute(key)
  if(!val)return
  const saved=originals.get(node)||{}
  const record=saved[key]
  const source=record&&record.rendered===val?record.source:val
  const rendered=!txt&&node.id==='mechs'?source:word(source)
  if(rendered===val)return
  saved[key]={source,rendered}
  originals.set(node,saved)
  if(!txt){node.setAttribute(key,rendered);return}
  node.data=rendered
  const tag=node.parentElement
  if(tag?.localName==='text'&&tag.ownerSVGElement){
   // Preserve the footprint of compact cast bars and mechanic labels.
   const n=+tag.getAttribute('font-size')||14
   const units=s=>Array.from(s).reduce((sum,c)=>sum+(c.charCodeAt(0)>255?1:c===' '?.3:.59),0)
   if(chosen&&units(rendered)>units(source)+.65){
    tag.setAttribute('textLength',Math.max(5,units(source)+.8)*n)
    tag.setAttribute('lengthAdjust','spacingAndGlyphs')
   }else{
    tag.removeAttribute('textLength');tag.removeAttribute('lengthAdjust')
   }
  }
 }
 function visit(node){
  if(node.nodeType===3){localize(node,'text');return}
  if(node.nodeType!==1||node.matches(protectedSelector))return
  if(node.hasAttribute('title'))localize(node,'title')
  if(node.hasAttribute('aria-label'))localize(node,'aria-label')
  for(const child of node.childNodes)visit(child)
 }
 function reposition(){
  const nav=document.getElementById('mechs'),active=nav?.querySelector('.active')
  if(nav&&active&&(active.offsetLeft<nav.offsetLeft+nav.scrollLeft||active.offsetLeft+active.offsetWidth>nav.offsetLeft+nav.scrollLeft+nav.clientWidth))nav.scrollLeft=active.offsetLeft-nav.offsetLeft-4
 }
 const watch=new MutationObserver(changes=>{
  let nav=false
  for(const change of changes){
   const parent=change.target.nodeType===3?change.target.parentElement:change.target
   if(!parent?.isConnected||parent.closest(protectedSelector))continue
   if(change.type==='attributes')localize(parent,change.attributeName)
   else if(change.type==='characterData')localize(change.target,'text')
   else{
    for(const node of change.addedNodes){
     if(!node.isConnected)continue
     if(parent.id==='mechs')nav=true
     // Ignore paths, images, gradients and player-only groups on animation frames.
     if(node.nodeType===1&&node.namespaceURI==='http://www.w3.org/2000/svg'&&!/[\u3400-\u9fff]/.test(node.textContent))continue
     visit(node)
    }
   }
  }
  if(nav)reposition()
 })
 function setLanguage(code,persist){
  const next=choices.indexOf(code)
  if(next<0)return
  watch.disconnect()
  chosen=next
  document.documentElement.dataset.skills=code
  controls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.skills===code)))
  visit(document.body)
  if(chosen)watch.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:labels})
  reposition()
  if(persist)try{localStorage.setItem(storageKey,code)}catch{}
 }
 controls.addEventListener('click',event=>{
  const button=event.target.closest('button')
  if(button)setLanguage(button.dataset.skills,true)
 })
 window.addEventListener('storage',e=>{if(e.key===storageKey)setLanguage(e.newValue||'zh',false)})
 let initial='zh'
 try{initial=localStorage.getItem(storageKey)||'zh'}catch{}
 setLanguage(choices.includes(initial)?initial:'zh',false)
})()
