
import fs from 'node:fs'
import path from 'node:path'

const AUDIT_DIR = "D:\\Projacts\\STUDIO\\NRS\\nrs-studio\\.impeccable\\audit";
const BASE = "http://localhost:3010";
const CDP = "http://127.0.0.1:9228";
const AGENCY_ID = "0e75802c-e3c4-43e4-9e46-5dcfc271648b";

const ver = await fetch(CDP + '/json/version').then(r => r.json());
const ws = new WebSocket(ver.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
let nextId = 1; const pending = new Map();
let currentRoute = 'init';
const failedHttp = [];
const consoleErrors = [];

ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const d = pending.get(m.id); pending.delete(m.id);
    if (m.error) d.reject(new Error(`${m.error.message} (${m.error.code})`)); else d.resolve(m.result);
  } else if (m.method === 'Network.responseReceived') {
    const r = m.params?.response;
    if (r && r.url.startsWith(BASE) && r.status >= 400 && !currentRoute.includes('expected-403')) {
      failedHttp.push({ route: currentRoute, status: r.status, url: r.url });
    }
  } else if (m.method === 'Runtime.consoleAPICalled' && (m.params?.type === 'error' || m.params?.type === 'warning')) {
    const text = (m.params.args || []).map(a => a.value ?? a.description ?? '').join(' ');
    if (m.params.type === 'error' || text.includes('Hydration') || text.includes('validateDOMNesting')) {
      consoleErrors.push({ type: m.params.type, route: currentRoute, msg: text.slice(0, 350) });
    }
  } else if (m.method === 'Runtime.exceptionThrown') {
    consoleErrors.push({ type: 'exception', route: currentRoute, msg: m.params?.exceptionDetails?.text || 'Exception' });
  }
});

const send = (method, params={}, s) => new Promise((resolve, reject) => {
  const id = nextId++; pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params, ...(s ? { sessionId: s } : {}) }));
  setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error(`Timeout: ${method}`)); } }, 30000);
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const evalJs = async (s, expr) => {
  const res = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, s);
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails));
  return res.result?.value;
};
const clickBox = async (s, sel) => {
  const r = await evalJs(s, `(() => { const el=document.querySelector(${JSON.stringify(sel)}); if(!el) return null; el.scrollIntoView({block:'center'}); const b=el.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2}; })()`);
  if (!r) return false;
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: r.x, y: r.y, button: 'left', clickCount: 1 }, s);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r.x, y: r.y, button: 'left', clickCount: 1 }, s);
  return true;
};
const typeInto = async (s, sel, text, submitBtn=false) => {
  if (!(await clickBox(s, sel))) return false;
  await send('Input.insertText', { text }, s);
  await sleep(110);
  if (submitBtn) {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, s);
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, s);
    await sleep(140);
    await clickBox(s, 'button.cl-formButtonPrimary');
  }
  return true;
};
const clickText = async (s, scope, text) => evalJs(s, `(() => {
  const root = ${scope ? `document.querySelector(${JSON.stringify(scope)})` : 'document'} || document;
  const el = [...root.querySelectorAll('button, a')].find(e => (e.innerText || '').trim().includes(${JSON.stringify(text)}) && e.offsetParent !== null);
  if (!el) return false;
  el.click();
  return true;
})()`);
const shot = async (s, name) => {
  const res = await send('Page.captureScreenshot', { format: 'png' }, s);
  fs.writeFileSync(path.join(AUDIT_DIR, name), Buffer.from(res.data, 'base64'));
};
const auditCurrent = async (s, label) => {
  const metrics = await evalJs(s, `(() => {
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
      snippet: document.body.innerText.replace(/\\s+/g, ' ').trim().slice(0, 170),
    };
  })()`);
  console.log('AUDIT', label, JSON.stringify(metrics));
  return metrics;
};

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true });
await send('Page.enable', {}, s); await send('Runtime.enable', {}, s); await send('Network.enable', {}, s);
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, s);
await send('Network.clearBrowserCookies', {}, s);

