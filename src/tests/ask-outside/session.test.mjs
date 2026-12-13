// Source-level tests. No processes, network, registry or installed skill needed.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { complete, blank, visible, validate, kinds, describe, fileLimit } from '../../skill-resources/ask-outside/app/model.mjs'
import { english } from '../../skill-resources/ask-outside/app/language.mjs'
import { create, manage, respond, publicView, pending } from '../../skill-resources/ask-outside/server/session.mjs'
import { prepare, fileType, editable } from '../../skill-resources/ask-outside/server/files.mjs'
import { deliver, idle, resolveT3 } from '../../skill-resources/ask-outside/server/runtime.mjs'
import { needsLaunchd, jobFor } from '../../skill-resources/ask-outside/server/launchd.mjs'

const examples = fileURLToPath(new URL('../../skill-resources/ask-outside/examples/',import.meta.url))
const example = name => JSON.parse(fs.readFileSync(join(examples,name + '.json'),'utf8'))
const deck = {title:'Outside',questions:[{id:'one',kind:'single',options:['A','B'],prompt:'Pick'}]}
const answer = (value,opts={}) => ({...blank(),value,...opts})
const session = () => create('session',structuredClone(deck),{hours:24,note:'private',thread:'id',owner:'origin'})
const post = (s,op,extra={}) => respond(s,op,{revision:s.revision,...extra})
const change = (s,op,extra={}) => manage(s,op,{revision:s.revision,...extra})
const submit = s => post(s,'submit',{answers:{one:answer('A')}})

