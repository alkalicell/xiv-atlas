// Each guide publishes two presets: one for the Vault, one from Thordan on.
// Lily Doll follows the set used in Japanese pick-up groups. In the order A1B2C3D4.
const markSets={
 vault:[
  [[90,95],[90,105],[95,90],[95,110],[105,90],[105,110],[110,95],[110,105]],
  [[94.27,90.06],[89.99,94.23],[105.56,89.94],[110.13,94.36],[105.69,109.95],[110,105.87],[94.36,109.89],[90.05,105.51]],
  [[95,91.5],[105,91.5],[108.5,95],[108.5,105],[105,108.5],[95,108.5],[91.5,105],[91.5,95]]
 ],
 field:[
  [[100,80],[114,86],[120,100],[114,114],[100,120],[86,114],[80,100],[86,86]],
  [[100,86.8],[109.33,90.67],[113.2,100],[109.33,109.33],[100,113.2],[90.67,109.33],[86.8,100],[90.67,90.67]],
  [[100,87],[109.192,90.807],[113,100],[109.192,109.192],[100,113],[90.807,109.192],[87,100],[90.807,90.807]]
 ]
}
// [file, half width of the picture in yalms, reach of the floor, round or square,
// how much the picture is darkened, colour of the rim].
// The game's own map gives a square 44 wide and a circle 42 across. The Vault
// picture includes the wall outside the fence and is fitted to the fence.
const floors={
 vault:['p1',25.5,22,false,.3,'#ffe9c9'],
 thordan:['p2',21,21,true,.34],
 steps:['p3',22,22,false],
 alternate:['p5',21,21,true],
 last:['p7',21,21,true,.2]
}
// The Vault comes back between the eyes and Alternate Thordan.
const floorOf=id=>{const p=data.find(it=>it.id===id).p;return p===1||id==='rescue'?'vault':['thordan','steps','steps','alternate','steps','last'][p-2]}
const markSetOf=id=>floorOf(id)==='vault'?'vault':'field'
// The crystals on the rim. Places and sizes are fitted to in-game screenshots
// with the camera solved from the waymarks. Yalms. Round floors: small ones
// 20.87 from the centre, one every four degrees with one due east, and a large
// one 21.85 out in each of the eight directions. Square floors: small ones on a
// chain 22.2 out, thirty gaps to a side and one in every corner. The shapes and
// the drawn scale are those of the TOP floor: a small one is .57 tall and .165
// wide, a large one .86 tall and 1.02 wide, drawn 1.8 times that size to stay
// readable. They stand upright in game, so their height is laid outwards.
const crystalScale=1.8,crystalRing=20.87,crystalStar=21.85,crystalFence=22.2,crystalGaps=30
const crystalsOf=round=>round
 ?seq(90).map(n=>n*4+90).map(a=>[pol(a,crystalRing),a])
 :[0,90,180,270].flatMap(a=>seq(crystalGaps).map(n=>[turn([crystalFence*(2*n/crystalGaps-1),-crystalFence],a),a-(n?0:45)]))
const facet=(shapes,spots,attrs)=>'<path d="'+spots.map(([[x,z],angle])=>shapes.map(shape=>'M'+shape.map(p=>{
 const [u,h]=turn([p[0]*crystalScale,-p[1]*crystalScale],angle)
 return ((x+u)*unit).toFixed(2)+' '+((z+h)*unit).toFixed(2)
}).join('L')+'z').join('')).join('')+'" '+attrs+'/>'
function floorRim(key){
 const round=floors[key][3],small=crystalsOf(round),large=round?seq(8).map(n=>[pol(n*45,crystalStar),n*45]):[]
 const w=.0825,top=[0,.573],bottom=[0,0],r1=[w,.45],r2=[w,.12],l1=[-w,.45],l2=[-w,.12],mirror=shape=>shape.map(([u,h])=>[-u,h])
 const gem=[[0,0],[.115,.285],[0,.43],[-.115,.285]],arm=[[.508,.857],[.183,.81],[.07,.68],[.12,.56],[.3,.6]],triangle=[[0,.346],[.183,.67],[-.183,.67]]
 return '<g data-rim="small">'+facet([[top,r1,r2,bottom,l2,l1]],small,'fill="#f4f1ea"')+facet([[top,[0,.3],l2,l1]],small,'fill="#a8957f"')+facet([[[0,.2],r2,bottom,l2]],small,'fill="#6f8fff"')+'</g>'+
  (large.length?'<g data-rim="large" stroke-linejoin="round">'+facet([gem,arm,mirror(arm)],large,'fill="#e4eef0"')+
   facet([[[0,.07],[.06,.28],[0,.36],[-.06,.28]],[[.4,.81],[.2,.75],[.15,.65],[.27,.65]],[[-.4,.81],[-.2,.75],[-.15,.65],[-.27,.65]]],large,'fill="#e9b98a"')+
   facet([triangle],large,'fill="#f6fbfb"')+facet([[[0,.43],[.1,.62],[-.1,.62]]],large,'fill="#eeb883"')+'</g>':'')
}
