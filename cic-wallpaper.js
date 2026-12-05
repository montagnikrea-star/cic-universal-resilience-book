(() => {
'use strict';
const TAU=2*Math.PI, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const palettes={cosmic:[[22,200,255],[124,87,255],[255,180,67]],ice:[[76,210,255],[112,150,255],[226,249,255]],emerald:[[39,247,190],[26,144,215],[212,246,147]],solar:[[255,155,54],[237,69,113],[255,226,145]],mono:[[169,205,230],[117,144,181],[255,255,255]]};
const sizes=['3840x2160','1920x1080','2560x1440','3440x1440','1206x2622','1440x3200','1080x2400','2160x2160'];
function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function options(o={}){const num=(v,d,a,b)=>Number.isFinite(Number(v))?clamp(Number(v),a,b):d;let size=sizes.includes(o.size)?o.size:sizes[0];let [w,h]=size.split('x').map(Number);return {size,w,h,palette:Object.hasOwn(palettes,o.palette)?o.palette:'cosmic',density:Math.round(num(o.density,7,3,12)),glow:num(o.glow,70,0,100)/100,scale:num(o.scale,90,55,100)/100,seed:Math.floor(num(o.seed,28122026,1,4294967295))}}
function paint(canvas,w,h,o){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>9000000)throw Error('Недопустимое разрешение');
 canvas.width=w;canvas.height=h;const c=canvas.getContext('2d',{alpha:false});if(!c)throw Error('Canvas недоступен');
 const R=Math.min(w,h)*.44*o.scale, random=rng(o.seed), colors=palettes[o.palette], [blue,violet,gold]=colors;
 const rgba=(v,a)=>'rgba('+v.join(',')+','+clamp(a,0,1)+')';
 const g=o.glow, phi=random()*TAU, tilt=.28+random()*.36, petal=6+2*Math.floor(random()*4), count=o.density;
 c.fillStyle='#03060d';c.fillRect(0,0,w,h);c.setTransform(R,0,0,R,w/2,h/2);
 const halo=(x,y,r,col,a)=>{let v=c.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,rgba(col,a));v.addColorStop(.25,rgba(col,a*.28));v.addColorStop(1,rgba(col,0));c.fillStyle=v;c.fillRect(x-r,y-r,r*2,r*2)};
 halo(0,0,1.85,blue,.075+g*.10);halo(0,0,1.2,violet,.08+g*.10);
 c.lineJoin='round';c.lineCap='round';c.globalCompositeOperation='screen';
 function path(fn,segments=180){c.beginPath();for(let i=0;i<segments;i++){let p=fn(TAU*i/segments);if(i===0)c.moveTo(p[0],p[1]);else c.lineTo(p[0],p[1])}c.closePath()}
 function stroke(fn,col,a,width=.002,segments=180){path(fn,segments);if(g>0){c.strokeStyle=rgba(col,a*g*.065);c.lineWidth=width*12;c.stroke();c.strokeStyle=rgba(col,a*g*.16);c.lineWidth=width*4;c.stroke()}c.strokeStyle=rgba(col,a);c.lineWidth=width;c.stroke()}
 function project(x,y,z){let yy=y*Math.cos(tilt)-z*Math.sin(tilt),zz=y*Math.sin(tilt)+z*Math.cos(tilt),p=1/(1-.13*zz);return [x*p,yy*p]}
 function orbit(t,a,b,r){let x=r*Math.cos(t),y=r*Math.sin(t)*Math.cos(b),z=r*Math.sin(t)*Math.sin(b);return project(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z)}
 function dot(x,y,col,r=.004){halo(x,y,r*(4+g*8),col,.14+g*.45);c.fillStyle=rgba(col,.9);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.82)';c.beginPath();c.arc(x,y,r*.38,0,TAU);c.fill()}
 // Peripheral closed field contours; mirrored across the centre.
 const extent=Math.max(w,h)/R;
 for(let i=0;i<count+5;i++){let d=.48+i*.115,a=phi*.12;for(let mirror of [-1,1]){stroke(t=>{let x=(1.1+d*.65)*Math.cos(t),y=(.4+d*.55)*Math.sin(t);return [mirror*(x*Math.cos(a)-y*Math.sin(a))+(mirror*d*.58),x*Math.sin(a)+y*Math.cos(a)]},i%2?blue:violet,.075+i*.007,.0012,160)}}
 for(let i=1;i<=count+4;i++){let r=.27+i*.087;stroke(t=>[r*Math.cos(t),r*Math.sin(t)],i%3===0?gold:blue,i%3===0?.29:.13,.0013)}
 // 3-D spherical shell: closed great circles and latitude rings.
 for(let i=0;i<count+6;i++){let a=i*Math.PI/(count+6)+phi*.1,b=.68+((i%3)-1)*.25;stroke(t=>orbit(t,a,b,1),i%4===0?gold:blue,.42,.0022,200);stroke(t=>orbit(t,a,-b,.965),violet,.22,.0017,180)}
 for(let j=1;j<count+3;j++){let lat=Math.PI*j/(count+3)-Math.PI/2;stroke(t=>project(Math.cos(lat)*Math.cos(t),Math.sin(lat),Math.cos(lat)*Math.sin(t)),blue,.24,.0015)}
 // Complementary, nested petal circuits. Each curve is periodic and closed.
 for(let k=0;k<petal;k++){let a=TAU*k/petal+phi;for(let j=0;j<3;j++){let len=.48+j*.17,wide=.17+j*.05,col=j===0?gold:j===1?blue:violet;stroke(t=>{let x=len*(1-Math.cos(t))*.5,y=wide*Math.sin(t)*(1+.17*Math.cos(t));return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]},col,.72-j*.13,.0021+j*.0002,144)}}
 for(let j=0;j<3;j++)stroke(t=>{let r=.29+j*.24+.055*Math.cos(petal*t+phi);return [r*Math.cos(t),r*Math.sin(t)]},j===1?violet:blue,.68,.0024);
 for(let j=0;j<2;j++){let r=.97-j*.085;stroke(t=>[r*Math.cos(t),r*Math.sin(t)],j?gold:blue,.88,.0032);for(let i=0;i<petal*2;i++){let a=TAU*i/(petal*2)+phi;dot(r*Math.cos(a),r*Math.sin(a),i%2?blue:gold,.0045)}}
 for(let i=0;i<petal;i++){let a=TAU*i/petal+phi;dot(.63*Math.cos(a),.63*Math.sin(a),gold,.006)}
 // Opposite poles and the central core.
 for(let axis of [0,Math.PI/2]){stroke(t=>{let a=1.35*Math.cos(t),b=.012*Math.sin(t);return [a*Math.cos(axis)-b*Math.sin(axis),a*Math.sin(axis)+b*Math.cos(axis)]},gold,.45,.0018,128)}
 halo(0,0,.21,gold,.28+g*.65);halo(0,0,.09,[255,244,205],.48+g*.47);
 for(let k=0;k<8;k++){let a=k*TAU/8;stroke(t=>{let x=.14*(1-Math.cos(t))*.5,y=.032*Math.sin(t);return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]},gold,.95,.0026,96)}
 dot(0,0,gold,.012);
 c.globalCompositeOperation='source-over';c.setTransform(1,0,0,1,0,0);
 return {width:w,height:h,petals:petal,seed:o.seed};
}
window.CICWallpaper=Object.freeze({options,paint});
const $=id=>document.getElementById(id), inputs=['size','palette','density','glow','scale','seed'];let timer=0,busy=false;
function read(){return options(Object.fromEntries(inputs.map(k=>[k,$(k).value])))}
function preview(){clearTimeout(timer);const o=read(),r=Math.min(1,1000/Math.max(o.w,o.h));$('densityOut').textContent=o.density;$('glowOut').textContent=Math.round(o.glow*100);$('scaleOut').textContent=Math.round(o.scale*100);$('resolution').textContent=o.w+' × '+o.h;paint($('preview'),Math.round(o.w*r),Math.round(o.h*r),o)}
function schedule(){clearTimeout(timer);timer=setTimeout(preview,100)}
function fresh(){let v=new Uint32Array(1);if(window.crypto&&window.crypto.getRandomValues)window.crypto.getRandomValues(v);else v[0]=Math.floor(Math.random()*4294967295);$('seed').value=v[0]||1;preview()}
function exportImage(type){if(busy)return;busy=true;$('png').disabled=$('jpg').disabled=true;$('status').textContent='Отрисовка полного разрешения…';const o=read();setTimeout(()=>{let cv;const done=()=>{busy=false;$('png').disabled=$('jpg').disabled=false;if(cv){cv.width=1;cv.height=1}};try{cv=document.createElement('canvas');paint(cv,o.w,o.h,o);cv.toBlob(blob=>{try{if(!blob)throw Error('Не удалось создать изображение');let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='CIC-'+o.seed+'-'+o.size+(type==='image/png'?'.png':'.jpg');document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);$('status').textContent='Изображение подготовлено: '+o.w+' × '+o.h}catch(e){$('status').textContent=e.message}finally{done()}},type,.96)}catch(e){$('status').textContent=e.message;done()}},30)}
inputs.forEach(id=>$(id).addEventListener('input',schedule));$('new').onclick=fresh;$('render').onclick=preview;$('png').onclick=()=>exportImage('image/png');$('jpg').onclick=()=>exportImage('image/jpeg');preview();
})();
