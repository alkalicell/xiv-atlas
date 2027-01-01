// The page lists priorities and positions beside the map. The rows are the ones
// under each mechanic in guide.js. This says which steps each row belongs to:
// clicking the row goes to the first of them. null always applies.
const rowSteps={
 ruin:[[0],[1]],
 image1:[[0,1],[2],[3]],
 hyper:[[1]],
 image2:[[1,4],[2,4],[5]],
 hyper2:[[1]],
 image3:[[1],[1],[2],[3]],
 last1:[[0,1],[1]],
 embrace:[[0]],
 forsaken1:[[0],[0],[1,4],[2]],
 forsaken2:[[1,3],[0,2]],
 forsaken3:[[0],[1]],
 trine:[[2],[2]],
 crystals:[[0],[1,4],[1],[1],[2],[3],[4],[1,4]],
 vacuum:[[0],[2]],
 blaster:[[0]],
 quake:[[0],[2],[2],[1]],
 holes1:[[0],[0],[1],[1],[2]],
 holes2:[[1],[1],[2],[2],[3],[3]],
 holes3:[[1],[2],[2],[3],[3],[4],[4]],
 holes4:[[1],[1],[2],[2]],
 stomp:[[1],[2]],
 cross:[null,null,null],
 naught:[[0],[0]],
 water1:[[0],[0]],
 water2:[[1],[1]],
 release:[[0],[3]],
 repeater:[[1]],
 flood:[[1]],
 orchestra:[[0]],
 celestriad:[[1,2,3],[1,2,3]],
 apoc:[[1],[2]],
 orchestra2:[],
 end:[[0]]
}
const brief=Object.fromEntries(data.map(({id,rows})=>[id,rows.map(([label,...texts],n)=>[rowSteps[id][n],label,texts.length>1?{id,texts}:texts[0]])]))
// Who is invulnerable, for the tanks of this party. The first time lists the whole
// fight, and each line there plays its moment unless it is a preview.
const invulnSteps={ruin:0,image2:3,hyper2:1,crystals:2,holes1:2,orchestra:2,orchestra2:2}
const axisRows=(jobs,play=true)=>'<span class="invulnAxis">'+invulnPlan(jobs).map(({id,p,when,who,job,skill})=>{
 const cells='<b>P'+p+' '+when+'</b><span>'+who+' '+job+'</span><strong>'+skill+'</strong>'
 return play?'<button type="button" data-axis="'+id+'">'+cells+'</button>':'<span>'+cells+'</span>'
}).join('')+'</span>'
const invulnRows=id=>{
 const plan=invulnPlan(),own=plan.find(r=>r.id===id)
 if(!own)return []
 return own===plan[0]?[[null,'無敵軸',axisRows()]]:[[[invulnSteps[id]],'無敵',own.who+' '+own.job+'，'+own.skill]]
}
const briefText=(value,k)=>typeof value==='string'?value:wayText(value.texts,value.id,k)
