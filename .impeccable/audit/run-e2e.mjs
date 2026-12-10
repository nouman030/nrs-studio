
import fs from 'node:fs'
import path from 'node:path'

const AUDIT_DIR = path.resolve('D:/Projacts/STUDIO/NRS/nrs-studio/.impeccable/audit')
const BASE = 'http://127.0.0.1:3006'

// 1. Direct API security / status checks (unauthenticated)
const apiResults = []
async function probeApi(name, method, p, body) {
  const res = await fetch(`${BASE}${p}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
    redirect: 'manual',
  })
  const txt = await res.text().catch(() => '')
  apiResults.push({ name, method, path: p, status: res.status, snippet: txt.slice(0, 140), location: res.headers.get('location') })
}

await probeApi('unauth /agency redirect', 'GET', '/agency')
await probeApi('unauth /subaccount redirect', 'GET', '/subaccount')
await probeApi('unauth /api/razorpay/subscribe GET', 'GET', '/api/razorpay/subscribe')
await probeApi('unauth /api/razorpay/subscribe POST', 'POST', '/api/razorpay/subscribe', { plan_id: 'x', agencyId: 'a', customerId: 'c' })
await probeApi('unauth /api/razorpay/cancel POST', 'POST', '/api/razorpay/cancel-subscription', { subscriptionId: 'sub_1' })
await probeApi('unauth /api/razorpay/verify POST', 'POST', '/api/razorpay/verify-payment', { paymentId: 'p', subscriptionId: 's', dbSubscriptionId: 'd' })
await probeApi('unauth /api/razorpay/plans GET', 'GET', '/api/razorpay/plans')
await probeApi('unauth /api/razorpay/webhook POST', 'POST', '/api/razorpay/webhook', { event: 'subscription.charged' })
await probeApi('missing /api/invitations GET', 'GET', '/api/invitations?agencyId=test')

console.log('=== UNAUTH API & REDIRECT CHECKS ===')
for (const r of apiResults) console.log(JSON.stringify(r))

// 2. Connect to Obscura CDP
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
    if (m.params?.type === 'error') {
      const msg = (m.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ')
      consoleErrors.push(msg)
    }
  } else if (m.method === 'Runtime.exceptionThrown') {
    consoleErrors.push('EXCEPTION: ' + (m.params?.exceptionDetails?.text || '') + ' ' + (m.params?.exceptionDetails?.exception?.description || ''))
  } else if (m.method === 'Network.responseReceived') {
    const r = m.params?.response
    if (r && r.status >= 400 && r.url.startsWith(BASE)) {
      failedResponses.push({ status: r.status, url: r.url })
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

// Test public /site + FAQ + Dossier tabs
await send('Page.navigate', { url: `${BASE}/site` }, sessionId)
await sleep(2200)
const siteCheck = await evalJs(sessionId, `(() => {
  const html = document.documentElement;
  document.getElementById('tab-funnels')?.click();
  return {
    title: document.title,
    overflowX: html.scrollWidth > window.innerWidth,
    hasConsole: true,
    brokenImgs: Array.from(document.querySelectorAll('img')).filter(i => i.loading !== 'lazy' && (!i.complete || i.naturalWidth === 0)).map(i => i.src)
  };
})()`)
console.log('SITE CHECK:', JSON.stringify(siteCheck))

// Sign in via Clerk on /agency/sign-in
await send('Page.navigate', { url: `${BASE}/agency/sign-in` }, sessionId)
await sleep(2600)

// Fill email and submit Clerk identifier step
const step1 = await evalJs(sessionId, `(() => {
  const input = document.querySelector('input[name="identifier"], input[type="email"]');
  if (!input) return { ok: false, reason: 'no identifier input', text: document.body.innerText.slice(0, 400) };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(input, 'vaceyav582@mitsibishi.com');
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
  const btn = Array.from(document.querySelectorAll('button')).find(b => b.type === 'submit' || b.textContent.includes('Continue'));
  btn?.click();
  return { ok: true, hasBtn: !!btn };
})()`)
console.log('CLERK STEP 1:', JSON.stringify(step1))
await sleep(2600)
await shot(sessionId, 'auth-step2.png')

const afterStep1 = await evalJs(sessionId, `(() => {
  const passInput = document.querySelector('input[name="password"], input[type="password"]');
  const formInputs = Array.from(document.querySelectorAll('input')).map(i => ({ name: i.name, type: i.type, placeholder: i.placeholder }));
  return { hasPass: !!passInput, formInputs, url: location.href, text: document.body.innerText.slice(0, 600) };
})()`)
console.log('AFTER STEP 1:', JSON.stringify(afterStep1))

if (afterStep1.hasPass) {
  const step2 = await evalJs(sessionId, `(() => {
    const input = document.querySelector('input[name="password"], input[type="password"]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, 'boss78692');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.type === 'submit' || b.textContent.includes('Continue'));
    btn?.click();
    return { ok: true, hasBtn: !!btn };
  })()`)
  console.log('CLERK STEP 2:', JSON.stringify(step2))
  await sleep(4500)
  await shot(sessionId, 'after-login.png')

  const loggedInState = await evalJs(sessionId, `(() => ({
    url: location.href,
    pathname: location.pathname,
    title: document.title,
    h1: document.querySelector('h1')?.textContent?.trim() || null,
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
    sidebarLinks: Array.from(document.querySelectorAll('aside a, nav a')).map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })),
    text: document.body.innerText.slice(0, 1000)
  }))()`)
  console.log('LOGGED IN STATE:', JSON.stringify(loggedInState, null, 2))
}

console.log('=== CONSOLE ERRORS ===')
console.log(JSON.stringify(consoleErrors, null, 2))
console.log('=== FAILED RESPONSES >= 400 ===')
console.log(JSON.stringify(failedResponses, null, 2))

await send('Target.closeTarget', { targetId })
ws.close()
