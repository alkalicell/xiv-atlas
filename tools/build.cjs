// Run the same positional engine in Node and in the browser.
const fs = require('node:fs')
const path = require('node:path')
process.chdir(path.join(__dirname,'..'))
const game = ['guide','arena','floor','effects','brief'].map(name => fs.readFileSync('docs/'+name+'.js','utf8')).join('\n')
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8')
if(process.argv.includes('--test')){
  const test = `const assert=require('node:assert/strict'), svgStub={},document={querySelector:q=>(svgStub[q]??={})}, follow=-1\n`
  Function('require',test+game+'\n'+read('scenarios.js')+'\n'+read('positions.js'))(require)
} else {
  Function('require',game+'\n'+read('sheets.js'))(require)
}
