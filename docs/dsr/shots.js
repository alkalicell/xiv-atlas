// The moments at which the guides stand differently. The comparison table and
// the sheets draw the same ones: [label, second, pattern, [text per guide]].
const shotList={
 open:[['聖光劍舞・誰接線',25.1,0,['ST 接線','MT 接線','MT 接線']]],
 slash:[['第一批點名落點',44.7,0,['北側散開','北側散開','南側散開']],
  ['第二批點名落點',51.8,0,['南側散開','南側散開','北側散開']]],
 symbols:[['照圖形圍王八方站',85.2,0,['△ 補北、輸南','△ 補北、輸南','△ 輸北、補南']]],
 wings:[['第二組引導光翼閃',152.8,0,['D1、D2','D3、D4','D1、D2']],
  ['第三組引導光翼閃',157.8,0,['D3、D4','D1、D2','D3、D4']]],
 lance:[['邪龍魔炎與穿天',48,0,['連線不交叉','連線交叉','連線交叉']]],
 staff:[['照刀數就位',101,0,['1 刀＋MT 組去黑騎對角','1 刀＋ST 組遠離黑騎','1 刀＋MT 組去黑騎對角']]],
 comet:[['聖杖・基本站位',113.4,0,['A MT/D3　B H2/D2<br>C ST/D4　D H1/D1','A MT/D1　B H2/D4<br>C ST/D2　D H1/D3','A MT/D3　B H2/D2<br>C ST/D4　D H1/D1']],
  ['第一次踩塔',121.8,1,['彗星固定從 A、C 起跑','彗星在 A、C，剛好 B、D 就不動','彗星固定從南、北起跑']]],
 dive:[['第一輪放塔',30.3,0,['↓ 西、↑ 東','↓ 西、↑ 東','↑ 西、↓ 東']]],
 soul:[['追魂砲',83.8,0,['雙坦分站兩個腳下','雙坦分站兩個腳下','雙坦都到王腳下']]],
 eyes:[['黃球',26.3,0,['DPS 帶紅線撞黃球','DPS 帶紅線撞黃球','坦補帶紅線撞黃球']],
  ['藍球',32.3,0,['坦補撞藍球','坦補撞藍球','DPS 撞藍球']]],
 mirage:[['第一次幻象衝',45.4,0,['紅線四人是坦補<br>H2 東南，H1 西南','紅線四人是坦補<br>H1 東南，H2 西南','紅線四人是 DPS']]],
 rescue:[['第二組引導光翼閃',120.8,0,['D1、D2','D3、D4','D1、D2']]],
 wrath:[['以白龍為北就位',40.7,0,['藍點西北，無職坦輸補','藍點西北，無職坦輸補','藍點西北，坦補北、輸出南']]],
 death:[['面向戰士排成一列',95.8,0,['坦、輸、補','坦、補、輸','坦、補、輸']],
  ['八個位置',106.2,0,['死宣 2、3 在南','死宣 2、3 在北','死宣 2、3 在北']]],
 meteors:[['分頭打魔紋',133,0,['其他人各清一側','D1 D　D2 B　D3 A','其他人各清一側']]],
 breath1:[['冰火線配對',35.7,0,['中 D1/D2、左 H1/D3、右 H2/D4','中 D1/D2、左 H1/D3、右 H2/D4','中 D3/D4、左 H1/D1、右 H2/D2']]],
 wings1:[['抬頭・坦克遠、人群近',68.1,0,['MT 靠場邊','MT 靠中線','MT 靠場邊']]],
 wroth:[['邪念之炎・排成一列',107,0,['西側分攤、東側分散','西側分散、東側分攤','西側分散、東側分攤']]],
 wings2:[['橫帶與坦克',136.2,0,['MT 靠場邊','MT 靠場中','MT 靠場邊']]],
 breath2:[['冰火線 2・固定位置',155.8,0,['南北分散，D4 北偏東','南北分散，D3 北偏東','五人在北，D3 在南']]],
 cauterize:[['最後一次傳毒',179,0,['D1 → D3','D1 → D2','D1 → D3']]],
 exa7:[['地火後第一刀',44.2,0,['H1 先接','D1 先接，另一坦在西','D1 先接，另一坦在東北']]],
 akh7:[['輪迴後第一刀',68.8,0,['D1 先接','D3 先接，另一坦在西','D3 先接，另一坦在東北']]],
 giga:[['第二發火光',87.8,0,['第二個點的對面','從第一個點讓一步','第二個點的對面']]]
}
const positionShots=id=>shotList[id]||[]
// The local text editor numbers each text with one private character. Two texts
// are the same whatever their numbers.
const unmarked=text=>text.replace(/[\uE000-\uF8FF]/g,'')
function groupSame(values){
 const grouped=new Map()
 values.forEach((value,i)=>{
  if(!grouped.has(value))grouped.set(value,[])
  grouped.get(value).push(i)
 })
 return [...grouped].map(([value,ids])=>({value,ids}))
}
const shotKeys=(id,captions)=>captions.map(unmarked)
