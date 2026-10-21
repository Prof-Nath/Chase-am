import json,struct,io,copy,hashlib,sys
from pathlib import Path
import numpy as np
from PIL import Image
P=Path(sys.argv[1]);D=Path(__file__).resolve().parents[2]/'assets/characters/grab3d';D.mkdir(parents=True,exist_ok=True)
b=(P/'man-rigged.glb').read_bytes();jlen=struct.unpack_from('<I',b,12)[0];G=json.loads(b[20:20+jlen]);B=b[28+jlen:]
for kind,size in [('hero',1024),('crowd',512)]:
 g=copy.deepcopy(G);blob=bytearray();views=[]
 def put(raw):
  while len(blob)%4:blob.append(0)
  views.append({'buffer':0,'byteOffset':len(blob),'byteLength':len(raw)});blob.extend(raw);return len(views)-1
 def arr(i):
  a=G['accessors'][i];v=G['bufferViews'][a['bufferView']];n={'VEC3':3,'VEC2':2,'VEC4':4,'SCALAR':1,'MAT4':16}[a['type']];dtype=np.dtype({5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']]);return np.ndarray((a['count'],n),dtype=dtype,buffer=B,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',n*dtype.itemsize),dtype.itemsize)).copy()

 ids=np.frombuffer((P/(kind+'-indices.bin')).read_bytes(),dtype='<u4');used,remap=np.unique(ids,return_inverse=True)
 prim=g['meshes'][0]['primitives'][0];attributes=set(prim['attributes'].values())
 for i,a in enumerate(g['accessors']):
  data=arr(i)
  if i in attributes:data=data[used]
  if i==prim['indices']:data=remap.astype('<u4').reshape(-1,1);a['componentType']=5125
  a['count']=len(data);a['byteOffset']=0;a['bufferView']=put(data.tobytes())
  if 'min' in a:a['min']=data.min(axis=0).tolist();a['max']=data.max(axis=0).tolist()
 for im in g['images']:
  v=G['bufferViews'][im['bufferView']];pic=Image.open(io.BytesIO(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]));pic.thumbnail((size,size),Image.Resampling.LANCZOS);f=io.BytesIO();pic.save(f,format='JPEG',quality=90);im['bufferView']=put(f.getvalue())
 # Separate textured garment surfaces so disguise colours do not tint skin/hair.
 positions=arr(prim['attributes']['POSITION'])[used];tri=remap.reshape(-1,3);centers=positions[tri].mean(axis=1);groups={name:[] for name in ['skin','shirt','pants','shoes']}
 for t,(x,y,z) in zip(tri,centers):
  role='skin' if y>1.48 or (abs(x)>.43 and y<1.2) else 'shirt' if y>.82 else 'pants' if y>.14 else 'shoes';groups[role].extend(t)
 materials=[];primitives=[]
 for name,indices in groups.items():
  if not indices:continue
  material=copy.deepcopy(G['materials'][0]);material['name']=name;material['pbrMetallicRoughness']['metallicFactor']=0;material['pbrMetallicRoughness']['roughnessFactor']=.9;materials.append(material)
  local,localids=np.unique(indices,return_inverse=True);q=copy.deepcopy(prim)
  for key,ai in prim['attributes'].items():
   values=arr(ai)[used][local];a=copy.deepcopy(g['accessors'][ai]);a['count']=len(local);a['bufferView']=put(values.tobytes());a['byteOffset']=0
   if 'min' in a:a['min']=values.min(axis=0).tolist();a['max']=values.max(axis=0).tolist()
   g['accessors'].append(a);q['attributes'][key]=len(g['accessors'])-1
  a={'type':'SCALAR','componentType':5125,'count':len(indices),'bufferView':put(localids.astype('<u4').tobytes())};g['accessors'].append(a);q['indices']=len(g['accessors'])-1;q['material']=len(materials)-1;primitives.append(q)
 g['materials']=materials;g['meshes']=[{'name':'Clothed '+m['name'],'primitives':[q]} for m,q in zip(materials,primitives)]
 g['nodes'][54]['name']=g['meshes'][0]['name']
 for mi in range(1,len(primitives)):
  g['nodes'].append({'name':g['meshes'][mi]['name'],'mesh':mi,'skin':0});g['nodes'][55]['children'].append(len(g['nodes'])-1)
 g['bufferViews']=views;g['buffers']=[{'byteLength':len(blob)}];g['asset']['generator']='CHASE AM visual candidate 1; Grab3D CC0; meshoptimizer reduction';g['extras']={'license':'CC0-1.0','source':'https://grab3d.com/models/characters/man/','sourceSHA256':hashlib.sha256(b).hexdigest(),'triangles':len(ids)//3,'textureSize':size,'visualAcceptance':False}
 # Drop now-unreferenced input streams; never carry redundant full-resolution buffers.
 active=set()
 for mesh in g['meshes']:
  for q in mesh['primitives']:active.update(q['attributes'].values());active.add(q['indices'])
 for skin in g['skins']:active.add(skin['inverseBindMatrices'])
 for anim in g['animations']:
  for sampler in anim['samplers']:active.add(sampler['input']);active.add(sampler['output'])
 order=sorted(active);mapping={old:new for new,old in enumerate(order)};g['accessors']=[g['accessors'][i] for i in order]
 for mesh in g['meshes']:
  for q in mesh['primitives']:q['attributes']={k:mapping[v] for k,v in q['attributes'].items()};q['indices']=mapping[q['indices']]
 for skin in g['skins']:skin['inverseBindMatrices']=mapping[skin['inverseBindMatrices']]
 for anim in g['animations']:
  for sampler in anim['samplers']:sampler['input']=mapping[sampler['input']];sampler['output']=mapping[sampler['output']]
 oldblob=bytes(blob);blob=bytearray();oldviews=views;views=[];viewmap={}
 for entry in g['accessors']+g['images']:
  old=entry['bufferView']
  if old not in viewmap:
   v=oldviews[old];viewmap[old]=put(oldblob[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])
  entry['bufferView']=viewmap[old]
 g['bufferViews']=views;g['buffers']=[{'byteLength':len(blob)}]
 j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4);blob+=b'\0'*(-len(blob)%4);out=struct.pack('<III',0x46546c67,2,28+len(j)+len(blob))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(blob),0x004e4942)+blob;(D/(kind+'.glb')).write_bytes(out);print(kind,len(out),len(ids)//3,len(used))
for name in ['LICENSE.txt','manifest.json']:
 if (P/name).exists():(D/name).write_bytes((P/name).read_bytes())
