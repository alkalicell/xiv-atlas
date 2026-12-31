// Run the same engine in Node and in the browser.
const fs = require('node:fs')
const path = require('node:path')
process.chdir(path.join(__dirname,'..'))
const game = ['guide','arena','floor','scenes','effects','brief','shots'].filter(name => fs.existsSync('docs/'+name+'.js')).map(name => fs.readFileSync('docs/'+name+'.js','utf8')).join('\n')
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8')
if(process.argv.includes('--test')){
  const stub = `const assert=require('node:assert/strict'),svgStub={},document={querySelector:q=>(svgStub[q]??={})},follow=-1\n`
  Function('require','process',stub+game+'\n'+read('rules.js')+'\n'+(fs.existsSync(path.join(__dirname,'checks.js'))?read('checks.js'):''))(require,process)
} else {
  Function('require',game+'\n'+read('sheets.js'))(require)
}
