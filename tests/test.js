global.window=globalThis;const d=__dirname+'/../site/';require(d+'catalog.js');require(d+'engine.js');
const E=AGEngine,assert=require('assert');
const a=E.calc({systemId:'sliding',w:2000,h:1800,qty:1,panels:2});
console.log(a.cuts.map(c=>[c.he,c.len,c.qty].join(' ')),a.glass,a.hardware,a.panels);
// panels must exactly cover clear width in every system and count
for(const s of AG_CATALOG.systems)for(const n of s.panels){const q=E.calc({systemId:s.id,w:2000,h:1800,qty:3,panels:n});assert(q.ok);const l=q.panels.at(-1);const edge=s.kind=='shower'?25:s.params.find(p=>p.key=='frame').value;assert(Math.abs(l.x+l.w-(q.outer.w-edge))<=2,s.id+n+' '+(l.x+l.w)+' '+q.outer.w);
 const plan=E.optimize(q.cuts,{barLen:6000,kerf:4,trim:20});let c=0;for(const g of plan)for(const b of g.bars){assert(b.used+4*(b.pieces.length-1)<=5960);assert(b.used+b.waste===6000);c+=b.pieces.length}assert.equal(c,q.cuts.reduce((t,x)=>t+x.qty,0));}
assert(!E.calc({systemId:'sliding',w:50,h:50,panels:2}).ok);
assert.equal(E.optimize([{id:'x',profile:'f',he:'a',len:7000,qty:1}],{barLen:6000,kerf:4,trim:20})[0].unplaced.length,1);
// 1 beads close a rectangle = clear pocket; glass (sight + 2*rebate) sits inside it; rebate must be < bead
for(const id of ['casement','fixed'])for(const n of [1,2,3]){const q=E.calc({systemId:id,w:1400,h:1300,qty:1,panels:n}),pr=Object.fromEntries(AG_CATALOG.systems.find(s=>s.id==id).params.map(x=>[x.key,x.value]));
 const bh=q.cuts.find(c=>c.profile=='bead'&&c.pos=='sash-h'),bv=q.cuts.find(c=>c.profile=='bead'&&c.pos=='sash-v'),g=q.glass[0];
 assert.equal(bh.len,g.w-2*pr.rebate+2*pr.bead,id+n+' h bead = sight + 2*bead');assert.equal(bv.len+2*pr.bead,g.h-2*pr.rebate+2*pr.bead,id+n+' v bead closes pocket');
 assert(g.w<=bh.len&&g.h<=bv.len+2*pr.bead,'glass fits pocket');}
{const q=E.calc({systemId:'casement',w:1400,h:1300,panels:2,params:{rebate:25,bead:20}});assert(!q.ok&&q.errors.length)}
// 2 left = usable offcut
{const pl=E.optimize([{id:'a',profile:'f',he:'a',len:1000,qty:2,angle:'90/90'}],{barLen:6000,kerf:4,trim:20})[0];assert.equal(pl.bars[0].left,5960-2000-8)}
// 3 unplaced -> price incomplete
{const pl=E.optimize([{id:'x',profile:'f',he:'a',len:7000,qty:1,angle:'90/90'}],{barLen:6000,kerf:4,trim:20});const p=E.price(a,pl,{barPrice:100});assert(p.incomplete&&p.total===null&&p.net===null&&p.unplaced.length==1);assert.equal(E.unplaced(pl).length,1)}
// 4/5 four-panel sliding
{const q=E.calc({systemId:'sliding',w:3000,h:1800,panels:4});assert.deepEqual(q.panels.map(x=>x.opens),['right','left','right','left']);assert(q.warnings.some(x=>x.includes('פרופיל המפגש')));assert(!E.calc({systemId:'sliding',w:3000,h:1800,panels:3}).warnings.some(x=>x.includes('פרופיל המפגש')))}
// 6 shower glass bites into wall profile, tracks do not
{const s=AG_CATALOG.systems.find(x=>x.id=='shower'),pr=Object.fromEntries(s.params.map(x=>[x.key,x.value]));assert.equal(pr.bite,10);for(const n of [2,3]){const q=E.calc({systemId:'shower',w:1500,h:2000,panels:n}),W=1500-6,iw=W-2*pr.wall;assert(Math.abs(q.glass[0].w*n-(n-1)*pr.overlap-(iw+2*pr.bite))<=n);assert.equal(q.cuts.find(c=>c.profile=='track').len,iw)}}
// 7 45/45 kerf is kerf*sqrt2 along the bar
{const o=g=>E.optimize([{id:'a',profile:'f',he:'a',len:1000,qty:1,angle:g}],{barLen:6000,kerf:4,trim:0})[0].bars[0].left;assert.equal(o('45/45'),r1(6000-1000-4*Math.SQRT2));assert.equal(o('90/90'),4996);function r1(x){return Math.round(x*10)/10}}
// 8 metre quantities carry at most one decimal
for(const s of AG_CATALOG.systems)for(const n of s.panels)for(const qty of [1,3,7])for(const h of E.calc({systemId:s.id,w:2137,h:1933,qty,panels:n}).hardware)if(h.unit=='מ׳')assert(Math.abs(h.qty*10-Math.round(h.qty*10))<1e-9,s.id+n+' '+h.qty);
// synthetic perspective
for(const [yaw,pitch] of [[0,0],[.16,-.05],[-.35,.2]]){const f=.6*Math.hypot(4032,3024);const P=([x,y])=>{x-=1000;y-=900;const z1=x*Math.sin(yaw),x1=x*Math.cos(yaw),y2=y*Math.cos(pitch)-z1*Math.sin(pitch),z=2600+y*Math.sin(pitch)+z1*Math.cos(pitch);return{x:2016+f*x1/z,y:1512+f*y2/z}};
const base={refW:210,refH:297,imgW:4032,imgH:3024,ref:[[800,700],[1010,700],[1010,997],[800,997]].map(P),target:[[0,0],[2000,0],[2000,1800],[0,1800]].map(P)};
const m=E.measurePhoto(base);assert.equal(m.w,2000);assert.equal(m.h,1800);let bad=0,N=2000,mx=0;for(let i=0;i<N;i++){const j=q=>q.map(p=>({x:p.x+(Math.random()-.5)*5.2,y:p.y+(Math.random()-.5)*5.2}));const k=E.measurePhoto({...base,ref:j(base.ref),target:j(base.target)});const e=Math.max(Math.abs(k.w-2000),Math.abs(k.h-1800));mx=Math.max(mx,e);if(e>m.errMm)bad++}
console.log('yaw',yaw,'±',m.errMm,'outside',(bad/N*100).toFixed(1)+'%','worst',mx);assert(bad/N<.06)}
for(const bad of [{barLen:NaN,kerf:4,trim:20},{barLen:100,kerf:-2,trim:0},{barLen:100,kerf:1,trim:60}])assert(E.price(a,E.optimize(a.cuts,bad),{barPrice:1}).incomplete);
assert(!E.calc({systemId:'sliding',w:2000,h:1800,qty:0,panels:2}).ok);assert(!E.calc({systemId:'sliding',w:2000,h:1800,qty:-1,panels:2}).ok);assert(!E.calc({systemId:'fixed',w:1e200,h:1e200,qty:1,panels:1}).ok);
for(const c of E.calc({systemId:'sliding',w:2001,h:1803,qty:1,panels:3}).cuts)assert(Number.isInteger(c.len));
console.log(E.price(a,E.optimize(a.cuts,{barLen:6000,kerf:4,trim:20}),{barPrice:100,glassPerM2:200,vatPct:18}));console.log('PASS',AG_CATALOG.colors.length)
// calcSeries (site/SERIES.md)
{const S={name:'t',kind:'sliding',tracks:2,panels:[2,3],verified:true,parts:[{name:'עליון',code:'7001',base:'W',mode:'sub',ded:10,per:'1',angle:'45'},{name:'כנף',code:'',base:'W',mode:'subdiv',ded:100,per:'2n',angle:'90'},{name:'מגן',base:'H',mode:'divsub',ded:5,per:'n-1',angle:'90'}],glass:[{name:'ז',w:{base:'W',mode:'subdiv',ded:120},h:{base:'H',mode:'sub',ded:140},per:'n'}],hardware:[{name:'גלגל',qty:2,per:'n',unit:'pcs'}],notes:''};
 const q=E.calcSeries(S,{w:2000,h:1800,panels:3,qty:2});assert(q.ok&&!q.warnings.length);
 assert.deepEqual(q.cuts.map(c=>[c.profile,c.len,c.qty,c.angle]),[['7001',1990,2,'45/45'],['כנף',633,12,'90/90'],['מגן',595,4,'90/90']]);
 assert.deepEqual([q.glass[0].w,q.glass[0].h,q.glass[0].qty],[626,1660,6]);assert.equal(q.hardware[0].qty,12);
 assert(E.optimize(q.cuts,{barLen:6000,kerf:4,trim:20}).length==3);
 assert(!E.calcSeries(S,{w:2000,h:1800,panels:4,qty:1}).ok);assert(!E.calcSeries(S,{w:2000,h:1800,panels:2,qty:0}).ok);assert(!E.calcSeries(S,{w:5,h:1800,panels:2,qty:1}).ok);
 assert(E.calcSeries({...S,verified:false},{w:2000,h:1800,panels:2,qty:1}).warnings.length==1);
 assert(!E.calcSeries(null,{}).ok&&!E.calcSeries({...S,parts:[]},{w:2000,h:1800,panels:2,qty:1}).ok&&!E.calcSeries({...S,parts:[{...S.parts[0],ded:NaN}]},{w:2000,h:1800,panels:2,qty:1}).ok);
 assert(!E.calcSeries({...S,parts:[{...S.parts[0],ded:-19000}]},{w:2000,h:1800,panels:2,qty:1}).ok);}
