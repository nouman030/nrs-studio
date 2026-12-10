
import fs from 'node:fs'
import path from 'node:path'

const AUDIT_DIR = "D:\\Projacts\\STUDIO\\NRS\\nrs-studio\\.impeccable\\audit";
const BASE = "http://localhost:3007";
const CDP = "http://127.0.0.1:9224";
const AGENCY_ID = '0e75802c-e3c4-43e4-9e46-5dcfc271648b';

const ver = await fetch(CDP + '/json/version').then((r) => r.json());
const ws = new WebSocket(ver.webSocketDebuggerUrl);
await new Promise((res, rej) => {
  ws.addEventListener('open', res, { once: true });
  ws.addEventListener('error', rej, { once: true });
});

let nextId = 1;
const pending = new Map();
let currentRoute = 'init';
const failedHttp = [];
const consoleErrors = [];

ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const d = pending.get(m.id);
    pending.delete(m.id);
    if (m.error) d.reject(new Error(`${m.error.message} (${m.error.code})`));
    else d.resolve(m.result);
  } else if (m.method === 'Network.responseReceived') {
    const r = m.params?.response;
    if (r && r.url.startsWith(BASE) && r.status >= 400 && !currentRoute.includes('unauth-probe')) {
      failedHttp.push({ route: currentRoute, status: r.status, url: r.url });
    }
  } else if (m.method === 'Runtime.consoleAPICalled' && (m.params?.type === 'error' || m.params?.type === 'warning')) {
    const text = (m.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
    if (m.params.type === 'error' || text.includes('Hydration') || text.includes('validateDOMNesting')) {
      consoleErrors.push({ type: m.params.type, route: currentRoute, msg: text.slice(0, 350) });
    }
  } else if (m.method === 'Runtime.exceptionThrown') {
    consoleErrors.push({ type: 'exception', route: currentRoute, msg: m.params?.exceptionDetails?.text || 'Exception' });
  }
});

function send(method, params = {}, sessionId) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    setTimeout(() => {
      if (pending.has(id)) { pending.delete(id); reject(new Error(`Timeout: ${method}`)); }
    }, 30000);
  });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function evalJs(sessionId, expr) {
  const res = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, sessionId);
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails));
  return res.result?.value;
}
async function typeInto(sessionId, selector, text, pressEnter = false) {
  const rect = await evalJs(sessionId, `(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    el.scrollIntoView({ block: 'center' });
    el.focus();
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
  if (!rect) return false;
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 }, sessionId);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 }, sessionId);
  await send('Input.insertText', { text }, sessionId);
  await sleep(120);
  if (pressEnter) {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, sessionId);
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, sessionId);
  }
  return true;
}
async function clickText(sessionId, scope, text) {
  return evalJs(sessionId, `(() => {
    const root = ${scope ? `document.querySelector(${JSON.stringify(scope)})` : 'document'} || document;
    const els = [...root.querySelectorAll('button, a')];
    const target = els.find(e => (e.innerText || '').trim().includes(${JSON.stringify(text)}) && e.offsetParent !== null);
    if (!target) return false;
    target.click();
    return true;
  })()`);
}
async function shot(sessionId, name) {
  const res = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
  fs.writeFileSync(path.join(AUDIT_DIR, name), Buffer.from(res.data, 'base64'));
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
          if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 0 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 0) {
            overlaps.push({ a, b });
          }
        }
      }
    }
    return {
      path: location.pathname + location.search,
      h1: h1?.innerText?.trim() || null,
      overflowX: doc.scrollWidth > window.innerWidth,
      brokenImgs,
      overlaps,
      snippet: document.body.innerText.replace(/\\s+/g, ' ').trim().slice(0, 180),
    };
  })()`);
  console.log('AUDIT', label, JSON.stringify(metrics));
  return metrics;
}

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
await send('Page.enable', {}, sessionId);
await send('Runtime.enable', {}, sessionId);
await send('Network.enable', {}, sessionId);
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, sessionId);
await send('Network.clearBrowserCookies', {}, sessionId);

