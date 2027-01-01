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
 ruin:[[0],[1]],
 image1:[rule(0,1),rule(2),rule(3)],
 hyper:[[1]],
 image2:[rule(1,4),rule(2,4),rule(5)],
 hyper2:[[1]],
 image3:[rule(1),rule(1),rule(2),rule(3)],
 last1:[rule(0,1),rule(1)],
 embrace:[[0]],
 forsaken1:[rule(0),rule(0),[1,4],[2]],
 forsaken2:[[1,3],[0,2]],
 forsaken3:[[0],[1]],
 trine:[rule(2),rule(2)],
 crystals:[rule(0),[1,4],[1],[1],[2],[3],[4],rule(1,4)],
 vacuum:[rule(0),[2]],
 blaster:[rule(0)],
 quake:[[0],[2],[2],rule(1)],
 holes1:[rule(0),[0],rule(1),[1],[2]],
 holes2:[rule(1),[1],rule(2),[2],rule(3),[3]],
 holes3:[[1],rule(2),[2],rule(3),[3],rule(4),[4]],
 holes4:[rule(1),[1],rule(2),[2]],
 stomp:[rule(1),rule(2)],
 cross:[null,null,null],
 naught:[[0],[0]],
 water1:[rule(0),rule(0)],
 water2:[rule(1),rule(1)],
 release:[rule(0),[3]],
 repeater:[rule(1)],
 flood:[[1]],
 orchestra:[rule(0)],
 celestriad:[rule(1,2,3),rule(1,2,3)],
 apoc:[[1],[2]],
 orchestra2:[],
 end:[rule(0)]
}
const brief=Object.fromEntries(data.map(({id,rows})=>[id,rows.map(([label,...texts],n)=>[rowSteps[id][n],label,texts.length>1?{id,texts}:texts[0]])]))
// Who is invulnerable, for the tanks of this party. The first time lists the whole
// fight, and each line there plays its moment unless it is a preview.
const invulnSteps={ruin:0,image2:3,hyper2:1,crystals:2,holes1:2,orchestra:2,orchestra2:2}
const axisRows=jobs=>'<span class="invulnAxis">'+invulnPlan(jobs).map(({id,p,when,who,job,skill})=>{
 const cells='<b>P'+p+' '+when+'</b><span>'+who+' '+job+'</span><strong>'+skill+'</strong>'
 return '<button type="button" data-axis="'+id+'">'+cells+'</button>'
}).join('')+'</span>'
const invulnRows=id=>{
 const own=invulnPlan().find(r=>r.id===id)
 return !own?[]:[[rule(invulnSteps[id]),'無敵',own.who+' '+own.job+'，'+own.skill]]
}
const briefText=(value,k)=>typeof value==='string'?value:wayText(value.texts,value.id,k)
