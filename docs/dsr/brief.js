// The concise guide lists priorities and positions only. The rows are the ones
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
// The full guide opens with these rows: who goes first and everyone's own
// place. The steps below them do not list them again.
const leadRows={open:['坦克分工'],dash:['打斷順序'],symbols:['北列（西 → 東）','中列（西 → 東）','南列（西 → 東）','○ 的左右'],wings:['引導順序'],lance:['安全區','散開'],staff:['跳斬分組'],
 comet:['基本站位','外塔優先','內塔優先'],dive:['箭頭'],fourtower:['起始分組','補位順序'],eyes:['藍眼（西）','紅眼（東）','藍球位置'],mirage:['藍眼四角'],rescue:['引導順序'],
 wrath:['藍點','連線','無職順序（北 → 南）'],death:['整列順序（西 → 東）'],meteors:['LB','分工'],breath1:['站位','負責交換'],akhafah:['第一棒之後','傳遞地點'],wings1:['坦克左右'],
 wroth:['分攤（白＋無）','分散（紫）','順位'],wings2:['坦克左右'],breath2:['站位','坦克單吃'],exa7:['地火後接刀'],akh7:['分組','輪迴後接刀'],giga:['火光後接刀'],round2:['接刀順序'],round3:['接刀順序','第一組','第二組']}