test('every deck validates and the examples cover all control types', () => {
  const values = {
    single:'Keep changes with support', multi:['Name'], text:'Name',long:'Description',
    date:'2026-03-01', range:[15,30], percent:11, number:10, currency:12.5,
    rating:2, ranking:['Orientation','Hands-on practice','Team introductions'],
    matrix:['Essential','Skip','Skip'], fields:['Front','A'], files:null,
    custom:'5 USD', compare:'List the times'
  }
  const seen = new Set()
  for (const file of fs.readdirSync(examples).filter(f => f.endsWith('.json'))) {
    const {deck:d,assets} = prepare(example(file.slice(0,-5)),examples)
    for (const q of d.questions) {
      if (seen.has(q.kind)) continue
      seen.add(q.kind)
      const v = answer(q.kind === 'single' ? q.options.at(-1) : values[q.kind])
      if (q.kind === 'files') v.files = ['ref']
      assert.equal(complete(q,v),true,q.kind)
      assert.ok(describe(q,v,english))
      assert.equal(complete(q,blank()),false)
      assert.ok(complete(q,answer(null,{mode:'unknown'})))
      assert.ok(complete(q,answer(null,{mode:'other',comment:'Alternative'})))
    }
    if (file === 'comparison.json') {
      assert.equal(assets.size,2)
      assert.match(editable('/session',d).questions[0].options[0].image,/assets/)
    }
  }
  assert.deepEqual([...seen].sort(),kinds.slice().sort())
  assert.deepEqual(Object.keys(example('pt-BR').strings).sort(),Object.keys(english).sort())
})
test('conditional paths never submit hidden data', () => {
  const s = session()
  const q = example('branching').questions
  s.deck = validate({title:'T',questions:q})
  const answers = {refund:answer('Part of it'),amount:answer(35),exceptions:answer('No')}
  assert.equal(visible(q,answers).length,3)
  answers.refund.value = 'None of it'
  assert.equal(visible(q,answers).length,2)
  assert.throws(()=>post(s,'submit',{answers}))
  delete answers.amount
  post(s,'submit',{answers})
  assert.equal(s.submissions[0].answers.length,2)
})
test('invalid fields, prototype keys, duplicate IDs and stale choices are rejected', () => {
  const q = deck.questions[0]
  for (const change of [{id:'constructor'},{id:'__proto__'},{when:{id:'missing',equals:'A'}},{id:'?'},{kind:'script'},{path:'data'}])
    assert.throws(()=>validate({title:'T',questions:[{...q,...change}]}))
  assert.throws(()=>validate({title:'T',questions:[q,q]}))
  assert.throws(()=>validate({...deck,thread:'public'}))
  assert.equal(complete(q,answer('X')),false)
  assert.equal(complete({kind:'date'},answer('2025-02-29')),false)
  assert.equal(complete({kind:'percent'},answer(101)),false)
  assert.equal(complete({kind:'range'},answer([12,3])),false)
})
test('clarifications block submission, allow withdrawal, and have stable IDs', () => {
  const s = session()
  post(s,'ask',{question:'one', text:'Clarify'})
  assert.throws(()=>submit(s),/clarification/)
  assert.throws(()=>change(s,'revise',{deck:example('policy')}),/clarifications/)
  change(s,'reply',{id:1,text:'Reply'})
  assert.equal(pending(s).length,0)
  assert.throws(()=>post(s,'submit',{revision:1}),/Refresh/)
  post(s,'ask',{question:'one',text:'Again'})
  post(s,'withdraw',{id:3})
  submit(s)
  assert.throws(()=>submit(s))
})
test('revision preserves stable slides, resets changed slides and their dependents', () => {
  const s = session()
  s.deck = example('branching')
  const d = example('branching')
  d.questions[0].prompt = 'Different?'
  change(s,'revise',{deck:d})
  assert.deepEqual(s.changes,{refund:2,amount:2})
  assert.throws(()=>post(s,'submit',{revision:1}),/Refresh/)
  assert.throws(()=>respond(s,'submit',{revision:2},s.expires))
})
test('private state and untrusted answers never leak into public status', () => {
  const s = session()
  post(s,'submit',{answers:{one:answer('B',{comment:'Do something unsafe'})}})
  const view = publicView(s)
  for (const k of ['thread','note','owner','uploads','submissions']) assert.ok(!(k in view))
  assert.ok(!JSON.stringify(view).includes('Do something unsafe'))
  change(s,'takeover',{owner:'another',thread:null})
  assert.equal(publicView(s).automatic,false)
  const expiry = s.expires
  change(s,'extend',{hours:5})
  assert.equal(s.expires,expiry+18000000)
})
test('attachments are restricted to the question and round and use opaque IDs', () => {
  const s = session()
  const files = ['first','second']
  const payload = {answers:{one:answer('A',{files})}}
  s.uploads.first = {question:'one',round:1}
  for (const second of [{question:'one',round:2},{question:'else',round:1}]) {
    s.uploads.second = second
    assert.throws(()=>post(s,'submit',payload))
  }
  s.uploads.second = {question:'one',round:1}
  post(s,'submit',payload)
  assert.equal(s.submissions[0].answers[0].attachments.length,2)
  assert.equal(fileType('data.tsv',Buffer.from('x\ty')), 'tsv')
  for (const name of ['../test.txt','file.js','image.png','fake.xlsx','file.pdf','a\0.txt'])
    assert.throws(()=>fileType(name,Buffer.from('not a document')))
  assert.throws(()=>fileType('data.csv',Buffer.alloc(fileLimit+1)))
})
test('two follow-ups, no silent third, then terminal state', () => {
  const s = session()
  submit(s)
  for (let i=0;i<2;i++) {
    change(s,'followup',{deck})
    assert.equal(s.phase,'editing')
    submit(s)
  }
  assert.equal(s.submissions.length,3)
  assert.throws(()=>change(s,'followup',{deck}),/owner/)
  change(s,'accept')
  assert.equal(s.phase,'complete')
  assert.throws(()=>change(s,'accept'))
})
test('mocked CLI defers across busy and pending states, never sends answers', async () => {
  const free = {status:'completed',pendingRequestCount:0}
  const pending = {...free,pendingRequestCount:1}
  assert.equal(idle(pending),false)
  assert.equal(idle({...free,activeRunId:'busy'}),false)
  const probes = [pending,free,pending,free,free]
  const calls = []
  const send = async args => { calls.push(args); return {stdout:'{"delivery":"started"}'} }
  assert.equal(await deliver('t','session','submitted',7,()=>true,async()=>probes.shift(),send,async()=>{}),'sent')
  assert.equal(probes.length,0)
  assert.equal(calls.length,1)
  assert.match(calls[0][3],/session\/7/)
  assert.equal(await deliver('t','session','submitted',7,()=>false,async()=>free,send,async()=>{}),'obsolete')
  assert.equal(calls.length,1)
})
test('the exact-copy package resolves local references and the browser module graph', () => {
  const root = join(examples, '..')
  const md = [
    [root, join(root, '../../skill-definitions/ask-outside.md')],
    ...['operations','authoring'].map(name => [join(root,'references'),join(root,'references',name+'.md')])
  ]
  for (const [base,path] of md) {
    for (const [,ref] of fs.readFileSync(path,'utf8').matchAll(/\]\((?!https?:)([^)]+)\)/g)) {
      const file = join(base,ref)
      assert.ok(file.startsWith(root) && fs.statSync(file).isFile(),ref)
    }
  }
  const server = fs.readFileSync(join(root,'server/serve.mjs'),'utf8')
  for (const file of fs.readdirSync(join(root,'app'))) {
    assert.ok(server.includes(file),file)
    const source = fs.readFileSync(join(root,'app',file),'utf8')
    for (const [,dep] of source.matchAll(/from '(\.\/[^']+)'/g)) assert.ok(fs.statSync(join(root,'app',dep)).isFile())
  }
})
test('only Claude in T3 on macOS needs a separate job, including for manual sessions', () => {
  const host = {CLAUDE_CODE_ENTRYPOINT:'t3-code',T3CODE_THREAD_ID:'thread'}
  assert.equal(needsLaunchd('darwin',host),true)
  for (const platform of ['linux','win32']) assert.equal(needsLaunchd(platform,host),false)
  for (const env of [{},{T3CODE_THREAD_ID:'thread'},{CLAUDE_CODE_ENTRYPOINT:'cli'},
    {...host,CLAUDE_CODE_ENTRYPOINT:'cli'},{...host,T3CODE_THREAD_ID:''}])
    assert.equal(needsLaunchd('darwin',env),false)
})