// 1. Login cleanly
currentRoute = '/agency/sign-in';
await send('Page.navigate', { url: `${BASE}/agency/sign-in` }, sessionId);
await sleep(3500);
console.log('SIGN_IN_LOADED_HTML:', await evalJs(sessionId, `!!document.querySelector('input[name="identifier"]')`));
const okId = await typeInto(sessionId, 'input[name="identifier"]', 'vaceyav582@mitsibishi.com', true);
console.log('TYPED_EMAIL:', okId);
await sleep(3000);
console.log('STEP1_PATH:', await evalJs(sessionId, 'location.pathname'), 'HAS_PW:', await evalJs(sessionId, `!!document.querySelector('input[name="password"]')`));
if (!(await evalJs(sessionId, `!!document.querySelector('input[name="password"]')`))) {
  await evalJs(sessionId, `document.querySelector('button.cl-formButtonPrimary')?.click()`);
  await sleep(3000);
}
const okPw = await typeInto(sessionId, 'input[name="password"]', 'boss78692', true);
console.log('TYPED_PW:', okPw);

let authed = false;
for (let i = 0; i < 45; i++) {
  await sleep(700);
  const p = await evalJs(sessionId, 'location.pathname');
  if (!p.includes('sign-in')) {
    const st = await evalJs(sessionId, `(async () => {
      try { return (await fetch('/api/invitations?agencyId=${AGENCY_ID}')).status; } catch { return 0; }
    })()`);
    if (st === 200) { authed = true; console.log('AUTHED_AT_STEP', i, p); break; }
  }
}
if (!authed) {
  console.log('LOGIN_DEBUG:', await evalJs(sessionId, `({ href: location.href, text: document.body.innerText.slice(0,400) })`));
  await shot(sessionId, 'debug-signin-stuck.png');
}

// 2. Auth API & Cross-Agency IDOR Checks
currentRoute = '/unauth-probe:auth-api';
const apiChecks = await evalJs(sessionId, `(async () => {
  const rOwn = await fetch('/api/invitations?agencyId=${AGENCY_ID}');
  const rForeign = await fetch('/api/invitations?agencyId=foreign-agency-123');
  const rPlans = await fetch('/api/razorpay/plans');
  return {
    ownInvStatus: rOwn.status,
    foreignInvStatus: rForeign.status,
    plansStatus: rPlans.status,
    plans: (await rPlans.json()).map(p => ({ name: p?.item?.name, amt: p?.item?.amount })),
  };
})()`);
console.log('AUTH_API_CHECKS:', JSON.stringify(apiChecks));

currentRoute = '/agency/foreign-agency-123';
await send('Page.navigate', { url: `${BASE}/agency/foreign-agency-123` }, sessionId);
await sleep(2200);
console.log('IDOR_AGENCY_REDIRECT_TO:', await evalJs(sessionId, 'location.pathname'));

// 3. Agency screens (especially /settings!)
for (const [name, route] of [
  ['home', '/'],
  ['agency-home', `/agency/${AGENCY_ID}`],
  ['agency-settings', `/agency/${AGENCY_ID}/settings`],
  ['agency-team', `/agency/${AGENCY_ID}/team`],
  ['agency-billing', `/agency/${AGENCY_ID}/billing`],
  ['agency-launchpad', `/agency/${AGENCY_ID}/launchpad`],
  ['agency-all-subaccounts', `/agency/${AGENCY_ID}/all-subaccounts`],
]) {
  currentRoute = route;
  await send('Page.navigate', { url: `${BASE}${route}` }, sessionId);
  await sleep(2400);
  await shot(sessionId, `final2-${name}.png`);
  await auditCurrent(sessionId, name);
}

