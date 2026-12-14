import { el, btn, blocks, widget } from './widgets.mjs'
import { complete, visible, describe, blank, fileLimit, extensions } from './model.mjs'
import { language, english } from './language.mjs'

const $ = id => document.getElementById(id)
const slide = $('slide'), nav = $('nav'), modal = $('modal')
const root = document.documentElement
const token = location.hash.slice(1)
let state, page, t = english, busy = false, etag, warnTimer, audio, storage, checking, stopped
let answers = {}, questions = {}, expanded = new Set(), changed = {}, draftRound
const urls = new Map()
const rejected = new WeakSet()
const all = () => visible(state.deck.questions,answers)
const outstanding = () => state.chat.filter(c => !c.reply && !c.withdrawn)
const ready = q => complete(q,answers[q.id])
const data = id => answers[id] ??= blank()
const arrow = () => root.dir === 'rtl' ? ' ←' : ' →'

function toast(text) {
  clearTimeout(warnTimer)
  $('alerts').textContent = text
  warnTimer = setTimeout(()=> $('alerts').textContent = '',5000)
}
function enableSound() {
  try {
    audio ??= new AudioContext()
    audio.resume().catch(()=>{})
  } catch {}
}
function chime(message) {
  toast(message)
  document.title = message
  if (audio?.state !== 'running') return
  for (const [i,hz] of [587,880].entries()) {
    const wave = audio.createOscillator(), gain = audio.createGain()
    const time = audio.currentTime + i*.14
    wave.connect(gain).connect(audio.destination)
    wave.frequency.value = hz
    gain.gain.setValueAtTime(.07,time)
    gain.gain.exponentialRampToValueAtTime(.0001,time+.55)
    wave.start(time)
    wave.stop(time+.55)
  }
}

function openDB() {
  return new Promise((ok,fail) => {
    const req = indexedDB.open('ask-out',1)
    req.onupgradeneeded = () => req.result.createObjectStore('drafts')
    req.onerror = req.onblocked = fail
    req.onsuccess = () => ok(req.result)
  })
}
async function restore(id) {
  try {
    storage = await openDB()
    return await new Promise((ok,fail) => {
      const req = storage.transaction('drafts').objectStore('drafts').get(id)
      req.onsuccess = () => ok(req.result)
      req.onerror = fail
    })
  } catch { storageError() }
}
function storageError() {
  $('save').textContent = t.storage
  $('save').title = ''
  $('save').classList.remove('saved')
}
function persist(clear = false) {
  if (!state || !storage) return storageError()
  try {
    const tx = storage.transaction('drafts','readwrite')
    const db = tx.objectStore('drafts')
    if (clear) db.delete(state.id)
    else db.put({answers,questions,changed,page,round:state.round},state.id)
    tx.oncomplete = () => {
      $('save').textContent = clear ? '' : t.save
      $('save').title = clear ? '' : t.device
      $('save').classList.toggle('saved',!clear)
    }
    tx.onabort = tx.onerror = storageError
  } catch { storageError() }
}
async function request(path,options={}) {
  const r = await fetch('/' + path,{...options,cache:'no-store',headers:{Authorization:'Bearer ' + token,...options.headers}})
  if (r.status === 304) return null
  if (!r.ok) {
    const error = Error(t.error)
    error.status = r.status
    throw error
  }
  if (path === 'state') etag = r.headers.get('etag')
  return r
}
function image(key,alt) {
  const img = el('img',{alt})
  if (!urls.has(key)) urls.set(key,request('asset/' + key).then(r=>r.blob()).then(URL.createObjectURL))
  urls.get(key).then(url=>img.src=url).catch(()=>urls.delete(key))
  return img
}
async function clipboard(text) {
  try { await navigator.clipboard.writeText(text); toast(t.copied) }
  catch {
    const area = el('textarea',{readOnly:true,value:text})
    dialog(t.copy,area)
    area.select()
  }
}
function dialog(title,...nodes) {
  modal.replaceChildren(el('div',{className:'row between'},el('h2',{},title),btn('×',()=>modal.close(),'icon',{title:t.close})),...nodes)
  if (!modal.open) modal.showModal()
}
function goto(id) {
  if (busy) return
  if (modal.open) modal.close()
  page = id
  if (state.phase === 'editing') persist()
  render(true)
}
function progress() {
  const list = all()
  const index = list.findIndex(q => q.id === page)
  $('position').textContent = index < 0 ? t.overview :
    t.question + ' ' + (index+1) + ' ' + t.of + ' ' + list.length
  $('progress').replaceChildren(...list.map(q => el('span',{className:[q.id === page ? 'current' : '', ready(q) ? 'answered':''].join(' ')})))
  $('overview').title = t.overview + ' · ' + list.filter(ready).length + '/' + list.length
}
$('context').onclick = () => {
  const {title,intro} = state.deck
  dialog(title,blocks(intro,image))
}
$('overview').onclick = () => {
  if (busy) return
  const group = el('div',{className:'stack'},el('small',{},$('overview').title))
  if (state.deck.intro) group.append(btn(t.intro,()=>goto('@intro'),'tile'))
  all().forEach((q,i) => group.append(btn((ready(q)?'✓ ':'') + (i+1) + '. ' + (q.title || q.prompt),()=>goto(q.id),'tile')))
  group.append(btn(t.review,()=>goto('@review'),'secondary'))
  dialog(state.deck.title,group)
}
$('theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem('appearance',root.dataset.theme) } catch {}
}
root.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark':'light'
try { root.dataset.theme = localStorage.getItem('appearance') || root.dataset.theme } catch {}

