import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const html=readFileSync(new URL('./cic-v29-unified.html',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length,1);
for(const v of [26,27,28,29]){
  const name='cic-v'+v+'.html';
  assert.ok(html.includes('href="'+name+'"'));
  const saved=readFileSync(new URL('./'+name,import.meta.url),'utf8');
  assert.match(saved,new RegExp('<title>[^<]*v'+v));
  for(const [,script] of saved.matchAll(/<script>([\s\S]*?)<\/script>/g))
    assert.ok(saved.includes('sha256-'+createHash('sha256').update(script).digest('base64')));
}
const canvas=new Proxy({}, {get:(_,name)=>name==='createRadialGradient'||name==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}});
const elements=new Map();let raf,download;
function element(){return {textContent:'',value:'',checked:false,dataset:{},events:new Map(),children:[],getBoundingClientRect(){return {width:720,height:400}},getContext(type){return type==='webgl'?null:canvas},append(node){this.children.push(node)},replaceChildren(...nodes){this.children=nodes},setAttribute(){},querySelectorAll(){return []},addEventListener(k,fn){this.events.set(k,fn)},click(){this.onclick?.()}}}
function byId(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)}
for(const [tag] of html.matchAll(/<input\b[^>]*>/g)){const id=tag.match(/\bid="([^"]+)"/)?.[1];if(!id)continue;byId(id).checked=/\bchecked\b/.test(tag);byId(id).value=tag.match(/\bvalue="([^"]*)"/)?.[1]??'';}
for(const m of html.matchAll(/<select\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)){byId(m[1]).value=m[2].match(/<option[^>]*value="([^"]+)"[^>]*selected/)?.[1]??m[2].match(/<option[^>]*value="([^"]+)"/)?.[1]??'';}
byId('legacyData').textContent=html.match(/<script id="legacyData"[^>]*>([\s\S]*?)<\/script>/)[1];
const open=tab=>byId('nav').events.get('click')({target:{closest(){return {dataset:{tab}}}}});
const document={getElementById:byId,hidden:false,createElement:element,addEventListener(){},querySelectorAll(){return []},querySelector(s){return {click(){open(s.match(/data-tab="([^"]+)"/)[1])}}}};
const browser={document,window:{},performance,atob,Blob,URL:{createObjectURL(blob){download=blob;return 'blob:local'},revokeObjectURL(){}},setTimeout(fn,d){if(d===0)fn()},requestAnimationFrame(fn){raf=fn;return 1}};
for(const [,script] of scripts){assert.ok(html.includes('sha256-'+createHash('sha256').update(script).digest('base64')));runInNewContext(script,browser,{timeout:15000});}
byId('tests').click();console.log(byId('testResult').textContent);assert.match(byId('testResult').textContent,/^98\/98/);assert.doesNotMatch(byId('testResult').textContent,/FAIL/);
for(let t=10;t<=250;t+=10)raf(t);open('closure');byId('cl-close').click();byId('cl-test').click();assert.match(byId('cl-results').textContent,/^15\/15/);open('world');assert.match(byId('spaceInfo').textContent,/сферичность/i);byId('save').click();const p=JSON.parse(await download.text());assert.ok(p.state.closure&&p.state.rel&&p.state.fund&&p.state.temporal);assert.ok(p.state.nodes.length>=32);assert.ok(Math.abs(p.state.initial+p.state.source-p.state.lost-p.state.nodes.reduce((s,n)=>s+n.p+n.q,0))<1e-8);console.log('PASS: v29 startup, 98 self-tests, closure controls, spherical Canvas and project export');
open('adaptive');byId('ad-test').click();assert.match(byId('ad-results').textContent,/^20\/20/);byId('ad-opposite').click();byId('ad-step').click();byId('save').click();const adaptiveProject=JSON.parse(await download.text());assert.ok(adaptiveProject.state.adaptive.delta.length===3*adaptiveProject.state.nodes.length);assert.ok(adaptiveProject.state.adaptive.spent<=6.000000001);console.log('PASS: v29 adaptive layer, 20 new checks, displacement and reserve export');
await import('./check-v26.mjs');

await import('./check-wallpaper.mjs');
