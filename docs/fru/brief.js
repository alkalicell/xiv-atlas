// 「處理步驟」 lists every step of guide.js with its title and text. stepWords says a
// step in other words: {mechanic:{step:text}}, one text, one for each guide, or a
// function. '' leaves the title alone. A mechanic in ownSteps lists its [n] rows instead.
const stepWords={}
const ownSteps=new Set()
// The page lists two blocks beside the map, from the rows in guide.js: who stands
// where and in which order, then what to do, in the order of the fight. This says
// where each row belongs and which steps it jumps to:
//   rule(n)  who stands where, decided at step n     [n]  what to do at step n
//   null     a rule for the whole mechanic
const rowSteps={
 cyclone:[rule(0),rule(2),rule(2),[0],[1,2,3],[3]],
 utopia:[rule(0),rule(3),rule(3),rule(3),[0],[1,2],[3]],
 cyclone2:[rule(0),[1]],
 halos:[rule(1),rule(1),[0],[1],[2],[3]],
 faith:[rule(0),rule(1),rule(2),rule(3,4),rule(3,4),[3,4]],
 towers:[rule(1),rule(1),[0],[2]],
 slap:[rule(0),[1]],
 dust:[rule(0),rule(1),rule(1),rule(1),[2,3],[2,3]],
 holy:[rule(0),rule(2),rule(2),rule(2),rule(2),[0],[1],[3]],
 twin:[[0],[1,2],[1,2],[3]],
 mirror:[rule(0),rule(1),rule(1),rule(3),[2],[3]],
 rampant:[rule(0),rule(1),rule(3),[2],[4],[5]],
 banish2:[rule(0),rule(0,1),[2]],
 crystal:[rule(0),rule(0),rule(2),[1],[2],[3],[4]],
 hell:[rule(0),[0],[1]],
 relativity:[rule(0),rule(0),rule(0),rule(2,4,6),[1,2],[3,4],[5,6],[7,8]],
 halo:[rule(0),[0]],
 apocalypse:[rule(0),rule(1),rule(4),rule(4),rule(8),[2],[3],[5],[6],[7],[9]],
 fragment:[rule(0),rule(0,2),rule(2),[1]],
 darklit:[rule(0),rule(1),rule(3),rule(5),[2],[3],[4],[5],[6]],
 morn:[rule(0),[1]],
 crystallize:[rule(0),rule(0),rule(5),rule(7),rule(8),[1,2],[3],[4],[5,6],[9]],
 morn2:[rule(0),[1],[2]],
 blade:[rule(4),[0],[1,2,3],[4]],
 wings:[rule(1,2),rule(1,2),rule(1,2),rule(1,2),rule(1),[0],[1],[2],[3]],
 strikes:[rule(0),rule(0,2),[1],[2]],
 box:[[0]],
 finale:[[0,1,2],[3],[4]]
}
const brief=Object.fromEntries(data.map(({id,rows})=>[id,rows.map(([label,...texts],n)=>[rowSteps[id][n],label,texts.length>1?texts:texts[0]])]))
// Who is invulnerable comes from the jobs in the party settings. The plan stands
// in full at the first mechanic that needs it.
const coverRow=(steps,id,more=()=>'')=>[steps,'無敵',k=>(id==='wings'||id==='finale'?wingCover(id):coverPill(coverOf(id)))+more(k)]
brief.towers.unshift(coverRow(rule(0),'towers'))
brief.slap.unshift(coverRow(rule(0),'slap'))
brief.apocalypse.push(coverRow(rule(6),'apocalypse',k=>isMmw(k)&&coverOf('apocalypse')?'，散開時先和 MT 換位':''))
brief.darklit.push(coverRow(rule(6),'darklit'))
brief.wings.push(coverRow(rule(1,2),'wings'))
brief.finale.unshift(coverRow(rule(1),'finale'))
const briefText=(value,k)=>typeof value==='function'?value(k):Array.isArray(value)?value[k]:value
