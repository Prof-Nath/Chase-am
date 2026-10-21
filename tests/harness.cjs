const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
module.exports=function harness(seed=42,source){
 const nodes={},events={};let cachedDraws=0;let raf,now=0,api;
 class Element{
  constructor(id){this.id=id;this.hidden=false;this.style={};this.dataset={role:id==='runner-role'?'runner':'chaser'};this.className='';this.disabled=false;this.textContent='';this.listeners={};const values=new Set();this.classList={add:x=>values.add(x),remove:x=>values.delete(x),contains:x=>values.has(x),toggle:(x,v)=>{if(v??!values.has(x))values.add(x);else values.delete(x)}};}
  addEventListener(n,fn){(this.listeners[n]??=[]).push(fn)}
  setAttribute(name,value){(this.attributes??={})[name]=value}
  setPointerCapture(){}
  getBoundingClientRect(){return {left:10,top:80,width:124,height:124}}
  fire(n,e={}){for(const fn of this.listeners[n]||[])fn({preventDefault(){},...e})}
 }
 const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)});
 nodes.game=new Element('game');nodes.game.getContext=()=>ctx;
 const document={createElement:tag=>{if(tag!=='canvas')throw Error('Unsupported test element');return {getContext:()=>new Proxy({}, {get:(_,key)=>key==='fillRect'?()=>cachedDraws++:()=>{},set:()=>true})}},hidden:false,getElementById:id=>nodes[id]??(nodes[id]=new Element(id)),querySelectorAll:()=>[nodes['runner-role'],nodes['chaser-role']],addEventListener:(n,f)=>{events['document:'+n]=f}};
 const window={innerWidth:1100,innerHeight:750,addEventListener:(n,f)=>events[n]=f};
 const math=Object.create(Math);math.random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const sandbox={document,window,devicePixelRatio:1,performance:{now:()=>now},requestAnimationFrame:cb=>raf=cb,Math:math,console,__CHASE_TEST__:a=>api=a};
 vm.createContext(sandbox);vm.runInContext(source??fs.readFileSync(path.resolve(__dirname,'../game.js'),'utf8'),sandbox);
 return {api,nodes,events,document,window,frames(n){for(let i=0;i<n;i++){now+=1000/60;raf(now)}},step(seconds){for(let i=0;i<seconds*60;i++)api.update(1/60)}};
};
