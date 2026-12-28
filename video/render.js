// node render.js <wide|tall> <outdir> [t1,t2..]   renders frames (or stills at given seconds)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs');const [,,mode,out,stills]=process.argv;const S=__dirname+'/../site/',FPS=30,DUR=16*4*60/122+1.6;fs.mkdirSync(out,{recursive:true});
const T={html:'text/html',css:'text/css',js:'text/javascript'};
const srv=http.createServer((q,r)=>{const path=require('path');let f=decodeURIComponent(q.url.split('?')[0].slice(1));f=f==='film.html'?__dirname+'/film.html':path.resolve(S,f);if(f!==__dirname+'/film.html'&&!f.startsWith(path.resolve(S)+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':(T[f.split('.').pop()]||'text/plain')+';charset=utf-8'});r.end(fs.readFileSync(f))});
srv.listen(0,'127.0.0.1',async()=>{const url=`http://localhost:${srv.address().port}/film.html`,b=await chromium.launch();const n=Math.round(DUR*FPS),K=stills?1:4,times=stills?stills.split(',').map(Number):null;let done=0;
await Promise.all([...Array(K)].map(async(_,k)=>{const c=await b.newContext({viewport:mode==='tall'?{width:1080,height:1920}:{width:1920,height:1080},deviceScaleFactor:stills?.5:mode==='tall'?1:2});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(url);await p.evaluate(()=>boot());
const go=async(t,f)=>{await p.evaluate(t=>new Promise(r=>{seek(t);requestAnimationFrame(()=>requestAnimationFrame(r))}),t);await p.screenshot({path:f,type:'jpeg',quality:94})};
if(times){for(const t of times)await go(t,`${out}/${mode}-${t}.jpg`)}else for(let i=Math.floor(n*k/K);i<Math.floor(n*(k+1)/K);i++)await go(i/FPS,`${out}/${String(i).padStart(5,'0')}.jpg`)}));
await b.close();srv.close();console.log('ok',n)});
