// MMW lists several methods for some mechanics. The first of each list is the
// one that recent kills used, so the pages open with it. In guide.js and
// shots.js a text for MMW can be a list, with one text for each method.
const ways={
 image1:['固定左右','盜火燼式'],
 image2:['1A 四人分攤','斜角放','Yan 式'],
 image3:['回轉壽司','1A','斜點放置'],
 last1:['固定式','盜火固定','坦補上、輸出下'],
 forsaken1:['融合改 2222','盜火','灰九'],
 forsaken2:['融合改 2222','盜火','灰九'],
 forsaken3:['融合改 2222','盜火','灰九'],
 crystals:['夜音式','盜火','OverClock'],
 vacuum:['夜音式','盜火','OverClock'],
 holes1:['照標記順序','一人接兩條','美野'],
 holes2:['照標記順序','一人接兩條','美野'],
 holes3:['照標記順序','一人接兩條','美野'],
 holes4:['照標記順序','一人接兩條','美野'],
 stomp:['場中集合','盜火']
}
// These are one mechanic in several parts. They share the method, or what the
// game picks at random.
const forsakenParts=['forsaken1','forsaken2','forsaken3'],holeParts=['holes1','holes2','holes3','holes4']
const partsIn=lists=>id=>lists.find(list=>list.includes(id))||[id]
const waysOf=partsIn([forsakenParts,['crystals','vacuum'],holeParts])
const casesOf=partsIn([forsakenParts,['crystals','vacuum','blaster'],['quake',...holeParts,'stomp'],['cross','naught','water1','water2','release']])
// What the viewer chose, by mechanic.
const chosen={}
const chosenWay=id=>chosen[id]||0
// Guide 0 is the Japanese one and guide 1 is MMW in the chosen method. From 2 on
// they stand for the methods of MMW one by one, so that the comparison and the
// checks can draw those that are not chosen.
const isMmw=k=>k>0
const wayOf=(id,k)=>!ways[id]?0:k<1?-1:k===1?chosenWay(id):Math.min(k-2,ways[id].length-1)
const editionsOf=id=>[0,...ways[id]?ways[id].map((_,n)=>n+2):[1]]
const wayText=(value,id,k)=>{
 const own=Array.isArray(value)?value[isMmw(k)?1:0]:value
 return Array.isArray(own)?own[wayOf(id,k)]:own
}
const editionName=(id,k)=>guides[isMmw(k)?1:0]+(isMmw(k)&&ways[id]?'　'+ways[id][wayOf(id,k)]:'')
