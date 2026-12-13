// Declarative rules shared by the browser and the server. No network or DOM access.
export const kinds = ['single', 'multi', 'text', 'long', 'number', 'currency', 'percent',
  'date', 'range', 'rating', 'ranking', 'compare', 'matrix', 'files', 'fields', 'custom']
export const fileLimit = 20 * 1024 * 1024
export const extensions = 'png jpg jpeg gif webp pdf txt md csv tsv json docx xlsx pptx odt ods odp rtf'.split(' ')
export const label = item => typeof item === 'string' ? item : item.label
export const plain = v => typeof v === 'string' && v.trim().length > 0
export const record = v => v !== null && typeof v === 'object' && !Array.isArray(v)
export const safeId = v => plain(v) && /^[a-zA-Z][\w-]{0,63}$/.test(v) && !(v in Object.prototype)
export const list = (v, fn) => Array.isArray(v) && v.length > 0 && v.every(fn)

function check(ok, message) {
  if (!ok) throw new Error(message)
}
function keys(obj, allowed, where) {
  check(record(obj), 'Expected an object at ' + where)
  for (const k of Object.keys(obj)) check(allowed.split(' ').includes(k), 'Unexpected ' + where + ' field: ' + k)
}
function blocks(value, where) {
  if (value === undefined || plain(value)) return
  check(Array.isArray(value), 'Expected text or blocks in ' + where)
  for (const b of value) {
    if (plain(b)) continue
    if (b?.image) {
      keys(b, 'image alt caption', where)
      check(plain(b.image) && plain(b.alt) && (b.caption == null || plain(b.caption)), 'Image needs a source and alt text')
    } else if (b?.table) {
      keys(b, 'table', where)
      check(list(b.table, row => list(row, plain) && row.length === b.table[0].length), 'Invalid table')
    } else if (b?.list) {
      keys(b, 'list', where)
      check(list(b.list, plain), 'Invalid list')
    } else {
      keys(b, 'callout', where)
      check(plain(b.callout), 'Invalid callout')
    }
  }
}

export function validate(deck) {
  keys(deck, 'title by lang dir intro questions strings', 'deck')
  check(plain(deck.title) && Array.isArray(deck.questions) && deck.questions.length, 'Give the deck a title and questions')
  check(!deck.by || plain(deck.by), 'Invalid requester')
  check(!deck.lang || /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(deck.lang), 'Invalid language tag')
  check(!deck.dir || ['ltr', 'rtl'].includes(deck.dir), 'Invalid direction')
  check(!deck.strings || (record(deck.strings) && Object.values(deck.strings).every(plain)), 'Invalid translations')
  blocks(deck.intro, 'intro')
  const seen = new Map()
  for (const q of deck.questions) {
    keys(q, 'id title prompt context details kind options rows fields when min max step unit html', 'question')
    check(safeId(q.id) && !seen.has(q.id), 'Invalid or duplicate question ID')
    check(plain(q.prompt) && (!q.title || plain(q.title)) && kinds.includes(q.kind), 'Invalid prompt or kind for ' + q.id)
    blocks(q.context, q.id)
    blocks(q.details, q.id)
    if (['single','multi','compare','ranking','matrix'].includes(q.kind)) {
      check(list(q.options, o => {
        if (plain(o)) return true
        keys(o, 'label detail image', q.id)
        return plain(o.label) && (!o.detail || plain(o.detail)) && (!o.image || plain(o.image))
      }) && new Set(q.options.map(label)).size === q.options.length, 'Missing or duplicate options on ' + q.id)
    } else check(q.options === undefined, 'Unexpected options for ' + q.id)
    if (q.kind === 'matrix') check(list(q.rows, plain), 'Supply matrix rows')
    if (q.kind === 'fields') check(list(q.fields, plain), 'Supply field names')
    if (q.kind === 'custom') check(plain(q.html), 'Supply custom frame HTML')
    else check(q.html === undefined, 'Only custom slides take HTML')
    for (const key of ['min','max','step']) check(q[key] === undefined || Number.isFinite(q[key]), 'Invalid ' + key)
    check(!(q.min > q.max) && !(q.step <= 0) && (!q.unit || plain(q.unit)), 'Invalid numeric settings')
    if (q.kind === 'rating') check(Number.isInteger(q.max ?? 5) && (q.max ?? 5) >= 2 && (q.max ?? 5) <= 10, 'Use 2 to 10 rating points')
    if (q.when) {
      keys(q.when, 'id equals', q.id)
      const parent = seen.get(q.when.id)
      check(parent?.options?.map(label).includes(q.when.equals) && ['single','multi','compare'].includes(parent.kind),
        'Conditions need an earlier choice and matching label')
    }
    seen.set(q.id, q)
  }
  return deck
}

export function visible(questions, answers) {
  const active = new Set()
  return questions.filter(q => {
    if (q.when) {
      const { id, equals } = q.when
      const a = answers[id]
      if (!active.has(id) || !a || a.mode !== 'answer' ||
        !(Array.isArray(a.value) ? a.value.includes(equals) : a.value === equals)) return false
    }
    active.add(q.id)
    return true
  })
}

export const blank = () => ({ mode: 'answer', value: null, comment: '', files: [] })
export function complete(q, a) {
  if (!record(a) || typeof a.comment !== 'string' || !Array.isArray(a.files)) return false
  if (a.mode === 'unknown') return true
  if (a.mode === 'other') return plain(a.comment) || a.files.length > 0
  if (a.mode !== 'answer') return false
  const v = a.value
  const choices = q.options?.map(label)
  const numeric = x => Number.isFinite(x) && x >= (q.min ?? (q.kind === 'percent' ? 0 : -Infinity)) &&
    x <= (q.max ?? (q.kind === 'percent' ? 100 : Infinity)) &&
    (!q.step || Math.abs((x - (q.min ?? 0)) / q.step - Math.round((x - (q.min ?? 0)) / q.step)) < 1e-7)
  switch (q.kind) {
    case 'single': case 'compare': return choices.includes(v)
    case 'multi': case 'ranking': return list(v, x => choices.includes(x)) &&
      new Set(v).size === v.length && (q.kind !== 'ranking' || v.length === choices.length)
    case 'matrix': return list(v, x => choices.includes(x)) && v.length === q.rows.length
    case 'fields': return list(v, plain) && v.length === q.fields.length
    case 'number': case 'currency': case 'percent': return numeric(v)
    case 'date': return plain(v) && /^\d{4}-\d\d-\d\d$/.test(v) &&
      Number.isFinite(Date.parse(v)) && new Date(v).toISOString().startsWith(v)
    case 'range': return list(v, numeric) && v.length === 2 && v[0] <= v[1]
    case 'rating': return Number.isInteger(v) && v > 0 && v <= (q.max ?? 5)
    case 'files': return a.files.length > 0
    case 'custom': return v != null && v !== ''
    default: return plain(v)
  }
}

export function describe(q, a, t) {
  if (a.mode === 'unknown') return t.unknown
  if (a.mode === 'other') return t.other
  const v = a.value
  switch (q.kind) {
    case 'matrix': case 'fields': return (q.rows || q.fields).map((field,i) => field + ': ' + v[i]).join('\n')
    case 'range': return v.join(' – ') + (q.unit ? ' ' + q.unit : '')
    case 'files': return t.files
    case 'custom': return typeof v === 'string' ? v : JSON.stringify(v)
    case 'ranking': return v.map((s,i) => (i+1) + '. ' + s).join('\n')
    default: return Array.isArray(v) ? v.join(', ') : String(v) + (q.kind === 'percent' ? '%' : q.unit ? ' ' + q.unit : '')
  }
}
