global.window=globalThis;const d=__dirname+'/../site/';require(d+'catalog.js');require(d+'engine.js');
const E=AGEngine,assert=require('assert');
const a=E.calc({systemId:'sliding',w:2000,h:1800,qty:1,panels:2});
console.log(a.cuts.map(c=>[c.he,c.len,c.qty].join(' ')),a.glass,a.hardware,a.panels);
// panels must exactly cover clear width in every system and count
for(const s of AG_CATALOG.systems)for(const n of s.panels){const q=E.calc({systemId:s.id,w:2000,h:1800,qty:3,panels:n});assert(q.ok);const l=q.panels.at(-1);const edge=s.kind=='shower'?25:s.params.find(p=>p.key=='frame').value;assert(Math.abs(l.x+l.w-(q.outer.w-edge))<=2,s.id+n+' '+(l.x+l.w)+' '+q.outer.w);
 const plan=E.optimize(q.cuts,{barLen:6000,kerf:4,trim:20});let c=0;for(const g of plan)for(const b of g.bars){assert(b.used+4*(b.pieces.length-1)<=5960);assert(b.used+b.waste===6000);c+=b.pieces.length}assert.equal(c,q.cuts.reduce((t,x)=>t+x.qty,0));}
assert(!E.calc({systemId:'sliding',w:50,h:50,panels:2}).ok);
assert.equal(E.optimize([{id:'x',profile:'f',he:'a',len:7000,qty:1}],{barLen:6000,kerf:4,trim:20})[0].unplaced.length,1);
// synthetic perspective
for(const [yaw,pitch] of [[0,0],[.16,-.05],[-.35,.2]]){const f=.6*Math.hypot(4032,3024);const P=([x,y])=>{x-=1000;y-=900;const z1=x*Math.sin(yaw),x1=x*Math.cos(yaw),y2=y*Math.cos(pitch)-z1*Math.sin(pitch),z=2600+y*Math.sin(pitch)+z1*Math.cos(pitch);return{x:2016+f*x1/z,y:1512+f*y2/z}};
const base={refW:210,refH:297,imgW:4032,imgH:3024,ref:[[800,700],[1010,700],[1010,997],[800,997]].map(P),target:[[0,0],[2000,0],[2000,1800],[0,1800]].map(P)};
const m=E.measurePhoto(base);assert.equal(m.w,2000);assert.equal(m.h,1800);let bad=0,N=2000,mx=0;for(let i=0;i<N;i++){const j=q=>q.map(p=>({x:p.x+(Math.random()-.5)*5.2,y:p.y+(Math.random()-.5)*5.2}));const k=E.measurePhoto({...base,ref:j(base.ref),target:j(base.target)});const e=Math.max(Math.abs(k.w-2000),Math.abs(k.h-1800));mx=Math.max(mx,e);if(e>m.errMm)bad++}
console.log('yaw',yaw,'±',m.errMm,'outside',(bad/N*100).toFixed(1)+'%','worst',mx);assert(bad/N<.06)}
console.log(E.price(a,E.optimize(a.cuts,{barLen:6000,kerf:4,trim:20}),{barPrice:100,glassPerM2:200,vatPct:18}));console.log('PASS',AG_CATALOG.colors.length)
