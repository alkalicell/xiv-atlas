// Who takes which tank buster invulnerable. This file is the only place to change
// it: the animation, the rows beside the map and the party settings all read it.
// Sources and recasts stand in sites/dmu/POSITIONS.md.
const tankNames=['戰士','騎士','暗黑騎士','絕槍戰士']
const invuln=['死鬥','神聖領域','行屍走肉','超火流星']
const recast=[240,420,300,360]
// Jobs of MT and ST, as indices into tankNames.
const defaultJobs=[0,1]
let jobPair=defaultJobs.slice()
// P1 depends on the jobs, written as MT then ST. 0 is MT, 1 is ST. A buster that is
// not listed is taken with cooldowns.
const openingAxis={
 '01':{image2:1,hyper2:0},'10':{ruin:0,hyper2:1},
 '02':{image2:1,hyper2:0},'20':{image2:0,hyper2:1},
 '03':{image2:1,hyper2:0},'30':{image2:0,hyper2:1},
 '12':{ruin:0,hyper2:1},'21':{image2:1,hyper2:0},
 '13':{ruin:0,hyper2:1},'31':{image2:0,hyper2:1},
 '23':{image2:1,hyper2:0},'32':{image2:0,hyper2:1}
}
// From P3 on the guides say who is first, whatever the jobs are.
const laterAxis={crystals:0,holes1:1,orchestra:0,orchestra2:1}
// In the order of the fight: phase, name, seconds since the pull, and the
// second of the phase at which the first hit lands.
const invulnMoments={
 ruin:[1,'惡狠狠 1',16,15.6],image2:[1,'惡狠狠 2',98,97.1],hyper2:[1,'超驅動 2',136,135.6],
 crystals:[3,'大雷電 1',478,91.3],holes1:[3,'大雷電 4',596,208.5],
 orchestra:[5,'交響曲 1',941,38.6],orchestra2:[5,'交響曲 2',1033,130.6]
}
// The tank who is invulnerable in this mechanic. Undefined where nobody is.
const invulnTank=(id,jobs=jobPair)=>({...openingAxis[jobs.join('')],...laterAxis})[id]
const skillOf=tank=>invuln[jobPair[tank]]
const invulnPlan=(jobs=jobPair)=>Object.entries(invulnMoments).flatMap(([id,[p,when,at]])=>{
 const tank=invulnTank(id,jobs)
 return tank===undefined?[]:[{id,p,when,at,tank,who:roles[tank],job:tankNames[jobs[tank]],skill:invuln[jobs[tank]]}]
})
// The one-page guides hold for every pair of tanks and leave the names out.
let showInvuln=true
