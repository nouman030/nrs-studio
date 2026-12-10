
import fs from 'node:fs'
import path from 'node:path'

const AUDIT_DIR = path.resolve('D:/Projacts/STUDIO/NRS/nrs-studio/.impeccable/audit')
const BASE = 'http://127.0.0.1:3006'

const ver = await fetch('http://127.0.0.1:9223/json/version').then((r) => r.json())
const ws = new WebSocket(ver.webSocketDebuggerUrl)
await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }) })

let nextId = 1
const pending = new Map()
const netEvents = []
const consoleErrors = []

ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data)
  if (m.id && pending.has(m.id)) {
    const d = pending.get(m.id); pending.delete(m.id)
    if (m.error) d.reject(new Error(m.error.message))
    else d.resolve(m.result)
  } else if (m.method === 'Network.responseReceived') {
    const r = m.params?.response
    if (r && r.url.startsWith(BASE) && r.type === 'Document') {
      netEvents.push({ status: r.status, url: r.url, loc: r.headers?.location || r.headers?.Location })
    }
  } else if (m.method === 'Runtime.consoleAPICalled' && m.params?.type === 'error') {
    consoleErrors.push((m.params.args || []).map((a) => a.value ?? a.description ?? '').join(' '))
  }
})

function send(method, params = {}, sessionId) {
  const id = nextId++
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject })
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }))
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error(`Timeout: ${method}`)) } }, 25000)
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
await typeInto(sessionId, 'input[name="identifier"]', 'vaceyav582@mitsibishi.com')
await sleep(2500)
if (await evalJs(sessionId, `!!document.querySelector('input[name="password"]')`)) {
  await typeInto(sessionId, 'input[name="password"]', 'boss78692')
  // Wait for Clerk to finish redirect to /
  for (let i = 0; i < 15; i++) {
    await sleep(600)
    const p = await evalJs(sessionId, 'location.pathname')
    if (!p.includes('sign-in')) break
  }
}
await sleep(1500)
console.log('SIGNED IN LANDING:', await evalJs(sessionId, 'location.href'))

// Check cookies present for 127.0.0.1
const ck = await send('Network.getCookies', { urls: [BASE] }, sessionId)
console.log('COOKIES:', ck.cookies.map(c => c.name))

// Now navigate directly to /agency and log result
await send('Page.navigate', { url: `${BASE}/agency` }, sessionId)
await sleep(4000)
console.log('AFTER /agency URL:', await evalJs(sessionId, 'location.href'))
console.log('AFTER /agency H1:', await evalJs(sessionId, `document.querySelector('h1')?.textContent`))
console.log('AFTER /agency TEXT:', await evalJs(sessionId, `document.body.innerText.slice(0, 700)`))
await shot(sessionId, 'real-agency.png')

console.log('DOC NET EVENTS:', JSON.stringify(netEvents))
console.log('CONSOLE ERRORS:', JSON.stringify(consoleErrors))

await send('Target.closeTarget', { targetId })
ws.close()
