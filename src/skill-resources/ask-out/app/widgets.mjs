import { label } from './model.mjs'

export function el(tag, attrs = {}, ...items) {
  const node = document.createElement(tag)
  Object.assign(node, attrs)
  node.append(...items.filter(x => x != null))
  return node
}
export function btn(text, onclick, className = '', props = {}) {
  return el('button', { type:'button', onclick, className, ...props }, text)
}
export function blocks(value, image) {
  const box = el('div',{className:'blocks'})
  for (const b of Array.isArray(value) ? value : value ? [value] : []) {
    if (typeof b === 'string') box.append(el('p',{},b))
    else if (b.image) box.append(el('figure',{},image(b.image,b.alt), b.caption && el('figcaption',{},b.caption)))
    else if (b.list) box.append(el('ul',{},...b.list.map(item => el('li',{},item))))
    else if (b.table) box.append(el('div',{className:'scroll'},el('table',{},...b.table.map((row,i) =>
      el('tr',{},...row.map(cell => el(i ? 'td' : 'th',{},cell)))))))
    else box.append(el('blockquote',{},b.callout))
  }
  return box
}

export function widget(q, initial, change, t, image, theme) {
  const box = el('div',{className:'stack'})
  let value = initial
  const set = v => { value = v; change(v) }
  const opts = q.options?.map(label)
  const kind = q.kind
  const field = (name,input) => el('label',{}, name, input)
  function number(v, oninput) {
    return el('input',{type:'number', step:q.step ?? 'any', min:q.min ?? (kind === 'percent' ? 0 : ''),
      max:q.max ?? (kind === 'percent' ? 100 : ''), value:v ?? '', oninput:e => oninput(Number.isFinite(e.target.valueAsNumber) ? e.target.valueAsNumber : null)})
  }
  if (['single','multi','compare'].includes(kind)) {
    const many = kind === 'multi'
    box.append(el('small',{},many ? t.chooseMany : t.choose))
    const group = el('div',{className:kind === 'compare' ? 'grid' : 'stack'})
    for (const item of q.options) {
      const text = label(item)
      const input = el('input',{type:many ? 'checkbox':'radio',name:'choice',checked:many ? value?.includes(text) : value === text})
      input.onchange = () => set(!many ? text : input.checked ? [...(value || []),text] : value.filter(v => v !== text))
      group.append(el('label',{className:'pick' + (item.image ? ' compare' : '')},
        item.image && image(item.image,text), input, el('span',{},text,item.detail && el('small',{},item.detail))))
    }
    box.append(group)
  } else if (kind === 'text' || kind === 'long' || kind === 'date') {
    const input = el(kind === 'long' ? 'textarea' : 'input',{value:value ?? '', oninput:e => set(e.target.value)})
    if (kind === 'date') input.type = 'date'
    box.append(field(t.answer,input))
  } else if (kind === 'range') {
    const pair = value?.slice() || [null,null]
    box.className = 'grid'
    for (const [i,name] of [t.from,t.to].entries()) box.append(field(name + (q.unit ? ' · ' + q.unit : ''),
      number(pair[i], v => { pair[i] = v; set(pair.slice()) })))
  } else if (['number','currency','percent'].includes(kind)) {
    box.append(field(t.answer + (kind === 'percent' ? ' (%)' : q.unit ? ' · ' + q.unit : ''),number(value,set)))
  } else if (kind === 'rating') {
    box.className = 'row rating'
    for (let i=1; i <= (q.max ?? 5); i++) {
      const b = btn(String(i), () => {
        set(i)
        for (const c of box.children) {
          c.classList.toggle('active',c === b)
          c.setAttribute('aria-pressed',String(c === b))
        }
      }, 'secondary' + (value === i ? ' active' : ''))
      b.setAttribute('aria-pressed',String(value === i))
      box.append(b)
    }
  } else if (kind === 'ranking') {
    const order = value?.slice() || opts.slice()
    function rank() {
      box.replaceChildren()
      order.forEach((text,i) => {
        function move(step) {
          const j = i + step
          ;[order[i],order[j]] = [order[j],order[i]]
          set(order.slice())
          rank()
          box.children[j].focus()
        }
        box.append(el('div',{className:'rank',tabIndex:-1},el('strong',{},String(i+1)),el('span',{},text),
          btn('↑',()=>move(-1),'icon',{title:t.moveUp, disabled:i===0}),
          btn('↓',()=>move(1),'icon',{title:t.moveDown, disabled:i===order.length-1})))
      })
      box.append(btn(value ? t.savedOrder : t.rank,()=>{set(order.slice());rank()},'secondary',{disabled:!!value}))
    }
    rank()
  } else if (kind === 'fields' || kind === 'matrix') {
    const names = kind === 'matrix' ? q.rows : q.fields
    const values = value?.slice() || Array(names.length).fill('')
    names.forEach((name,i) => {
      const input = kind === 'fields' ? el('input') : el('select',{},
        el('option',{value:''},t.choose),...opts.map(v=>el('option',{value:v},v)))
      input.value = values[i]
      input.oninput = () => { values[i] = input.value; set(values.slice()) }
      box.append(field(name,input))
    })
  } else if (kind === 'custom') {
    const frame = el('iframe',{title:q.prompt})
    frame.setAttribute('sandbox','allow-scripts')
    frame.onload = () => {
      if (!frame.isConnected) return
      const {port1,port2} = new MessageChannel()
      port1.onmessage = ({data}) => {
        if (!frame.isConnected) return port1.close()
        if (Number.isFinite(data?.height)) frame.height = String(Math.max(220,Math.min(1200,data.height)))
        if (typeof data?.answer === 'string' && data.answer.length < 500000) set(data.answer)
      }
      frame.contentWindow.postMessage({html:q.html, value, theme,lang:document.documentElement.lang,dir:document.documentElement.dir},'*',[port2])
    }
    frame.src = '/frame'
    box.append(frame)
  }
  box.querySelectorAll('input,textarea,select').forEach((input,i) => {
    input.id = 'answer-' + q.id + '-' + i
  })
  return box
}
