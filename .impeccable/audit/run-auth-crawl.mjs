
import fs from 'node:fs'
import path from 'node:path'

const AUDIT_DIR = path.resolve('D:/Projacts/STUDIO/NRS/nrs-studio/.impeccable/audit')
const BASE = 'http://127.0.0.1:3006'

const ver = await fetch('http://127.0.0.1:9223/json/version').then((r) => r.json())
const ws = new WebSocket(ver.webSocketDebuggerUrl)
await new Promise((res, rej) => {
  ws.addEventListener('open', res, { once: true })
  ws.addEventListener('error', rej, { once: true })
})

let nextId = 1
const pending = new Map()
const consoleIssues = []
const failedResponses = []
let currentRoute = '/agency/sign-in'

ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data)
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id)
    pending.delete(m.id)
    if (m.error) reject(new Error(`${m.error.message} (${m.error.code})`))
    else resolve(m.result)
  } else if (m.method === 'Runtime.consoleAPICalled') {
    const t = m.params?.type
    const msg = (m.params?.args || []).map((a) => a.value ?? a.description ?? '').join(' ')
    if (t === 'error' || msg.includes('Hydration') || msg.includes('cannot be a descendant') || msg.includes('Warning:')) {
      consoleIssues.push({ type: t, route: currentRoute, msg: msg.slice(0, 350) })
    }
  } else if (m.method === 'Runtime.exceptionThrown') {
    consoleIssues.push({ type: 'exception', route: currentRoute, msg: (m.params?.exceptionDetails?.text || '') + ' ' + (m.params?.exceptionDetails?.exception?.description || '').slice(0, 300) })
  } else if (m.method === 'Network.responseReceived') {
    const r = m.params?.response
    if (r && r.status >= 400 && r.url.startsWith(BASE)) {
      failedResponses.push({ route: currentRoute, status: r.status, url: r.url })
    }
  }
})

function send(method, params = {}, sessionId) {
  const id = nextId++
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject })
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }))
    setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id)
        reject(new Error(`Timeout: ${method}`))
      }
    }, 25000)
  })
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function evalJs(sessionId, expr) {
  const res = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, sessionId)
  if (res.exceptionDetails) {
    throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails))
  }
  return res.result?.value
}
async function typeInto(sessionId, selector, text, pressEnter = true) {
  const rect = await evalJs(sessionId, `(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    el.focus();
    el.value = '';
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`)
  if (!rect) return false
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 }, sessionId)
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 }, sessionId)
  await send('Input.insertText', { text }, sessionId)
  await sleep(150)
  if (pressEnter) {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, sessionId)
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, sessionId)
  }
  return true
}
async function shot(sessionId, name) {
  const res = await send('Page.captureScreenshot', { format: 'png' }, sessionId)
  const out = path.join(AUDIT_DIR, name)
  fs.writeFileSync(out, Buffer.from(res.data, 'base64'))
  console.log('SHOT:', name, fs.statSync(out).size, 'bytes')
}

const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
await send('Page.enable', {}, sessionId)
await send('Runtime.enable', {}, sessionId)
await send('Network.enable', {}, sessionId)
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, sessionId)

// 1. Check whether session cookie is already present, else sign in cleanly without double submit
await send('Page.navigate', { url: `${BASE}/agency` }, sessionId)
await sleep(2500)
let loc = await evalJs(sessionId, 'location.pathname')
console.log('INITIAL /agency PATH:', loc)

if (loc.includes('sign-in')) {
  await typeInto(sessionId, 'input[name="identifier"]', 'vaceyav582@mitsibishi.com', true)
  await sleep(2500)
  const hasPass = await evalJs(sessionId, `!!document.querySelector('input[name="password"]')`)
  const bodyTxt = await evalJs(sessionId, `document.body.innerText.slice(0, 500)`)
  console.log('FACTOR CHECK:', hasPass, bodyTxt.replace(/\s+/g, ' '))
  if (hasPass) {
    await typeInto(sessionId, 'input[name="password"]', 'boss78692', true)
    await sleep(4500)
  }
  await send('Page.navigate', { url: `${BASE}/agency` }, sessionId)
  await sleep(3000)
  loc = await evalJs(sessionId, 'location.pathname')
  console.log('POST-LOGIN /agency PATH:', loc)
}

