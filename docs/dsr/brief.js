// 「處理步驟」 lists every step of guide.js with its title and text. stepWords says a
// step in other words: {mechanic:{step:text}}, one text, one for each guide, or a
// function. '' leaves the title alone. A mechanic in ownSteps lists its [n] rows instead.
const stepWords={}
const ownSteps=new Set()
// The page lists priorities and positions beside the map. The rows are the ones
// under each mechanic in guide.js. This says which steps each row belongs to:
// clicking the row goes to the first of them. null always applies. All of them are
// rules: who stands where, who goes first. What to do is in the steps of guide.js.
const rowSteps={
 open:[null,rule(1)],
 slash:[rule(0,1)],
 dash:[rule(3)],
 symbols:[rule(0),rule(0),rule(0),rule(0)],
 finish:[],
 wings:[null,rule(0,1,2,3),rule(0,1,2,3)],
 mercy:[],
 lance:[rule(0),rule(0)],
 heel:[],
 staff:[rule(0),rule(0)],
 comet:[rule(0),rule(0),rule(0),rule(2),rule(2),rule(4)],
 finale:[],
 dive:[rule(1),rule(1),rule(3,4,6)],
 fourtower:[rule(0),rule(1),rule(1)],
 soul:[rule(0),rule(0)],
 eyes:[null,null,rule(1),rule(3)],
 mirage:[rule(0),rule(1),rule(2),rule(3)],
 rescue:[rule(1)],
 wrath:[rule(1),rule(1),rule(1)],
 heel5:[],
 death:[rule(0),rule(4),rule(4),rule(4)],
 meteors:[rule(0),rule(0)],
 breath1:[rule(1),rule(2)],
 akhafah:[rule(1),rule(1),rule(2)],
 wings1:[rule(1)],
 wroth:[rule(4),rule(4),rule(4)],
 wings2:[rule(2)],
 breath2:[rule(0),rule(1)],
 cauterize:[],
 alt:[null],
 exa7:[rule(3),rule(3),null],
 akh7:[rule(0),rule(0),rule(2),rule(2),rule(0)],
 giga:[rule(0),rule(2),rule(2)],
 exa7b:[rule(3),rule(3)],
 akh7b:[rule(2),rule(2),rule(0)],
 gigab:[rule(0),rule(2),rule(2)],
 exa7c:[rule(3),rule(3)],
 akh7c:[rule(2),rule(2)],
 morn7:[rule(0),rule(1),rule(1),null]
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
 mercy:[[rule(1),'三連斬',k=>{const [tank]=invulnTanks('mercy',k);return tank===undefined?'MT 一仇，減傷全開':roles[tank]+' 一仇，開'+skillOf(tank)}]],
 heel:[[rule(1,2),'天踵',heelRow('heel')]],
 soul:[[rule(2),'死刑',k=>bothRow('soul',k)]],
 heel5:[[rule(1,2),'天踵',heelRow('heel5')]],
 meteors:[[rule(2),'天踵',heelRow('meteors')]],
 cauterize:[[rule(0),'坦克',k=>'MT 西、ST 東。'+bothRow('cauterize',k)]],
 akh7b:[[rule(0),'分組',towerRow('akh7b')],[rule(0),'無敵',towerSafe('akh7b')]],
 akh7c:[[rule(0),'分組',towerRow('akh7c')],[rule(0),'無敵',towerSafe('akh7c')]]
}
for(const id in tankRows)brief[id].unshift(...tankRows[id])
const briefText=(value,k)=>typeof value==='function'?value(k):typeof value==='string'?value:wayText(value.texts,value.id,k)
