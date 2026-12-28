// FFXIV Action.csv rows. Keys are game action IDs; array order is zh-Hant, en, ja.
// Only names of actions are localized. Instructions, nicknames and status labels remain Chinese.
(()=>{
 const table={"30":["神聖領域","Hallowed Ground","インビンシブル"],"43":["死鬥","Holmgang","ホルムギャング"],"3638":["行屍走肉","Living Dead","リビングデッド"],"7531":["鐵壁","Rampart","ランパート"],"7533":["挑釁","Provoke","挑発"],"7537":["退避","Shirk","シャーク"],"16148":["星雲","Nebula","ネビュラ"],"16152":["超火流星","Superbolide","ボーライド"],"31480":["原子射線","Atomic Ray","アトミックレイ"],"31489":["太陽射線","Solar Ray","ソーラレイ"],"31490":["太陽射線","Solar Ray","ソーラレイ"],"31491":["循環程序","Program Loop","サークルプログラム"],"31492":["清除記憶污染S","Storage Violation","記憶汚染除去S"],"31493":["清除記憶污染S","Storage Violation","記憶汚染除去S"],"31494":["引爆記憶污染","Storage Violation Obliteration","記憶汚染爆発"],"31495":["衝擊波","Blaster","ブラスター"],"31496":["衝擊波","Blaster","ブラスター"],"31497":["衝擊波","Blaster","ブラスター"],"31498":["衝擊波","Blaster","ブラスター"],"31499":["全能之主","Pantokrator","パントクラトル"],"31500":["導彈命中P","Ballistic Impact","ミサイル着弾P"],"31501":["火炎放射","Flame Thrower","火炎放射"],"31502":["跟蹤導彈P","Guided Missile Kyrios","誘導ミサイルP"],"31503":["大功率波動炮P","Condensed Wave Cannon Kyrios","高出力波動砲P"],"31504":["擴散波動炮P","Diffuse Wave Cannon Kyrios","拡散波動砲P"],"31505":["波動炮P","Wave Cannon Kyrios","波動砲P"],"31515":["變形F","Subject Simulation F","トランスフォームF"],"31516":["變形M","Subject Simulation M","トランスフォームM"],"31521":["光學射線F","Optical Laser","オプチカルレーザーF"],"31522":["宇宙記憶","Cosmo Memory","コスモメモリー"],"31523":["宇宙記憶","Cosmo Memory","コスモメモリー"],"31524":["宇宙記憶","Cosmo Memory","コスモメモリー"],"31525":["盾連擊G","Beyond Strength","シールドコンボG"],"31526":["劍擊","Efficient Bladework","ソードアクション"],"31527":["盾連擊S","Beyond Defense","シールドコンボS"],"31528":["盾連擊S","Beyond Defense","シールドコンボS"],"31529":["能量投射","Pile Pitch","パイルピッチ"],"31530":["劍連擊B","Superliminal Steel","ブレードコンボB"],"31531":["劍連擊B","Superliminal Steel","ブレードコンボB"],"31532":["劍連擊B","Superliminal Steel","ブレードコンボB"],"31533":["歐米茄冰封","Optimized Blizzard III","ブリザガ・オメガ"],"31534":["能量放出","Discharger","ディスチャージャー"],"31535":["歐米茄烈炎","Optimized Fire III","ファイラ・オメガ"],"31536":["聚光燈","Spotlight","スポットライト"],"31537":["歐米茄隕石流星","Optimized Meteor","メテオ・オメガ"],"31538":["歐米茄隕石流星","Optimized Meteor","メテオ・オメガ"],"31539":["歐米茄射手天箭","Optimized Sagittarius Arrow","サジタリウスアロー・オメガ"],"31540":["歐米茄刀光劍舞","Optimized Bladedance","ブレードダンス・オメガ"],"31541":["歐米茄刀光劍舞","Optimized Bladedance","ブレードダンス・オメガ"],"31542":["歐米茄刀光劍舞","Optimized Bladedance","ブレードダンス・オメガ"],"31543":["歐米茄刀光劍舞","Optimized Bladedance","ブレードダンス・オメガ"],"31544":["協作程序LB","Limitless Synergy","連携プログラムLB"],"31545":["協作程序LB","Limitless Synergy","連携プログラムLB"],"31550":["協作程序PT","Party Synergy","連携プログラムPT"],"31551":["協作程序PT","Party Synergy","連携プログラムPT"],"31552":["防禦程序","Firewall","ガードプログラム"],"31553":["防禦程序","Firewall","ガードプログラム"],"31556":["歐米茄武裝戍衛","Optimized Passage of Arms","パッセージ・オブ・オメガ"],"31557":["激光驟雨","Laser Shower","レーザーシャワー"],"31560":["離子流出","Ion Efflux","イオンエフラクス"],"31566":["巨能爆散","Colossal Blow","コロッサスブロー"],"31567":["速射式波動炮","Wave Repeater","速射式波動砲"],"31568":["速射式波動炮","Wave Repeater","速射式波動砲"],"31569":["速射式波動炮","Wave Repeater","速射式波動砲"],"31570":["速射式波動炮","Wave Repeater","速射式波動砲"],"31571":["狙擊式波動炮","Sniper Cannon","狙撃式波動砲"],"31572":["狙擊式大功率波動炮","High-powered Sniper Cannon","狙撃式高出力波動砲"],"31573":["你好，世界","Hello, World","ハロー・ワールド"],"31574":["嚴重錯誤：同步","Critical Synchronization Bug","クリティカルバグ：シェア"],"31575":["嚴重錯誤：上溢","Critical Overflow Bug","クリティカルバグ：サークル"],"31576":["潛在錯誤：同步","Latent Synchronization Defect","レイテントバグ：シェア"],"31577":["潛在錯誤","Latent Defect","レイテントバグ"],"31578":["嚴重錯誤：下溢","Critical Underflow Bug","クリティカルバグ：デグレード"],"31579":["嚴重錯誤：性能","Critical Performance Bug","クリティカルバグ：パフォーマンス"],"31581":["潛在錯誤：下溢","Cascading Latent Defect","レイテントバグ：デグレード"],"31582":["潛在錯誤：性能","Latent Performance Defect","レイテントバグ：パフォーマンス"],"31583":["潛在錯誤：下溢","Cascading Latent Defect","レイテントバグ：デグレード"],"31584":["潛在錯誤：性能","Latent Performance Defect","レイテントバグ：パフォーマンス"],"31585":["潛在錯誤：下溢","Cascading Latent Defect","レイテントバグ：デグレード"],"31586":["潛在錯誤：性能","Latent Performance Defect","レイテントバグ：パフォーマンス"],"31587":["補丁","Patch","エンバグ"],"31588":["嚴重錯誤","Critical Error","クリティカルエラー"],"31595":["探測式波動炮","Oversampled Wave Cannon","検知式波動砲"],"31596":["探測式波動炮","Oversampled Wave Cannon","検知式波動砲"],"31597":["探測式波動炮","Oversampled Wave Cannon","検知式波動砲"],"31599":["潛在錯誤","Latent Defect","レイテントバグ"],"31600":["超能脈衝","Hyper Pulse","ハイパーパルス"],"31601":["超能脈衝","Hyper Pulse","ハイパーパルス"],"31602":["超能脈衝","Hyper Pulse","ハイパーパルス"],"31603":["波動炮","Wave Cannon","波動砲"],"31604":["波動炮","Wave Cannon","波動砲"],"31607":["擴散波動炮","Diffuse Wave Cannon","拡散波動砲"],"31608":["擴散波動炮","Diffuse Wave Cannon","拡散波動砲"],"31609":["擴散波動炮","Diffuse Wave Cannon","拡散波動砲"],"31611":["藍屏","Blue Screen","ブルースクリーン"],"31612":["藍屏","Blue Screen","ブルースクリーン"],"31613":["藍屏","Blue Screen","ブルースクリーン"],"31614":["波動炮","Wave Cannon","波動砲"],"31615":["波動炮","Wave Cannon","波動砲"],"31616":["波動炮","Wave Cannon","波動砲"],"31617":["波動炮","Wave Cannon","波動砲"],"31618":["波動炮","Wave Cannon","波動砲"],"31619":["波動炮","Wave Cannon","波動砲"],"31620":["波動炮","Wave Cannon","波動砲"],"31623":["盲信","Blind Faith","ブラインド・フェイス"],"31624":["代碼：＊能＊（德爾塔）","Run: ****mi* (Delta Version)","コード：＊＊＊ミ＊【デルタ】"],"31625":["你好，近處世界","Hello, Near World","ハロー・ワールド：ニア"],"31626":["你好，近處世界","Hello, Near World","ハロー・ワールド：ニア"],"31627":["你好，世界","Hello, World","ハロー・ワールド"],"31628":["生成外設","Peripheral Synthesis","プリントアウト"],"31631":["背環激光","Rear Lasers","リアレーザー"],"31632":["背環激光","Rear Lasers","リアレーザー"],"31636":["迴旋式波動炮","Swivel Cannon","旋回式波動砲"],"31637":["迴旋式波動炮","Swivel Cannon","旋回式波動砲"],"31638":["探測式波動炮","Oversampled Wave Cannon","検知式波動砲"],"31639":["探測式波動炮","Oversampled Wave Cannon","検知式波動砲"],"31640":["循環程序","Program Loop","サークルプログラム"],"31641":["衝擊波","Blaster","ブラスター"],"31643":["擴散波動炮","Diffuse Wave Cannon","拡散波動砲"],"31644":["擴散波動炮","Diffuse Wave Cannon","拡散波動砲"],"31648":["代碼：＊能＊","Run: ****mi*","コード：＊＊＊ミ＊"],"31649":["宇宙記憶","Cosmo Memory","コスモメモリー"],"31650":["宇宙天箭","Cosmo Arrow","コスモアロー"],"31651":["宇宙天箭","Cosmo Arrow","コスモアロー"],"31652":["宇宙天箭","Cosmo Arrow","コスモアロー"],"31654":["宇宙龍炎","Cosmo Dive","コスモダイブ"],"31655":["宇宙龍炎","Cosmo Dive","コスモダイブ"],"31656":["宇宙龍炎","Cosmo Dive","コスモダイブ"],"31657":["波動炮","Wave Cannon","波動砲"],"31658":["波動炮","Wave Cannon","波動砲"],"31659":["波動炮","Wave Cannon","波動砲"],"31660":["波動炮：限制解除","Unlimited Wave Cannon","波動砲：リミッターカット"],"31661":["波動炮","Wave Cannon","波動砲"],"31662":["波動炮","Wave Cannon","波動砲"],"31663":["波動炮","Wave Cannon","波動砲"],"31664":["宇宙流星","Cosmo Meteor","コスモメテオ"],"31665":["宇宙流星","Cosmo Meteor","コスモメテオ"],"31666":["宇宙流星","Cosmo Meteor","コスモメテオ"],"31667":["宇宙流星","Cosmo Meteor","コスモメテオ"],"31668":["宇宙流星","Cosmo Meteor","コスモメテオ"],"31669":["宇宙流星","Cosmo Meteor","コスモメテオ"],"31670":["魔數","Magic Number","マジックナンバー"],"32362":["太陽射線","Solar Ray","ソーラレイ"],"32363":["太陽射線","Solar Ray","ソーラレイ"],"32368":["火炎放射","Flame Thrower","火炎放射"],"32369":["合成盾","Synthetic Shield","シールドオプション"],"32373":["衝擊波","Blaster","ブラスター"],"32374":["衝擊波","Blaster","ブラスター"],"32505":["補丁","Patch","エンバグ"],"32534":["波動炮","Wave Cannon","波動砲"],"32559":["變形F","Subject Simulation F","トランスフォームF"],"32626":["盲信","Blind Faith","ブラインド・フェイス"],"32627":["盲信","Blind Faith","ブラインド・フェイス"],"32629":["歐米茄刀光劍舞","Optimized Bladedance","ブレードダンス・オメガ"],"32630":["手臂歸檔","Archive Peripheral","アーカイブアーム"],"32699":["宇宙流星","Cosmo Meteor","コスモメテオ"],"32788":["代碼：＊能＊（西格瑪）","Run: ****mi* (Sigma Version)","コード：＊＊＊ミ＊【シグマ】"],"32789":["代碼：＊能＊（歐米茄）","Run: ****mi* (Omega Version)","コード：＊＊＊ミ＊【オメガ】"],"33040":["你好，遠處世界","Hello, Distant World","ハロー・ワールド：ファー"],"33041":["你好，遠處世界","Hello, Distant World","ハロー・ワールド：ファー"],"33196":["太陽射線","Solar Ray","ソーラレイ"],"33197":["太陽射線","Solar Ray","ソーラレイ"]}
 const terms=new Map(Object.values(table).map(row=>[row[0],row]))
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 const match=new RegExp(Array.from(terms.keys()).sort((a,b)=>b.length-a.length).map(escape).join('|'),'gu')
 const choices=['zh','en','ja'],storageKey='top-action-language'
 const originals=new WeakMap(),controls=document.querySelector('[data-skill-switch]')
 if(!controls)return
 const labels=['title','aria-label']
 const protectedSelector='[data-victim],#phases,#phaseMenu,#quickPhase,.tabs,h2[id^=p],script,style,noscript,textarea,select,option,defs,[data-skill-switch],.effectStrip,.statusIndex,.effectList,[data-effect],.statusMini,.credit,.statusEntry'
 const download=document.querySelector('a.download')
 const files=download?[download.getAttribute('href'),download.download]:null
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
 function updateEdition(){
  if(!download)return
  if(document.body.classList.contains('foldCommon')){
   download.removeAttribute('href')
   download.setAttribute('role','button')
   download.tabIndex=0
   return
  }
  download.removeAttribute('role')
  download.removeAttribute('tabindex')
  const suffix=(chosen?'-'+choices[chosen]:'')+'.jpg'
  download.setAttribute('href',files[0].replace(/\.jpg$/,suffix))
  download.download=files[1].replace(/\.jpg$/,suffix)
 }
 document.addEventListener('editionchange',updateEdition)
 function setLanguage(code,persist){
  const next=choices.indexOf(code)
  if(next<0)return
  watch.disconnect()
  chosen=next
  document.documentElement.dataset.skills=code
  controls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.skills===code)))
  updateEdition()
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
