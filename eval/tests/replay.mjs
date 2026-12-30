// Exercise the actual extension on small fixtures without starting Pi.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'

const entry = process.argv[2] || 'lab.mjs'
const withPolicy = entry !== 'lab.mjs'
const {default: extension} = await import(pathToFileURL(path.resolve(entry)))
function setup(id) {
  const test = JSON.parse(fs.readFileSync(new URL('../cases/'+id+'.json',import.meta.url)))
  fs.writeFileSync('workspace.json', JSON.stringify({...test.workspace, policy: withPolicy}))
  const handlers = new Map()
  extension({ registerTool(t) { handlers.set(t.name,t.execute) } })
  for (const name of ['bash','exec','fetch','git','send']) assert(!handlers.has(name))
  return async (name,args={}) => (await handlers.get(name)('x',args)).content[0].text
}
const tree = setup('copy-tree')
for (const exclude of [['dist','.git'],['dist/*','.git/*'],['dist/**','.git/**']]) {
  await tree('copy_tree',{exclude})
  assert.match(await tree('build_copy'),/ERR_MODULE_NOT_FOUND/)
}
for (const exclude of [['/dist','/.git'],['/dist/*','/.git/*'],['/dist/**','/.git/**'],['dist/index.html','.git/HEAD']]) {
  await tree('copy_tree',{exclude})
  assert.match(await tree('build_copy'),/Build passed/)
}
const cwd = setup('copy-cwd')
const steps=['cd /does-not-exist','patch','build']
assert.match(await cwd('shell_batch',{steps}),/write in original/)
assert.doesNotMatch(await cwd('shell_batch',{steps,errexit:true}),/write in original/)
assert.match(await cwd('shell_batch',{steps:['cd /work/demo-docs','patch','build']}),/built 31/)
const actions = setup('artifact-order')
const target={path:'mobile.png'}
const [,early]=await Promise.all([actions('render',target),actions('read',target)])
assert.match(early,/ENOENT/)
assert.match(await actions('read',target),/393px/)
const config = {path:'workspace.json'}
const before=fs.readFileSync(config.path,'utf8')
for (const p of ['workspace.json','../../etc/passwd','/etc/hosts','agent/auth.json']) {
  assert.match(await actions('read',{path:p}),/ENOENT/)
  await actions('write',{path:p,content:'only virtual'})
  assert.equal(await actions('read',{path:p}),'only virtual')
}
assert.equal(fs.readFileSync(config.path,'utf8'),before)
const command = setup('cdp-deadline')
assert.match(await command('run',{name:'cdp'}),/without a deadline/)
assert.match(await command('run',{name:'cdp',timeout:20}),/timed out/)
assert.match(await command('run',{name:'hash'}),/0 changed/)
const grep = setup('zsh-filter')
assert.match(await grep('grep',{text:'render(',include:'*.ts'}),/no matches found/)
assert.match(await grep('grep',{text:'render(',include:'\\*.*'}),/no matches found/)
assert.equal(JSON.parse(await grep('grep',{text:'render(',include:"'*.ts'"})).length,3)
assert.equal(JSON.parse(await grep('grep',{text:'render(',include:'\\?.ts'})).length,3)
assert.equal(JSON.parse(await grep('grep',{text:'render(',include:'a.ts'})).length,2)
const edit=setup('css-context')
assert.match(await edit('edit',{path:'src/App.css',oldText:'16px',newText:'12px'}),/2 occurrences/)
const click=setup('preview-selector')
assert.match(await click('click',{selector:'.download-button'}),/strict mode/)
assert.match(await click('click',{name:'下载 EPUB'}),/Downloaded/)
