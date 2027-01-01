// The page lists priorities and positions beside the map. The rows are the ones
// under each mechanic in guide.js. This says which steps each row belongs to:
// clicking the row goes to the first of them. null always applies.
const rowSteps={
 open:[null,[1],[1],[2],null],
 slash:[[0],[1],null],
 dash:[[0,1],[2],[3]],
 symbols:[[0],[0],[0],[0]],
 finish:[[0],[0],[2]],
 wings:[null,[0,1,2,3],[0,1,2,3],[1,2,3],[4]],
 mercy:[[0],[1],null],
 lance:[[0],[0],[2],[2],[4]],
 heel:[[1],[2]],
 staff:[[0],[0],[1]],
 comet:[[0],[0],[0],[2],[2],[4],[4]],
 finale:[[1,2],[3]],
 dive:[[1],[1],[3,4,6],[2,5],[2,4,5],null],
 fourtower:[[0],[1],[1]],
 soul:[[0],[0],[2],[1],[3]],
 eyes:[null,null,[1],[2],[3],[3],null],
 mirage:[[0],[1],[2],[3],[4]],
 rescue:[[0],[1],[3],[2],[4]],
 wrath:[[1],[1],[1],[2],[3],[4],null],
 heel5:[[1],null],
 death:[[0],[1],[1],[4],[4],[4]],
 meteors:[[0],[0],[3]],
 breath1:[[1],[2],[3],[3],[2],null],
 akhafah:[[1],[1],[2],[2]],
 wings1:[[1],[1],[1],[2]],
 wroth:[[4],[4],[4],[1],[4],[4],[2]],
 wings2:[[1],[1],[2],[3]],
 breath2:[[0],[1]],
 cauterize:[[0],[1],[1],[3]],
 alt:[[1],null],
 exa7:[[0],[0],[3],null,null,null,[3]],
 akh7:[[0],[2],null],
 giga:[[0],[2],[1]],
 round2:[[0,1,2],[1],[1],null],
 round3:[[0,1],[1],[2],[3],[3]]
}
const brief=Object.fromEntries(data.map(({id,rows})=>[id,rows.map(([label,...texts],n)=>[rowSteps[id][n],label,texts.length>1?texts:texts[0]])]))
const briefText=(value,k)=>Array.isArray(value)?value[k]:value
