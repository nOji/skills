import fs from 'node:fs'
import { join, extname, basename, resolve } from 'node:path'
import { homedir } from 'node:os'
import { randomBytes, createHash } from 'node:crypto'
import { validate, extensions, fileLimit } from '../app/model.mjs'

export const home = join(homedir(), '.agents', 'skills', '.ask-outside')
export const sessions = join(home, 'sessions')
export const random = (bytes = 24) => randomBytes(bytes).toString('hex')
export function ensure(dir) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
  if (!fs.lstatSync(dir).isDirectory()) throw Error('Expected private directory')
  if (process.platform !== 'win32') fs.chmodSync(dir, 0o700)
  return dir
}
export function dirFor(id) {
  if (!/^[a-f0-9]{24}$/.test(id)) throw Error('Use an exact session ID')
  const dir = join(sessions, id)
  if (!fs.lstatSync(dir).isDirectory()) throw Error('Invalid session directory')
  return dir
}
export function save(dir, name, obj) {
  const temp = join(dir, '.' + random())
  fs.writeFileSync(temp, JSON.stringify(obj), { flag: 'wx', mode: 0o600 })
  fs.renameSync(temp, join(dir, name + '.json'))
}
export const load = (dir, name) => JSON.parse(fs.readFileSync(join(dir, name + '.json'), 'utf8'))
export const images = { png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', webp:'image/webp', gif:'image/gif' }
export function fileType(name, data) {
  if (!name || name.length > 200 || /[\\/\x00-\x1f\x7f]/.test(name) || !data.length || data.length > fileLimit) throw Error('Invalid file size or name')
  const type = extname(name).slice(1).toLowerCase()
  if (!extensions.includes(type)) throw Error('Unsupported file')
  const starts = s => data.subarray(0, s.length).toString('latin1') === s
  const zip = starts('PK\x03\x04')
  const office = { docx:'word/document.xml', xlsx:'xl/workbook.xml', pptx:'ppt/presentation.xml' }
  const open = { odt:'text', ods:'spreadsheet', odp:'presentation' }
  let ok
  if (office[type]) ok = zip && data.includes('[Content_Types].xml') && data.includes(office[type]) && !data.includes('vbaProject.bin')
  else if (open[type]) ok = zip && data.includes('application/vnd.oasis.opendocument.' + open[type]) && data.includes('content.xml')
  else switch (type) {
    case 'png': ok = starts('\x89PNG\r\n\x1a\n'); break
    case 'jpg': case 'jpeg': ok = starts('\xff\xd8\xff'); break
    case 'gif': ok = starts('GIF89a') || starts('GIF87a'); break
    case 'webp': ok = starts('RIFF') && data.toString('ascii', 8, 12) === 'WEBP'; break
    case 'pdf': ok = starts('%PDF-'); break
    case 'rtf': ok = starts('{\\rtf'); break
    default: {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(data)
      ok = !text.includes('\0')
      if (type === 'json') JSON.parse(text)
    }
  }
  if (!ok) throw Error('File content does not match extension')
  return type
}

// Only the CLI reads author-provided local paths. The browser sees content IDs.
export function prepare(input, base) {
  const deck = validate(structuredClone(input))
  const assets = new Map()
  function replace(b) {
    if (!b?.image) return
    const path = resolve(base, b.image)
    const stat = fs.lstatSync(path)
    if (!stat.isFile() || stat.size > fileLimit) throw Error('Expected a local image up to 20 MB')
    const data = fs.readFileSync(path)
    const type = fileType(basename(path), data)
    if (!images[type]) throw Error('Use PNG, JPG, WebP or GIF')
    const key = createHash('sha256').update(data).digest('hex') + '.' + type
    assets.set(key, data)
    b.image = key
  }
  visitImages(deck,replace)
  return { deck, assets }
}
export function writeAssets(dir, assets) {
  const path = ensure(join(dir, 'assets'))
  for (const [key, data] of assets) {
    if (!fs.existsSync(join(path,key))) fs.writeFileSync(join(path,key), data, { flag: 'wx' })
  }
}

function visitImages(deck,replace) {
  for (const group of [deck.intro, ...deck.questions.flatMap(q => [q.context, q.details, q.options])]) {
    if (Array.isArray(group)) group.forEach(replace)
  }
}

// Reopen the private copy even after the original authoring files disappear.
export function editable(dir, current) {
  const deck = structuredClone(current)
  visitImages(deck,block => {
    if (block?.image) block.image = join(dir,'assets',block.image)
  })
  return deck
}
