// What the shared pages need to know about this site.
module.exports={
 name:'絕 歐米茄驗證戰',english:'The Omega Protocol (Ultimate)',short:'TOP',series:'絕境戰',state:'監修中',art:'p2.jpg',
 phases:6,phaseRow:3,
 // Names of the saved settings. Visitors keep theirs from the old address.
 store:'omega',
 // In this order. The build and the tests run those before the page's own.
 engine:['../shared/base','../shared/draw','guide','../shared/timeline','arena','floor','effects','../shared/status','brief'],
 checks:['scenarios','positions'],
 page:['site','../shared/app','skills','../shared/names'],
 // Party settings that a sheet's links carry over to the second guide.
 keep:['jobs','rays'],sheetScripts:['monitors'],
 tools:`<button type="button" data-act="partySetup" id="partySetup" aria-haspopup="dialog" aria-controls="modal" data-icon="roster">隊伍組成</button>
`,
 damageLead:'護盾只抵一次，連段合計不假設中途補血。',
 damageNote:'每人約承傷已按分攤人數換算。坦克專屬攻擊含職能被動。混合組採非坦基準，點名全是坦克時動畫會換算坦克被動。最低需要減傷已含護盾，右欄為盾吸收後仍需的技能減傷。動畫標示連段合計時，最低需要減傷按連段計算。減傷技能按剩餘傷害相乘。',
 damageSources:` <p>依 <a href="https://docs.google.com/spreadsheets/d/1G10SCv2lJ-42k0bnTduYnBRnOQ5pj9xLs-qMSqJBYb8/edit" target="_blank" rel="noopener">Last Agous 減傷表</a>的每人參考值，坦克專屬攻擊採表內 0.8 倍。預設血量參考 <a href="https://ffxiv.tuufless.com/elemental/top/mitigation/" target="_blank" rel="noopener">Tuufless</a>。裝備、防禦、傷害浮動與距離都會影響結果，門檻僅對列出的估值成立。</p>
 <p>P2 三核爆與分攤採 <a href="https://www.icy-veins.com/ffxiv/the-omega-protocol-ultimate-phase-2-guide" target="_blank" rel="noopener">Icy Veins 的連段樣本</a>。各單擊與連段來自不同樣本，不能直接相加。P3 Hello, World、P6 波動砲後排和流星末段採 Tuufless 法系區間上緣。P5 Ω 採 <a href="https://docs.google.com/spreadsheets/d/1PmSX_yO5GSykt3_Lkh3-LPAOeI2UosCIMLVxmwWEedE/edit" target="_blank" rel="noopener">Kylia 與 Casulius 的減傷表</a>。P6 波動砲前排取自 <a href="https://docs.google.com/spreadsheets/d/103yWCMpHGlGzYnjf63qL9459e464qp1ZJ2vOLeuajpA/edit" target="_blank" rel="noopener">P6 逐職樣本</a>，取整至千。末段核爆與五人分攤同步，兩組都用這段的法系受傷上緣，沒有獨立的分攤數據。</p>
`
}
