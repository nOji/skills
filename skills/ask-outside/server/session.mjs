import { validate, complete, plain, record, visible } from '../app/model.mjs'

export function create(id, deck, options, now = Date.now()) {
  return {
    id, deck: validate(deck), revision: 1, round: 1, phase: 'editing',
    created: now, expires: now + options.hours * 3600000, note: options.note,
    owner: options.owner, thread: options.thread, notification: options.thread ? 'ready' : 'manual',
    chat: [], submissions: [], uploads: {}, changes: {}
  }
}
export const pending = state => state.chat.filter(c => !c.reply && !c.withdrawn)
export function summary(s) {
  return {
    id:s.id, title:s.deck.title, owner:s.owner, phase:s.phase, round:s.round, revision:s.revision,
    pending:pending(s).map(c => c.id), submitted:s.submissions.length,
    expires:new Date(s.expires).toISOString(), notification:s.notification, transport:s.transport
  }
}
export function publicView(s) {
  return {
    id:s.id, deck:s.deck, revision:s.revision, phase:s.phase, round:s.round, changes:s.changes,
    chat:s.chat.filter(c => c.round === s.round), automatic:!!s.thread && s.notification !== 'failed',
    expires:s.expires
  }
}

function requireThat(condition, message = 'Invalid request') {
  if (!condition) throw Error(message)
}
export function checkRevision(s, revision) {
  requireThat(revision === s.revision, 'Refresh required')
}
function collect(s, answers) {
  requireThat(record(answers))
  const questions = visible(s.deck.questions, answers)
  requireThat(questions.length === Object.keys(answers).length)
  const files = new Set()
  return questions.map(q => {
    const a = answers[q.id]
    requireThat(complete(q,a), 'Incomplete response')
    const attachments = a.files.map(id => {
      const file = s.uploads[id]
      requireThat(typeof id === 'string' && file?.question === q.id && file.round === s.round && !files.has(id))
      files.add(id)
      return file
    })
    return { question:q.id, prompt:q.prompt, mode:a.mode, value:a.mode === 'answer' ? a.value : null, comment:a.comment, attachments }
  })
}

// Apply one serialized mutation to a candidate snapshot. Persist before notifying.
export function respond(s, op, body, now = Date.now()) {
  checkRevision(s, body.revision)
  requireThat(s.phase === 'editing' && now < s.expires)
  const id = body.question
  if (op === 'ask') {
    requireThat(s.deck.questions.some(q => q.id === id) && plain(body.text) && !pending(s).some(c => c.question === id))
    s.chat.push({ id:s.revision, round:s.round, question:id, text:body.text, at:now })
  } else if (op === 'withdraw') {
    const request = pending(s).find(c => c.id === body.id)
    requireThat(request)
    request.withdrawn = true
  } else if (op === 'submit') {
    requireThat(!pending(s).length, 'Awaiting clarification')
    const answers = collect(s,body.answers)
    s.submissions.push({ round:s.round, title:s.deck.title, at:now, answers })
    s.phase = 'submitted'
  } else throw Error('Invalid operation')
  s.revision++
}

export function manage(s, op, body, now = Date.now()) {
  checkRevision(s, body.revision)
  requireThat(s.phase !== 'complete', 'Already complete')
  if (op === 'reply') {
    const request = pending(s).find(c => c.id === body.id)
    requireThat(request && plain(body.text), 'Supply a pending request ID and response')
    request.reply = body.text
  } else if (op === 'revise' || op === 'followup') {
    const deck = validate(body.deck)
    if (op === 'followup') {
      requireThat(s.phase === 'submitted', 'Wait for submission')
      requireThat(s.round < 3, 'Two follow-ups reached. Bring unresolved decisions to the owner.')
      s.round++
      s.phase = 'editing'
      s.changes = {}
    } else {
      requireThat(s.phase === 'editing', 'Use followup after submission')
      const next = new Map(deck.questions.map(q => [q.id,q]))
      const reset = new Set(body.reset || [])
      for (const q of s.deck.questions) {
        const replacement = next.get(q.id)
        if (!replacement || JSON.stringify(q) !== JSON.stringify(replacement)) reset.add(q.id)
      }
      for (const q of deck.questions) if (reset.has(q.when?.id)) reset.add(q.id)
      requireThat(!pending(s).some(c => reset.has(c.question)), 'Reply to affected clarifications before revising')
      for (const id of reset) {
        requireThat(typeof id === 'string' && (next.has(id) || s.deck.questions.some(q => q.id === id)), 'Unknown reset ID')
        s.changes[id] = s.revision + 1
      }
      s.chat = s.chat.filter(c => c.round !== s.round || !reset.has(c.question))
    }
    s.deck = deck
  } else if (op === 'extend') {
    requireThat(Number.isFinite(body.hours) && body.hours > 0 && body.hours <= 8760, 'Specify 1 to 8760 hours')
    s.expires = Math.max(s.expires,now) + body.hours * 3600000
  } else if (op === 'takeover') {
    s.owner = body.owner
    s.thread = body.thread
    s.notification = s.thread ? 'ready' : 'manual'
  } else if (op === 'accept') {
    requireThat(s.phase === 'submitted', 'Only submitted questionnaires can be accepted')
    s.phase = 'complete'
  } else throw Error('Unknown command')
  s.revision++
}
