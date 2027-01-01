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
 orchestra:[[0],[2]],
 celestriad:[[1,2,3],[1,2,3]],
 apoc:[[1],[2]],
 orchestra2:[[2]],
 end:[[0]]
}
const brief=Object.fromEntries(data.map(({id,rows})=>[id,rows.map(([label,...texts],n)=>[rowSteps[id][n],label,texts.length>1?{id,texts}:texts[0]])]))
const briefText=(value,k)=>typeof value==='string'?value:wayText(value.texts,value.id,k)
