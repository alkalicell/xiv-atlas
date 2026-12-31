// The published preset truncates the diagonal coordinates to three decimals.
const marks=[['A',100,87],['1',109.192,90.808],['B',113,100],['2',109.192,109.192],['C',100,113],['3',90.808,109.192],['D',87,100],['4',90.808,90.808]]
const wayCoords=([m,x,z])=>[(x-100)*unit,(z-100)*unit]
const floorRefs=['01/program_loop_setup','02/omega_mf_01','03/transition_01','04/blue_screen_1_1','05a/run_dynamis_delta_01','06/alpha_omega_aa']
// Quarter turns move a waymark around the field. Its sign stays upright.
const way=(m,i,turn=0)=>waymark(...m,spinPoint(wayCoords(m),turn))
// [file, half width, inner edge of the barrier, floor scale, dx, dy, barrier dx, dy]
// The first two are source pixels, the shifts are yalms. Inside the barrier the
// sources are up to 1.2 % too large. P1 is fitted to the hexagon seams of the
// in-game screenshot: tiles 2 wide, rows 3.4 apart, a seam through the centre.
// P2, P5 and P6 are fitted to their concentric rings.
const plates=[null,['1',275,239,.9877,.1,0,0,0],['2',372,325,.999,-.07,.04,-.05,.04],['34',259,224,1,0,0,0,0],['34',259,224,1,0,0,0,0],['5',519,454,.995,.01,.03,-.04,.02],['6',460,404,.991,-.1,-.17,-.07,-.16]]
function plateArt([name,half,edge,scale,dx,dy,rimX,rimY]){
 const layer=(k,x,y)=>{const r=half*205/edge*k;return sprite('assets/p'+name+'.jpg',x*unit-r,y*unit-r,2*r,2*r)}
 return layer(1,rimX,rimY)+(scale===1?'':'<g clip-path="url(#plateFloor)">'+layer(scale,dx,dy)+'</g>')
}
// All three diagrams have the same 500 px battlefield. The original images
// stay in their own coordinate systems. Only the unannotated sections show.
// Their ring pattern sits .85 yalm too far north and .13 west of the field, so
// move it back. The plate below shows through the thin gap this leaves in the north.
function transitionFloor(){
 const scale=205/250*1.006,shift=[.13*unit,.85*unit]
 const layer=(clip,img,x,y,w,h)=>'<g clip-path="url(#'+clip+')">'+sprite('reference/'+img+'.jpg',x,y,w,h)+'</g>'
 return '<g clip-path="url(#clip)"><g transform="translate('+shift+') scale('+scale+')" clip-path="url(#transitionDisc)">'+
  sprite('reference/arena-3.jpg',-262.5,-262.5,525,526)+
  layer('transitionSides','transition_03',-262.5,-262.5,525,526)+
  layer('transitionCentre','hello_world_0_0a',-250,-250,500,500)+'</g></g>'
}
// The crystals on the rim are landmarks: a large one at each of the eight
// directions and eight small ones between each pair, one every five degrees.
// Sizes and distances are fitted to the in-game screenshot with its camera
// solved from the waymarks. All stand upright in game, so their height is laid
// outwards from the spot they stand on. Yalms: small ones stand 19.97 from the
// centre, .57 tall and .165 wide. Large ones 20.12, .86 tall and 1.02 wide.
// They are drawn 1.8 times that size to stay readable, at their true positions,
// and as paths, so they stay sharp at any size. All copies of a
// facet share one path.
const crystalStep=5,crystalScale=1.8,smallCrystalAt=19.97,largeCrystalAt=20.12
const largeCrystals=seq(8).map(n=>n*45)
const smallCrystals=seq(360/crystalStep).map(n=>n*crystalStep).filter(a=>a%45)
// Shapes are lists of [sideways, height] in yalms.
function facet(shapes,angles,radius,attrs){
 let d=''
 for(const angle of angles){
  const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  for(const shape of shapes)d+='M'+shape.map(([u,h])=>{
   const x=u*unit*crystalScale,y=-(radius+h*crystalScale)*unit
   return (x*c-y*s).toFixed(2)+' '+(x*s+y*c).toFixed(2)
  }).join('L')+'z'
 }
 return '<path d="'+d+'" '+attrs+'/>'
}
function crystalRim(){
 const w=.0825,top=[0,.573],bottom=[0,0],r1=[w,.45],r2=[w,.12],l1=[-w,.45],l2=[-w,.12]
 const small=(shape,attrs)=>facet([shape],smallCrystals,smallCrystalAt,attrs)
 const large=(shapes,attrs)=>facet(shapes,largeCrystals,largeCrystalAt,attrs)
 const mirror=shape=>shape.map(([u,h])=>[-u,h])
 const gem=[[0,0],[.115,.285],[0,.43],[-.115,.285]],arm=[[.508,.857],[.183,.81],[.07,.68],[.12,.56],[.3,.6]]
 const triangle=[[0,.346],[.183,.67],[-.183,.67]]
 return '<g data-rim="small">'+
  small([top,r1,r2,bottom,l2,l1],'fill="#f4f1ea"')+small([top,[0,.3],l2,l1],'fill="#a8957f"')+
  small([[0,.2],r2,bottom,l2],'fill="#6f8fff"')+
  '</g><g data-rim="large" stroke-linejoin="round">'+
  large([gem,arm,mirror(arm)],'fill="#e4eef0"')+
  large([[[0,.07],[.06,.28],[0,.36],[-.06,.28]],[[.4,.81],[.2,.75],[.15,.65],[.27,.65]],[[-.4,.81],[-.2,.75],[-.15,.65],[-.27,.65]]],'fill="#e9b98a"')+
  large([triangle],'fill="#f6fbfb"')+large([[[0,.43],[.1,.62],[-.1,.62]]],'fill="#eeb883"')+'</g>'
}
const plateLayers=phase=>plateArt(plates[phase])+(plates[phase][0]==='34'?transitionFloor():'')
const floorFiles=phase=>[...new Set([...plateLayers(phase).matchAll(/<image href="([^"]+)"/g)].map(m=>m[1]))]
let currentFloor=0
// Which map a walkthrough stands on, and the images each map needs.
const floorKeys=phases.map((_,i)=>i+1),floorOf=id=>data.find(it=>it.id===id).p
const showFloor=id=>makeField(floorOf(id))
function makeField(phase){
 if(currentFloor===phase)return
 currentFloor=phase
 const plate=plates[phase]
 $('#defs').innerHTML=strandDefs()+castDefs()+signDefs+` <clipPath id="clip"><circle r="205"/></clipPath>
 <clipPath id="plateFloor"><circle r="${(205*plate[3]-2).toFixed(1)}"/></clipPath>
 <clipPath id="transitionDisc"><circle r="248"/></clipPath>
 <clipPath id="transitionSides"><rect x="-197" y="-23" width="122" height="46"/><rect x="75" y="-23" width="122" height="46"/></clipPath>
 <clipPath id="transitionCentre"><rect x="-78" y="-24" width="156" height="48"/></clipPath>
 <clipPath id="outer"><circle r="232"/></clipPath>`+
 [blue,green,red].map(c=>`<radialGradient id="c${c.slice(1)}" cy="0" r="1"><stop stop-color="${c}"/><stop offset="1" stop-color="${c===red?'#bd304e':c===green?'#07845b':'#2b55bd'}"/></radialGradient>`).join('')
 let f='<g id="ground"><g clip-path="url(#outer)">'+plateLayers(phase)+circle(O,238,'none',0,'#000715',phase===5?.36:phase===2?.26:.18)+'</g>'+crystalRim()+'</g>'
 f+=marks.map((m,i)=>way(m,i)).join('')
 $('#floor').innerHTML=f
}
