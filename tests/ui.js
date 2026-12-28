const {chromium}=require('playwright'),http=require('http'),fs=require('fs');const R=__dirname+'/../site/',O=__dirname+'/shots/';fs.mkdirSync(O,{recursive:true});
const T={html:'text/html',css:'text/css',js:'text/javascript',jpg:'image/jpeg'};
const path=require('path'),RR=path.resolve(R)+path.sep;const s=http.createServer((q,r)=>{const f=path.resolve(R,decodeURIComponent(q.url.split('?')[0].slice(1))||'index.html');if(!f.startsWith(RR)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':(T[f.split('.').pop()]||'application/octet-stream')+';charset=utf-8'});r.end(fs.readFileSync(f))}).listen(8123,'127.0.0.1');
(async()=>{const b=await chromium.launch();const U='http://localhost:8123/';
for(const [n,w,h,lang,dark] of [['d',1440,900,'he',0],['p',390,844,'ar',0],['t',720,900,'en',1]]){const p=await b.newPage({viewport:{width:w,height:h},colorScheme:dark?'dark':'light'});p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(n,m.text().slice(0,150)));
await p.goto(U);await p.click(`[data-a=lang][data-v=${lang}]`);
for(const v of ['home','catalog','colors','measure','cut','choice']){await p.goto(U+'#'+v);await p.waitForTimeout(150);if(v=='measure')await p.click('[data-a=demo]');if(v=='choice'){await p.goto(U+'#catalog');await p.click('.item');await p.screenshot({path:O+n+'-sheet.png'});await p.click('[data-a=pick]');await p.goto(U+'#measure');await p.fill('#mw','200');await p.fill('#mh','180');await p.click('#manual .btn.main');await p.waitForTimeout(150);await p.click('.item');await p.click('[data-a=pick]');await p.goto(U+'#choice')}
await p.waitForTimeout(150);const over=await p.evaluate(()=>[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return !e.closest('.chips,svg,.stage')&&(r.right>innerWidth+1||r.left<-1)&&r.width}).map(e=>e.className||e.tagName).slice(0,4));if(over.length)console.log(n,v,'overflow',over);
if(lang!='he'){const he=await p.evaluate(()=>(document.querySelector('main').innerText.match(/[\u0590-\u05ff][\u0590-\u05ff ״׳]*/g)||[]).filter(x=>!/אלום|גבר/.test(x)).slice(0,6));if(he.length)console.log(n,v,'untranslated',he)}
await p.screenshot({path:O+n+'-'+v+'.png'});if(v=='cut')console.log(n,'cut ->',await p.evaluate(()=>location.hash))
if(v=='measure')console.log(n,await p.innerText('#mres'))}
console.log(decodeURIComponent(await p.getAttribute('#wa','href')));}
await b.close();s.close()})()
