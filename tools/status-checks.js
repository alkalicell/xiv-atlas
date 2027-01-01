// Status icons in the descriptions: every word leads to a known status with a
// picture, and the text around the icons stays as it was written.
{
 const pictures=require('node:fs')
 for(const [place,words] of Object.entries(statusWords)){
  assert(place==='all'||blocksOfFight.some(block=>block.id===place),'statusWords has no mechanic '+place)
  for(const [word,ids] of Object.entries(words))for(const id of [ids??[]].flat()){
   assert(effectInfo[id],'no status '+id+' for '+word)
   assert(pictures.existsSync(siteFolder+statusSrc(id)),'missing status picture '+id)
  }
 }
 let lines=0
 for(const {id,intro} of blocksOfFight){
  const drawn=withStatusIcons(intro,id)
  assert.equal(drawn.replace(/<img class="effectIcon"[^>]*>\u2060|<span class="iconLine">|<\/span>/g,''),intro,id)
  lines+=drawn.split('"iconLine"').length-1
 }
 console.log('OK '+lines+' lines of the descriptions show status icons')
}
