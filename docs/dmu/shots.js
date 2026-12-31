// The moments at which the guides stand differently. The comparison table and
// the sheets draw the same ones: [label, second, pattern, [text per guide]]. The
// text for MMW is a list where its methods differ.
const shotList={
 image1:[
  ['被連線的等推',34.9,1,['坦補在西，靠北',['坦補在西，靠北','坦補去東，離安全區較遠']]],
  ['八人分散',38.2,0,['近戰貼著王，補師和遠程往外','近戰貼著王，補師和遠程往外']],
  ['波動砲',42.4,1,['坦補在西，輸出在東',['坦補在西，輸出在東','各在自己的半場']]]],
 image2:[
  ['第 1 輪重力彈',87.1,0,['八人在南側',['各四人在南北場邊','兩人一組在斜角場邊','八人在南側']]],
  ['第 1 輪岩石彈',91.1,0,['H1 西南、H2 東南',['H1 西北、H2 東南','H1 西、H2 南','H1 西南、H2 東南']]],
  ['第 2 輪重力彈',105.7,0,['八人在北側',['各四人在南北內側','兩人一組在斜角內側','八人在北側']]],
  ['傳陷阱',118,0,['坦補在西，輸出在東',['坦補在北，輸出在南','坦補西北，輸出東南','坦補在西，輸出在東']]]],
 image3:[
  ['傳送陣的擺法',162.5,0,['四個斜角各四個',['沿正方形排一圈','轉斜的內外兩圈','四個斜角各四個']]],
  ['傳陷阱',167.7,0,['坦補在西，輸出在東',['坦補左上，輸出右下','坦補左上，輸出右下','坦補在北，輸出在南']]],
  ['混亂和睡眠',173.3,0,['目標圈四角與外側斜角',['正點的內側與外側','混亂在外、睡眠在內，靠近正點','混亂在外、睡眠在內，都在斜角']]]],
 last1:[
  ['火分散',187,0,['H1 南、H2 東，D3 西、D4 北',['H1 北、H2 西，D3 南、D4 東','H1 西、H2 南，D3 北、D4 東','坦補上半場，輸出下半場']]],
  ['火分攤',187,1,['坦補 3，輸出 1',['坦補 1，輸出 3','坦補 1，輸出 3','坦補上半場，輸出下半場']]]],
 forsaken1:[
  ['看記號排隊',36,0,['兩橫排，搭檔前後站',['兩橫排，搭檔前後站','坦補一橫排，輸出一橫排','坦補一直排，輸出一直排']]],
  ['第 1 輪',49,0,['左塔扇、右塔圓，分攤靠王',['左塔扇、右塔圓，分攤往外','左塔圓、右塔扇','左塔扇、右塔圓，接扇的貼塔外']]],
  ['第 2 輪',58.3,0,['每塔一扇一圓',['左塔兩扇，右塔兩圓','每塔一扇一圓，攻擊接扇','每塔一扇一圓，換人踩']]]],
 forsaken2:[
  ['第 4 輪',79.2,0,['補師和遠程接扇',['左塔兩扇，右塔兩圓','攻擊下移踩塔','換第一組踩']]],
  ['第 5 輪',90.9,0,['左塔扇、右塔圓，分攤靠王',['左塔扇、右塔圓，分攤往外','左塔圓、右塔扇','同一組踩單數輪']]]],
 forsaken3:[
  ['第 8 輪',121.3,0,['每塔一扇一圓',['左塔兩扇，右塔兩圓','每塔一扇一圓，照閒人位置下移','每塔一扇一圓，看標記']]]],
 trine:[
  ['第 3 批和死刑',169.4,1,['其他人在南','其他人在東北']]]
}
// One text for the Japanese guide, one for MMW in the chosen method, then one for
// each other method. The place in the list is the edition they are drawn in.
const withWays=(id,texts)=>{
 const mmw=texts[1]
 if(!ways[id])return texts
 const own=chosenWay(id),of=n=>Array.isArray(mmw)?mmw[n]:mmw
 return [texts[0],of(own),...ways[id].map((_,n)=>n===own?undefined:of(n))]
}
const positionShots=id=>(shotList[id]||[]).map(([label,time,v,texts])=>[label,time,v,withWays(id,texts)])
const shotKeys=(id,captions)=>captions.map(text=>text===undefined?text:unmarked(text))
