export function bindControlSettings(input,document=globalThis.document,storage=globalThis.localStorage){
 const defaults={size:156,left:24,bottom:84,sensitivity:6};let values={...defaults};
 try{const saved=JSON.parse(storage?.getItem('chase-controls-v1')||'{}');for(const key of Object.keys(values))if(Number.isFinite(saved[key]))values[key]=saved[key];}catch{}
 const limits={size:[128,190],left:[12,96],bottom:[48,156],sensitivity:[3,10]};
 function apply(){for(const key of Object.keys(values)){values[key]=Math.max(limits[key][0],Math.min(limits[key][1],values[key]));const slider=document.getElementById('control-'+key);slider.value=values[key];document.getElementById('value-'+key).textContent=values[key]+(key==='sensitivity'?'':'px');}
  const style=document.documentElement.style;style.setProperty('--joy-size',values.size+'px');style.setProperty('--joy-left',values.left+'px');style.setProperty('--joy-bottom',values.bottom+'px');input.state.sensitivity=values.sensitivity/1000;input.clear();
  try{storage?.setItem('chase-controls-v1',JSON.stringify(values));}catch{}
 }
 for(const key of Object.keys(values))document.getElementById('control-'+key).oninput=e=>{values[key]=Number(e.target.value);apply();};
 document.getElementById('controls-reset').onclick=()=>{values={...defaults};apply();};
 apply();
}
