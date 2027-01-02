// What the shared pages need to know about this site.
module.exports={
 name:'絕 妖星亂舞',english:'Dancing Mad (Ultimate)',short:'DMU',series:'絕境戰',state:'監修中',art:'p2.jpg',
 phases:5,phaseRow:5,
 // Names of the saved settings.
 store:'dancing-mad',
 // Every mechanic is a script in scenes.js. That gives the site the shared
 // engine, sheets and checks.
 scenes:true,
 // In this order. The build and the tests run those before the page's own.
 engine:['../shared/base','../shared/draw','guide','invuln','ways','../shared/timeline','../shared/stage','floor','pixel','../shared/field','scenes','effects','../shared/status','brief','shots'],
 page:['site','../shared/app','skills','../shared/names'],
 // Party settings that a sheet's links carry over to the second guide.
 keep:['jobs'],
 tools:`<button type="button" data-act="partySetup" id="partySetup" aria-haspopup="dialog" aria-controls="modal" data-icon="roster">隊伍組成</button>
`,
 damageLead:'護盾只抵一次。',
 damageNote:'本戰的承傷數字還沒整理，目前只列承傷對象。',
 damageSources:''
}
