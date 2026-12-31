// What the shared pages need to know about this site.
// Closed until it is approved: take out ready to publish it.
module.exports={
 ready:false,
 name:'絕 光暗未來殲滅戰',english:'Futures Rewritten (Ultimate)',short:'FRU',series:'絕境戰',art:'p2.jpg',
 phases:5,phaseRow:5,
 // Names of the saved settings.
 store:'futures',
 // Every mechanic is a script in scenes.js. That gives the site the shared
 // engine, sheets and checks.
 scenes:true,
 // In this order. The build and the tests run those before the page's own.
 engine:['../shared/base','../shared/draw','guide','../shared/timeline','../shared/stage','floor','../shared/field','scenes','effects','../shared/status','brief','shots'],
 page:['site','../shared/app','skills','../shared/names'],
 damageLead:'護盾只抵一次。',
 damageNote:'本戰的承傷數字還沒整理，目前只列承傷對象。',
 damageSources:` <p>預設血量取自 <a href="https://ffxiv.tuufless.com/mana/fru/mitigation/" target="_blank" rel="noopener">Tuufless 減傷頁</a>：坦克 225,000，非坦採法系的 142,000。各招的承傷還沒有可引用的數據，所以不列估值。</p>
`
}
