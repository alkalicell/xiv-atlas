// The arena of fights whose floors are pictures. A site gives `floors`, the
// waymarks of each guide in `markSets`, and says which of them a mechanic uses.
// What stands around the floor in game, if anything, comes from `floorRim`.
const markNames=[...markOrder],reachOf=id=>floors[floorOf(id)]
const floorKeys=Object.keys(floors),floorFiles=key=>[fileAt('assets/'+floors[key][0]+'.jpg')]
const fieldDefs=`<radialGradient id="nearFall"><stop stop-color="#ff5a3c" stop-opacity=".62"/><stop offset=".55" stop-color="#ff8a3c" stop-opacity=".25"/><stop offset="1" stop-color="#ffb45c" stop-opacity=".05"/></radialGradient>`
let currentFloor=''
function makeField(id,k){
 const key=floorOf(id),set=markSetOf(id),want=key+'/'+set+k
 if(currentFloor===want)return
 currentFloor=want
 const [file,half,reach,round,shade=.1,rim='#9db8dd']=floors[key],r=reach*unit,h=half*unit
 const edge=attrs=>round?'<circle r="'+r+'" '+attrs+'/>':'<rect x="'+(-r)+'" y="'+(-r)+'" width="'+2*r+'" height="'+2*r+'" '+attrs+'/>'
 $('#defs').innerHTML=castDefs()+signDefs+fieldDefs+'<clipPath id="clip">'+edge('')+'</clipPath>'
 $('#floor').innerHTML='<g id="ground">'+(round?'<g clip-path="url(#clip)">':'<g>')+sprite('assets/'+file+'.jpg',-h,-h,2*h,2*h)+edge('fill="#000715" opacity="'+shade+'"')+'</g>'+
  edge('fill="none" stroke="#061020" stroke-width="5" stroke-opacity=".8"')+edge('fill="none" stroke="'+rim+'" stroke-width="1.6" stroke-opacity=".8"')+(typeof floorRim==='function'?floorRim(key):'')+'</g>'+
  markSets[set][k].map(([x,z],i)=>waymark(markNames[i],x,z)).join('')
}
const showFloor=makeField
