// Who takes which hit invulnerable. It follows from the two tank jobs alone. A
// site that loads this gives two things before its scripts:
//   invulnMoments  [id, second, what the plan calls it, second to play from]
//   invulnAxis     for each pair of jobs in ascending order, the jobs that are
//                  invulnerable at each moment. '' means both tanks mitigate.
// Jobs are indices into tankNames.
const tankNames=['戰士','騎士','暗黑騎士','絕槍戰士'],invulnNames=['死鬥','神聖領域','行屍走肉','超火流星']
const defaultJobs=[0,1]
let jobPair=defaultJobs.slice()
const isJobPair=code=>typeof code==='string'&&/^[0-3]{2}$/.test(code)&&code[0]!==code[1]
// The scripts ask for the jobs while they are written, so they start over.
function setJobs(code){
 if(!isJobPair(code))return
 jobPair=[...code].map(Number)
 written.clear()
}
// The tanks, 0 and 1, who are invulnerable at a moment.
const coversOf=(n,jobs=jobPair)=>[0,1].filter(i=>invulnAxis[jobs.slice().sort().join('')][n].includes(jobs[i]))
const momentOf=id=>invulnMoments.findIndex(m=>m[0]===id)
// Where one tank takes the whole mechanic: who, and with which skill.
const coverOf=id=>coversOf(momentOf(id))[0]
const skillOf=(i,jobs=jobPair)=>invulnNames[jobs[i]]
// One line for a mechanic: who uses what.
const coverText=(n,jobs=jobPair)=>{
 const on=coversOf(n,jobs)
 return on.length?on.map(i=>roles[i]+' '+skillOf(i,jobs)).join('，'):'兩坦都開減傷'
}
// The plan of the whole fight. Each line plays its moment unless it is a preview.
const axisRows=(jobs=jobPair,play=true)=>'<span class="invulnAxis wide">'+invulnMoments.map(([id,,when],n)=>{
 const on=coversOf(n,jobs),[i]=on,p=data.find(it=>it.id===id).p
 const cells='<b>P'+p+' '+when+'</b><span>'+(on.length===1?roles[i]+' '+tankNames[jobs[i]]:roles[0]+'、'+roles[1])+'</span><strong'+(on.length?'':' class="swap"')+'>'+(on.length===1?skillOf(i,jobs):on.length?'都開無敵':'兩坦減傷')+'</strong>'
 return play?'<button type="button" data-axis="'+n+'">'+cells+'</button>':'<span>'+cells+'</span>'
}).join('')+'</span>'
// What the page adds: the form, the saved choice and the links.
const partyKey=()=>site.store+'-party'
function readJobs(init){
 let saved=null
 try{saved=JSON.parse(localStorage.getItem(partyKey()))?.jobs}catch{}
 setJobs([init.get('jobs'),saved].find(isJobPair))
}
const jobsQuery=()=>'jobs='+jobPair.join('')
function playAxis(n){
 const [id,at,,from=at-5]=invulnMoments[n]
 setPlaying(false);preserveBranch()
 const pose=timeMap(id,from,true)
 enter(partAt(id,pose))
 t=frame*pose
 rebuild();setPlaying(true);revealField()
}
// The form edits a draft. Closing it in any other way than its button drops it.
function openParty(intro){
 const resume=playing
 setPlaying(false)
 $('#modaltitle').textContent='隊伍組成'
 $('#modalbody').innerHTML='<form id="rosterForm"><p>'+intro+'</p>'+
  '<fieldset><legend>雙坦職業</legend><div class="rosterGrid">'+jobPair.map((job,i)=>'<label>'+roles[i]+'<select data-slot="'+i+'">'+tankNames.map((name,j)=>'<option value="'+j+'"'+(j===job?' selected':'')+'>'+name+'</option>').join('')+'</select></label>').join('')+'</div><div role="status" class="rosterStatus" id="crewNote"></div></fieldset>'+
  '<div class="rosterActions"><button type="button" data-act="close">取消</button><button type="submit">套用設定</button></div></form>'
 const form=$('#rosterForm'),slots=[...form.querySelectorAll('select')],chosen=()=>slots.map(el=>+el.value)
 const show=()=>{$('#crewNote').innerHTML=axisRows(chosen(),false)}
 let previous=jobPair.slice()
 form.onchange=e=>{
  const i=+e.target.dataset.slot
  if(slots[i].value===slots[1-i].value)slots[1-i].value=previous[i]
  previous=chosen()
  show()
 }
 form.onsubmit=e=>{
  e.preventDefault()
  setJobs(chosen().join(''))
  try{localStorage.setItem(partyKey(),JSON.stringify({jobs:jobPair.join('')}))}catch{}
  rebuild();sync();modal.close()
 }
 show()
 modal.addEventListener('close',()=>{if(resume&&!modal.open)setPlaying(true)},{once:true})
 modal.showModal()
 modal.scrollTop=0
}
