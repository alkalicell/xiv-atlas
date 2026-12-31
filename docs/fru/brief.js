// The concise guide lists priorities and positions only. The rows are the ones
// under each mechanic in guide.js. This says which steps each row belongs to:
// clicking the row goes to the first of them. null always applies.
const rowSteps={
 cyclone:[[0],[2],[2],[3]],
 utopia:[[0],[1],[3],[3],[3],[3]],
 cyclone2:[[0],[1]],
 halos:[[1],[1],[2]],
 faith:[[0],[1],[1],[2],[3],[3],[3]],
 towers:[[1],[1],[3]],
 slap:[[0]],
 dust:[[0],[1],[2],[3]],
 holy:[[0],[2],[2],[2],[2]],
 twin:[[1],[1],[3]],
 mirror:[[0],[0],[1],[2],[3]],
 rampant:[[0],[1],[2],[3],[5]],
 banish2:[[0],[0,1]],
 crystal:[[1],[2],[2]],
 hell:[[1]],
 relativity:[[0],[0],[0],[0],[0],[0],[0],[2]],
 halo:[[0]],
 apocalypse:[[0],[1],[2],[4],[4],[4],[4],[8]],
 fragment:[[0],[0,2],[2]],
 darklit:[[0],[1],[1],[3],[5],[6]],
 morn:[[0]],
 crystallize:[[0],[0],[0],[3],[4],[5],[7],[8],[9]],
 morn2:[[0]],
 blade:[[1,2,3],[4]],
 wings:[[0,2],[1,2],[1,2],[1,2],[1]],
 strikes:[[0],[0,2],[1]],
 box:[[0]],
 finale:[[4]]
}
const brief=Object.fromEntries(data.map(({id,rows})=>[id,rows.map(([label,...texts],n)=>[rowSteps[id][n],label,texts.length>1?texts:texts[0]])]))
const briefText=(value,k)=>Array.isArray(value)?value[k]:value
// The full guide opens with these rows: who goes first and everyone's own
// place. The steps below them do not list them again.
const leadRows={cyclone:['基本散開'],utopia:['找分身'],halos:['分組'],faith:['排隊','單數線','雙數線','沒線的人'],towers:['固定的塔','補位'],dust:['基本散開'],holy:['兩組位置'],mirror:['坦近','補遠'],rampant:['圍圈','踩塔'],banish2:['兩兩分攤'],crystal:['光水晶','暗水晶'],relativity:['坦補短火或冰','坦補中火','坦補長火','輸出短火','輸出中火','輸出長火或冰','同樣的兩人'],halo:['位置'],apocalypse:['分組','秒數重複時'],fragment:['集合'],darklit:['排隊'],morn:['第一次'],crystallize:['紅組順序','紅冰','紅風'],morn2:['第二次'],blade:['分攤'],wings:['MT','ST','補師','D1 D2','D3 D4'],strikes:['分排','擋的順序']}