// 4. Create Subaccount via UI -> Crawl Subaccount + CRUD -> Cleanup Delete
currentRoute = '/all-subaccounts:create';
const openedCreate = await clickText(sessionId, null, 'Create subaccount');
console.log('OPENED_CREATE_SUB_MODAL:', openedCreate);
await sleep(800);
for (const [k, v] of [
  ['name', 'E2E Audit Client'],
  ['companyEmail', 'e2e-audit@example.com'],
  ['companyPhone', '9876543210'],
  ['address', '100 Studio Lane'],
  ['city', 'Mumbai'],
  ['state', 'Maharashtra'],
  ['zipCode', '400001'],
  ['country', 'India'],
]) {
  await typeInto(sessionId, `[role="dialog"] input[name="${k}"]`, v, false);
}
await sleep(300);
await evalJs(sessionId, `document.querySelector('[role="dialog"] button[type="submit"]')?.click()`);
await sleep(3500);
console.log('AFTER_SUBMIT_DIALOG_OPEN:', await evalJs(sessionId, `document.querySelector('[role="dialog"]')?.innerText?.slice(0,220) || null`));

await send('Page.navigate', { url: `${BASE}/agency/${AGENCY_ID}/all-subaccounts` }, sessionId);
await sleep(2000);
const subId = await evalJs(sessionId, `(() => {
  const link = [...document.querySelectorAll('a')].find(a => (a.getAttribute('href') || '').startsWith('/subaccount/'));
  return link ? link.getAttribute('href').split('/')[2] : null;
})()`);
console.log('CREATED_SUBACCOUNT_ID:', subId);