function update(next) {
  if (!next || state && next.revision < state.revision) return
  const previous = state
  // A delivery receipt alone must not replace the editor or interrupt typing.
  if (previous?.revision === next.revision && previous.automatic === next.automatic) return
  const {deck,round,phase} = next
  const newRound = previous && round > previous.round
  const reply = previous && next.chat.find(c => c.reply && previous.chat.some(p => p.id === c.id && !p.reply))
  state = next
  t = language(deck)
  root.lang = deck.lang || 'en'
  root.dir = deck.dir || (/^(ar|fa|he|ur)(-|$)/i.test(root.lang) ? 'rtl' : 'ltr')
  document.title = deck.title
  $('deck').textContent = deck.title
  $('theme').title = t.theme
  $('theme').setAttribute('aria-label',t.theme)
  if (phase !== 'editing' || newRound || (draftRound && draftRound !== round)) {
    answers = {}; questions = {}; page = null; expanded.clear()
    persist(true)
  }
  draftRound = round
  let revised = false
  for (const [id,rev] of Object.entries(next.changes)) {
    if (rev !== changed[id]) {
      delete answers[id]
      delete questions[id]
      revised = true
    }
  }
  changed = next.changes
  for (const c of next.chat) if (!c.withdrawn) expanded.add('chat:' + c.question)
  if (!page || (!page.startsWith('@') && !all().some(q => q.id === page)) || (page === '@intro' && !deck.intro))
    page = deck.intro ? '@intro' : all()[0].id
  if (phase === 'editing') persist()
  const focus = document.activeElement?.id
  const start = document.activeElement?.selectionStart
  const end = document.activeElement?.selectionEnd
  if (modal.open) modal.close()
  render(!previous || newRound || phase !== previous.phase)
  if (focus && !newRound && $(focus)) {
    $(focus).focus({preventScroll:true})
    if (start != null) $(focus).setSelectionRange(start,end)
  }
  if (newRound) chime(t.updated)
  else if (reply) chime(t.response)
  else if (revised) toast(t.changed)
}
async function refresh() {
  if (checking || busy || stopped) return
  checking = true
  try {
    const r = await request('state',{headers:etag ? {'If-None-Match':etag} : {}})
    if (!r) return
    const next = await r.json()
    if (!state) {
      t = language(next.deck)
      const draft = await restore(next.id)
      if (draft) ({answers,questions,changed,page,round:draftRound} = draft)
    }
    if (!busy) update(next)
    else etag = null
  } catch(e) {
    if (e.status === 403 || e.status === 410 || !token) {
      stopped = true
      if (e.status === 410 && state) persist(true)
      slide.replaceChildren(el('h2',{},t.invalid))
      nav.replaceChildren()
      $('steps').hidden = true
      $('footer').replaceChildren()
      if (modal.open) modal.close()
    } else toast(t.offline)
  } finally { checking = false }
}

