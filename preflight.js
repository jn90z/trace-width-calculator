(function(root){'use strict';
function preflight(a){
 for(const key of ['length','boards','boardWidth','V','p','m','oz','limit'])if(!Number.isFinite(a[key])||a[key]<=0)throw Error('Invalid '+key);
 if(!Number.isInteger(a.boards)||!Number.isFinite(a.watts)||a.watts<0||!Number.isFinite(a.tolerance)||a.tolerance<0||a.tolerance>=100||!Number.isFinite(a.margin)||a.margin<0||!Number.isFinite(a.reserved)||a.reserved<0||a.reserved>=a.boardWidth||!Number.isFinite(a.fabMin)||a.fabMin<0||!Number.isFinite(a.T)||a.T< -50||a.T>200)throw Error('Invalid design parameters');
 if(a.thermal&&(!Number.isFinite(a.rise)||a.rise<=0))throw Error('Invalid temperature rise');
 const L=a.length*a.boards,q=a.watts/a.V,span=a.feed==='independent'?a.length:a.feed==='single'?L:L/2,peak=q*span,norm=a.feed==='independent'||a.basis==='path'?span:L;
 const rho=1.724e-8,tf=t=>1+.00393*(t-20),base=rho*.3048/(.0000254*35e-6),nom=(p,m,oz,T)=>base*tf(T)*(1/p+1/m)/oz;
 let factor=1,eff=null;
 if(a.cal){const c=a.cal;if(c.rows){const ratios=c.rows.map(([i,d])=>d/i);eff=c.method==='max'?Math.max(...ratios):c.method==='fit'?c.rows.reduce((s,[i,d])=>s+i*d,0)/c.rows.reduce((s,[i])=>s+i*i,0):ratios.reduce((s,x)=>s+x,0)/ratios.length; }else eff=c.effective;
 const refSpan=c.feed==='independent'?c.length:c.feed==='single'?c.length*c.boards:c.length*c.boards/2;
 const physicalK=c.kind==='loop'?eff/(c.length*c.boards):eff*(c.kind==='end'?1:2)*(c.length*c.boards/refSpan)/refSpan;
 factor=physicalK/nom(c.p,c.m,c.oz,c.T);
 }
 const oz=a.oz*(1-a.tolerance/100),k=nom(a.p,a.m,oz,a.T)*factor;
 const limit=a.limitMode==='total'?a.limit:a.limitMode==='percent'?a.V*a.limit/100:a.limitMode==='meter'?a.limit*norm*.3048:a.limit*norm;
 const drop=k*q*span*span/2,loss=k*q*q*span*span*L/3;
 const target=Math.min(limit,a.V*(1-1e-9));
 const scale=drop/target,margin=1+a.margin/100;
 const minP=a.p*scale,minM=a.m*scale,recP=minP*margin,recM=minM*margin;
 const th=(width)=>root.PcbThermal({current:peak,width,oz,rise:a.rise,layer:a.layer});
 const tp=th(a.p),tm=th(a.m),reqP=Math.max(minP,a.thermal?tp.width:0,a.fabMin),reqM=Math.max(minM,a.thermal?tm.width:0,a.fabMin);
 const common=Math.max(scale,a.thermal?tp.width/a.p:0,a.thermal?tm.width/a.m:0,a.fabMin/a.p,a.fabMin/a.m);
 // With identical copper thickness and thermal constraints, equal rail widths minimize total occupied width.
 const floor=Math.max(a.thermal?tp.width:0,a.fabMin);
 const equalWidth=Math.max(floor,2*base*tf(a.T)*factor/oz*q*span*span/2/target);
 const minWidthP=a.optimize?equalWidth:a.p*common,minWidthM=a.optimize?equalWidth:a.m*common;
 const finalP=minWidthP*margin,finalM=minWidthM*margin,available=a.boardWidth-a.reserved;
 const checks=[{name:'Voltage drop',pass:drop<=limit&&drop<a.V},{name:'Copper width fits reserved layout',pass:a.p+a.m<=available},{name:'Fabricator minimum',pass:Math.min(a.p,a.m)>=a.fabMin}];if(a.thermal)checks.push({name:'IPC-2221 thermal estimate',pass:peak<=Math.min(tp.current,tm.current)});
 return {minWidthP,minWidthM,equalWidth,L,peak,total:q*L,norm,k,drop,loss,limit,scale,minP,minM,recP,recM,finalP,finalM,available,fit:finalP+finalM<=available,checks,pass:checks.every(x=>x.pass),factor,eff,tp,tm,oz,common,remaining:available-a.p-a.m};
}
root.PcbPreflight=preflight;if(typeof module!=='undefined')module.exports=preflight;
})(globalThis);