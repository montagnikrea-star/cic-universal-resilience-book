import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
const read=name=>readFileSync(new URL('./'+name,import.meta.url),'utf8');
const html=read('cic-wallpaper.html'), index=read('cic-v29-unified.html');
assert.ok(index.includes('href="cic-wallpaper.html"'));
assert.ok(html.includes('src="cic-wallpaper.js"'));
assert.ok(html.includes("connect-src 'none'"));
const nodes=new Map();let record=[],closed=0,downloaded='';
const ctx=new Proxy({}, {get(_,k){if(k==='createRadialGradient')return (...v)=>{assert.ok(v.every(Number.isFinite));return {addColorStop(){}}};return (...v)=>{assert.ok(v.every(x=>typeof x!=='number'||Number.isFinite(x)));if(k==='closePath')closed++;if(k==='moveTo'||k==='lineTo')record.push(v)}},set(){return true}});
function el(id){if(!nodes.has(id))nodes.set(id,{value:({size:'3840x2160',palette:'cosmic',density:7,glow:70,scale:90,seed:28122026})[id]??'',getContext(){return ctx},addEventListener(){},toBlob(cb,type){cb(new Blob(['test'],{type}))},click(){downloaded=this.download},remove(){}});return nodes.get(id)}
const window={};const document={getElementById:el,createElement:id=>el(id),body:{appendChild(){}}};
runInNewContext(read('cic-wallpaper.js'),{window,document,Blob,URL:{createObjectURL(){return 'blob:test'},revokeObjectURL(){}},setTimeout(fn){fn();return 1},clearTimeout(){}});
const api=window.CICWallpaper;
function fingerprint(seed,size){record=[];closed=0;const o=api.options({seed,size});api.paint(el('canvas'),o.w,o.h,o);assert.equal(el('canvas').width,o.w);assert.equal(el('canvas').height,o.h);assert.ok(closed>50);return createHash('sha256').update(JSON.stringify(record)).digest('hex')}
assert.equal(fingerprint(28,'3840x2160'),fingerprint(28,'3840x2160'));
assert.notEqual(fingerprint(28,'3840x2160'),fingerprint(29,'3840x2160'));
for(const size of ['1920x1080','2560x1440','3440x1440','1206x2622','1440x3200','1080x2400','2160x2160'])fingerprint(28,size);
assert.equal(api.options({size:'99999x99999',density:100}).density,12);
assert.throws(()=>api.paint(el('canvas'),10000,10000,api.options()));
el('png').onclick();assert.match(downloaded,/3840x2160\.png$/);
el('jpg').onclick();assert.match(downloaded,/3840x2160\.jpg$/);
console.log('PASS: wallpaper deterministic geometry, closed paths, finite coordinates, seven additional presets, pixel budget, PNG/JPEG export wiring (mock canvas).');