async function action(op,payload) {
  if (busy) return
  enableSound()
  let uploading
  busy = true
  document.querySelectorAll('button,input,textarea,select').forEach(n => n.disabled = true)
  slide.setAttribute('aria-busy','true')
  try {
    if (op === 'submit') {
      nav.replaceChildren(el('span',{},t.sending))
      payload.answers = {}
      for (const q of all()) {
        const a = answers[q.id]
        const files = []
        for (const file of a.files) {
          uploading = {file,question:q.id}
          const r = await request('upload',{method:'POST',body:file,headers:{
            'X-Name':encodeURIComponent(file.name),'X-Question':q.id,'X-Revision':String(state.revision)
          }})
          const fileId = (await r.json()).id
          uploading = null
          if (!files.includes(fileId)) files.push(fileId)
        }
        payload.answers[q.id] = {...a,files}
      }
    }
    const r = await request(op,{method:'POST',body:JSON.stringify({...payload,revision:state.revision})})
    const next = await r.json()
    if (op === 'ask') delete questions[payload.question]
    update(next)
  } catch(e) {
    if (uploading && e.status === 422) {
      rejected.add(uploading.file)
      page = uploading.question
      persist()
      render(true)
      slide.querySelector('[role=alert]')?.focus()
    } else {
      toast(e.status === 409 ? t.changed : uploading ? uploading.file.name + ' · ' + t.error : t.error)
      render(false)
    }
    etag = null
  } finally {
    busy = false
    $('theme').disabled = $('overview').disabled = $('context').disabled = false
    refresh()
  }
}
function intro(deck) {
  slide.append(el('div',{className:'kicker'},deck.by ? t.by + ' ' + deck.by : t.intro),
    el('h1',{},deck.title),blocks(deck.intro,image),el('p',{className:'small'},t.assistant))
  nav.append(el('small',{},t.overview + ' · ' + all().length),btn(t.start + arrow(),()=>goto(all()[0].id),'primary'))
}
function attachments(a) {
  const input = el('input',{type:'file',multiple:true,accept:extensions.map(s=>'.'+s).join(','),hidden:true})
  input.onchange = () => {
    for (const file of input.files) {
      if (file.size && file.size <= fileLimit && extensions.includes(file.name.split('.').pop().toLowerCase())) a.files.push(file)
      else toast(file.name + ' · ' + t.upload)
    }
    persist()
    render()
  }
  const area = el('div',{className:'stack'},el('div',{className:'row'},input,
    btn('＋ '+t.attach,()=>input.click(),'secondary'),el('small',{},t.max)))
  a.files.forEach((f,i) => {
    const row = el('div',{className:'upload'},el('span',{},f.name),
      btn(t.remove,()=>{a.files.splice(i,1);persist();render()}))
    if (rejected.has(f)) {
      row.setAttribute('role','alert')
      row.tabIndex = -1
      row.firstChild.append(el('p',{className:'warning'},t.replaceFile))
    }
    area.append(row)
  })
  return area
}
function chat(q) {
  const box = el('section',{className:'chat'})
  const entries = state.chat.filter(c => !c.withdrawn && c.question === q.id)
  for (const c of entries) {
    box.append(el('small',{},t.you),el('p',{},c.text))
    if (c.reply) box.append(el('small',{},t.ai),el('p',{},c.reply))
    else {
      box.append(el('h3',{},t.waiting))
      if (!state.automatic) box.append(el('p',{className:'small'},t.manual))
      box.append(btn(t.copyAsk,()=>clipboard(q.prompt + '\n\n' + c.text),'secondary'),
        btn(t.withdraw,()=>action('withdraw',{id:c.id})))
      return box
    }
  }
  const area = el('textarea',{id:'clarification',value:questions[q.id] || '',placeholder:t.clarify,
    oninput:e=>{questions[q.id]=e.target.value;persist()}})
  box.append(area,btn(t.send,()=> {
    if (area.value.trim()) action('ask',{question:q.id,text:area.value.trim()})
    else area.focus()
  },'secondary'))
  return box
}
const icons = {
  note:'M14 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8M10 14l1-4 8-8 3 3-8 8Z',
  files:'m20 11-8.5 8.5a6 6 0 0 1-8.5-8.5l8.5-8.5a4 4 0 0 1 5.7 5.7L8.7 16.7a2 2 0 0 1-2.8-2.8L14 6',
  chat:'M21 14a4 4 0 0 1-4 4H9l-6 4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4ZM8 9h8m-8 4h5',
  more:'M5 12h.5m6.25 0h.5m6.25 0h.5'
}
function tool(name,text,action,active) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
  const path = document.createElementNS(svg.namespaceURI,'path')
  svg.setAttribute('viewBox','0 0 24 24')
  svg.setAttribute('aria-hidden','true')
  path.setAttribute('d',icons[name])
  svg.append(path)
  const button = btn(text,action,active ? 'active' : '')
  button.prepend(svg)
  return button
}
function question(q,i) {
  const a = data(q.id)
  const open = key => expanded.has(key + ':' + q.id)
  function toggle(key) {
    const k = key + ':' + q.id
    if (expanded.has(k)) expanded.delete(k)
    else expanded.add(k)
    render()
  }
  const changedAnswer = () => {
    persist()
    progress()
    if (nav.lastElementChild) nav.lastElementChild.textContent = (all()[i+1] ? t.next : t.review) + arrow()
  }
  const heading = [state.round > 1 && t.follow + ' ' + (state.round-1),q.title].filter(Boolean).join(' · ')
  if (heading) slide.append(el('div',{className:'kicker'},heading))
  slide.append(el('h1',{},q.prompt))
  if (q.context) slide.append(blocks(q.context,image))
  if (q.details) slide.append(el('details',{},el('summary',{},t.details),blocks(q.details,image)))
  if (a.mode === 'answer' && q.kind !== 'files') slide.append(widget(q,a.value,v=>{a.value=v;changedAnswer()},t,image,root.dataset.theme))
  if (q.kind === 'files') slide.append(attachments(a))
  const tools = el('div',{className:'tools'})
  function mode(name) {
    modal.close()
    a.mode = name
    persist()
    render()
    if (name === 'other') $('comment').focus()
  }
  if (a.mode === 'answer') tools.append(tool('note',t.comment,()=>toggle('note'),open('note') || a.comment))
  if (q.kind !== 'files') tools.append(tool('files',t.files + (a.files.length ? ' (' + a.files.length + ')' : ''),()=>toggle('files'),open('files') || a.files.length))
  tools.append(tool('chat',t.clarify,()=>toggle('chat'),open('chat') || questions[q.id]))
  if (a.mode === 'answer') tools.append(tool('more',t.more,()=>dialog(t.more,el('div',{className:'stack'},
    btn(t.other,()=>mode('other'),'tile'),btn(t.unknown,()=>mode('unknown'),'tile')))))
  else tools.append(btn(t.standard,()=>mode('answer'),'active'))
  slide.append(tools)
  if (a.mode !== 'answer' || open('note') || a.comment) {
    const caption = a.mode === 'other' ? t.other : a.mode === 'unknown' ? t.unknown + ' · ' + t.optional : t.comment
    slide.append(el('label',{},caption,el('textarea',{id:'comment',value:a.comment,
      oninput:e=>{a.comment=e.target.value;changedAnswer()}})))
  }
  if (q.kind !== 'files' && (open('files') || a.files.length)) slide.append(attachments(a))
  if (open('chat') || questions[q.id]) slide.append(chat(q))
  if (i || state.deck.intro) nav.append(btn(t.back,()=>goto(all()[i-1]?.id || '@intro')))
  else nav.append(el('span'))
  const next = btn((all()[i+1] ? t.next : t.review) + arrow(),()=>goto(all()[i+1]?.id || '@review'),'primary')
  nav.append(next)
}
function response(q) {
  if (!ready(q)) return t.missing
  const a = answers[q.id]
  return [describe(q,a,t), a.comment, ...a.files.map(f=>'📎 ' + f.name)].filter(Boolean).join('\n')
}
function copyAll() {
  return clipboard([state.deck.title, ...all().map((q,i)=>(i+1)+'. '+q.prompt+'\n'+response(q))].join('\n\n'))
}
function review() {
  const list = all()
  const missing = list.find(q => !ready(q))
  slide.append(el('h1',{},t.confirm),el('p',{},t.confirmHint))
  for (const [i,q] of list.entries()) {
    slide.append(el('div',{className:'review'},
      el('div',{className:'row between'},el('h3',{},(i+1)+'. '+q.prompt),btn(t.edit,()=>goto(q.id))),
      el('p',{className:ready(q) ? '' : 'warning'},response(q))))
  }
  slide.append(btn(t.copy,copyAll,'secondary'))
  if (list.some(q=>answers[q.id]?.files?.length)) slide.append(el('small',{},t.copyHint))
  for (const c of outstanding()) {
    slide.append(el('p',{className:'warning'},t.blocked),
      el('p',{},c.text),btn(t.withdraw,()=>action('withdraw',{id:c.id}),'secondary'))
  }
  nav.append(btn(t.back,()=>goto(list.at(-1).id)))
  if (missing) nav.append(btn(t.missing,()=>goto(missing.id),'primary'))
  else nav.append(btn(t.submit,()=>action('submit',{}),'primary',{disabled:!!outstanding().length}))
}
function render(move = false) {
  const {phase,deck} = state
  const editing = phase === 'editing'
  slide.replaceChildren()
  slide.setAttribute('aria-busy','false')
  nav.replaceChildren()
  $('steps').hidden = !editing
  $('context').hidden = !deck.intro || page === '@intro'
  $('context').textContent = t.intro
  $('footer').replaceChildren()
  if (editing) {
    progress()
    if (page === '@intro') intro(deck)
    else if (page === '@review') review()
    else {
      const list = all()
      const i = list.findIndex(q=>q.id === page)
      question(list[i],i)
    }
    if (!deck.intro && page !== '@review') $('footer').append(el('span',{},t.assistant))
    if (!state.automatic) $('footer').append(el('span',{},t.manual))
    $('footer').append(btn(t.discard,()=>dialog(t.discardConfirm,
      btn(t.discard,()=>{answers={}; questions={}; expanded.clear(); goto(deck.intro ? '@intro' : deck.questions[0].id)},'secondary'))))
  } else if (phase === 'submitted') {
    slide.append(el('div',{className:'spinner'}),el('h1',{},t.received),el('p',{},t.patience),el('p',{className:'small'},t.chime))
    if (!state.automatic) slide.append(el('p',{className:'box'},t.manual))
  } else {
    stopped = true
    slide.append(el('div',{className:'seal'},'✓'),el('h1',{},t.done),el('p',{},t.goodbye))
    request('ack',{method:'POST'}).catch(()=>{})
    setTimeout(()=>window.close(),3000)
  }
  if (move) {
    slide.classList.remove('enter')
    void slide.offsetWidth
    slide.classList.add('enter')
    window.scrollTo(0,0)
    slide.focus({preventScroll:true})
  }
}
document.addEventListener('keydown',e => {
  if (busy || modal.open || state?.phase !== 'editing' || e.target.closest('input,textarea,select,button,summary,iframe')) return
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
  const forward = (e.key === 'ArrowRight') !== (root.dir === 'rtl')
  if (forward && page !== '@review') nav.lastElementChild?.click()
  if (!forward) nav.firstElementChild?.click()
})
document.addEventListener('visibilitychange',()=> { if (!document.hidden) refresh() })
async function poll() {
  await refresh()
  if (!stopped) setTimeout(poll,document.hidden ? 8000 : 2400)
}
poll()
