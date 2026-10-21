import fs from 'node:fs';
import {MeshoptSimplifier as S} from 'meshoptimizer';
await S.ready;
const sourceDir=process.argv[2];if(!sourceDir)throw Error('Usage: node simplify.mjs <source-directory>');
const b=fs.readFileSync(sourceDir+'/man-rigged.glb'),jl=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+jl)),bin=b.subarray(28+jl),p=g.meshes[0].primitives[0];
function arr(i){const a=g.accessors[i],v=g.bufferViews[a.bufferView],n={VEC3:3,VEC2:2,VEC4:4,SCALAR:1}[a.type],T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType],width=n*T.BYTES_PER_ELEMENT,start=(v.byteOffset||0)+(a.byteOffset||0),out=new T(a.count*n);for(let row=0;row<a.count;row++){const copy=Buffer.from(bin.subarray(start+row*(v.byteStride||width),start+row*(v.byteStride||width)+width));out.set(new T(copy.buffer,copy.byteOffset,n),row*n);}return out;}

const pos=arr(p.attributes.POSITION),uv=arr(p.attributes.TEXCOORD_0),normal=arr(p.attributes.NORMAL),ids=new Uint32Array(arr(p.indices)),attr=new Float32Array(pos.length/3*5);
for(let i=0;i<pos.length/3;i++)attr.set([...normal.subarray(i*3,i*3+3),...uv.subarray(i*2,i*2+2)],i*5);
for(const [name,target] of [['hero',22000],['crowd',8000]]){const [ind,error]=S.simplifyWithAttributes(ids,pos,3,attr,5,[.4,.4,.4,2,2],null,target*3,name==='hero'?.03:.08,name==='hero'?[]:['Permissive']);fs.writeFileSync(sourceDir+'/'+name+'-indices.bin',Buffer.from(ind.buffer));console.log({name,triangles:ind.length/3,error});}
