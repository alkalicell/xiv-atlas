// What the shared pages need to know about this site.
module.exports={
 name:'絕 龍詩戰爭',english:"Dragonsong's Reprise (Ultimate)",short:'DSR',series:'絕境戰',state:'監修中',art:'p7.jpg',
 phases:7,phaseRow:4,
 // Names of the saved settings. Visitors keep theirs from the old address.
 store:'dragonsong',
 // Every mechanic is a script in scenes.js. That gives the site the shared
 // engine, sheets and checks.
 scenes:true,
 // In this order. The build and the tests run those before the page's own.
 engine:['../shared/base','../shared/draw','guide','invuln','ways','../shared/timeline','../shared/stage','floor','../shared/field','scenes','effects','../shared/status','brief','shots'],
 page:['site','../shared/app','skills','../shared/names'],
 // Party settings that a sheet's links carry over to the other guides.
 keep:['jobs'],
 tools:`<button type="button" data-act="partySetup" id="partySetup" aria-haspopup="dialog" aria-controls="modal" data-icon="roster">隊伍組成</button>
`,
 damageLead:'護盾只抵一次。',
 damageNote:'每人約承傷已按分攤人數換算。減傷技能按剩餘傷害相乘。',
 damageSources:` <p>承傷參考值採 <a href="https://ffxiv.tuufless.com/elemental/dsr/mitigation/" target="_blank" rel="noopener">Tuufless 減傷頁</a>的未減傷區間。預設血量也取自該頁：坦克 93,000，非坦採法系的 58,000。裝備、防禦、傷害浮動與距離都會影響結果，門檻僅對列出的估值成立。</p>
`
}
