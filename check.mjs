import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const release = {
  "index.html": "d8247c2eba9de2553c8e53576d5ba7ca971ebb10f8c18342176e20106a3c9c5a",
  "cic-grid380.js": "b6fd486f52d644bf3f7509d48b1f52bd65243d6d466e37ed2cd92e54ee57f26a",
  "cic-native381.js": "8c38cf4f3b1329696c2605b3eb14f1e3194a14de86b246825fcd43286ad1f55f",
  "cic-feedback382.js": "ed37560b2d7786fe4b261d3e08784f5f76ea7b683803e9b4f8bbcd971da80234",
  "cic-mobile384.js": "2e90585d869e1fe5d800ea9e2f534eb6588795047526d8c79cab7efa7630acfa",
  "cic-energy390.js": "7b987dc9debc94ba864270a0eca142ff64c7b293fcdf100d552bacf1b802583b",
  "cic-invariant400.js": "f67c48ffa5167dfd3034a871c2665752baa29fdc51d84a7df309bc0c456e0711",
  "cic-hamilton410.js": "abb12f36b8868f1c38ffabaab27f937fd1ac22aeb9739f18c842eb596f956796",
  "cic-passive-hamiltonian.html": "48b0178f2ada8795b4e1aba6bd34ddcc9ea4d1c505ed5df877223797a862b199"
};
for (const [path,hash] of Object.entries(release)) assert.equal(createHash('sha256').update(readFileSync(new URL('./'+path,import.meta.url))).digest('hex'),hash,'Release integrity: '+path);
assert.match(html,/<html lang="en">/);
assert.doesNotMatch(html,/\p{Script=Cyrillic}/u);
assert.doesNotMatch(html,/<iframe\b/i);
assert.match(html,/script-src 'self' 'sha256-[^']+'/);
assert.doesNotMatch(html,/script-src[^;]*'unsafe-(?:inline|eval)'/);
const tags=[...html.matchAll(/<script src="([^"]+)" integrity="sha256-([^"]+)"><\/script>/g)];
const external=tags.map(x=>x[1]);
assert.equal([...html.matchAll(/<script\s+src=/g)].length,tags.length,'Every external script requires SRI');
for(const [,path,digest] of tags) assert.equal(createHash('sha256').update(readFileSync(new URL('./'+path,import.meta.url))).digest('base64'),digest,'SRI mismatch: '+path);
assert.deepEqual(external,Object.keys(release).filter(p=>p.endsWith('.js')));
assert.doesNotMatch(readFileSync(new URL('./cic-passive-hamiltonian.html',import.meta.url),'utf8'),/<script\b/i);
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length,1);
for(const name of ['unified','fundamental','world','science','timeline','causality','matter','studio','reliability','closure','adaptive','wallpaper','radiation','cycle','nature','transformer']) assert.ok(html.includes('data-tab="'+name+'"'),name);
const canvas=new Proxy({}, {get:(_,name)=>name==='createRadialGradient'||name==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}});
const elements=new Map();let raf,download;
function element(){return {textContent:'',value:'',checked:false,dataset:{},events:new Map(),children:[],getBoundingClientRect(){return {width:720,height:400}},getContext(type){return type==='webgl'?null:canvas},after(){},append(node){this.children.push(node)},replaceChildren(...nodes){this.children=nodes},setAttribute(){},querySelectorAll(){return []},addEventListener(k,fn){this.events.set(k,fn)},click(){this.onclick?.()},toBlob(cb,type){cb(new Blob(['mock'],{type}))}}}
function byId(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)}
for(const [tag] of html.matchAll(/<input\b[^>]*>/g)){const id=tag.match(/\bid="([^"]+)"/)?.[1];if(!id)continue;byId(id).checked=/\bchecked\b/.test(tag);byId(id).value=tag.match(/\bvalue="([^"]*)"/)?.[1]??'';}
for(const m of html.matchAll(/<select\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)){byId(m[1]).value=m[2].match(/<option[^>]*value="([^"]+)"[^>]*selected/)?.[1]??m[2].match(/<option[^>]*value="([^"]+)"/)?.[1]??'';}
byId('legacyData').textContent=html.match(/<script id="legacyData"[^>]*>([\s\S]*?)<\/script>/)[1];
const open=tab=>byId('nav').events.get('click')({target:{closest(){return {dataset:{tab}}}}});
const document={getElementById:byId,hidden:false,createElement:element,addEventListener(){},querySelectorAll(){return []},querySelector(s){return {click(){open(s.match(/data-tab="([^"]+)"/)[1])}}}};
const listeners=new Map();const window={addEventListener(k,fn){if(!listeners.has(k))listeners.set(k,[]);listeners.get(k).push(fn)},dispatchEvent(ev){for(const fn of listeners.get(ev.type)||[])fn(ev)}};
const browser={document,window,Event,CustomEvent,clearInterval(){},clearTimeout(){},setInterval(){return 1},performance,atob,Blob,URL:{createObjectURL(blob){download=blob;return 'blob:local'},revokeObjectURL(){}},setTimeout(fn,d){if(d===0||d===20)fn()},requestAnimationFrame(fn){raf=fn;return 1}};
for(const [,script] of scripts){assert.ok(html.includes('sha256-'+createHash('sha256').update(script).digest('base64')));runInNewContext(script,browser,{timeout:15000});}

byId('u-run').click();
byId('tests').click();
assert.match(byId('testResult').textContent,/^98\/98/);
assert.doesNotMatch(byId('testResult').textContent,/FAIL/);
for(const tab of ['fundamental','world','science','timeline','causality','matter','reliability','closure','adaptive','wallpaper','unified'])open(tab);
byId('u-steps').value='4';byId('u-scenario').value='conserve';byId('u-experiment').click();
const r=JSON.parse(byId('u-report').textContent);
assert.ok(r.sourceUnchanged&&r.after.time>r.before.time);
open('wallpaper');byId('wp-live').checked=false;byId('wp-refresh').click();assert.match(byId('wp-info').textContent,/displayed nodes/);
byId('wp-size').value='1206x2622';byId('wp-png').click();assert.equal(download.type,'image/png');
byId('wp-size').value='3840x2160';byId('wp-jpg').click();assert.equal(download.type,'image/jpeg');
byId('save').click();const p=JSON.parse(await download.text());assert.ok(p.state.adaptive&&p.state.fund&&p.state.world&&p.state.closure&&p.state.temporal);
console.log('PASS: v30 whole-file SHA-256, CSP, English interface, shared graph, 98 tests, experiments and wallpaper export wiring (mock canvas).');
open('radiation');byId('rad-add').click();byId('rad-test').click();
assert.match(byId('rad-results').textContent,/^12\/12/);
assert.doesNotMatch(byId('rad-results').textContent,/FAIL/);
byId('rad-step').click();byId('rad-step').click();
byId('save').click();const rp=JSON.parse(await download.text());
assert.equal(rp.state.radiation.input,100);
assert.ok(rp.state.radiation.heat>0);
assert.ok(Math.abs(rp.state.radiation.heat-rp.state.world.energyIn-rp.state.cycle.reserve)<1e-8);
console.log('PASS: 12 radiation accounting tests, shared heat ledger and export');
open('cycle');byId('cy-test').click();assert.match(byId('cy-results').textContent,/^16\/16/);assert.doesNotMatch(byId('cy-results').textContent,/FAIL/);
byId('cy-disturb').click();for(let i=0;i<8;i++)byId('cy-step').click();
byId('save').click();const cp=JSON.parse(await download.text()).state,cy=cp.cycle;
assert.ok(cy.harvested>0&&cy.reserve>=0);
assert.ok(Math.abs(cy.harvested-cy.reserve-cy.correction-cy.reinforce-cy.closure)<1e-8);
assert.ok(Math.abs(cp.world.energyIn+cy.reserve-cp.radiation.heat)<1e-8);
console.log('PASS: 16 closed cycle tests, paid graph recovery and shared energy ledger');
open('nature');byId('nt-test').click();console.log(byId('nt-results').textContent);assert.match(byId('nt-results').textContent,/^24\/24/);assert.doesNotMatch(byId('nt-results').textContent,/FAIL/);
byId('nt-add').click();for(let i=0;i<12;i++)byId('nt-step').click();byId('save').click();const np=JSON.parse(await download.text()).state,nz=np.nature;
assert.equal(nz.input,100);assert.ok(nz.delivered>0);assert.ok(Math.abs(nz.delivered+Object.values(nz.energy).reduce((a,b)=>a+b,0)+nz.water[1]+2*nz.water[2]+nz.carbon[1]+nz.carbon[2]-nz.input)<1e-8);
assert.ok(Math.abs(np.world.energyIn-nz.delivered-np.radiation.heat+np.cycle.reserve)<1e-8);
console.log('PASS: natural cycle source, heat coupling, 24 checks, project export');
open('transformer');byId('ct-test').click();console.log(byId('ct-results').textContent);assert.match(byId('ct-results').textContent,/^18\/18/);assert.doesNotMatch(byId('ct-results').textContent,/FAIL/);
byId('ct-enabled').checked=true;byId('ct-enabled').onchange();byId('ct-step').click();byId('save').click();const ct=JSON.parse(await download.text()).state;
assert.ok(ct.transformer.input>0&&Math.abs(ct.transformer.heat-ct.transformer.input)<1e-8);
assert.ok(Math.abs(ct.world.energyIn-ct.nature.delivered-ct.radiation.heat+ct.cycle.reserve-ct.transformer.heat)<1e-8);
console.log('PASS: CT closed secondary, source and heat ledger, 18 checks');
for(const path of external) runInNewContext(readFileSync(new URL('./'+path,import.meta.url),'utf8'),browser,{timeout:15000});
for(const [button,result,count] of [['g380test','g380results',5],['e390tests','e390report',7],['u400test','u400report',9],['h410test','h410report',22]]){
  byId(button).click();const report=byId(result).textContent;
  assert.doesNotMatch(report,/FAIL/);assert.equal(report.split('\n').filter(line=>line.startsWith('PASS ')).length,count,button);
}
console.log('PASS: external CIC modules, 43 numerical tests, passive file integrity');
await import('./check-v29.mjs');

await import('./check-self-network.mjs');