if (subId) {
  for (const [name, route] of [
    ['subaccount-home', `/subaccount/${subId}`],
    ['subaccount-launchpad', `/subaccount/${subId}/launchpad`],
    ['subaccount-contacts', `/subaccount/${subId}/contacts`],
    ['subaccount-media', `/subaccount/${subId}/media`],
    ['subaccount-settings', `/subaccount/${subId}/settings`],
    ['subaccount-funnels', `/subaccount/${subId}/funnels`],
    ['subaccount-pipelines', `/subaccount/${subId}/pipelines`],
  ]) {
    currentRoute = route;
    await send('Page.navigate', { url: `${BASE}${route}` }, sessionId);
    await sleep(2200);
    await shot(sessionId, `final2-${name}.png`);
    await auditCurrent(sessionId, name);
  }

  // Contact CRUD
  currentRoute = `/subaccount/${subId}/contacts:create`;
  await send('Page.navigate', { url: `${BASE}/subaccount/${subId}/contacts` }, sessionId);
  await sleep(1600);
  await clickText(sessionId, null, 'Create Contact');
  await sleep(600);
  await typeInto(sessionId, `[role="dialog"] input[name="name"]`, 'Test Audit Lead', false);
  await typeInto(sessionId, `[role="dialog"] input[name="email"]`, 'audit-lead@example.com', false);
  await evalJs(sessionId, `document.querySelector('[role="dialog"] button[type="submit"]')?.click()`);
  await sleep(2400);
  console.log('CONTACT_CREATED_IN_TABLE:', await evalJs(sessionId, `document.body.innerText.includes('Test Audit Lead')`));
  await shot(sessionId, 'final2-contacts-crud.png');

  // Pipeline Lane + Ticket CRUD
  currentRoute = `/subaccount/${subId}/pipelines:crud`;
  await send('Page.navigate', { url: `${BASE}/subaccount/${subId}/pipelines` }, sessionId);
  await sleep(2400);
  await clickText(sessionId, null, 'Create Lane');
  await sleep(600);
  await typeInto(sessionId, `[role="dialog"] input[name="name"]`, 'Qualified Leads', false);
  await evalJs(sessionId, `document.querySelector('[role="dialog"] button[type="submit"]')?.click()`);
  await sleep(2200);
  console.log('LANE_CREATED:', await evalJs(sessionId, `document.body.innerText.includes('Qualified Leads')`));

  await clickText(sessionId, null, 'Create Ticket');
  await sleep(700);
  await typeInto(sessionId, `[role="dialog"] input[name="name"]`, 'Retainer Deal', false);
  await typeInto(sessionId, `[role="dialog"] textarea[name="description"]`, 'Monthly studio retainer', false);
  await typeInto(sessionId, `[role="dialog"] input[name="value"]`, '45000', false);
  await evalJs(sessionId, `document.querySelector('[role="dialog"] button[type="submit"]')?.click()`);
  await sleep(2400);
  console.log('TICKET_CREATED:', await evalJs(sessionId, `document.body.innerText.includes('Retainer Deal')`));
  await shot(sessionId, 'final2-pipeline-crud.png');

  // Funnel + FunnelSteps + FunnelEditor
  currentRoute = `/subaccount/${subId}/funnels:crud`;
  await send('Page.navigate', { url: `${BASE}/subaccount/${subId}/funnels` }, sessionId);
  await sleep(1800);
  await clickText(sessionId, null, 'Create Funnel');
  await sleep(700);
  await typeInto(sessionId, `[role="dialog"] input[name="name"]`, 'Audit Smoke Funnel', false);
  await typeInto(sessionId, `[role="dialog"] textarea[name="description"]`, 'Audit smoke description', false);
  await typeInto(sessionId, `[role="dialog"] input[name="subDomainName"]`, 'e2e-audit-smoke', false);
  await evalJs(sessionId, `document.querySelector('[role="dialog"] button[type="submit"]')?.click()`);
  await sleep(2800);
  await send('Page.navigate', { url: `${BASE}/subaccount/${subId}/funnels` }, sessionId);
  await sleep(1800);
  const funnelHref = await evalJs(sessionId, `(() => {
    const a = [...document.querySelectorAll('a')].find(x => (x.getAttribute('href') || '').includes('/funnels/'));
    return a ? a.getAttribute('href') : null;
  })()`);
  console.log('CREATED_FUNNEL_HREF:', funnelHref);
  if (funnelHref) {
    currentRoute = funnelHref;
    await send('Page.navigate', { url: `${BASE}${funnelHref}` }, sessionId);
    await sleep(2200);
    await shot(sessionId, 'final2-funnel-steps.png');
    await auditCurrent(sessionId, 'funnel-steps');
    const editorHref = await evalJs(sessionId, `(() => {
      const a = [...document.querySelectorAll('a')].find(x => (x.getAttribute('href') || '').includes('/editor/'));
      return a ? a.getAttribute('href') : null;
    })()`);
    console.log('EDITOR_HREF:', editorHref);
    if (editorHref) {
      currentRoute = editorHref;
      await send('Page.navigate', { url: `${BASE}${editorHref}` }, sessionId);
      await sleep(2600);
      await shot(sessionId, 'final2-funnel-editor.png');
      await auditCurrent(sessionId, 'funnel-editor');
    }
  }

  // Mobile checks
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, sessionId);
  for (const [name, route] of [
    ['mobile-subaccount-home', `/subaccount/${subId}`],
    ['mobile-subaccount-contacts', `/subaccount/${subId}/contacts`],
    ['mobile-agency-settings', `/agency/${AGENCY_ID}/settings`],
  ]) {
    currentRoute = route;
    await send('Page.navigate', { url: `${BASE}${route}` }, sessionId);
    await sleep(1800);
    await shot(sessionId, `final2-${name}.png`);
    await auditCurrent(sessionId, name);
  }

  // Cleanup delete test subaccount
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, sessionId);
  currentRoute = '/all-subaccounts:cleanup';
  await send('Page.navigate', { url: `${BASE}/agency/${AGENCY_ID}/all-subaccounts` }, sessionId);
  await sleep(2000);
  await clickText(sessionId, null, 'Delete');
  await sleep(700);
  await clickText(sessionId, '[role="alertdialog"]', 'Delete subaccount');
  await sleep(3000);
  await send('Page.navigate', { url: `${BASE}/agency/${AGENCY_ID}/all-subaccounts` }, sessionId);
  await sleep(1800);
  const leftoverSub = await evalJs(sessionId, `document.body.innerText.includes('E2E Audit Client')`);
  console.log('CLEANUP_SUBACCOUNT_REMOVED:', !leftoverSub);
}

console.log('FAILED_HTTP:', JSON.stringify(failedHttp));
console.log('CONSOLE_ERRORS:', JSON.stringify(consoleErrors));

await send('Target.closeTarget', { targetId });
ws.close();
process.exit(0);
