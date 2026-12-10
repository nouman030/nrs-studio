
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
const consoleErrors = []
const failedResponses = []
const clerkCalls = []

ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data)
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id)
    pending.delete(m.id)
    if (m.error) reject(new Error(`${m.error.message} (${m.error.code})`))
    else resolve(m.result)
  } else if (m.method === 'Runtime.consoleAPICalled') {
    if (m.params?.type === 'error' || m.params?.type === 'warning') {
      const msg = (m.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ')
      if (m.params.type === 'error' || msg.includes('Hydration') || msg.includes('nested')) {
        consoleErrors.push({ type: m.params.type, route: currentRoute, msg })
      }
    }
  } else if (m.method === 'Runtime.exceptionThrown') {
    consoleErrors.push({ type: 'exception', route: currentRoute, msg: m.params?.exceptionDetails?.text || '' })
  } else if (m.method === 'Network.responseReceived') {
    const r = m.params?.response
    if (r && r.url.includes('clerk')) clerkCalls.push({ status: r.status, url: r.url.slice(0, 120) })
    if (r && r.status >= 400 && r.url.startsWith(BASE)) {
      failedResponses.push({ route: currentRoute, status: r.status, url: r.url })
    }
  }
})

let currentRoute = '/agency/sign-in'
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
async function typeInto(sessionId, selector, text) {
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
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, sessionId)
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, sessionId)
  return true
}
async function clickSelector(sessionId, selector) {
  const rect = await evalJs(sessionId, `(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`)
  if (!rect) return false
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 }, sessionId)
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 }, sessionId)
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

await send('Page.navigate', { url: `${BASE}/agency/sign-in` }, sessionId)
await sleep(2500)

const typedEmail = await typeInto(sessionId, 'input[name="identifier"]', 'vaceyav582@mitsibishi.com')
console.log('TYPED EMAIL:', typedEmail)
await sleep(2500)

const mid = await evalJs(sessionId, `({ url: location.href, hasPass: !!document.querySelector('input[name="password"]'), err: document.querySelector('[role="alert"], .cl-formFieldErrorText')?.textContent || null })`)
console.log('MID STATE:', JSON.stringify(mid))

if (mid.hasPass) {
  const typedPass = await typeInto(sessionId, 'input[name="password"]', 'boss78692')
  console.log('TYPED PASS:', typedPass)
  await sleep(1000)
  // Also click Continue explicitly if still on factor-one
  await clickSelector(sessionId, 'button.cl-formButtonPrimary')
  for (let i = 0; i < 12; i++) {
    await sleep(600)
    const loc = await evalJs(sessionId, 'location.href')
    if (!loc.includes('sign-in')) break
  }
}

await shot(sessionId, 'after-login2.png')
const landing = await evalJs(sessionId, `(() => ({
  url: location.href,
  pathname: location.pathname,
  title: document.title,
  h1: document.querySelector('h1')?.textContent?.trim() || null,
  overflowX: document.documentElement.scrollWidth > window.innerWidth,
  links: Array.from(document.querySelectorAll('a[href]')).map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })),
  text: document.body.innerText.slice(0, 1000)
}))()`)
console.log('LANDING AFTER LOGIN:', JSON.stringify(landing, null, 2))

// If signed in and redirected to /, open /agency directly to enter dashboard or onboarding!
if (landing.pathname === '/' || landing.pathname === '/site') {
  currentRoute = '/agency'
  await send('Page.navigate', { url: `${BASE}/agency` }, sessionId)
  await sleep(3500)
  const agencyCheck = await evalJs(sessionId, `({
    url: location.href,
    pathname: location.pathname,
    h1: document.querySelector('h1')?.textContent?.trim() || null,
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
    links: Array.from(document.querySelectorAll('a[href]')).map(a => a.getAttribute('href')),
    text: document.body.innerText.slice(0, 1000)
  })`)
  console.log('/agency CHECK:', JSON.stringify(agencyCheck, null, 2))
  await shot(sessionId, 'agency-entry.png')

  // Crawl all discovered agency & subaccount routes
  const visited = new Set([agencyCheck.pathname])
  const queue = agencyCheck.links.filter(l => l && (l.startsWith('/agency/') || l.startsWith('/subaccount/')) && !l.includes('sign-in') && !l.includes('sign-up'))
  let idx = 1
  while (queue.length > 0 && idx <= 25) {
    const r = queue.shift()
    if (visited.has(r)) continue
    visited.add(r)
    currentRoute = r
    await send('Page.navigate', { url: `${BASE}${r}` }, sessionId)
    await sleep(2500)
    const info = await evalJs(sessionId, `(() => {
      const imgs = Array.from(document.querySelectorAll('img')).map(i => ({ src: i.getAttribute('src'), complete: i.complete, w: i.naturalWidth }));
      const links = Array.from(document.querySelectorAll('a[href]')).map(a => a.getAttribute('href'));
      return {
        url: location.pathname,
        h1: document.querySelector('h1')?.textContent?.trim() || null,
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
        brokenImgs: imgs.filter(i => !i.complete || i.w === 0),
        links: links.filter(l => l && (l.startsWith('/agency/') || l.startsWith('/subaccount/'))),
        text: document.body.innerText.slice(0, 400)
      };
    })()`)
    console.log(`ROUTE [${r}]:`, JSON.stringify(info))
    await shot(sessionId, `route-${idx}-${r.replace(/[^a-z0-9]+/gi, '_').slice(0, 35)}.png`)
    for (const nl of info.links) {
      if (!visited.has(nl) && !queue.includes(nl) && !nl.includes('sign-in') && !nl.includes('sign-up')) queue.push(nl)
    }
    idx++
  }

  // Also capture 390px mobile view across the first 5 visited routes!
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, sessionId)
  for (const r of Array.from(visited).slice(0, 6)) {
    currentRoute = `${r} (mobile)`
    await send('Page.navigate', { url: `${BASE}${r}` }, sessionId)
    await sleep(2000)
    const mob = await evalJs(sessionId, `({
      url: location.pathname,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth
    })`)
    console.log(`MOBILE [${r}]:`, JSON.stringify(mob))
    await shot(sessionId, `mob-${r.replace(/[^a-z0-9]+/gi, '_').slice(0, 35)}.png`)
  }
}

console.log('=== CLERK CALLS (last 10) ===')
console.log(JSON.stringify(clerkCalls.slice(-10), null, 2))
console.log('=== CONSOLE ERRORS ===')
console.log(JSON.stringify(consoleErrors, null, 2))
console.log('=== FAILED RESPONSES >= 400 ===')
console.log(JSON.stringify(failedResponses, null, 2))

await send('Target.closeTarget', { targetId })
ws.close()
