// Waymarks in the order A1B2C3D4, one set per guide. Both have 1 in the
// north-west. The Japanese ones stand on a circle of 13 yalms, those of MMW on a
// square. The method 1A of P1 comes with a set of its own.
const ringMarks=[[0,-13],[-9.2,-9.2],[13,0],[9.2,-9.2],[0,13],[9.2,9.2],[-13,0],[-9.2,9.2]]
const squareMarks=[[0,-12],[-12,-12],[12,0],[12,-12],[0,12],[12,12],[-12,0],[-12,12]]
const turnedMarks=[[1.2,-7.1],[5.8,-11.5],[6.8,-1.4],[11.3,3],[-1.8,7],[-6.2,11.5],[-7.2,1.6],[-11.7,-3]]
const onMap=list=>list.map(([x,y])=>[100+x,100+y])
const markSets={all:[onMap(ringMarks),onMap(squareMarks)],turned:[onMap(ringMarks),onMap(turnedMarks)]}
// [file, half width of the picture in yalms, reach of the floor, round or square,
// how much the picture is darkened, colour of the rim].
const floors={
 p1:['p1',20.1,20,true,.15],
 p2:['p2',20.1,20,true,.4],
 // While 遺棄末世 lasts, the floor of P2 is dark.
 p2dark:['p2-dark',20.1,20,true,.2],
 p34:['p34',20.1,20,true,.2],
 p5:['p5',20.1,20,true,.45]
}
const floorOf=id=>id.startsWith('forsaken')?'p2dark':['p1','p2','p34','p34','p5'][data.find(it=>it.id===id).p-1]
const markSetOf=id=>id==='image3'&&chosenWay(id)===1?'turned':'all'
