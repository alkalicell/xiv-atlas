// Run the same positional engine in Node and in the browser.
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
process.chdir(path.join(__dirname,'..'))
const game = ['guide','arena','floor','effects','brief'].map(name => fs.readFileSync('docs/'+name+'.js','utf8')).join('\n')
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8')
if(process.argv.includes('--test')){
  const test = `const assert=require('node:assert/strict'), svgStub={},document={querySelector:q=>(svgStub[q]??={})}, follow=-1\n`
  Function('require',test+game+'\n'+read('scenarios.js')+'\n'+read('positions.js'))(require)
} else {
  fs.mkdirSync('.build',{recursive:true})
  Function('require',game+'\n'+read('sheets.js'))(require)
  if(process.argv.includes('--jpg')){
    for(const lang of ['zh','en','ja']) for(const guide of ['lily','moogle','tuufless','lily-diff','moogle-diff','tuufless-diff']){
      execFileSync(process.execPath,['tools/jpeg.cjs',lang,guide],{stdio:'inherit'})
    }
  }
}