// 2. Clerk Sign-In
currentRoute = '/agency/sign-in';
await send('Page.navigate', { url: `${BASE}/agency/sign-in` }, s);
for (let i=0; i<25; i++) { await sleep(400); if (await evalJs(s, `!!document.querySelector('input[name="identifier"]')`)) break; }
await typeInto(s, 'input[name="identifier"]', 'vaceyav582@mitsibishi.com', true);
for (let i=0; i<25; i++) { await sleep(400); if (await evalJs(s, `!!document.querySelector('input[name="password"]')`)) break; }
await sleep(300);
await typeInto(s, 'input[name="password"]', 'boss78692', true);
await sleep(5000);
let authed = false;
for (let i=0; i<14; i++) {
  await send('Page.navigate', { url: `${BASE}/agency` }, s);
  await sleep(2200);
  const p = await evalJs(s, 'location.pathname');
  if (p.startsWith('/agency/' + AGENCY_ID)) { authed = true; console.log('AUTH_ESTABLISHED_STEP', i, p); break; }
}
console.log('AUTH_ESTABLISHED:', authed);

// 3. Authenticated API & Cross-Tenant IDOR Checks
currentRoute = '/expected-403-auth-checks';
const apiChecks = await evalJs(s, `(async () => {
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
await send('Page.navigate', { url: `${BASE}/agency/foreign-agency-123` }, s);
await sleep(2000);
console.log('IDOR_FOREIGN_AGENCY_REDIRECT:', await evalJs(s, 'location.pathname'));

currentRoute = '/subaccount/foreign-subaccount-123';
await send('Page.navigate', { url: `${BASE}/subaccount/foreign-subaccount-123` }, s);
await sleep(2000);
console.log('IDOR_FOREIGN_SUBACCOUNT_H1:', await evalJs(s, `document.querySelector('h1')?.innerText?.trim() || null`));

// 4. All Agency Screens (Desktop)
for (const [name, route] of [
  ['home', '/'],
  ['privacy', '/privacy'],
  ['terms', '/terms'],
  ['agency-home', `/agency/${AGENCY_ID}`],
  ['agency-settings', `/agency/${AGENCY_ID}/settings`],
  ['agency-team', `/agency/${AGENCY_ID}/team`],
  ['agency-billing', `/agency/${AGENCY_ID}/billing`],
  ['agency-launchpad', `/agency/${AGENCY_ID}/launchpad`],
  ['agency-all-subaccounts', `/agency/${AGENCY_ID}/all-subaccounts`],
]) {
  currentRoute = route;
  await send('Page.navigate', { url: `${BASE}${route}` }, s);
  await sleep(2200);
  if (name === 'agency-settings' || name === 'agency-home' || name === 'agency-team') {
    await shot(s, `final3-${name}.png`);
  }
  await auditCurrent(s, name);
}

// 5. E2E Create Subaccount via UI -> Crawl Subaccounts + CRUD -> Cleanup
currentRoute = '/all-subaccounts:create';
await clickText(s, null, 'Create subaccount');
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
  await typeInto(s, `[role="dialog"] input[name="${k}"]`, v, false);
}
await sleep(200);
await clickBox(s, '[role="dialog"] button[type="submit"]');
await sleep(3500);
await send('Page.navigate', { url: `${BASE}/agency/${AGENCY_ID}/all-subaccounts` }, s);
await sleep(2000);
const subId = await evalJs(s, `(() => {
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
    await send('Page.navigate', { url: `${BASE}${route}` }, s);
    await sleep(2200);
    if (name === 'subaccount-home' || name === 'subaccount-settings' || name === 'subaccount-launchpad') {
      await shot(s, `final3-${name}.png`);
    }
    await auditCurrent(s, name);
  }

  // Contact creation
  currentRoute = `/subaccount/${subId}/contacts:create`;
  await send('Page.navigate', { url: `${BASE}/subaccount/${subId}/contacts` }, s);
  await sleep(1600);
  await clickText(s, null, 'Create Contact');
  await sleep(600);
  await typeInto(s, `[role="dialog"] input[name="name"]`, 'Test Audit Lead', false);
  await typeInto(s, `[role="dialog"] input[name="email"]`, 'audit-lead@example.com', false);
  await clickBox(s, '[role="dialog"] button[type="submit"]');
  await sleep(2400);
  console.log('CONTACT_CREATED:', await evalJs(s, `document.body.innerText.includes('Test Audit Lead')`));
  await shot(s, 'final3-subaccount-contacts.png');

  // Pipeline Lane + Ticket creation
  currentRoute = `/subaccount/${subId}/pipelines:crud`;
  await send('Page.navigate', { url: `${BASE}/subaccount/${subId}/pipelines` }, s);
  await sleep(2400);
  await clickText(s, null, 'Create Lane');
  await sleep(600);
  await typeInto(s, `[role="dialog"] input[name="name"]`, 'Qualified Leads', false);
  await clickBox(s, '[role="dialog"] button[type="submit"]');
  await sleep(2200);
  console.log('LANE_CREATED:', await evalJs(s, `document.body.innerText.includes('Qualified Leads')`));

  await clickText(s, null, 'Create Ticket');
  await sleep(600);
  await typeInto(s, `[role="dialog"] input[name="name"]`, 'Retainer Deal', false);
  await typeInto(s, `[role="dialog"] textarea[name="description"]`, 'Monthly studio retainer', false);
  await typeInto(s, `[role="dialog"] input[name="value"]`, '45000', false);
  await clickBox(s, '[role="dialog"] button[type="submit"]');
  await sleep(2400);
  console.log('TICKET_CREATED:', await evalJs(s, `document.body.innerText.includes('Retainer Deal')`));
  await shot(s, 'final3-subaccount-pipelines.png');

  // Funnel + Steps + Editor
  currentRoute = `/subaccount/${subId}/funnels:crud`;
  await send('Page.navigate', { url: `${BASE}/subaccount/${subId}/funnels` }, s);
  await sleep(1800);
  await clickText(s, null, 'Create Funnel');
  await sleep(600);
  await typeInto(s, `[role="dialog"] input[name="name"]`, 'Audit Smoke Funnel', false);
  await typeInto(s, `[role="dialog"] textarea[name="description"]`, 'Audit smoke description', false);
  await typeInto(s, `[role="dialog"] input[name="subDomainName"]`, 'e2e-audit-smoke', false);
  await clickBox(s, '[role="dialog"] button[type="submit"]');
  await sleep(2800);
  await send('Page.navigate', { url: `${BASE}/subaccount/${subId}/funnels` }, s);
  await sleep(1800);
  const funnelHref = await evalJs(s, `(() => {
    const a = [...document.querySelectorAll('a')].find(x => (x.getAttribute('href') || '').includes('/funnels/'));
    return a ? a.getAttribute('href') : null;
  })()`);
  console.log('CREATED_FUNNEL_HREF:', funnelHref);
  if (funnelHref) {
    currentRoute = funnelHref;
    await send('Page.navigate', { url: `${BASE}${funnelHref}` }, s);
    await sleep(2200);
    await shot(s, 'final3-funnel-steps.png');
    await auditCurrent(s, 'funnel-steps');

    const editorHref = await evalJs(s, `(() => {
      const a = [...document.querySelectorAll('a')].find(x => (x.getAttribute('href') || '').includes('/editor/'));
      return a ? a.getAttribute('href') : null;
    })()`);
    console.log('EDITOR_HREF:', editorHref);
    if (editorHref) {
      currentRoute = editorHref;
      await send('Page.navigate', { url: `${BASE}${editorHref}` }, s);
      await sleep(2500);
      await shot(s, 'final3-funnel-editor.png');
      await auditCurrent(s, 'funnel-editor');
    }
  }

  // Mobile Viewport Audits (390px)
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, s);
  for (const [name, route] of [
    ['mobile-agency-settings', `/agency/${AGENCY_ID}/settings`],
    ['mobile-subaccount-home', `/subaccount/${subId}`],
    ['mobile-subaccount-contacts', `/subaccount/${subId}/contacts`],
  ]) {
    currentRoute = route;
    await send('Page.navigate', { url: `${BASE}${route}` }, s);
    await sleep(1800);
    await shot(s, `final3-${name}.png`);
    await auditCurrent(s, name);
  }

  // Delete temporary test subaccount cleanly via UI
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, s);
  currentRoute = '/all-subaccounts:cleanup';
  await send('Page.navigate', { url: `${BASE}/agency/${AGENCY_ID}/all-subaccounts` }, s);
  await sleep(2000);
  await clickText(s, null, 'Delete');
  await sleep(600);
  await clickText(s, '[role="alertdialog"]', 'Delete subaccount');
  await sleep(3000);
  await send('Page.navigate', { url: `${BASE}/agency/${AGENCY_ID}/all-subaccounts` }, s);
  await sleep(1800);
  const leftover = await evalJs(s, `document.body.innerText.includes('E2E Audit Client')`);
  console.log('CLEANUP_SUBACCOUNT_REMOVED:', !leftover);
}

console.log('FAILED_HTTP:', JSON.stringify(failedHttp));
console.log('CONSOLE_ERRORS:', JSON.stringify(consoleErrors));

await send('Target.closeTarget', { targetId });
ws.close();
process.exit(0);
