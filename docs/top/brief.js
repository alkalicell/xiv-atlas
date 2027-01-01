// The rows beside the map. Who goes first and where to stand, nothing else.
// Each row is [steps, label, text]. A row without steps always applies. Those with [n]
// are listed as things to do, null and rule(n) as rules: who stands where, who goes
// first. Text is shared, listed per guide, or worked out from the guide and the pattern.
// said() takes the words of a step as they are in guide.js.
const said=(id,n)=>data.find(it=>it.id===id).steps[n][1]
// 「處理步驟」 lists every step of guide.js with its title and text. stepWords says a
// step in other words: {mechanic:{step:text}}, one text, one for each guide, or a
// function. '' leaves the title alone. A mechanic in ownSteps lists its [n] rows instead.
const stepWords={
 party:{2:(k,v,text)=>text+'<br>本圖為 '+weaponTypes[weapon]+'。'+weaponAdvice[weapon]},
 limit:{
  0:(k,v,text)=>text+'<br>本圖由 '+roles[maleTank()]+' 負責 M。',
  2:(k,v,text)=>text+'<br>本圖'+bowNote(k,v)
 },
 // The cross has rows of its own.
 tv:{
  0:(k,v,text)=>crossTV(k)?'':text,
  1:(k,v,text)=>crossTV(k)?'':text,
  2:(k,v,text)=>crossTV(k)?'':'1 照'+(fixedTV(k)&&v?'無點名':'小電視')+' 2、3。2 照北，3 照南。<br>'+text},
 ray:{0:()=>solarBrief('ray')+'<br>其他人集中在王背後。'},
 dworld:{4:(k,v,text)=>text+'<br>'+solarBrief('dworld')},
 sworld:{4:(k,v,text)=>text+'<br>'+solarBrief('sworld')},
 olast:{2:(k,v,text)=>text+'<br>'+solarBrief('olast')},
 arrow:{1:(k,v,text)=>arrowPath(k,v)+'<br>'+text},
 exa:{3:(k,v,text)=>text+'<br>'+gunAdvice('exa')},
 agun:{
  0:(k,v,text)=>text+'<br>'+arrowPath(k,v),
  3:(k,v,text)=>(k===2?'往東 B 王圈內。':'往南 C。')+text+'<br>'+gunAdvice('agun')}
}
// The first three rounds of Hello, World are the same three steps.
const ownSteps=new Set(['hw'])
const seats='西列北到南 MT、D3、H1、D1。東列 ST、D4、H2、D2。'
const seatSwap='兩標同側，較南的點名者和對面的 D1 或 D2 互換。分居兩側不換。'
const autoSpots='MT 北側，ST 退到 2 號標點稍外側，六人西南內側。'
const arrowPath=(k,v)=>v?'出 → 等 → 進 → 出 → 進':'進 → 等 → 出 → 等 → 出 → 進'
const awayFromTV=v=>v?'東':'西'
const solarBrief=id=>{
 const {first,second,skill,swap}=solarRound(id),a=roles[first],b=roles[second]
 return swap?a+' 接第一擊，'+b+' 讀條中挑釁接第二擊。兩人分開站。':a+' 到正北用'+skill+'連吃兩擊，'+roles[1-first]+' 跟人群站王背後。'
}
// The plan of both phases. Each line plays its moment unless it is a preview.
// The entity keeps the arrow: in the rows beside the map → turns into >.
const axisRows=jobs=>'<span class="invulnAxis">'+invulnPlan(jobs).map(({p,n,when,who,job,skill})=>{
 const cells='<b>P'+p+' '+when+'</b><span>'+who.replace('→','&rarr;')+(job?' '+job:'')+'</span><strong'+(skill?'':' class="swap"')+'>'+(skill||'換坦')+'</strong>'
 return '<button type="button" data-axis="'+p+n+'">'+cells+'</button>'
}).join('')+'</span>'
const brief={
 pull:[],
 loop:[
  [null,'優先級',priority],
  [null,'找位置','從北順時針數，塔和空位分開數。<br>高順位第一個，低順位第二個。']],
 panto:[
  [null,'優先級',priority],
  [rule(0),'分組',['南北全被火蓋住：高順位東，低順位西。','高順位北，低順位南。A、C 全被蓋住才改高西低東。','高順位從西北、低順位從東南起，順時針找第一個安全區。']]],
 kyrios:[
  [null,'坦克','MT、ST 重疊站。'],
  [null,'西經南到東',['D3、D1、H1、H2、D2、D4','D3、H1、D1、D2、H2、D4','H1、D1、D3、D4、D2、H2']]],
 fire:[
  [rule(0,1),'分工',firewallNote],
  [rule(0,1),'M 的四人',()=>firewallTeams()[0].map(i=>roles[i]).join('、')],
  [rule(0,1),'F 的四人',()=>firewallTeams()[1].map(i=>roles[i]).join('、')],
  [rule(0),'站位','雙坦在各自王的北側，其餘三人在南側。']],
 party:[
  [rule(0),'排隊',(k)=>k===1?'面向 A，從左到右<br>'+priority:'左列 H1 → MT → D1 → D3<br>右列 H2 → ST → D2 → D4'],
  [rule(1),'第一次分組',['同列有同圖形，靠下的人換邊。','同圖形兩人比，順位高去左組，低去右組。','同列有同圖形，靠下的人換邊。']],
  [rule(3,4),'大眼為北',(k,v)=>'由近到遠<br>左列 ○ × △ □<br>右列 '+(v?'○ × △ □':k===2?'□ × △ ○':'□ △ × ○')],
  [rule(3,4),'距離',(k,v)=>v?'同圖兩人相距 20～26。':'頭尾兩排貼近眼砲兩側，中間兩排往場邊拉。']],
 knock:[
  [rule(0),'第二次換組','兩標同側，離眼較遠的點名者和同圖搭檔互換。分居兩側不換。'],
  [rule(1,2),'方向',(k,v)=>'面向三個 M 的中間那個。左組往左，右組往'+(v?'右':'後')+'。']],
 limit:[
  [rule(1),'兩坦截線',(k,v)=>(v?'MT 西北，ST 東南，':k===0?'MT 西南，ST 東北，':'MT 東北，ST 西南，')+(k===1?'都拉到正南北。':'取線後順時針轉到場邊。')]],
 arms:[
  [rule(0),'優先級',[priority+'<br>只和同類的人比。','不排隊，原地自標。紫圈攻擊 1～4，白圈鎖鏈，無點名禁止。',priority+'<br>只和同類的人比。']],
  [rule(0,3),'紫圈','1 到 4 依序站西、西南、東南、東，單吃。'],
  [rule(0,3),'白圈＋無標','第 1 組西北，第 2 組東北，兩人分攤。']],
 hw:[
  [rule(0),'八方',['H2 東，ST 南','ST 東，H2 南','H2 東，ST 南'].map(x=>'MT 北，H1 西，'+x+'。<br>D3 西北，D4 東北，D2 東南，D1 西南。')],
  [rule(1,4,7),'大圈塔主','同色塔外緣'],
  [rule(1,4,7),'分攤塔主','另一色塔，靠兩塔之間'],
  [rule(1,4,7),'紅綠線','塔外，一人吃一個大圈'],
  [rule(1,4,7),'藍線','兩塔之間，一人吃一個分攤'],
  [[0],'散開',said('hw',0)],
  [[1,4,7],'踩塔',said('hw',1)],
  [[4],'第 2 輪',said('hw',4)],
  [[2,5,8],'接毒',said('hw',2)],
  [[3,6,9],'合近線',said('hw',3)],
  [[10],'第 4 輪',said('hw',10)],
  [[11],'嚴重錯誤',said('hw',11)]],
 tv:[
  [rule(0),'優先級',k=>tvProfile(k,0).order.map(i=>roles[i]).join(' → ')],
  [rule(1),'小電視',(k,v)=>fixedTV(k)?'1 在'+awayFromTV(v)+'側偏北，靠近斜角場標。2、3 在西側 D 點上下。':'都在'+awayFromTV(v)+'側，由北到南 1、2、3。'+(k===0?'1 在斜角場標正內側，2、3 在打得到王的距離。':'')],
  [rule(1),'無點名 2、3',(k,v)=>fixedTV(k)?'東側，2 在王圈內側，3 貼場邊。':k===2?awayFromTV(!v)+'側，2 近場心，3 靠近 '+(v?'D':'B')+'。':awayFromTV(!v)+'側，一內一外。'],
  [rule(1),'無點名 1、4、5',(k,v)=>k===1?'略偏'+awayFromTV(v)+'側。1 在 A 場標下緣，4 在王圈內側，5 貼場邊。':'南北軸上，略偏'+awayFromTV(v)+'側。'+(k===0?'1、5 貼場邊。':'')]],
 blue:[
  [rule(0,3),'站位',seats],
  [rule(1,2),'換位',seatSwap]],
 rings:[
  [rule(0,2),'站位',seats],
  [rule(0,2),'換位',seatSwap]],
 ray:[],
 delta:[
  [rule(0),'藍線',['蟲側，內組拉長、外組站短。','光頭側，外組近正點站短，內組在斜點內側拉長。','蟲側，外組拉長、內組站短。']],
  [rule(0),'紅綠線',['光頭側，兩對平行拉開。','蟲側兩個斜點，排兩列拉開。','光頭側，兩對都拉開。']],
  [rule(0),'面向','北側面南，南側面北，拳頭落在外側。']],
 dworld:[
  [rule(2,3),'接近世界',['無世界的藍線兩人，在 C 點兩側一前一後。','先斷的兩人，在場邊。','先斷的兩人。危險側留斜標，安全側去場邊。']],
  [rule(2,3),'接遠世界','留到最後的那對紅綠線。'],
  [rule(2,3),'不接的人',['先斷的兩人，留在一起。','無世界的藍線，疊在蟲對面的數字標外。','無世界的藍線，在另一側場邊重合。']]],
 sigma:[
  [rule(0),'排隊',['手臂為南。在 M 面前排兩列<br>由上往下 ○ × △ □','手臂為南。北半場排兩橫排<br>由左往右 ○ × △ □','手臂為南。兩臂之間排兩列<br>由上往下 ○ × △ □']],
  [rule(1,2),'雙標',['上對左北右南，下對左西右東。','左組上北下南，右組上西下東。','上對左北右南，下對左西右東。']],
  [rule(2,3),'單標　無標者',['第一對東北，第二對西北。','左組西北，右組東北。','第一對西北，第二對東北。']],
  [rule(2,3),'單標　有標者','搭檔的對角。']],
 stower:[
  [rule(0,1),'找塔',k=>k===2?'去原地標對應的塔，不另外轉。':'從原地標順時針移 22.5°，去左右最近的塔，跳過同方向那座。一樣近選雙人塔。'],
  [rule(1),'塔位',(k,v)=>'塔尖為北，左上起順時針<br>'+towerLists(!!v)[k]]],
 sworld:[
  [rule(2),'兩個世界',['近世界南內。遠世界逆轉時東內，順轉時西內。','都站第三環。','近世界順轉站西內，逆轉站東內。']]],
 omega:[
  [rule(0,1),'盾＋刀腳',k=>'M 側近'+(k===1?'（M1）':'')],
  [rule(0,1),'劍＋刀腳',k=>'F 側近'+(k===1?'（F1）':'')],
  [rule(0,1),'盾＋杖',k=>'M 側中距離'+(k===1?'（M3）':'')],
  [rule(0,1),'劍＋杖',k=>'M 側遠'+(k===1?'（M7）':'')]],
 oworld:[
  [rule(1),'兩個世界',['電視側為北，遠世界東內，近世界南內偏東。','面向電視，遠世界左內，近世界後內偏右。','近世界在電視對側內圈，遠世界南內。禁止 1、2 稍偏電視對側。']]],
 olast:[
  [rule(1),'兩個世界',['蟲為北，遠世界右內，近世界後內偏右。','蟲為北，遠世界左內，近世界後內偏右。','蟲為北，遠世界右內，近世界後內偏左。線炸後遠世界微調到正右。']]],
 memory:[
  [rule(0),'站位','MT 到 A 側，ST 在 2 號標點稍外側，六人西南內圈。'],
  [rule(0),'TLB3',['ST 施放。','雙坦事先議定。','戰士 → 騎士 → 暗黑騎士 → 絕槍戰士']]],
 arrow:[
  [rule(0),'起手','MT 西北，ST 東南，六人西南 3 號附近。']],
 exa:[
  [rule(2),'北起順時針',['MT、D4、H2、D2、ST、D1、H1、D3','MT、D4、ST、D2、H2、D1、H1、D3','D3、D4、H2、D2、ST、D1、H1、MT']]],
 agun:[
  [rule(0),'數字場標',['1 號 H2、D4，2 號 ST、D2<br>3 號 H1、D1，4 號 MT、D3','1 號 ST、D4，2 號 H2、D2<br>3 號 H1、D1，4 號 MT、D3','1 號 H2、D4，2 號 ST、D2<br>3 號 H1、D1，4 號 MT、D3']],
  [rule(1,2),'北起順時針',['MT、D4、H2、D2、ST、D1、H1、D3','MT、D4、ST、D2、H2、D1、H1、D3','D3、D4、H2、D2、ST、D1、H1、MT']]],
 dive:[
  [rule(1),'雙坦','面向王，MT 左前、ST 右前，站內圈。'],
  [rule(1),'六人','目標圈外集合分攤。']],
 meteor:[
  [rule(0,1),'北起順時針',['D3、D4、H2、D2、ST、D1、H1、MT','D3、D4、ST、D2、H2、D1、H1、MT','D3、D4、H2、D2、ST、D1、H1、MT']],
  [rule(1),'場中補師','圖例 H2，刷盾抬血<br>占星術士＞賢者＞學者＞白魔法師']],
 magic:[
  [null,'LB3 順序',['MT → H1 → ST → H2','雙坦預排，補師 H1 → H2。暗黑騎士採復活打法時先開。','暗黑騎士優先，其次 MT → ST。補師 H1 → H2。']]]
}
// The cross replaces the queue and its numbers.
const tvCrossRows=[
 [rule(0),'起手站位','坦補　北 H1、MT，東 ST、H2<br>輸出　西 D3、D1，南 D2、D4'],
 [rule(0),'換位','坦補、輸出各看四人，換成橫軸兩台、直軸一台。<br>1 台　在直軸就和搭檔換到橫軸。<br>2 台　同軸就 MT 和 ST、D1 和 D2 換。<br>3 台　直軸有兩台時，無點名那對換。'],
 [[1],'直軸',(k,v)=>'偏'+awayFromTV(v)+'側。小電視那位再多走一步。'],
 [[1],'橫軸','無點名不動。小電視往自己要照的方向走一步。'],
 [[2],'小電視照向',(k,v)=>'直軸照'+awayFromTV(v)+'。橫軸西側照北、東側照南，同側兩台時內側照反向。']]
const briefText=(value,k,v)=>typeof value==='function'?value(k,v):Array.isArray(value)?value[k]:value
