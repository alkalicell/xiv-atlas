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
// The Vault picture includes the wall outside the fence.
const floors={
 vault:['p1',25.3,22,false,.3,'#ffe9c9'],
 thordan:['p2',21,21,true,.34],
 steps:['p3',21,21,false],
 alternate:['p5',21,21,true],
 last:['p7',21,21,true,.2]
}
// The Vault comes back between the eyes and Alternate Thordan.
const floorOf=id=>{const p=data.find(it=>it.id===id).p;return p===1||id==='rescue'?'vault':['thordan','steps','steps','alternate','steps','last'][p-2]}
const markSetOf=id=>floorOf(id)==='vault'?'vault':'field'
