import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length, 5);
const encoded = html.match(/<script type="application\/json" id="pattern">([A-Za-z0-9+/=]+)<\/script>/)[1];
const canvas = new Proxy({}, {
  get: (_, key) => key === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {},
});
const elements = new Map();
function createElement() {
  return {
    children: [], events: new Map(), textContent: '', value: '', checked: false,
    width: 640, height: 640, parentElement: { textContent: '' },
    get valueAsNumber() { return this.value === '' ? NaN : Number(this.value); },
    checkValidity() { return true; },
    getContext: () => canvas,
    append(...items) { this.children.push(...items); },
    replaceChildren() { this.children = []; },
    setAttribute() {},
    addEventListener(event, handler) { this.events.set(event, handler); },
  };
}
function getElementById(id) {
  if (!elements.has(id)) elements.set(id, createElement());
  return elements.get(id);
}
for (const input of html.matchAll(/<input\b[^>]*>/g)) {
  const id = input[0].match(/\bid="([^"]+)"/)?.[1];
  if (!id) continue;
  const value = input[0].match(/\bvalue="([^"]*)"/)?.[1];
  if (value !== undefined) getElementById(id).value = value;
  getElementById(id).checked = /\bchecked\b/.test(input[0]);
}
getElementById('clk-node').value = '0';
for (const id of ['dyn-auto', 'dyn-intensity', 'dyn-kind', 'byte']) getElementById(id);
getElementById('pattern').textContent = encoded;
getElementById('dyn-auto').checked = true;
getElementById('dyn-intensity').value = '75';
getElementById('dyn-kind').value = '1';
getElementById('byte').value = '178';
const frames = new Map(); let nextFrame = 0; const events = new Map();
for (const [id, value] of Object.entries({
  'en-pin': 70, 'en-nin': 30, 'en-decay': .38, 'en-diff': 1.6, 'en-cancel': 0,
  'flow-rate': 1, 'flow-target': 50, 'flow-part': 50,
})) getElementById(id).value = String(value);
const browser = {
  document: {
    getElementById, createElement, hidden: false,
    addEventListener(type, callback) { events.set(type, [...(events.get(type) ?? []), callback]); },
    dispatchEvent(event) { for (const handler of events.get(event.type) ?? []) handler(event); },
  },
  window: { addEventListener() {} },
  matchMedia: () => ({ matches: false }),
  requestAnimationFrame(callback) { frames.set(++nextFrame, callback); return nextFrame; },
  cancelAnimationFrame(id) { frames.delete(id); },
  TextDecoder, atob, performance, setInterval() {}, CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init.detail; } },
};
for (const [, script] of scripts) {
  const hash = createHash('sha256').update(script).digest('base64');
  assert.ok(html.includes('sha256-' + hash), 'Script is allowed by CSP');
  runInNewContext(script, browser, { timeout: 5000 });
}
assert.doesNotMatch(html + getElementById('pattern').textContent, /\p{Script=Cyrillic}/u);
assert.equal(getElementById('checks').children.length, 6);
assert.ok(getElementById('checks').children.every(item => item.className === 'pass'));
assert.equal(getElementById('dyn-tests').className, 'pass');
assert.match(getElementById('dyn-tests').textContent, /^23\/23 checks passed/);
assert.equal(getElementById('chapters').children.length, 15);
assert.equal(getElementById('dyn-kind').children.length, 12);
assert.equal(getElementById('pair').textContent, '10110010 / 01001101');
getElementById('dyn-send').events.get('click')();
assert.equal(getElementById('dyn-events').textContent, 1);
getElementById('uni-auto').checked = false;
for (let time = 50; time <= 38000; time += 50) {
  const callbacks = Array.from(frames.values());
  frames.clear();
  for (const callback of callbacks) callback(time);
}
assert.equal(getElementById('dyn-events').textContent, 13);
assert.equal(getElementById('dyn-log').children.length, 13);
getElementById('dyn-reset').events.get('click')();
assert.equal(getElementById('dyn-events').textContent, 0);
getElementById('flow-isolate').events.get('click')();
getElementById('en-send').events.get('click')();
const total = getElementById('flow-total').textContent;
assert.equal(total, '30.000');
getElementById('flow-to-n').events.get('click')();
assert.equal(getElementById('flow-total').textContent, total);
assert.ok(Number(getElementById('flow-pn').textContent) > 0);
getElementById('flow-move-group').events.get('click')();
assert.equal(getElementById('flow-total').textContent, total);
assert.ok(Number(getElementById('en-error').textContent) < 1e-8);
for (const [id, count] of [['em-tests', 14], ['clk-tests', 12], ['uni-tests', 14]]) {
  assert.match(getElementById(id).textContent, new RegExp('^' + count + '/' + count + ' checks passed'));
  assert.equal(getElementById(id).className, 'pass');
}
const clock = browser.window.CICClockSnapshot();
assert.equal(clock.nodes.length, 360);
assert.equal(browser.window.CICEMSnapshot().circuit.results.length, 3);
assert.ok(browser.window.CICEMSnapshot().wave.total > 0);
getElementById('uni-grow').events.get('click')();
assert.ok(browser.window.CICUniverseSnapshot().activeNodes.length > 360);
assert.equal(browser.window.CICUniverseSnapshot().activeCap, 32768);
getElementById('uni-address').value = '0/0';
getElementById('uni-find').events.get('click')();
assert.equal(JSON.parse(getElementById('uni-inspect').textContent).address, '0/0');
const prevEvents = Number(getElementById('dyn-events').textContent);
getElementById('em-send-wave').events.get('click')();
assert.equal(Number(getElementById('dyn-events').textContent), prevEvents + 1);
console.log('PASS: 69 embedded checks, CSP hashes, lossless transfer, EM event routing, clocks and expanding graph.');


