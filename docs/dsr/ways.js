// Two ways to share the towers of 死亡輪迴劍 in phase 7: three, three and two, or
// six in one tower and a tank alone in each of the others. Every guide has both.
// The choice is made per guide and round. It lasts to the end of the next skill,
// since it decides which way the king looks. In guide.js a text that depends on it
// is a pair, one text for each way.
const splitNames=['3-3-2','1-1-6']
const splitParts={akh7:['akh7','giga'],akh7b:['akh7b','gigab'],akh7c:['akh7c','morn7']}
const splitRound=id=>Object.keys(splitParts).find(round=>splitParts[round].includes(id))
// The guides draw 3-3-2. 1-1-6 takes an invulnerability, which is not there for
// all three rounds, so the document on it keeps 3-3-2 for the first.
const splitUsual={akh7:[0,0,0],akh7b:[0,0,1],akh7c:[0,0,1]}
const chosenSplit=structuredClone(splitUsual)
// From 3 on a guide number stands for a guide in a set way, so that the checks and
// the sheets can draw those that are not chosen.
const guideOf=k=>k%3
const splitOf=(id,k)=>!splitRound(id)?0:k<3?chosenSplit[splitRound(id)][k]:Math.floor(k/3)-1
const editionsOf=id=>splitRound(id)?[0,1,2,3,4,5,6,7,8]:[0,1,2]
const wayText=(value,id,k)=>{
 const own=Array.isArray(value)&&value.length===guides.length?value[guideOf(k)]:value
 return Array.isArray(own)?own[splitOf(id,k)]:own
}
