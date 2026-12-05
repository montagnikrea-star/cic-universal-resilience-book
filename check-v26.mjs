import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const html=readFileSync(new URL('./cic-v26.html',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const canvas=new Proxy({}, { get:(_,name)=>name==='createRadialGradient'||name==='createLinearGradient'?()=>({addColorStop(){}}):()=>{} });
const elements=new Map();
let raf, download;
function element() {
  return {textContent:'',value:'',checked:false,dataset:{},events:new Map(),children:[],
    getBoundingClientRect(){return {width:720,height:400}},
    getContext(type){return type==='webgl'?null:canvas}, append(node){this.children.push(node)},
    replaceChildren(...nodes){this.children=nodes},setAttribute(){},querySelectorAll(){return []},
    addEventListener(k,fun){this.events.set(k,fun)},click(){this.onclick?.()}};
}
function byId(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)}
for(const [tag] of html.matchAll(/<input\b[^>]*>/g)) {
  const id=tag.match(/\bid="([^"]+)"/)?.[1];
  if (!id) continue;
  byId(id).checked=/\bchecked\b/.test(tag);
  byId(id).value=tag.match(/\bvalue="([^"]*)"/)?.[1]??'';
}
const legacy=html.match(/<script id="legacyData"[^>]*>([\s\S]*?)<\/script>/)[1];
byId('legacyData').textContent=legacy;
byId('pattern').textContent=html.match(/<script type="application\/json" id="pattern">([\s\S]*?)<\/script>/)[1];
const document={getElementById:byId,hidden:false,createElement:element,addEventListener(){},querySelectorAll(){return []}};
const open=tab=>byId('nav').events.get('click')({target:{closest(){return{dataset:{tab}}}}});
const browser={document,window:{},performance,atob,Blob,
  URL:{createObjectURL(blob){download=blob;return 'blob:local'},revokeObjectURL(){}},
  setTimeout(fn,d){if(d===0)fn()},
  requestAnimationFrame(fn){raf=fn;return 1},
};
assert.equal(scripts.length,2);
for(const [,script] of scripts){
  assert.ok(html.includes('sha256-'+createHash('sha256').update(script).digest('base64')));
  runInNewContext(script,browser,{timeout:6000});
}
assert.doesNotMatch(html,/\p{Script=Cyrillic}/u);
byId('tests').click();
assert.match(byId('testResult').textContent,/^48\/48/);
assert.doesNotMatch(byId('testResult').textContent,/FAIL/);
byId('wtest').click();
assert.match(byId('wtests').textContent,/^11\/11/);
byId('f-test').click();
assert.match(byId('f-tests').textContent,/^14\/14/);
assert.match(byId('spaceInfo').textContent,/sphericity: \d+%/i);
assert.equal(Number(byId('n').textContent.replaceAll(',','')),32);
for(let t=10;t<=2010;t+=10)raf(t);
assert.ok(Number(byId('time').textContent)>1.8&&Number(byId('time').textContent)<2.1);
byId('run').click();
byId('causalDemo').click();
assert.match(byId('causalStatus').textContent,/conflict/i);
byId('causalRepair').click();
assert.match(byId('causalStatus').textContent,/order consistent/i);
open('matter');
byId('winject').click();
assert.equal(byId('wmass').textContent,'11.00000');
open('fundamental');
byId('f-pulse').click();
assert.equal(byId('f-norm').textContent,'1.000000');
assert.ok(Math.abs(Number(byId('f-emerr').textContent.slice(2)))<1e-8);
open('world');
byId('checkpoint').click();
byId('event').click();
byId('step').click();
byId('branch').click();
byId('forecast').click();
byId('save').click();
const project=JSON.parse(await download.text());
assert.equal(project.format,'CIC-STUDIO-26');
assert.ok(project.state.world.step>0&&project.state.fund.step>0);
assert.equal(project.state.world.massIn,1);
assert.ok(project.state.fund.emIn>0);
assert.equal(project.config.rules,22);
assert.equal(project.config.autoUnloop,true);
assert.ok(project.state.temporal.events.length>2);
assert.ok(project.state.temporal.rejected.length>0);
byId('suite-report').click();
const suite=JSON.parse(await download.text());
assert.equal(suite.format,'CIC-UNIFIED-REPORT-1');
assert.ok(Math.abs(suite.models.matter.massError)<1e-8);
assert.ok(Math.abs(suite.models.worldFields.quantumError)<1e-8);
assert.ok(suite.patterns.layers.some(layer=>layer.sections.includes('sphere')&&layer.sections.includes('logic')));
assert.ok(suite.patterns.layers.some(layer=>layer.sections.includes('central_broadband_damper')));
assert.equal(suite.studio.state.temporal.events.length,project.state.temporal.events.length);
byId('pattern').textContent=Buffer.from(byId('pattern').textContent,'base64').toString('utf8');
byId('suite-report').click();
assert.deepEqual(JSON.parse(await download.text()).patterns,suite.patterns);
assert.ok(project.branches.length===1&&project.checkpoint!==null);
assert.equal(project.forecastData.length,3);
assert.ok(project.branches[0].state.t>project.state.t);
assert.ok(Math.abs(project.state.initial+project.state.source-project.state.lost-Number(byId('mass').textContent))<.00001);
const modern=structuredClone(project);
const authored=structuredClone(project);
authored.format='CIC-STUDIO-21';
delete authored.config.rules;
byId('file').files=[new Blob([JSON.stringify(authored)])];
await byId('file').onchange();
assert.match(byId('log').textContent,/Project restored and verified/);
assert.equal(byId('rules').value,'22');
byId('save').click();
assert.deepEqual(JSON.parse(await download.text()).state.world,authored.state.world);
project.format='CIC-STUDIO-23';
delete project.state.world;
delete project.state.fund;
delete project.state.temporal;
byId('file').files=[new Blob([JSON.stringify(project)])];
await byId('file').onchange();
assert.match(byId('log').textContent,/Project restored and verified/);
assert.equal(byId('rules').value,'22');
project.format='CIC-STUDIO-21';
delete project.config.rules;
const root = project.state;
const parent=Array.from({length:root.nodes.length},()=>new Set());
for(const [a,b] of root.edges){parent[a].add(b);parent[b].add(a);}
for(const neighbors of parent){
 const [a,b]=[...neighbors];
 if(b!==undefined&&!parent[a].has(b)){root.edges.push([Math.min(a,b),Math.max(a,b),.5]);break;}
}
byId('file').files=[new Blob([JSON.stringify(project)])];
await byId('file').onchange();
assert.match(byId('log').textContent,/Project restored and verified/);
assert.equal(byId('rules').value,'21');
assert.match(byId('spaceInfo').textContent,/Canvas 3D/);
assert.doesNotMatch(byId('spaceInfo').textContent,/triangle cycles: 0/);
byId('rules').value='22';
byId('removeTriangles').click();
assert.match(byId('spaceInfo').textContent,/triangle cycles: 0/);
byId('save').click();
assert.equal(JSON.parse(await download.text()).config.rules,22);
assert.ok(modern.state.nodes.length>=32);
for(const [version,marker] of [['v11','v11'],['v12','v12'],['v14','v14'],['v18.1','v18.1'],['v19','19'],['v20','20'],['v21','v21'],['v22','v22'],['v23','v23'],['v25','v25']]){
 const name='cic-'+version+'.html';
 assert.ok(html.includes('href="'+name+'"'));
 const saved=readFileSync(new URL('./'+name,import.meta.url),'utf8');
 assert.ok(saved.match(/<title>[^<]+/)[0].includes(marker));
}
byId('csv').click();
assert.match(await download.text(),/^t,n,e,p,q,sum,/);
byId('wexport').click();
assert.match(await download.text(),/^step,a,b,h,transit/);
byId('f-export').click();
assert.match(await download.text(),/^t,em,norm,ipr/);
byId('legacy19').click();
assert.equal(await download.text(),Buffer.from(JSON.parse(legacy).v19,'base64').toString('utf8'));
console.log('PASS: 48 model checks, spherical Canvas 3D, causal and world accounting, legacy migration, combined report, forecasts, CSV and ten archives.');


