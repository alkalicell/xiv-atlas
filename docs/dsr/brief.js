// 「處理步驟」 lists every step of guide.js with its title and text. stepWords says a
// step in other words: {mechanic:{step:text}}, one text, one for each guide, or a
// function. '' leaves the title alone. A mechanic in ownSteps lists its [n] rows instead.
const stepWords={}
const ownSteps=new Set()
// The page lists priorities and positions beside the map. The rows are the ones
// under each mechanic in guide.js. This says which steps each row belongs to:
// clicking the row goes to the first of them. null always applies. Those with [n] are
// listed as things to do, null and rule(n) as rules: who stands where, who goes first.
const rowSteps={
 open:[null,rule(1),[1],[2],null],
 slash:[[0],[1],null],
 dash:[[0],[1],[0,1],[2],[2],rule(3)],
 symbols:[rule(0),rule(0),rule(0),rule(0)],
 finish:[[0],[0],[2]],
 wings:[null,rule(0,1,2,3),rule(0,1,2,3),[1,2,3],[4]],
 mercy:[[0],null],
 lance:[rule(0),rule(0),[2],[2],[4]],
 heel:[],
 staff:[rule(0),rule(0),[1]],
 comet:[rule(0),rule(0),rule(0),rule(2),rule(2),rule(4),[4]],
 finale:[[1,2],[3]],
 dive:[rule(1),rule(1),rule(3,4,6),[2,5],[2,4,5],null],
 fourtower:[rule(0),rule(1),rule(1)],
 soul:[rule(0),rule(0),[1],[3]],
 eyes:[null,null,rule(1),[2],[3],rule(3),null],
 mirage:[rule(0),[1],[2],[3],[4]],
 rescue:[[0],rule(1),[3],[2],[4]],
 wrath:[rule(1),rule(1),rule(1),[2],[3],[4],null],
 heel5:[null],
 death:[rule(0),[1],[1],rule(4),rule(4),rule(4)],
 meteors:[[0],rule(0),[3]],
 breath1:[rule(1),rule(2),[3],[3],[3],[2],null],
 akhafah:[rule(1),rule(1),rule(2),[2]],
 wings1:[[0],[1],[1],rule(1),[2]],
 wroth:[rule(4),rule(4),rule(4),[1],[4],[4],[2]],
 wings2:[[1],[1],[1],[1],[2],rule(2),[3]],
 breath2:[rule(0),[1],[1]],
 cauterize:[[1],[1],[3]],
 alt:[[1],null],
 exa7:[[0],[0],[1,2],rule(3),rule(3),null,null],
 akh7:[rule(0),rule(0),[0,1],[1],rule(2),rule(2),null],
 giga:[rule(0),[0,1],rule(2),rule(2),[1]],
 exa7b:[[0],[0],[1,2],rule(3),rule(3),null],
 akh7b:[[0,1],[1],rule(2),rule(2),rule(0)],
 gigab:[rule(0),[0,1],rule(2),rule(2),[1]],
 exa7c:[[0],[0],[1,2],rule(3),rule(3),null],
 akh7c:[[0,1],[1],rule(2),rule(2)],
 morn7:[[0],[1],[1],null]
}
const brief=Object.fromEntries(data.map(({id,rows})=>[id,rows.map(([label,...texts],n)=>[rowSteps[id][n],label,texts.length>1?{id,texts}:Array.isArray(texts[0])?{id,texts:texts[0]}:texts[0]])]))
// What the tanks do follows the guide and their jobs, see invuln.js. The first
// mechanic lists the whole fight, and each line there plays its moment.
const axisRows=(k,jobs=jobPair)=>'<span class="invulnAxis">'+invulnPlan(k,jobs).map(({id,p,when,tanks,else:other})=>{
 const cells='<b>P'+p+' '+when+'</b><span>'+(tanks.length?tanks.map(i=>roles[i]+' '+(tanks.length>1?jobShort[jobs[i]]:tankNames[jobs[i]])).join('、'):'')+'</span><strong'+(tanks.length?'':' class="swap"')+'>'+(tanks.length>1?'雙坦無敵':tanks.length?invuln[jobs[tanks[0]]]:other)+'</strong>'
 return '<button type="button" data-axis="'+id+'">'+cells+'</button>'
}).join('')+'</span>'
const tankSays=ids=>ids.map(i=>roles[i]+' 開'+skillOf(i)).join('，')
const heelRow=id=>k=>{
 const [tank]=invulnTanks(id,k)
 return tank===undefined?'MT 吃天踵，ST 馬上挑釁，減傷接三連斬':roles[tank]+' 開'+skillOf(tank)+'，連三連斬一起吃完'+(id==='heel'&&guideOf(k)===2?'':'。也可以換坦')
}
const bothRow=(id,k)=>{
 const safe=invulnTanks(id,k)
 return !safe.length?'雙坦減傷全開':tankSays(safe)+(safe.length>1?'':'，'+roles[1-safe[0]]+' 減傷全開')
}
const towerRow=id=>k=>{
 if(!splitOf(id,k))return '左前 H1、D1、D3　右前 H2、D2、D4　背後 MT、ST（傷害較高）'
 const [back]=invulnTanks(id,k)
 return '左前 六人　右前 '+roles[1-back]+'　背後 '+roles[back]+'（傷害較高）'
}
const towerSafe=id=>k=>{
 const safe=invulnTanks(id,k)
 return !safe.length?'3-3-2 不安排':splitOf(id,k)?bothRow(id,k):tankSays(safe)
}
const tankRows={
 mercy:[[[1],'三連斬',k=>{const [tank]=invulnTanks('mercy',k);return tank===undefined?'MT 一仇，減傷全開':roles[tank]+' 一仇，開'+skillOf(tank)}]],
 heel:[[[1,2],'天踵',heelRow('heel')]],
 soul:[[[2],'處理',k=>bothRow('soul',k)]],
 heel5:[[[1,2],'天踵',heelRow('heel5')]],
 meteors:[[[2],'天踵',heelRow('meteors')]],
 cauterize:[[[0],'坦克',k=>'MT 西、ST 東。'+bothRow('cauterize',k)+'。擋完會留下 27 秒的火傷或凍傷，補師要顧']],
 akh7b:[[rule(0),'分組',towerRow('akh7b')],[rule(0),'無敵',towerSafe('akh7b')]],
 akh7c:[[rule(0),'分組',towerRow('akh7c')],[rule(0),'無敵',towerSafe('akh7c')]]
}
for(const id in tankRows)brief[id].unshift(...tankRows[id])
const briefText=(value,k)=>typeof value==='function'?value(k):typeof value==='string'?value:wayText(value.texts,value.id,k)
