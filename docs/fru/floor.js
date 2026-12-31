// Eight waymarks 10 yalms from the middle, one set per guide, in the order
// A1B2C3D4. The Japanese numbers start in the north-east, those of MMW in the
// north-west.
const letterMarks=[[100,90],[110,100],[100,110],[90,100]],numberMarks=[[107.07,92.93],[107.07,107.07],[92.93,107.07],[92.93,92.93]]
const markSet=turned=>letterMarks.flatMap((p,n)=>[p,numberMarks[(n+turned)%4]])
const markSets={all:[markSet(0),markSet(3)]}
// [file, half width of the picture in yalms, reach of the floor, round or square,
// how much the picture is darkened, colour of the rim].
const floors={
 p1:['p1',21.08,20,true,.3],
 p2:['p2',21.08,20,true,.2],
 p34:['p34',21.08,20,true,.1],
 p5:['p5',21.08,20,true,.2]
}
const floorOf=id=>['p1','p2','p34','p34','p5'][data.find(it=>it.id===id).p-1]
const markSetOf=()=>'all'
