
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
    if (r && r.url.startsWith(BASE) && r.status >= 400) {
      failedHttp.push({ route: currentRoute, status: r.status, url: r.url })
    }
  } else if (m.method === 'Runtime.consoleAPICalled' && (m.params?.type === 'error' || m.params?.type === 'warning')) {
    const text = (m.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ')
    if (m.params.type === 'error' || text.includes('Hydration') || text.includes('validateDOMNesting')) {
      consoleErrors.push({ type: m.params.type, route: currentRoute, msg: text.slice(0, 400) })
    }
  } else if (m.method === 'Runtime.exceptionThrown') {
    consoleErrors.push({ type: 'exception', route: currentRoute, msg: m.params?.exceptionDetails?.text || 'Exception' })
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
async function typeInto(sessionId, selector, text, pressEnter = true) {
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
  await sleep(120)
  if (pressEnter) {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, sessionId)
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, sessionId)
  }
  return true
}
async function clickSelector(sessionId, selector) {
  return evalJs(sessionId, `(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return false;
    el.click();
    return true;
  })()`)
}
async function clickByText(sessionId, tag, includesText) {
  return evalJs(sessionId, `(() => {
    const els = [...document.querySelectorAll(${JSON.stringify(tag)})];
    const target = els.find(e => (e.innerText || '').includes(${JSON.stringify(includesText)}));
    if (!target) return false;
    target.click();
    return true;
  })()`)
}
async function shot(sessionId, name) {
  const res = await send('Page.captureScreenshot', { format: 'png' }, sessionId)
  fs.writeFileSync(path.join(AUDIT_DIR, name), Buffer.from(res.data, 'base64'))
}
async function auditCurrent(sessionId, label) {
  const metrics = await evalJs(sessionId, `(() => {
    const doc = document.documentElement;
    const h1 = document.querySelector('h1');
    const brokenImgs = [...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0).map(i => i.getAttribute('src'));
    const header = document.querySelector('header');
    let overlaps = [];
    if (header) {
      const items = [...header.querySelectorAll('a, button, .cl-userButtonBox')].map(el => {
        const r = el.getBoundingClientRect();
        return { tag: el.tagName, text: (el.innerText || '').trim().slice(0,20), l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), w: Math.round(r.width) };
      }).filter(x => x.w > 0);
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i], b = items[j];
          const xOverlap = Math.min(a.r, b.r) - Math.max(a.l, b.l);
          const yOverlap = Math.min(a.b, b.b) - Math.max(a.t, b.t);
          if (xOverlap > 0 && yOverlap > 0) overlaps.push({ a, b, xOverlap, yOverlap });
        }
      }
    }
    return {
      path: location.pathname + location.search,
      h1: h1?.innerText?.trim() || null,
      overflowX: doc.scrollWidth > window.innerWidth,
      brokenImgs,
      overlaps,
      bodyText: document.body.innerText.replace(/\\s+/g, ' ').trim().slice(0, 260),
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
await send('Network.clearBrowserCookies', {}, sessionId)

// 1. Public pages audit before login
for (const [name, route] of [
  ['public-home', '/'],
  ['public-privacy', '/privacy'],
  ['public-terms', '/terms'],
]) {
  currentRoute = route
  await send('Page.navigate', { url: `${BASE}${route}` }, sessionId)
  await sleep(1600)
  await auditCurrent(sessionId, name)
}

// 2. Sign in cleanly
currentRoute = '/agency/sign-in'
await send('Page.navigate', { url: `${BASE}/agency/sign-in` }, sessionId)
await sleep(2500)
await typeInto(sessionId, 'input[name="identifier"]', 'vaceyav582@mitsibishi.com')
await sleep(2500)
await typeInto(sessionId, 'input[name="password"]', 'boss78692')
for (let i = 0; i < 25; i++) {
  await sleep(600)
  const p = await evalJs(sessionId, 'location.pathname')
  if (!p.includes('sign-in')) break
}
await sleep(1500)
console.log('AFTER SIGN-IN PATH:', await evalJs(sessionId, 'location.href'))

// Check home header overlap when SignedIn!
currentRoute = '/'
await send('Page.navigate', { url: `${BASE}/` }, sessionId)
await sleep(2000)
await shot(sessionId, 'verify-home-signedin.png')
await auditCurrent(sessionId, 'signedin-home')

// 3. Authenticated API authorization checks
const apiChecks = await evalJs(sessionId, `(async () => {
  const rOwn = await fetch('/api/invitations?agencyId=${AGENCY_ID}');
  const rForeign = await fetch('/api/invitations?agencyId=foreign-agency-123');
  const rPlans = await fetch('/api/razorpay/plans');
  return {
    ownInvStatus: rOwn.status,
    ownInvJson: await rOwn.json(),
    foreignInvStatus: rForeign.status,
    plansStatus: rPlans.status,
    plansNames: (await rPlans.json()).map(p => ({ name: p?.item?.name, amt: p?.item?.amount })),
  };
})()`)
console.log('AUTH_API_CHECKS:', JSON.stringify(apiChecks))

// 4. Cross-agency route IDOR check
currentRoute = '/agency/foreign-agency-123'
await send('Page.navigate', { url: `${BASE}/agency/foreign-agency-123` }, sessionId)
await sleep(2200)
console.log('IDOR_AGENCY_REDIRECT:', await evalJs(sessionId, 'location.pathname'))

// 5. Agency screens audit (Desktop)
for (const [name, route] of [
  ['agency-home', `/agency/${AGENCY_ID}`],
  ['agency-subaccounts', `/agency/${AGENCY_ID}/all-subaccounts`],
  ['agency-billing', `/agency/${AGENCY_ID}/billing`],
  ['agency-launchpad', `/agency/${AGENCY_ID}/launchpad`],
  ['agency-settings', `/agency/${AGENCY_ID}/settings`],
  ['agency-team', `/agency/${AGENCY_ID}/team`],
]) {
  currentRoute = route
  await send('Page.navigate', { url: `${BASE}${route}` }, sessionId)
  await sleep(2400)
  await shot(sessionId, `verify-${name}.png`)
  await auditCurrent(sessionId, name)
}

// 6. Test Invite Member modal (Radix Select!)
await clickByText(sessionId, 'button', 'Invite Member')
await sleep(800)
console.log('INVITE MODAL TEXT:', await evalJs(sessionId, `document.querySelector('[role="dialog"]')?.innerText?.replace(/\\s+/g,' ')?.slice(0,200) || null`))
await clickSelector(sessionId, '[role="dialog"] button[aria-label="Close"], [role="dialog"] button:has(svg.lucide-x)')
await sleep(400)

// 7. Mobile check on agency home + settings + team
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, sessionId)
for (const [name, route] of [
  ['mobile-home', '/'],
  ['mobile-agency-home', `/agency/${AGENCY_ID}`],
  ['mobile-agency-settings', `/agency/${AGENCY_ID}/settings`],
]) {
  currentRoute = route
  await send('Page.navigate', { url: `${BASE}${route}` }, sessionId)
  await sleep(1800)
  await shot(sessionId, `verify-${name}.png`)
  await auditCurrent(sessionId, name)
}

console.log('FAILED_HTTP:', JSON.stringify(failedHttp))
console.log('CONSOLE_ERRORS:', JSON.stringify(consoleErrors))

await send('Target.closeTarget', { targetId })
ws.close()
