// The page lists priorities and positions beside the map. The rows are the ones
// under each mechanic in guide.js. This says which steps each row belongs to:
// clicking the row goes to the first of them. null always applies.
const rowSteps={
 cyclone:[[0],[2],[2],[3]],
 utopia:[[0],[1],[3],[3],[3],[3]],
 cyclone2:[[0],[1]],
 halos:[[1],[1],[2]],
 faith:[[0],[1],[1],[2],[3],[3],[3]],
 towers:[[0],[1],[1],[3]],
 slap:[[0]],
 dust:[[0],[1],[2],[3]],
 holy:[[0],[2],[2],[2],[2]],
 twin:[[1],[1],[3]],
 mirror:[[0],[0],[1],[2],[3]],
 rampant:[[0],[1],[1],[2],[2],[3],[3],[4],[5]],
 banish2:[[0],[0,1]],
 crystal:[[1],[2],[2]],
 hell:[[1]],
 relativity:[[0],[0],[0],[0],[0],[0],[0],[1],[2],[2],[2],[3],[4],[4],[5],[6],[7],[8]],
 halo:[[0],[0]],
 apocalypse:[[0],[1],[2],[4],[4],[4],[4],[8],[9]],
 fragment:[[0],[0,2],[2]],
 darklit:[[0],[1],[1],[3],[5],[6]],
 morn:[[0]],
 crystallize:[[0],[0],[0],[0],[1],[2],[3],[3],[4],[4],[5],[5],[5],[6],[7],[8],[9],[9]],
 morn2:[[0]],
 blade:[[1,2,3],[4]],
 wings:[[0,2],[1,2],[1,2],[1,2],[1]],
 strikes:[[0],[0,2],[1]],
 box:[[0]],
 finale:[[4]]
}
const brief=Object.fromEntries(data.map(({id,rows})=>[id,rows.map(([label,...texts],n)=>[rowSteps[id][n],label,texts.length>1?texts:texts[0]])]))
// Who is invulnerable comes from the jobs in the party settings. The plan stands
// in full at the first mechanic that needs it.
const coverRow=(steps,id,more=()=>'')=>[steps,'無敵',k=>(id==='wings'||id==='finale'?wingCover(id):coverPill(coverOf(id)))+more(k)]
brief.towers.unshift(coverRow([0],'towers'))
brief.towers.push([null,'無敵軸',()=>axisRows()])
brief.slap.unshift(coverRow([0],'slap'))
brief.apocalypse.push(coverRow([6],'apocalypse',k=>isMmw(k)&&coverOf('apocalypse')?'，散開時先和 MT 換位':''))
brief.darklit.push(coverRow([6],'darklit'))
brief.wings.push(coverRow([1,2],'wings'))
brief.finale.unshift(coverRow([1],'finale'))
const briefText=(value,k)=>typeof value==='function'?value(k):Array.isArray(value)?value[k]:value
