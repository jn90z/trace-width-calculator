(function(root){'use strict';
function thermal({current,width,oz,rise,layer}){const k=layer==='internal'?.024:.048,A=width*oz*1.378;return {width:Math.pow(current/(k*Math.pow(rise,.44)),1/.725)/(oz*1.378),current:k*Math.pow(rise,.44)*Math.pow(A,.725),rise:Math.pow(current/(k*Math.pow(A,.725)),1/.44),area:A*.0254*.0254};}
root.PcbThermal=thermal;if(typeof module!=='undefined')module.exports=thermal;
})(globalThis);