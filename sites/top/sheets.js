// The sheets only show where to stand. Without swings no picture draws an auto-attack.
for(const id in normalSwings)normalSwings[id]=[]
// They also keep to the basic route, without the two Sprint variants.
pantoRuns=false
// Lily's monitors come in three versions on one page. A menu on the picture
// shows one of them; the stylesheet hides the others.
const monitorWays=Object.keys(jpMonitorWays)
const wayTag=way=>way?' data-monitor-way="'+way+'"':''
const wayMenu='<select class="wayMenu" data-monitor-menu aria-label="日野主流的電視打法">'+monitorWays.map(way=>'<option value="'+way+'">'+jpMonitorWays[way]+'</option>').join('')+'</select>'
const wayQuery=way=>way&&way!=='tdh'?'&priority='+way:''
function build(k){
 let way=''
 jobPair=defaultJobs.slice()
 const lily=k===0,title=guides[k],key=guideFiles[k]
 const blocks=[]
 let part=0,defs='',ix=0
 const sideBit=1<<tvProfile(k,0).marked[1]
 const tvExample=w=>w===1?tvDefault|sideBit:tvDefault&~sideBit
 const path=(id,s,v=0,w=0,f=.67)=>'./#m='+id+'&g='+k+wayQuery(way)+'&v='+v+'&step='+(s+1)+'&at='+f+(id==='sworld'&&w?'&legs=cross':id==='tv'&&w===3?'&marked=457':id==='tv'&&w?'&shoulders='+tvExample(w)+'&screen=2':w==='swap'?'':'&weapon='+w)
 const phase=p=>{
  if(part===p)return
  part=p
  makeField(p)
  defs+=prefix(stub['#defs'].innerHTML+'<g id="floor">'+stub['#floor'].innerHTML+'</g>'+(p===5?[1,3].map(turn=>'<g id="floorTurn'+turn+'">'+turnedFloor(turn)+'</g>').join(''):''),'p'+p)
 }
 const capture=(id,s,v,f,w)=>{
  sigmaCross=id==='sworld'?w:0
  weapon=id==='tv'||w==='swap'?0:w
  jpMonitorOrder=way||'tdh'
  // Example 3 has both west monitors on one side.
  const paired=id==='tv'&&w===3
  tvOwners=paired?[4,5,7]:[0,2,4]
  tvLeft=id==='tv'&&w&&!paired?tvExample(w):tvDefault
  // Warrior and Dark Knight swap on the first Solar Ray.
  const pair=jobPair
  if(w==='swap')jobPair=[0,2]
  const pic=scenePose(id,s,k,v,f)
  jobPair=pair
  if(id==='tv'&&w&&!paired)pic.onlyScreen=2
  return id==='oworld'?monitorUp(pic):pic
 }
 const row=(id,frames,lines,heading,common=false)=>{
  const item=data.find(a=>a.id===id)
  phase(item.p)
  ix++
  const name=(heading||item.title)+(common?' ・ 共通':'')
  blocks.push({p:item.p,id,name,ix,way,lines,hasSigns:frames[0][1]===0&&!!p5Assignments[id],frames:frames.map(([cap,s,v=0,f=.67,w=0])=>{
   const pic=capture(id,s,v,f,w)
   const svg=prefix(floorFor(pic.turn)+bareGun(stillLayers(pic,f)),'p'+part)
   return {cap,url:path(id,s,v,w,f),svg}
  })})
 }
 const order='H1、MT、ST、D1、D2、D3、D4、H2'
 // Use encounter seconds for handovers and brief damage windows. The link
 // and the still then refer to the same pose even when a step is retimed.
 const still34=(id,caption,sec,v=0,w=0)=>{
  const at=timeMap(id,sec,true),step=Math.floor(at)
  return [caption,step,v,at-step,w]
 }
 // One block per mechanic: where to stand, which way to line up, who swaps.
 // The pages explain the mechanics. See sheet-style: four short lines at most.
 row('loop',[['1 號踩塔，3 號拉線',0]],[
  '北起順時針找塔和空位，高順位拿第一個。','踩塔　1 → 2 → 3 → 4','接線　3 → 4 → 1 → 2'],'循環程式',true)
 const highSide=lily?'東 B':'西 D',lowSide=lily?'西 D':'東 B'
 row('panto',[['A、C 沒有全蓋・高北低南',0,0,poseAt('panto',0,74.6)],['A、C 全蓋・高'+highSide[0]+'低'+lowSide[0],0,1,poseAt('panto',0,74.6)]],
  k===2?['高順位先看西北，低順位先看東南。','基準被火蓋住，就順時針找下一塊安地。']:['同號比順位，高低各去一邊。',...(k===1?['分攤追火或火追分攤，隊伍自選。']:[])],'全能之主　分邊')
 row('panto',[['第 1 輪',1,0,poseAt('panto',1,81.32)],['第 2 輪',2,0,poseAt('panto',2,87.32)]],[
  '前火單吃飛彈　1 → 2 → 3 → 4','後火三人分攤　3 → 4 → 1 → 2 引光束'],'全能之主　飛彈與光束',true)
 row('kyrios',[['雙坦在北，六人圈內',1,0,poseAt('kyrios',1,108.09)]],[
  '由西經南到東　'+['D3、D1、H1、H2、D2、D4','D3、H1、D1、D2、H2、D4','H1、D1、D3、D4、D2、H2'][k],'雙坦重疊，各自開無敵。'])
 row('fire',[['雙坦北，兩補南',0,0,.1],['雙坦分開吃死刑',2,0,.54]],[
  'M 側　MT、H1、D1、D3','F 側　ST、H2、D2、D4','兩坦誰打 M、誰打 F，進場前確認。'],'防禦程式與太陽射線',true)
 const psFar=partyPlan(k,true)
 row('party',[[k===1?'面向 A 橫排':'面向 A 排兩列',0],['第一次分組',1,0,.995]],
  k===1?['由左到右　'+order,'同圖形比一次，左進左組、右進右組。']:
   ['左列由北往南　H1、MT、D1、D3','右列由北往南　H2、ST、D2、D4','同列有同圖形，較南的人換組。'],'協作程式PT　圖形分組')
 row('party',[['盾＋刀腳',2,0,.7,0],['盾＋普通腿',2,0,.7,1],['劍＋刀腳',2,0,.7,3],['劍＋普通腿',2,0,.7,2]],[
  '盾靠近 M，劍遠離 M。','刀腳站 F 正面，普通腿避開十字。'],'協作程式PT　外側 M 配對面 F',true)
 row('party',[['中線',4,1,.08],['遠線',4,0,.08]],[
  '大眼為北，左列 ○ × △ □。','右列　中線同左列，遠線 '+rightSymbols(psFar)+'。','同圖相距　中線 20～26，遠線 35 以上。'],'協作程式PT　散開')
 row('knock',[['中線換組',0,0],['遠線換組',0,1]],[
  '雙標同側，離眼較遠的標記者和同圖搭檔換組。','左右各一標就不換。'],'協作程式PT　換組')
 row('knock',[['中線・左西右南',3,0],['遠線・左西右東',3,1]],[
  '三個 M 排成一列，中間的 M 為北。','左組往西，右組中線往南、遠線往東。'],'協作程式PT　擊退分攤',true)
 row('limit',[['線在東北、西南・接線',1,0,poseAt('limit',1,88.25)],['拉到場邊',1,0,poseAt('limit',1,92.1)],
  ['線在西北、東南・接線',1,1,poseAt('limit',1,88.25)],['拉到場邊',1,1,poseAt('limit',1,92.1)]],[
  k===1?'人群在 A 引弓。':'人群在 C 引弓。',['MT 接西半含 A，ST 接東半含 C。','MT 接北半，ST 接南半。','MT 接北半，ST 接南半。'][k],
  k===1?'都拉到正南北。':'順時針拉到場邊。'],'協作程式LB　引弓與接線')
 row('limit',[['MT 左、ST 右引盾',3,0,.672],['七人分攤',4,0,.68]],[
  '面向持盾的 M 分左右。','中盾的坦繞到外面，另一坦和六人分攤。'],'協作程式LB　引盾與分攤',true)
 const armShot=(caption,sec)=>still34('arms',caption,sec)
 row('arms',k===1?[armShot('原地標完，直接站到頭標的位置',14.2)]:[armShot('橫排，同類各自數順位',9.9),armShot('四人散開，兩組配對',17.8)],
  k===1?['紫圈標攻擊 1～4，由西繞南到東。','白圈標鎖鏈，無點名標禁止。','同號分攤，1 去西北、2 去東北。']:
  ['由左到右　'+order,'紫圈依序去西、西南、東南、東。','白圈和無點名同順位配對，1 西北、2 東北。'],'轉場　分組',false)
 row('arms',[armShot('第一輪・貼邊等第三圈',18.46),armShot('第二輪・等拳頭和第三圈',26.64)],[
  '第一輪　第三圈炸完切進去，第四圈後回場邊。','第二輪　第一批拳頭和第三圈炸完，斜切進去。'],'轉場　兩輪擴散環',true)
 const hwShot=(caption,sec)=>still34('hw',caption,sec)
 const firstHW=hwEvents(0,k),lastHW=hwEvents(3,k)
 row('hw',[hwShot('起手八方',41.35),hwShot('塔組就位，線組出圈',64)],[
  '北起順時針　'+all.slice().sort((a,b)=>turnTV(hwStartAngles(k)[a])-turnTV(hwStartAngles(k)[b])).map(i=>roles[i]).join('、'),
  '大圈走外側，分攤沿王圈，線組走圈內。'],'Hello, World　起手與路線')
 row('hw',[hwShot('紅綠線吃大圈，藍線吃分攤',firstHW.tower+.04),hwShot('藍線穿過分攤接毒',firstHW.remote.hit+.14)],[
  '大圈回最近的斜角場標，分攤不動。','藍線先拉開，再合紅綠線。','任務　大圈 → 藍線 → 分攤 → 紅綠線'],'Hello, World　前 3 輪',true)
 row('hw',[hwShot('大圈單吃，兩組三人分攤',lastHW.tower+.04),hwShot('藍線向兩邊拉斷',lastHW.remote.hit+.11)],[
  '紅綠線先合斷，六人都到分攤側。','分攤後藍線回場中，再左右拉開。'],'Hello, World　第 4 輪',true)
 const tvFrom=ix
 for(way of lily?monitorWays:['']){
 ix=tvFrom
 jpMonitorOrder=way||'tdh'
 const cross=crossTV(k),wayName=way?jpMonitorWays[way]+(cross?'':' 法'):''
 const tvShot=(caption,sec,v=0,w=0)=>still34('tv',(way?wayName+'・':'')+caption,sec,v,w)
 const tvLine=tvProfile(k,0),tvNames=list=>list.map(i=>roles[i]).join(' → ')
 if(cross)row('tv',[tvShot('起手站位與換位',162.8),tvShot('同側兩台・王照東',170.8,0,3)],[
  '坦補站北、東，輸出站西、南，各看四人。','換成橫軸兩台、直軸一台。','1 台在直軸，和搭檔換到橫軸。','2 台同軸，MT 和 ST、D1 和 D2 換。','3 台而直軸兩台，無點名那對換。'],'探測式波動砲　十字式',false)
 else row('tv',[tvShot(k===2?'由北往南排':'場標 4 往 3 排',162.8),tvShot('王照東・看兩組順位',170.05)],[
  tvNames(tvLine.order),'小電視和無點名各自從 1 數。'],lily?'探測式波動砲　'+wayName:'探測式波動砲　排隊',false)
 row('tv',[tvShot('王照東',171.54),tvShot('王照西',171.54,1)],
  cross?['直軸偏向王照的反方向，小電視走最外。','橫軸西側照北、東側照南。','同側兩台，內側照反方向。']:
  k===1?['小電視 2、3 在西側，無點名 2、3 在東側。','小電視 1 在安全側斜角照另一組，2 照北，3 照南。','無點名 1、4、5 略偏安全側。','鏡像式　無點名 2、3 去王照側，其餘去安全側。']:
  ['小電視 1、2、3 在安全側。','無點名 2、3 在王照側，1、4、5 略偏安全側。','小電視 1 照 2、3，2 照北，3 照南。',
   ...(k===2?['無點名 2 靠場心，3 靠 B 或 D。']:[])],
  '探測式波動砲　站位',false)
 }
 way='';jpMonitorOrder='tdh'
 const p4Shot=(caption,sec)=>still34(sec<29?'blue':'rings',caption,sec)
 row('blue',[p4Shot('左列雙標・MT 和 H1',21.9),p4Shot('H1 往右，D2 補左',23.3)],[
  '左列由北往南　MT、D3、H1、D1','右列由北往南　ST、D4、H2、D2','雙標同側，較南的標記者和對面 D1／D2 換。'],'波動砲　站位與換位',true)
 row('rings',[p4Shot('第二輪・第二圈炸完切入',33.75),p4Shot('第三輪・先在外側分攤',47.64)],[
  '第二輪　切進去，第三圈後回外側分攤。','第三輪　先分攤，第二圈炸完再切進去。'],'速射式波動砲　躲環',true)
 // The two ways to take any Solar Ray. The plan above says which one is next.
 row('ray',[['無敵・一人吃兩擊',0,0,poseAt('ray',0,solarHits.ray[0]+.08)],['換坦・兩人各一擊',0,0,poseAt('ray',0,solarHits.ray[0]+.08),'swap']],[
  '無敵　一人到正北，另一坦跟人群在王背後。','換坦　兩坦在北側分開，讀條中挑釁。'],'太陽射線',true)
 const blueLong=k===2?'外':'內',blueShort=k===2?'內':'外'
 row('delta',[[k===1?'蟲側紅綠線・光頭側藍線':'蟲側藍線・光頭側紅綠線',1,0,poseAt('delta',1,53.55)],
  [k===1?'同色換外組':'同色換內組',1,0,poseAt('delta',1,60.7)]],[
  ['眼為北，內外先到先選。','眼為北。','眼為北。'][k],
  '藍線'+blueLong+'組拉長，'+blueShort+'組站短。紅綠線都拉開。',
  '同色拳　'+(k===1?'外':'內')+'組上下互換。'],'Δ　分邊與換拳')
 row('delta',[[blueLong+'藍斷線，往'+blueShort+'組疊拳',2,0,poseAt('delta',2,63.38)],
  [blueShort+'藍斷線，各自引手',3,0,poseAt('delta',3,66.94)]],['藍線內組引盾，其餘六人各引一隻手。'],'Δ　斷藍線與引手')
 row('dworld',[['紅綠線四人吃電視',1,0,.67],[k===2?'內綠先斷':'外綠先斷',2,0,poseAt('dworld',2,86.41)]],[
  '中盾的人單站，另三名藍線分攤。',
  ['外綠斷後不接世界。內綠順時針繞。','外綠安全側守 3 號標，危險側穿到場邊。','內綠危險側守 3 號標，安全側斷後到場邊。'][k],
  ...(k===1?['沒斷的　危險側找蟲，安全側去蟲對面。']:[]),'蟲砲　八人都在斜邊以南。'],'Δ　電視與蟲砲')
 row('dworld',[['遠近世界起點',3,0,.02],['遠近世界・兩次傳遞',3,0,poseAt('dworld',3,89.06)]],[
  '近世界　'+(lily?'H1、H2 位接，兩名沒有世界的藍線。':'先斷的紅綠線接。'),'遠世界　還沒斷的紅綠線接。',
  lily?'先斷的紅綠線不接。':'沒有世界的兩名藍線在 2 號標外重疊。','最後一對在王圈兩側，易傷消失再合斷。'],'Δ　一傳')
 row('sigma',[[['北側 M 前排兩列','北側排兩橫排','兩臂之間排兩列'][k],0,0,poseAt('sigma',0,130.55)],
  [k===1?'出標後比左右':'出標後比上下',1,0,.38]],[
  '手臂為南，'+(k===1?'從左往右':'從北往南')+' ○ × △ □。',
  k===1?'雙標　左組上北下南，右組上西下東。':'雙標　上對左北右南，下對左西右東。',
  '單標　'+['上對無標東北，下對西北。','左組無標西北，右組東北。','上對無標西北，下對東北。'][k],
  '無標者引手，有標搭檔去對角。'],'Σ　圖形與點名')
 row('sigma',[['中線・站地標圈',2,0,.98],['遠線・貼場邊',2,1,.98]],['以 M 為北。'],'Σ　八方')
 row('stower',[['中線・五人以上認塔',1,0,.97],['遠線・認塔',1,1,.97]],[
  ...towerRules[k].split('\n').map(line=>line+'。'),'中線落在塔心，遠線靠塔外緣。'
 ],k===2?'Σ　依地標認塔':'Σ　順時針 22.5° 認塔')
 const run=(cap,sec,cross=0,v=1)=>[cap,1,v,poseAt('sworld',1,sec),cross]
 row('sworld',[['順轉・起跑位',0,1,.93],run('引手落位',179.94)],[
  ['砲反轉時，引手兩人不換邊。','砲反轉時，引手兩人左右互換。','砲反轉時，引手兩人左右互換。'][k]],'Σ　分組與引手')
 row('sworld',[run('刀腳・跟砲進中線',173.71),run('普通腿・斜外等十字',173.71,1)],['刀腳跟在砲後進中線，普通腿等十字消失。'],'Σ　看腿躲尾砲',true)
 row('sworld',[['二傳・遠近世界起點',2,1,.02],['二傳・兩次傳遞',2,1,.79]],[
  ['近世界　無標接','近世界　禁止 1、2 接','近世界　鎖鏈 1、2 接'][k],['遠世界　攻擊 3、4 接','遠世界　攻擊 1、4 接','遠世界　禁止 1、2 接'][k],
  ['引手的攻擊 1、2 不接。','兩個世界站第三環，攻擊 2、3 不接。','引手的攻擊 1、2 不接。'][k]],'Σ　二傳')
 row('omega',[['第一組・盾＋刀腳・A',1,0,.88],['第二組・劍＋杖・B',2,0,.89]],[
  'F 刀腳　盾站 M 側近，劍站 F 側近。','F 持杖　盾站 M 側中，劍站 M 側遠。','避開中央掃射，第二組轉 90°。'],'Ω　M／F 連擊',true)
 row('oworld',[['王電視照東',0,0,.85],['電視命中兩人',1,0,.18]],[
  ['攻擊 1、2 吃電視。','禁止先吃電視，不夠由鎖鏈遞補。','禁止 1、2 吃世界，不吃電視。'][k]],'Ω　電視')
 row('oworld',[['三傳・遠近世界起點',1,0,.02],['三傳・兩次傳遞',1,0,.79]],
  ['遠世界右內，近世界後內偏右。|攻擊 3、4 接遠世界。','遠世界左內，近世界後內偏右。|攻擊 1～4 從左繞後到右。|兩個世界站第三環。','近世界在電視對側，遠世界固定南內。|鎖鏈接近世界，禁止接遠世界。'][k].split('|'),'Ω　三傳')
 row('olast',[['三層者各截一條線',0,0,omegaBlasterMoments(k).at(-3)[0]],['拉到蟲的左右',0,0,omegaBlasterMoments(k).at(-2)[0]]],[
  '三層兩人接線，蟲為北。'],'Ω　接蟲線')
 row('olast',[['四傳・遠近世界起點',1,0,.02],['四傳・兩次傳遞',1,0,.79]],
  ['近世界後內偏右，遠世界右內。','近世界後內偏右，遠世界左內。|兩個世界站第三環。','近世界後內偏左，遠世界右內。|線炸後接線者往內退。'][k].split('|'),'Ω　四傳')
 const at6=still34
 const compass=clockOrders[k].map(i=>roles[i]).join('、')
 const stack=k===2?'東 B 王圈內':'南 C'
 row('memory',[at6('memory','就位・TLB3',65.12)],[
  'MT 到 A 內，ST 到 2 號標外，六人西南內圈。',
  'TLB3　'+['巨集指定 ST','雙坦事先議定','戰 ＞ 騎 ＞ 暗 ＞ 槍'][k]],'宇宙記憶')
 row('arrow',[at6('arrow','天箭起手',81.88),at6('arrow','宇宙龍炎',99.38)],[
  '起手　MT 西北，ST 東南，六人西南。','龍炎　MT 北內，ST 東內，六人留西南。'],'宇宙天箭與宇宙龍炎',true)
 row('exa',[at6('exa','八方散開',135.96),at6('exa','擋槍・'+stack,144.38)],[
  '六圈　首發地火通過後轉彎。','北起順時針　'+compass,'擋槍　'+stack+'，雙坦在前。'],'地火與波動砲')
 row('agun',[at6('agun','數字場標・兩人一組',158.09),at6('agun','展開八方',169.88)],[
  k===2?'D3 往 A，MT 留在 4。其餘坦補走正點。':'坦補走正點，輸出留在數字場標。','擋槍　同第一次。'],'宇宙天箭與波動砲')
 row('dive',[at6('dive','雙坦切入',208.6),at6('dive','六人分攤',212.48)],[
  '第六圈後面向王，MT 左前、ST 右前。','六人留在外側。'],'地火與宇宙龍炎',true)
 row('meteor',[at6('meteor','八方散開',236.78),at6('meteor','補師進場中',243.78)],[
  '北起順時針　'+clockOrders[k].map(i=>roles[k!==2?(i===0?6:i===6?0:i):i]).join('、'),
  '黃圈消失後，'+(k===1?'H2 可以':'一名補師')+'進場中。'],'宇宙流星　八方')
 row('meteor',[at6('meteor','D3 有核爆，五人往南',253.6),at6('meteor','D3 無核爆，五人往北',253.6,1)],[
  'D3 留在北側，三名核爆散開。'],'宇宙流星　核爆與分攤',true)
 row('magic',[at6('magic','全員集合',264.8)],[
  ['MT → H1 → ST → H2','雙坦預排，補師 H1 → H2','坦　暗黑騎士 ＞ MT ＞ ST，補　H1 → H2'][k]],'魔數　LB3 順序')
 web({k,defs,blocks,capture})
}
// Japanese pick-up groups mark the third and fourth relays in more than one way.
function sheetSigns(id,k){
 const html=signGuideHTML(id,k)
 if(k!==0||id!=='oworld'&&id!=='olast')return html
 const label=/<span class="signLabel">.*?<\/span>/
 if(!label.test(html))throw Error('No sign label for '+id)
 return html.replace(label,first=>first+'<span class="signCheck">實際野團標法不一，需先確認</span>')
}
// A second, position-only view uses the comparison frames. It deliberately
// excludes the lesson text, common beats, status strips and timing captions.
function comparisonFrame(g,link,draw,at,label,round){
 const name=guides[g],[id,n]=at
 const ways=id==='tv'&&g===0?monitorWays:['']
 const parts=ways.map(way=>{
  jpMonitorOrder=way||'tdh'
  // The menu itself names the choice, so the caption need not list the others.
  const note=way?positionShots(id)[n][3][g].replace(/，另有.*/,''):at[2]
  const desc=round?sheetSigns(round,g):'<strong'+wayTag(way)+'>'+escape(note).replaceAll('&lt;br&gt;','<br>')+'</strong>'
  return ['<svg'+wayTag(way)+' viewBox="-245 -245 490 490" aria-label="'+label+'" role="img">'+draw(g)+'</svg>',desc]
 })
 jpMonitorOrder='tdh'
 const frame='<a class="toFrame" data-guide="'+g+'" href="'+escape(link(g))+'" aria-label="開啟動畫　'+name+'　'+label+'"><b>'+name+'</b>'+parts.map(p=>p[0]).join('')+parts.map(p=>p[1]).join('')+'</a>'
 return ways.length>1?'<div class="wayFrame">'+frame+wayMenu+'</div>':frame
}
// The sheet drops the later relay cells, so the sign cells carry the relay's name.
const sheetNames={'Σ・旋轉砲引手（F 為北）':'Σ・二傳','Ω・電視分標':'Ω・三傳','Ω・蟲線分標':'Ω・四傳'}
function sheetComparisons(id){
 // Later relays inherit their positions from the preceding assignment, so one
 // cell shows the signs, both jumps and every blast. The Blaster holders of the
 // fourth relay still move after their lines break: use the relay's own moment.
 // Who pairs up for the second arrows is not essential here. The site keeps it.
 if(p6Users.includes(id))return id==='exa'?p6Shared():[]
 const shots=positionShots(id)
 if(!relayStep[id]||id==='dworld')return shots
 const [sign,relay]=shots
 return [[sheetNames[sign[0]],(id==='olast'?relay:sign)[1],...sign.slice(2),true]]
}
const floorFor=turn=>'<use href="#floor'+(turn?'Turn'+turn:'')+'"/>'
function positionsEdition(k){
 const groups={}
 for(let p=1;p<=6;p++){
  const shots=data.filter(it=>it.p===p).flatMap(({id})=>sheetComparisons(id).map(([label,time,v,captions,merged],n)=>{
   const link=g=>{
    const pose=timeMap(id,shotTime(time,g),true),step=Math.floor(pose)
    return './#m='+id+'&g='+g+'&step='+(step+1)+'&v='+v+'&at='+(pose-step)
   }
   const draw=g=>prefix(floorFor(merged&&id==='oworld'&&monitorTurn())+positionDiagram(id,time,g,v,merged),'p'+p)
   // Compare the actual slot assignments. Identical captions share one
   // layout, even when the example players happened to roll different jobs.
   const round=!n&&p5Assignments[id]?id:null
   const peers=captions.map((other,g)=>{
    const keys=shotKeys(id,captions)
    if(keys[g]===keys[k])return ''
    return '<template data-peer="'+g+'">'+comparisonFrame(g,link,draw,[id,n,other],label,round)+'</template>'
   }).join('')
   return {label,n,id,peers,frame:comparisonFrame(k,link,draw,[id,n,captions[k]],label,round)}
  }))
  if(!shots.length){groups[p]='';continue}
  groups[p]='<div class="positionGrid">'+shots.map(({id,n,label,peers,frame})=>{
   const slug='pos-'+id+'-'+n
   return '<section id="'+slug+'" class="positionShot" hidden><h3>'+label+'</h3>'+frame+peers+'</section>'
  }).join('')+'</div>'
 }
 return groups
}
// The invulnerable tank depends on the jobs, which the reader picks on the page.
// The pictures of P6 are the same for every pair, so they leave the name out.
function bareGun(art){return art.replace(/<g data-gun-invuln=.*?<\/g><\/g>/g,'')}
function web({k,defs,blocks,capture}){
 const combos=[0,1,2,3].flatMap(j=>[0,1,2,3].filter(l=>l!==j).map(l=>[j,l]))
 const plans={}
 const ray=blocks.find(o=>o.id==='ray')
 const guns=gunIds.map(id=>blocks.find(o=>o.id===id))
 for(const pair of combos){
  jobPair=pair
  plans[pair.join('')]={omegaTank:roles[solarRound('sworld').second],
   label:invulnPlan().map(r=>[r.skill||'換坦',r.who+(r.job?' '+r.job:''),'P'+r.p+' '+r.when])}
 }
 jobPair=defaultJobs.slice()
 const select=(id,title,labels)=>'<label>'+title+'<select id="'+id+'" aria-label="'+title+'">'+labels.map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('')+'</select></label>'
 const tankControls=`<section class="tankTools"><div class="tankHead"><b>無敵軸 · 三套共通</b></div><div class="selection">${select('mtJob','MT',tankNames)}<button type="button" id="reverseJobs" aria-label="交換 MT 與 ST 職業" title="交換 MT 與 ST 職業">⇄</button>${select('stJob','ST',tankNames)}</div><div class="rayHeading"><span>時機</span><span>處理</span><span>技能或換坦順序</span></div><div id="rayLinks"></div><small>點選組別跳至判定圖。</small></section>`
 const planData=JSON.stringify({plans,rows:[ray,ray,ray,ray,...guns].map(o=>o.id+'-'+o.ix)})


 const src=k===1?'https://www.bilibili.com/opus/800287973844189204':k===0?'https://jp.finalfantasyxiv.com/lodestone/character/34120564/blog/5178791/':'https://ffxiv.tuufless.com/elemental/top/'

 // One reusable image for each legal quadrant, weapon and cannon axis.
 // The two rounds are selected independently on the page.
 const times={},omegaTemplates={},omegaFrame=blocks.find(b=>b.id==='omega')
 function omegaPic(id,f){
  const u=new URLSearchParams(f.url.split('#')[1])
  const s=+u.get('step')-1,at=+u.get('at')
  const pic=capture(id,s,+u.get('v'),at,0)
  let art=stillLayers(pic,at)
  if(id==='omega'&&s===1){
   art=art.replace(omegaClones(omegaActive().rounds[1],false),'')
  }
  return prefix(floorFor(pic.turn)+art,'p5')
 }
 for(let m=0;m<4;m++)for(let w=0;w<4;w++)for(let axis=0;axis<2;axis++){
  for(let n=0;n<2;n++){
   omegaCode=n?[(m+3)%4,0,0,w,1-axis,0,0].join(''):[m,0,w,0,axis,0,0].join('')
   // Different enmity owners need different flash positions and stacking order.
   for(jobPair of (n?[defaultJobs,defaultJobs.slice().reverse()]:[defaultJobs])){
    const tank=n?roles[solarRound('sworld').second]:''
    omegaTemplates['r'+[n,m,w,axis].join('')+tank]=omegaPic('omega',omegaFrame.frames[n])
   }
   jobPair=defaultJobs.slice()
  }
 }
 const worldBlocks=blocks.filter(({id,frames})=>id==='oworld'||id==='olast'&&+new URLSearchParams(frames[0].url.split('#')[1]).get('step')<=2)
 for(let tv=0;tv<2;tv++)for(let bug=0;bug<4;bug++){
  omegaCode='30020'+tv+bug
  for(const b of worldBlocks){
   const key=b.ix+'-'+tv+bug
   const adjust=b.id==='olast'&&b.frames[0].url.includes('step=1')
   if(adjust)times[key]=omegaBlasterMoments(k).slice(-3,-1).map(([p])=>p)
   omegaTemplates[key]=b.frames.map((f,n)=>{
    const url=adjust?f.url.replace(/&at=[^&]+/,'&at='+times[key][n]):f.url
    return omegaPic(b.id,{url})
   })
  }
 }
 omegaCode=omegaKit.base
 const omegaData=JSON.stringify({times,imgs:omegaTemplates,ix:omegaFrame.ix,world:worldBlocks.map(b=>[b.ix,b.id])}).replaceAll('<','\\u003c')
 const omegaSettings='<section class="omegaTool"><b>Ω　機制變化</b><div class="omegaSettings" id="omegaOptions"></div><p id="omegaAnswer" aria-live="polite"></p><small>點圖可播放所選組合。</small></section>'


 const quick=positionsEdition(k)
 const flow=blocks.map(({p,id,name,frames,lines,ix,hasSigns,way},i)=>
  (blocks[i-1]?.p===p?'':sheetPhase(p,quick[p]))+(id==='omega'?omegaSettings:'')+(ix===ray.ix?tankControls:'')+
  sheetArticle({id,ix,name,common:name.endsWith(' ・ 共通'),frames,k,anchor:way&&way!=='tdh'?'-'+way:'',attributes:wayTag(way),
   before:hasSigns?sheetSigns(id,k):'',extra:way?wayMenu:'',lines:lines.map(escape)})
 ).join('')
 sheetPage({k,defs,order:'基本順位　H1 → MT → ST → D1 → D2 → D3 → D4 → H2',flow,
  sources:`<a href="${src}" target="_blank" rel="noreferrer">${k===0?'りりど巨集':'攻略原文'} ↗</a>${k===0?' <a href="https://youtu.be/u8WJpR5TIak" target="_blank" rel="noreferrer">Δ ハムカツ ↗</a> <a href="https://jp.finalfantasyxiv.com/lodestone/character/50244190/blog/5745542/" target="_blank" rel="noreferrer">Σ 22.5° ↗</a>':''}`,
  credit:`P3、P4 地板取自 Tuufless。外緣與其他場地取自莫古力攻略組一圖流。雙股連線依實戰以向量繪製。箭頭、擊退及核爆使用 RaidPlan 圖示，倒錐採用 Tabler。<a href="credits.txt" target="_blank" rel="noopener">素材來源及授權</a>。場標、職能與狀態圖示取自 XIVAPI，隊員標記取自 FFXIV Online Wiki。FINAL FANTASY XIV © SQUARE ENIX。`,
  script:`function updateTanks(data){
 const {plans,rows}=data
 const pref='omega-party-v2',params=new URLSearchParams(location.search)
 let saved={}
 try{saved=JSON.parse(localStorage.getItem(pref))||{}}catch{}
 const raw=params.get('axis')||'',old=/^[0-2][0-3]{2}$/.test(raw)
 const legacy=old?raw.slice(1):params.get('jp')==='1'?'23':null
 const valid=s=>typeof s==='string'&&Object.hasOwn(plans,s)
 const linked=[params.get('jobs'),legacy].find(valid)
 let jobs=linked||[saved.chosen||saved.jobs!=='13'?saved.jobs:'','${defaultJobs.join('')}'].find(valid)
 const el=id=>document.getElementById(id)
 const selectors=[el('mtJob'),el('stJob')],tabs=el('rayLinks')
 function syncParty(q){
  q.delete('jp');q.delete('axis');q.delete('rays')
  q.set('jobs',jobs)
 }
 // Visiting stores nothing, so a later change of the default reaches everyone
 // who has not picked a pair.
 const store=()=>{try{localStorage.setItem(pref,JSON.stringify({jobs,chosen:true}))}catch{}}
 function redraw(){
  const plan=plans[jobs]
  selectors.forEach((sel,i)=>{
   sel.value=jobs[i]
   for(const opt of sel.options)opt.disabled=opt.value===jobs[1-i]
  })
  document.querySelector('.tankTools').dataset.omegaTank=plan.omegaTank
  const page=new URL(location.href)
  syncParty(page.searchParams)
  try{history.replaceState(null,'',page)}catch{}
  for(const a of document.querySelectorAll('.switcher a,.otherGuides a')){
   const u=new URL(a.href)
   syncParty(u.searchParams)
   a.href=u.href
  }
  for(const a of document.querySelectorAll('.frames a,.toFrame,#back')){
   const [path,hash]=a.getAttribute('href').split('#'),q=new URLSearchParams(hash)
   syncParty(q)
   a.setAttribute('href',path+'#'+q)
  }
  tabs.replaceChildren()
  rows.forEach((id,i)=>{
   const jump=document.createElement('a')
   jump.href='#'+id
   const title=document.createElement('b')
   title.textContent=plan.label[i][2]
   const label=document.createElement('strong'),move=document.createElement('span')
   label.innerHTML=plan.label[i][0];move.innerHTML=plan.label[i][1]
   jump.append(title,label,move)
   tabs.append(jump)
  })
 }
 for(const sel of selectors)sel.onchange=()=>{
  const next=selectors.map(a=>a.value).join('')
  if(valid(next))jobs=next
  store();redraw()
 }
 el('reverseJobs').onclick=()=>{jobs=jobs[1]+jobs[0];store();redraw()}
 redraw()
}

updateTanks(${planData})
${makeOmegaKit.toString()}
function setupOmega(kit,{times,imgs,ix,world}){
 let code=kit.normal(new URLSearchParams(location.search).get('omega'))
 const bar=document.getElementById('omegaOptions')
 const current=document.getElementById('omega-'+ix)
 const tankTools=document.querySelector('.tankTools')
 function render(){
  const {rounds,shift,tv,bug}=kit.evaluate(code)
  bar.innerHTML=kit.controls(code)
  document.getElementById('omegaAnswer').innerHTML=rounds[0].note+'　→　'+shift+' 90°　→　'+rounds[1].note
  const apply=(card,pictures,captions,stamps)=>{
   card.querySelectorAll('.frames a').forEach((a,n)=>{
    if(stamps)a.setAttribute('href',a.getAttribute('href').replace(/&at=[^&]+/,'&at='+stamps[n]))
    if(captions){
     const label=captions[n]
     a.querySelector('strong').innerHTML=label
     a.setAttribute('aria-label','開啟動畫　'+label)
     a.querySelector('svg').setAttribute('aria-label',label)
    }
    a.querySelector('svg').innerHTML=pictures[n]
   })
  }
  apply(current,rounds.map(r=>imgs['r'+[r.n,r.m,r.w,+r.blockNS].join('')+(r.n?tankTools.dataset.omegaTank:'')]),rounds.map(r=>r.tag+'・'+r.aim))
  world.forEach(([i,id],j)=>apply(document.getElementById(id+'-'+i),imgs[i+'-'+tv+bug],j?null:[tv?'王電視照西':'王電視照東','電視命中 D1、D2'],times[i+'-'+tv+bug]))
  for(const a of document.querySelectorAll('.switcher a,.otherGuides a')){
   const url=new URL(a.href)
   if(code===kit.base)url.searchParams.delete('omega')
   else url.searchParams.set('omega',code)
   a.href=url.href
  }
  for(const a of document.querySelectorAll('.frames a,#back')){
   const current=a.getAttribute('href').replace(/&omega=[0-3]{7}/g,'')
   const updated=current+(code===kit.base?'':'&omega='+code)
   if(updated!==a.getAttribute('href'))a.setAttribute('href',updated)
  }
 }
 bar.onclick=event=>{
  const b=event.target.closest('[data-omega]')
  if(!b)return
  code=kit.change(code,b.dataset.omega,b.dataset.value)
  const url=new URL(location.href)
  if(code===kit.base)url.searchParams.delete('omega')
  else url.searchParams.set('omega',code)
  try{history.replaceState(null,'',url)}catch{}
  render()
 }
 tankTools.addEventListener('change',()=>queueMicrotask(render))
 document.getElementById('reverseJobs').addEventListener('click',()=>queueMicrotask(render))
 render()
}


setupOmega(makeOmegaKit(),${omegaData})

`})
}

build(0)
build(1)
build(2)
