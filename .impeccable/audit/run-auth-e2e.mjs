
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

// Load /agency/sign-in
await send('Page.navigate', { url: `${BASE}/agency/sign-in` }, sessionId)
await sleep(2500)

// Fill identifier + submit ONLY via cl-formButtonPrimary
const s1 = await evalJs(sessionId, `(() => {
  const input = document.querySelector('input[name="identifier"]');
  if (!input) return { ok: false, body: document.body.innerText.slice(0, 300) };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(input, 'vaceyav582@mitsibishi.com');
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
  const btn = document.querySelector('button.cl-formButtonPrimary');
  btn?.click();
  return { ok: true, btnText: btn?.textContent?.trim(), hasPassAlready: !!document.querySelector('input[name="password"]') };
})()`)
console.log('SIGNIN STEP 1:', JSON.stringify(s1))
await sleep(2800)

const s2Info = await evalJs(sessionId, `(() => ({
  url: location.href,
  hasPass: !!document.querySelector('input[name="password"]'),
  inputs: Array.from(document.querySelectorAll('input')).map(i => ({ name: i.name, type: i.type })),
  buttons: Array.from(document.querySelectorAll('button')).map(b => ({ cls: b.className?.toString().slice(0,50), txt: b.textContent?.trim() })),
  text: document.body.innerText.slice(0, 500)
}))()`)
console.log('AFTER STEP 1:', JSON.stringify(s2Info))
await shot(sessionId, 'clerk-step2.png')

if (s2Info.hasPass) {
  const s2 = await evalJs(sessionId, `(() => {
    const input = document.querySelector('input[name="password"]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, 'boss78692');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    const btn = document.querySelector('button.cl-formButtonPrimary');
    btn?.click();
    return { ok: true, btnText: btn?.textContent?.trim() };
  })()`)
  console.log('SIGNIN STEP 2:', JSON.stringify(s2))
  await sleep(5000)
}

await shot(sessionId, 'post-login.png')
const landing = await evalJs(sessionId, `(() => ({
  url: location.href,
  pathname: location.pathname,
  title: document.title,
  h1: document.querySelector('h1')?.textContent?.trim() || null,
  overflowX: document.documentElement.scrollWidth > window.innerWidth,
  links: Array.from(document.querySelectorAll('a[href]')).map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })),
  text: document.body.innerText.slice(0, 1200)
}))()`)
console.log('LANDING AFTER LOGIN:', JSON.stringify(landing, null, 2))

// Discover all unique /agency/... and /subaccount/... links to crawl and audit
const discovered = new Set()
for (const l of landing.links) {
  if (l.href && (l.href.startsWith('/agency/') || l.href.startsWith('/subaccount/'))) {
    if (!l.href.includes('sign-in') && !l.href.includes('sign-up')) discovered.add(l.href)
  }
}

// If we landed on /agency/[agencyid], look up sidebar / links and visit each discovered route
const toVisit = Array.from(discovered)
const visited = new Set([landing.pathname])

async function auditRoute(route, tag) {
  currentRoute = route
  await send('Page.navigate', { url: `${BASE}${route}` }, sessionId)
  await sleep(2800)
  const info = await evalJs(sessionId, `(() => {
    const imgs = Array.from(document.querySelectorAll('img')).map(i => ({ src: i.getAttribute('src'), complete: i.complete, w: i.naturalWidth }));
    const links = Array.from(document.querySelectorAll('a[href]')).map(a => a.getAttribute('href'));
    const svgs = Array.from(document.querySelectorAll('svg')).map(s => Math.max(s.getBoundingClientRect().width, s.getBoundingClientRect().height));
    return {
      url: location.pathname,
      h1: document.querySelector('h1')?.textContent?.trim() || null,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      brokenImgs: imgs.filter(i => !i.complete || i.w === 0),
      maxSvg: Math.max(0, ...svgs),
      links,
      snippet: document.body.innerText.slice(0, 500)
    };
  })()`)
  console.log(`AUDIT [${route}]:`, JSON.stringify({ ...info, links: info.links.filter(l => l?.startsWith('/agency') || l?.startsWith('/subaccount')) }))
  await shot(sessionId, `page-${tag}.png`)

  // Discover newly seen subaccount / pipeline / funnel / editor routes!
  for (const l of info.links) {
    if (l && (l.startsWith('/agency/') || l.startsWith('/subaccount/')) && !visited.has(l) && !toVisit.includes(l)) {
      if (!l.includes('sign-in') && !l.includes('sign-up')) toVisit.push(l)
    }
  }
}

let idx = 1
while (toVisit.length > 0 && idx <= 20) {
  const r = toVisit.shift()
  if (visited.has(r)) continue
  visited.add(r)
  await auditRoute(r, `${idx}-${r.replace(/[^a-z0-9]+/gi, '_').slice(0, 40)}`)
  idx++
}

// Check mobile overflow on the main landing route + first agency/subaccount pages
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, sessionId)
for (const r of Array.from(visited).slice(0, 5)) {
  currentRoute = `${r} (mobile)`
  await send('Page.navigate', { url: `${BASE}${r}` }, sessionId)
  await sleep(2000)
  const mob = await evalJs(sessionId, `({
    url: location.pathname,
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  })`)
  console.log(`MOBILE [${r}]:`, JSON.stringify(mob))
  await shot(sessionId, `mobile-${r.replace(/[^a-z0-9]+/gi, '_').slice(0, 35)}.png`)
}

console.log('=== CONSOLE ERRORS / WARNINGS ===')
console.log(JSON.stringify(consoleErrors, null, 2))
console.log('=== FAILED HTTP RESPONSES ===')
console.log(JSON.stringify(failedResponses, null, 2))

await send('Target.closeTarget', { targetId })
ws.close()
