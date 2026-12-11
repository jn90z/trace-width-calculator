const fs=require('node:fs');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8');
const script=p=>{const m=read(p).match(/<script>([\s\S]*?)<\/script>/);assert(m,p+' inline engine');return m[1];};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9*Math.max(1,Math.abs(b)),a+' != '+b);
for(const p of ['index.html','linear-led.html','nonlinear-led.html']){
 new vm.Script(script(p),{filename:p});const h=read(p);for(const asset of ['suite.js','suite.css','manifest.webmanifest','icon.svg'])assert(h.includes(asset),p+' missing '+asset);
}
for(const p of ['suite.js','sw.js'])new vm.Script(read(p),{filename:p});
const basic=script('index.html').split('function calculate(')[1].split('function update()')[0];
const calc=Function('function calculate('+basic+'return calculate')();
const a={L:.6096,w:.00254,oz:1,T:20,V:24,I:.5,N:2,f:1,limit:.04,cal:{R:.4,L:24,w:100,oz:1,T:20,N:2,f:1}};
const r=calc(a);near(r.drop,.2);near(r.perfoot,.1);near(calc({...a,oz:2}).drop,.1);near(calc({...a,w:2*a.w}).drop,.1);near(calc({...a,f:.5}).drop,.1);near(calc({...a,f:.5,cal:{...a.cal,R:.2,f:.5}}).drop,.1);near(calc({...a,L:2*a.L,I:2*a.I}).drop,.8);near(calc({...a,w:r.needed}).perfoot,a.limit);
console.log('Basic: 8 assertions passed');
for(const p of ['linear-led.html','nonlinear-led.html']){
 const core=script(p).split('const $=id=>')[0];console.log(p,Function(core+'return selfTest()')());
}
const m=JSON.parse(read('manifest.webmanifest'));assert.equal(m.scope,'./');assert.equal(m.start_url,'./index.html');for(const i of m.icons)assert(fs.existsSync(i.src));
console.log('Syntax, asset references, manifest and numerical regressions passed');

const thermal=require('../thermal.js');
const th={current:2,width:100,oz:1,rise:10,layer:'external'};
const tr=thermal(th);near(tr.width,30.764199672661377);near(thermal({...th,width:tr.width}).current,2);near(thermal({...th,width:tr.width}).rise,10);near(thermal({...th,oz:2}).width,tr.width/2);assert(thermal({...th,layer:'internal'}).width>tr.width);console.log('Thermal: 5 checks passed');
for(const p of ['help.js','thermal.js'])new vm.Script(read(p),{filename:p});
for(const p of ['index.html','linear-led.html','nonlinear-led.html'])assert(read(p).includes('help.js'));

const preflight=require('../preflight.js');
const pa={length:2,boards:3,boardWidth:1000,V:24,watts:6,p:100,m:200,oz:1,T:25,reserved:200,limit:.05,limitMode:'foot',basis:'fixture',feed:'single',thermal:true,rise:10,layer:'external',fabMin:0,margin:20,tolerance:0};
const pr=preflight(pa);
near(preflight({...pa,oz:2}).drop,pr.drop/2);
near(preflight({...pa,feed:'dual'}).drop,pr.drop/4);
near(preflight({...pa,feed:'center'}).drop,pr.drop/4);
near(preflight({...pa,feed:'independent'}).drop,pr.drop/9);
near(preflight({...pa,tolerance:10}).drop,pr.drop/.9);
near(preflight({...pa,p:200,m:100}).drop,pr.drop);
near(preflight({...pa,limitMode:'total',limit:.3}).limit,pr.limit);
near(preflight({...pa,limitMode:'meter',limit:.05/.3048}).limit,pr.limit);
near(preflight({...pa,limitMode:'percent',limit:.3/24*100}).limit,pr.limit);
for(const feed of ['single','dual','center','independent']){
 const x=preflight({...pa,feed});
 const cal={kind:'distributed',feed,boards:pa.boards,length:pa.length,p:pa.p,m:pa.m,oz:pa.oz,T:pa.T,rows:[[x.total,x.drop]],method:'mean'};
 near(preflight({...pa,cal}).drop,pr.drop);
}
new vm.Script(read('preflight.js'));new vm.Script(script('preflight.html'));
console.log('Pre-layout: 13 synthetic checks passed');

const opt=preflight({...pa,optimize:true});
near(opt.minWidthP,opt.minWidthM);
assert(opt.finalP+opt.finalM<=pr.finalP+pr.finalM);
near(preflight({...pa,optimize:true,p:opt.minWidthP,m:opt.minWidthM}).drop,opt.limit);
for(const p of ['index.html','linear-led.html','nonlinear-led.html','preflight.html']){
 assert.equal(Number(read(p).match(/<input\b[^>]*\bid="limit"[^>]*\bvalue="([^"]+)"/)[1]),.025);
}
console.log('Optimized geometry and four factory defaults verified');

 // Independent hand calculations: constant-width rails at 20 C, no calibration.
 const ma={...pa,p:100,m:100,T:20,thermal:false,margin:0,tolerance:0,limit:.025};
 const mr=preflight(ma);
 const handK=2*1.724e-8*.3048/(100*.0000254*35e-6);
 near(mr.k,handK);
 near(mr.drop,handK*(ma.watts/ma.V)*(ma.length*ma.boards)**2/2);
 near(mr.maxLength,2*ma.limit/(handK*(ma.watts/ma.V)));
 near(preflight({...ma,feed:'dual'}).maxLength,4*mr.maxLength);
 near(preflight({...ma,feed:'center',basis:'path'}).maxLength,2*mr.maxLength);
 const total=preflight({...ma,limitMode:'total',limit:.2});
 near(total.maxLength,Math.sqrt(2*.2/(handK*(ma.watts/ma.V))));
 assert.equal(preflight({...ma,boardWidth:250,reserved:100}).maxBoards,0);
 assert.equal(preflight({...ma,watts:0}).maxBoards,Infinity);
 assert.equal(preflight({...ma,feed:'independent',limit:10}).maxBoards,Infinity);
 assert.equal(preflight({...ma,feed:'independent',limit:.0001}).maxBoards,0);
 const mt=preflight({...ma,limit:100,thermal:true,rise:.1});
 near(mt.maxLength,Math.min(Math.sqrt(2*ma.V/(handK*(ma.watts/ma.V))),mt.tp.current/(ma.watts/ma.V),200/(handK*(ma.watts/ma.V))));
 const edge=preflight({...ma,limit:handK*(ma.watts/ma.V)*ma.length/2});
 assert.equal(edge.maxBoards,1);
 assert(preflight({...ma,boards:mr.maxBoards||1}).maxBoards===mr.maxBoards);
 console.log('13 independent sizing and chain-limit checks passed');
