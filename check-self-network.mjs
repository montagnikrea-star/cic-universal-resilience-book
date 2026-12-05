import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
assert.ok(html.includes('sha256-'+createHash('sha256').update(code).digest('base64')));
assert.ok(html.includes("connect-src 'self'"));
const source=code.slice(code.lastIndexOf(";(()=>{'use strict';\nconst _n0="));assert.ok(source.length>1500);
const origin='https://montagnikrea-star.github.io',path='/cic-universal-resilience-book/';
for(const mode of ['same','changed','http-error','network-error','timeout','offline','hidden']){
 let count=0,time=100000,interval,startup,els={},opts;const doc={hidden:mode==='hidden',currentScript:{textContent:code},getElementById(id){return els[id]??=({textContent:'',disabled:false})}};
 const ctx={window:{location:{origin:mode==='offline'?'null':origin,pathname:path}},document:doc,Date:class extends Date{static now(){return time}},performance,AbortController,setTimeout(fn,ms){if(ms===1000)startup=fn;else if(mode==='timeout')fn();return 1},clearTimeout(){},setInterval(fn,ms){assert.equal(ms,300000);interval=fn},async fetch(url,options){count++;opts=options;assert.equal(url,origin+path);if(options.signal.aborted)throw Object.assign(new Error('abort'),{name:'AbortError'});if(mode==='network-error')throw Error('Network unavailable');return {ok:mode!=='http-error',status:mode==='http-error'?503:200,async text(){return mode==='changed'?html.replace('requestAnimationFrame(_c01d);','requestAnimationFrame(_c01d);/* changed */'):html}}}};
 runInNewContext(source,ctx);if(startup)await startup();
 const expected={same:'Online · script matches',changed:'Online · different release','http-error':'Unavailable · local model running','network-error':'Unavailable · local model running',timeout:'Unavailable · local model running',offline:'Offline / standalone',hidden:'Ready'}[mode];
 assert.equal(els['self-status'].textContent,expected);assert.equal(count,['offline','hidden'].includes(mode)?0:1);
 if(count){assert.equal(opts.credentials,'omit');assert.equal(opts.method,'GET');assert.equal(opts.redirect,'error');assert.equal(opts.referrerPolicy,'no-referrer');await els['self-check'].onclick();assert.equal(count,1);}
 if(mode==='same'){time+=300000;await interval();await new Promise(r=>setImmediate(r));assert.equal(count,2);doc.hidden=true;time+=300000;interval();assert.equal(count,2)}
 console.log('PASS self-network',mode,els['self-status'].textContent);
}