if (loc.includes('sign-in')) {
  console.log('STILL ON SIGN-IN! Text:', await evalJs(sessionId, 'document.body.innerText'))
  await shot(sessionId, 'auth-blocked.png')
  await send('Target.closeTarget', { targetId })
  ws.close()
  process.exit(0)
}

// 2. Crawl every agency & subaccount route recursively
const visited = new Set()
const queue = [loc]

while (queue.length > 0 && visited.size < 30) {
  const route = queue.shift()
  if (visited.has(route)) continue
  visited.add(route)
  currentRoute = route

  await send('Page.navigate', { url: `${BASE}${route}` }, sessionId)
  await sleep(2800)

  const info = await evalJs(sessionId, `(() => {
    const html = document.documentElement;
    const h1 = document.querySelector('h1')?.textContent?.trim() || null;
    const imgs = Array.from(document.querySelectorAll('img')).map(i => ({ src: i.getAttribute('src'), complete: i.complete, w: i.naturalWidth }));
    const links = Array.from(document.querySelectorAll('a[href]')).map(a => a.getAttribute('href'));
    const btns = Array.from(document.querySelectorAll('button')).map(b => b.textContent?.trim()).filter(Boolean);
    const svgs = Array.from(document.querySelectorAll('svg')).map(s => Math.max(s.getBoundingClientRect().width, s.getBoundingClientRect().height));
    return {
      url: location.pathname,
      title: document.title,
      h1,
      overflowX: html.scrollWidth > window.innerWidth,
      scrollWidth: html.scrollWidth,
      innerWidth: window.innerWidth,
      brokenImgs: imgs.filter(i => !i.complete || i.w === 0),
      maxSvg: Math.round(Math.max(0, ...svgs)),
      buttonsCount: btns.length,
      links: Array.from(new Set(links.filter(l => l && (l.startsWith('/agency/') || l.startsWith('/subaccount/')) && !l.includes('sign-in') && !l.includes('sign-up')))),
      textSample: document.body.innerText.replace(/\s+/g, ' ').slice(0, 500)
    };
  })()`)

  console.log(`ROUTE [${route}] -> [${info.url}]:`, JSON.stringify(info))
  const safeName = route.replace(/[^a-z0-9]+/gi, '_').slice(0, 45)
  await shot(sessionId, `auth-${visited.size}-${safeName}.png`)

  for (const nl of info.links) {
    if (!visited.has(nl) && !queue.includes(nl)) queue.push(nl)
  }
}

// 3. Test interactive modals & mobile 390px across key discovered routes
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, sessionId)
for (const route of Array.from(visited).slice(0, 8)) {
  currentRoute = `${route} (mobile)`
  await send('Page.navigate', { url: `${BASE}${route}` }, sessionId)
  await sleep(2200)
  const mInfo = await evalJs(sessionId, `({
    url: location.pathname,
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  })`)
  console.log(`MOBILE [${route}]:`, JSON.stringify(mInfo))
  await shot(sessionId, `mob-${route.replace(/[^a-z0-9]+/gi, '_').slice(0, 35)}.png`)
}

console.log('=== VISITED ROUTES COUNT ===', visited.size)
console.log('=== CONSOLE ISSUES ===')
console.log(JSON.stringify(consoleIssues, null, 2))
console.log('=== FAILED HTTP RESPONSES >= 400 ===')
console.log(JSON.stringify(failedResponses, null, 2))

await send('Target.closeTarget', { targetId })
ws.close()
