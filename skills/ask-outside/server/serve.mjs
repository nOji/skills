import http from 'node:http'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { dirFor, save, load, random, fileType, images, ensure } from './files.mjs'
import { summary, publicView, checkRevision, respond, manage, pending } from './session.mjs'
import { fileLimit } from '../app/model.mjs'
import { tunnel, deliver } from './runtime.mjs'

process.umask(0o077)
const dir = dirFor(process.argv[2])
const app = fileURLToPath(new URL('../app/', import.meta.url))
const secret = random(32), control = random(32)
let s = load(dir,'state')
let live, ending = false, uploads = 0, publicURL, expiry
const content = new Map([
  ['/','text/html'], ['/style.css','text/css'], ['/ui.mjs','text/javascript'],
  ['/model.mjs','text/javascript'], ['/widgets.mjs','text/javascript'], ['/language.mjs','text/javascript']
].map(([key,mime]) => [key, [mime + '; charset=utf-8',fs.readFileSync(join(app, key === '/' ? 'index.html' : key))]]))

const frame = fs.readFileSync(join(app,'frame.html'))

function commit(next) {
  save(dir,'state',next)
  s = next
}
let lastClarification = 0
function notice(type,request) {
  if (!s.thread || ending) return
  const { thread,id,revision,round } = s
  if (type === 'clarification') lastClarification = request
  const current = () => !ending && Date.now() < s.expires && thread === s.thread && round === s.round && (
    type === 'clarification' ? lastClarification === request && pending(s).length > 0 :
    type === 'submitted' ? s.phase === 'submitted' : s.transport === 'lost')
  commit({...s,notification:'pending'})
  deliver(thread,id,type,revision,current).catch(() => 'failed').then(result => {
    if (current() && result !== 'obsolete') commit({...s,notification:result})
  })
}

function send(res,code,value,mime) {
  res.writeHead(code, { 'Content-Type':mime || 'application/json; charset=utf-8' })
  res.end(mime ? value : JSON.stringify(value))
}
async function body(req,limit) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit) throw Error('Request too large')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}
const json = async (req, limit = 8*1024*1024) => JSON.parse((await body(req,limit)).toString())
function browserHeaders(res) {
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()')
  res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; connect-src 'self'; frame-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
}
// One intended respondent. Limit bursts and leave disk space for final receipt.
let windowStart = 0, requests = 0
async function visitor(req,res) {
  browserHeaders(res)
  const {url,method,headers} = req
  if (ending || Date.now() >= s.expires) return send(res,410,{})
  if (method === 'GET' && url === '/frame') {
    res.setHeader('Content-Security-Policy', "sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'self'")
    return send(res,200,frame,'text/html; charset=utf-8')
  }
  if (method === 'GET' && content.has(url)) {
    const [mime,bytes] = content.get(url)
    return send(res,200,bytes,mime)
  }
  if (headers.authorization !== 'Bearer ' + secret || (headers.origin && headers.origin !== publicURL)) return send(res,403,{})
  if (method === 'GET' && url === '/state') {
    const tag = '"' + s.revision + '-' + s.notification + '"'
    res.setHeader('ETag', tag)
    if (headers['if-none-match'] === tag) return send(res,304,{})
    return send(res,200,publicView(s))
  }
  if (method === 'GET' && /^\/asset\/[a-f0-9]{64}\.(png|jpe?g|gif|webp)$/.test(url)) {
    const key = url.slice(7)
    return send(res,200,fs.readFileSync(join(dir,'assets',key)),images[key.split('.')[1]])
  }
  if (method !== 'POST') return send(res,404,{})
  if (url === '/ack' && s.phase === 'complete') {
    send(res,200,{})
    setTimeout(() => shutdown(true),500)
    return
  }
  if (Date.now() - windowStart >= 60000) { windowStart = Date.now(); requests = 0 }
  if (++requests > 120 || (url === '/ask' && requests > 24)) return send(res,429,{})
  if (url === '/upload') {
    if (uploads >= 2) return send(res,429,{})
    uploads++
    try {
      const revision = Number(headers['x-revision'])
      const question = headers['x-question']
      const name = decodeURIComponent(headers['x-name'] || '')
      checkRevision(s,revision)
      if (s.phase !== 'editing' || !s.deck.questions.some(q => q.id === question)) throw Error('Invalid upload')
      const data = await body(req,fileLimit)
      checkRevision(s,revision)
      if (ending || Date.now() >= s.expires) throw Error('Expired')
      let type
      try { type = fileType(name,data) }
      catch { return send(res,422,{error:'invalid-file'}) }
      const free = fs.statfsSync(dir)
      if (free.bavail * free.bsize < data.length + 128*1024*1024) return send(res,507,{})
      const id = createHash('sha256').update(JSON.stringify([s.id,s.round,question,name])).update(data).digest('hex')
      if (s.uploads[id]) return send(res,200,{id})
      const folder = ensure(join(dir,'attachments'))
      fs.writeFileSync(join(folder,id),data,{flag:'wx'})
      const file = { id,name,type,size:data.length,question,round:s.round }
      commit({...s, uploads:{...s.uploads,[id]:file}})
      return send(res,200,{id})
    } finally { uploads-- }
  }
  if (!['/submit','/ask','/withdraw'].includes(url)) return send(res,404,{})
  const data = await json(req)
  if (ending) return send(res,410,{})
  const next = structuredClone(s)
  respond(next,url.slice(1),data)
  commit(next)
  if (url === '/ask') notice('clarification',data.revision)
  if (url === '/submit') notice('submitted')
  return send(res,200,publicView(s))
}