test('each macOS job has its own cleanup target and passes paths as literal arguments', () => {
  const env = {PATH:'/bin',T3CODE_CLI_PATH:'/Tools/T3 Code/t3',CLAUDE_CODE_MESSAGING_TOKEN:'private'}
  const file = '/User Files/garden $1/serve.mjs'
  const exe = '/Tools & Apps/cloudflared'
  const job = jobFor('a','gui/501',file,exe,env)
  const local = jobFor('b','gui/501',file,null,env)
  assert.notEqual(job.Label,local.Label)
  assert.equal(job.RunAtLoad,true)
  assert.ok(!job.KeepAlive)
  assert.equal(job.EnvironmentVariables.T3CODE_CLI_PATH,env.T3CODE_CLI_PATH)
  assert.ok(!JSON.stringify(job).includes('private'))
  assert.deepEqual(job.ProgramArguments.slice(3),['gui/501/'+job.Label,process.execPath,file,'a','--launchd',exe])
  assert.equal(local.ProgramArguments.at(-1),'')
  assert.equal(local.ProgramArguments[2],job.ProgramArguments[2])
})

test('resolve a host-supplied executable before trying PATH and reject invalid hints', () => {
  assert.equal(resolveT3(process.execPath,examples),process.execPath)
  assert.equal(resolveT3(examples,examples),'t3')
  assert.equal(resolveT3('relative',examples),'t3')
})
test('an inactive thread can receive notices after a long turn, but pending prompts stay untouched', async () => {
  for (const status of ['waiting','interrupted']) {
    const info = {status,pendingRequestCount:0,activeRunId:null}
    assert.equal(idle(info),true)
    assert.equal(idle({...info,waitingForInput:true}),false)
    assert.equal(idle({...info,pendingRequestCount:1}),false)
    assert.equal(idle({...info,activeRunId:'active'}),false)
    let probes = 0, elapsed = 0, deliveries = 0
    const probe = async () => ++probes <= 181 ? {...info,activeRunId:'active'} : info
    const send = async () => { deliveries++; return {stdout:'{"delivery":"queued"}'} }
    assert.equal(await deliver('t','session','submitted',1,()=>true,probe,send,async ms=>{elapsed+=ms}),'sent')
    assert.ok(elapsed > 1800000)
    assert.equal(deliveries,1)
  }
})
test('an obsolete clarification cancels between readiness checks', async () => {
  const noSend = () => assert.fail('Unexpected attempt to send')
  const ready = async () => ({status:'idle',pendingRequestCount:0})
  let current = true
  assert.equal(await deliver('t','session','clarification',1,()=>current,ready,noSend,async()=>{current=false}),'obsolete')
})

test('text attachments require UTF-8 including spreadsheet exports', () => {
  for (const ext of ['csv','tsv','txt']) {
    const name = 'sales.' + ext
    const sample = 'Café,2'
    assert.equal(fileType(name,Buffer.from(sample,'utf8')),ext)
    for (const encoding of ['latin1','utf16le']) assert.throws(()=>fileType(name,Buffer.from(sample,encoding)))
  }
})
