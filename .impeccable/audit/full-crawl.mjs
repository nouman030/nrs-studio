
import fs from 'node:fs'
import path from 'node:path'

const AUDIT_DIR = 'D:/Projacts/STUDIO/NRS/nrs-studio/.impeccable/audit'
const BASE = 'http://localhost:3006'
const AGENCY_ID = '0e75802c-e3c4-43e4-9e46-5dcfc271648b'

const ver = await fetch('http://127.0.0.1:9223/json/version').then((r) => r.json())
const ws = new WebSocket(ver.webSocketDebuggerUrl)
await new Promise((res, rej) => {
  ws.addEventListener('open', res, { once: true })
  ws.addEventListener('error', rej, { once: true })
})

let nextId = 1
const pending = new Map()
let currentRoute = 'init'
const docNet = []
const failedHttp = []
const consoleErrors = []

ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data)
  if (m.id && pending.has(m.id)) {
    const d = pending.get(m.id)
    pending.delete(m.id)
    if (m.error) d.reject(new Error(`${m.error.message} (${m.error.code})`))
    else d.resolve(m.result)
  } else if (m.method === 'Network.responseReceived') {
    const r = m.params?.response
    if (r && r.url.startsWith(BASE)) {
      if (r.type === 'Document') {
        docNet.push({ route: currentRoute, status: r.status, url: r.url, loc: r.headers?.location || r.headers?.Location })
      }
      if (r.status >= 400) {
        failedHttp.push({ route: currentRoute, status: r.status, url: r.url })
      }
    }
  } else if (m.method === 'Runtime.consoleAPICalled' && m.params?.type === 'error') {
    const text = (m.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ')
    consoleErrors.push({ route: currentRoute, msg: text })
  } else if (m.method === 'Runtime.exceptionThrown') {
    consoleErrors.push({ route: currentRoute, msg: m.params?.exceptionDetails?.text || 'Exception' })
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
    }, 30000)
  })
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function evalJs(sessionId, expr) {
  const res = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, sessionId)
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails))
  return res.result?.value
}
async function typeInto(sessionId, selector, text) {
  const rect = await evalJs(sessionId, `(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    el.focus(); el.value = '';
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
async function shot(sessionId, name) {
  const res = await send('Page.captureScreenshot', { format: 'png' }, sessionId)
  fs.writeFileSync(path.join(AUDIT_DIR, name), Buffer.from(res.data, 'base64'))
}

async function auditCurrent(sessionId, label) {
  const metrics = await evalJs(sessionId, `(() => {
    const doc = document.documentElement;
    const h1 = document.querySelector('h1');
    const imgs = [...document.querySelectorAll('img')].map(img => ({
      src: img.getAttribute('src'),
      complete: img.complete,
      nw: img.naturalWidth,
    }));
    const brokenImgs = imgs.filter(i => i.complete && i.nw === 0);
    // Check header overlap on interactive buttons/links/clerk user button
    const header = document.querySelector('header');
    let overlaps = [];
    if (header) {
      const items = [...header.querySelectorAll('a, button, .cl-userButtonBox')].map(el => {
        const r = el.getBoundingClientRect();
        return { tag: el.tagName + ':' + (el.className?.toString().slice(0,30) || ''), text: (el.innerText || '').trim().slice(0,25), l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), w: Math.round(r.width) };
      }).filter(x => x.w > 0);
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i], b = items[j];
          const xOverlap = Math.min(a.r, b.r) - Math.max(a.l, b.l);
          const yOverlap = Math.min(a.b, b.b) - Math.max(a.t, b.t);
          if (xOverlap > 1 && yOverlap > 1 && !a.tag.includes(b.tag) ) {
            overlaps.push({ a, b, xOverlap, yOverlap });
          }
        }
      }
    }
    return {
      url: location.href,
      path: location.pathname + location.search,
      h1: h1?.innerText?.trim() || null,
      overflowX: doc.scrollWidth > window.innerWidth,
      scrollWidth: doc.scrollWidth,
      innerWidth: window.innerWidth,
      brokenImgs,
      overlaps,
      textPreview: document.body.innerText.replace(/\\s+/g, ' ').trim().slice(0, 260),
    };
  })()`)
  console.log('AUDIT', label, JSON.stringify(metrics))
  return metrics
}

const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
await send('Page.enable', {}, sessionId)
await send('Runtime.enable', {}, sessionId)
await send('Network.enable', {}, sessionId)
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, sessionId)

// Fresh session on localhost: clear cookies first so login is clean
await send('Network.clearBrowserCookies', {}, sessionId)

currentRoute = '/agency/sign-in'
await send('Page.navigate', { url: `${BASE}/agency/sign-in` }, sessionId)
await sleep(3000)
const hasId = await typeInto(sessionId, 'input[name="identifier"]', 'vaceyav582@mitsibishi.com')
console.log('TYPED EMAIL:', hasId)
await sleep(3000)
const hasPw = await typeInto(sessionId, 'input[name="password"]', 'boss78692')
console.log('TYPED PASSWORD:', hasPw)

// Wait up to 15s for URL to leave sign-in AND for __session cookie OR SignedIn UI
for (let i = 0; i < 25; i++) {
  await sleep(700)
  const st = await evalJs(sessionId, `({ path: location.pathname, text: document.body.innerText.slice(0, 200) })`)
  const ck = await send('Network.getCookies', { urls: [BASE] }, sessionId)
  const names = ck.cookies.map(c => c.name)
  if (!st.path.includes('sign-in') && names.includes('__session')) {
    console.log('LOGIN READY AT STEP', i, st.path, names)
    break
  }
  if (i === 24) {
    console.log('WAIT END STATE:', st.path, names, st.text)
  }
}
await sleep(1500)
await shot(sessionId, 'crawl-desktop-home.png')
await auditCurrent(sessionId, 'desktop-/')

// Probe fetch('/agency') status & location inside browser
const probe = await evalJs(sessionId, `(async () => {
  const r = await fetch('/agency', { redirect: 'manual' });
  const r2 = await fetch('/agency/${AGENCY_ID}', { redirect: 'manual' });
  return {
    agencyStatus: r.status, agencyType: r.type, agencyUrl: r.url,
    dashStatus: r2.status, dashType: r2.type, dashUrl: r2.url,
  };
})()`)
console.log('BROWSER FETCH PROBE:', JSON.stringify(probe))

const routes = [
  ['desktop-agency-redirect', '/agency'],
  ['desktop-agency-home', `/agency/${AGENCY_ID}`],
  ['desktop-agency-subaccounts', `/agency/${AGENCY_ID}/all-subaccounts`],
  ['desktop-agency-billing', `/agency/${AGENCY_ID}/billing`],
  ['desktop-agency-launchpad', `/agency/${AGENCY_ID}/launchpad`],
  ['desktop-agency-settings', `/agency/${AGENCY_ID}/settings`],
  ['desktop-agency-team', `/agency/${AGENCY_ID}/team`],
]

for (const [name, route] of routes) {
  currentRoute = route
  await send('Page.navigate', { url: `${BASE}${route}` }, sessionId)
  await sleep(2800)
  await shot(sessionId, `crawl-${name}.png`)
  await auditCurrent(sessionId, name)
}

// Mobile viewport check
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, sessionId)
for (const [name, route] of [
  ['mobile-home', '/'],
  ['mobile-agency-home', `/agency/${AGENCY_ID}`],
  ['mobile-agency-team', `/agency/${AGENCY_ID}/team`],
  ['mobile-agency-billing', `/agency/${AGENCY_ID}/billing`],
]) {
  currentRoute = route
  await send('Page.navigate', { url: `${BASE}${route}` }, sessionId)
  await sleep(2200)
  await shot(sessionId, `crawl-${name}.png`)
  await auditCurrent(sessionId, name)
}

console.log('FAILED_HTTP:', JSON.stringify(failedHttp))
console.log('CONSOLE_ERRORS:', JSON.stringify(consoleErrors))
console.log('DOC_NET_COUNT:', docNet.length)

await send('Target.closeTarget', { targetId })
ws.close()