async function admin(req,res) {
  if (req.method !== 'POST' || req.headers.authorization !== 'Bearer ' + control || req.headers.origin) return send(res,403,{})
  const data = await json(req,32*1024*1024)
  if (ending) return send(res,410,{})
  const op = req.url.slice(1)
  if (op === 'status') return send(res,200,summary(s))
  if (op === 'close') {
    checkRevision(s,data.revision)
    send(res,200,{id:s.id,closing:true})
    return void shutdown(true)
  }
  const next = structuredClone(s)
  manage(next,op,data)
  commit(next)
  if (op === 'accept') setTimeout(() => shutdown(true), 30000)
  send(res,200,summary(s))
}

function listen(handler) {
  const server = http.createServer({requestTimeout:120000,headersTimeout:15000},(req,res) => {
    handler(req,res).catch(e => {
      if (!res.headersSent) send(res,e.message === 'Refresh required' ? 409 : 400,
        {error:handler === admin ? e.message : 'Check the request and retry.'})
    })
  })
  server.maxConnections = 50
  server.listen(0,'127.0.0.1')
  return server
}
const web = listen(visitor)
const local = listen(admin)
const ready = Promise.all([once(web,'listening'),once(local,'listening')])
async function shutdown(remove) {
  if (ending) return
  ending = true
  clearInterval(expiry)
  web.close()
  local.close()
  web.closeAllConnections()
  if (live) await live.stop()
  if (remove) fs.rmSync(dir,{recursive:true,force:true})
  else {
    commit({...s, transport:'stopped'})
    fs.rmSync(join(dir,'access.json'),{force:true})
  }
  process.exitCode = 0
  setTimeout(() => process.exit(),500).unref()
}
// Keep unanswered work for a deliberate local recovery after interruption.
for (const sig of ['SIGINT','SIGTERM']) process.on(sig, () => shutdown(s.phase === 'complete'))
function expire() {
  if (Date.now() >= s.expires) shutdown(s.phase === 'complete' || (!s.submissions.length && !pending(s).length))
}
async function start({exe,localOnly}) {
  try {
    await ready
    const address = 'http://127.0.0.1:' + web.address().port
    if (!localOnly) {
      live = tunnel(exe,address,() => {
        if (ending) return
        commit({...s,transport:'lost'})
        notice('tunnel-down')
      })
      publicURL = await live.opened
    } else publicURL = address
    if (ending || s.transport === 'lost') throw Error('Tunnel disconnected')
    commit({...s,transport:localOnly ? 'local' : 'public'})
    const url = publicURL + '/#' + secret
    save(dir,'access',{port:local.address().port,control,url,pid:process.pid})
    expiry = setInterval(expire,1000)
    if (process.send) process.send({...summary(s), url}, () => process.disconnect())
  } catch(e) {
    if (process.argv[3] === '--launchd') {
      save(dir,'failure',{error:e.message})
      return shutdown(false)
    }
    if (process.connected) process.send({ error:e.message })
    await shutdown(true)
  }
}
if (process.argv[3] === '--launchd') {
  const exe = process.argv[4]
  await start({exe,localOnly:!exe})
} else process.once('message',start)
