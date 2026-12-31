// The concise guide lists priorities and positions only. The rows are the ones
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
 crystals:[[0],[1,4],[1,4]],
 vacuum:[[0],[2]],
 blaster:[[0]],
 quake:[[2],[2],[1]],
 holes1:[[0],[1]],
 holes2:[[1],[2],[3]],
 holes3:[[2],[3],[4]],
 holes4:[[1],[2]],
 stomp:[[1],[2]],
 cross:[null,null,null],
 naught:[[0],[0]],
 water1:[[0],[0]],
 water2:[[1],[1]],
 release:[[0]],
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
// The full guide opens with these rows: who goes first and everyone's own
// place. The steps below them do not list them again.
const leadRows={image1:['左右','波動砲'],image2:['重力彈','岩石彈'],image3:['同向','異向','混亂・睡眠'],last1:['分散','分攤'],forsaken1:['分組','左右'],forsaken3:['第 8 輪'],trine:['坦克','其他人'],crystals:['決戰'],holes1:['第 1 次','第 2 次'],stomp:['第二圈','踩塔'],orchestra:['八方'],celestriad:['開場有減益','開場沒減益']}
