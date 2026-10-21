"""Reproducible CC0 hero derivative. Optional tooling: Python 3 + Pillow.
Runtime builds use the committed GLB and do not require Python or downloads.
"""
from pathlib import Path
import json,struct,copy,io,math
from PIL import Image
P=Path(__file__).resolve().parents[1]/'assets/characters/quaternius'
G=json.loads((P/'Superhero_Male_FullBody.gltf').read_text());B=(P/'Superhero_Male_FullBody.bin').read_bytes()
raw=(P/'UAL1_Standard.glb').read_bytes();ln=struct.unpack_from('<I',raw,12)[0];A=json.loads(raw[20:20+ln]);AB=raw[28+ln:]
out=copy.deepcopy(G);out['buffers']=[{'byteLength':0}];out['bufferViews']=[];out['accessors']=[];out['images']=[];out['textures']=[];out['samplers']=[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}];blob=bytearray()
def data(g,b,idx):
 a=g['accessors'][idx];v=g['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];fmt={5126:'f',5123:'H',5125:'I',5121:'B'}[a['componentType']];size=struct.calcsize(fmt)*n;stride=v.get('byteStride',size);start=v.get('byteOffset',0)+a.get('byteOffset',0)
 return [struct.unpack_from('<'+fmt*n,b,start+i*stride) for i in range(a['count'])]
def view(d):
 while len(blob)%4:blob.append(0)
 i=len(out['bufferViews']);out['bufferViews'].append({'buffer':0,'byteOffset':len(blob),'byteLength':len(d)});blob.extend(d);return i
def accessor(values,typ='VEC3',ct=5126):
 fmt={5126:'f',5123:'H',5125:'I',5121:'B'}[ct];flat=[v for row in values for v in row];a={'bufferView':view(struct.pack('<'+fmt*len(flat),*flat)),'componentType':ct,'count':len(values),'type':typ}
 if typ in ['VEC3','SCALAR']:a.update(min=[min(row[j] for row in values) for j in range(len(values[0]))],max=[max(row[j] for row in values) for j in range(len(values[0]))])
 out['accessors'].append(a);return len(out['accessors'])-1
def copied(g,b,i):return accessor(data(g,b,i),g['accessors'][i]['type'],g['accessors'][i]['componentType'])
def texture(name,size):
 im=Image.open(P/name);im.thumbnail((size,size),Image.Resampling.LANCZOS);f=io.BytesIO();im.save(f,format='PNG',optimize=True);out['images'].append({'bufferView':view(f.getvalue()),'mimeType':'image/png'});out['textures'].append({'sampler':0,'source':len(out['images'])-1});return len(out['textures'])-1
hair=texture('T_Hair_1_BaseColor.png',256);eye=texture('T_Eye_Brown.png',128);skin=texture('T_Superhero_Male_Dark.png',512)
out['materials']=[{'name':name,'doubleSided':False,'pbrMetallicRoughness':{'baseColorTexture':{'index':idx},'metallicFactor':0,'roughnessFactor':rough}} for name,idx,rough in [('hair',hair,.85),('eyes',eye,.35),('skin',skin,.85)]]
for name,color in [('shirt',[.20,.43,.66,1]),('pants',[.08,.12,.17,1]),('shoes',[.65,.63,.55,1]),('trim',[.89,.76,.60,1])]:out['materials'].append({'name':name,'doubleSided':False,'pbrMetallicRoughness':{'baseColorFactor':color,'metallicFactor':0,'roughnessFactor':.9}})
# Split existing skinned topology into clothing surfaces, preserving weights/UVs.
# This is a fitted sports outfit prototype, not a commissioned clothing mesh.
for mi,m in enumerate(out['meshes']):
 q=G['meshes'][mi]['primitives'][0];attrs={k:data(G,B,i) for k,i in q['attributes'].items() if k in ['POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0']};ids=[x[0] for x in data(G,B,q['indices'])];groups={}
 for i in range(0,len(ids),3):
  tri=ids[i:i+3];xyz=[sum(attrs['POSITION'][j][k] for j in tri)/3 for k in range(3)];x,y,z=xyz;role=q['material']
  if mi==2:
   if y<.14:role=5
   elif y<1.02:role=4
   elif y<1.48 and abs(x)<.48:role=3
   elif 1.48<=y<1.525 and abs(x)<.20:role=6
  groups.setdefault(role,[]).extend(tri)
 m['primitives']=[]
 for role,indices in groups.items():
  remap={old:i for i,old in enumerate(dict.fromkeys(indices))};newattrs={}
  for k,values in attrs.items():
   selected=[list(values[old]) for old in remap]
   if k=='POSITION' and role in [3,4,5]:
    for v,old in zip(selected,remap):
     n=attrs['NORMAL'][old];offset=.012 if role==3 else .006
     for j in range(3):v[j]+=n[j]*offset
   newattrs[k]=accessor(selected,G['accessors'][q['attributes'][k]]['type'],G['accessors'][q['attributes'][k]]['componentType'])
  m['primitives'].append({'attributes':newattrs,'indices':accessor([(remap[v],) for v in indices],'SCALAR',5123),'material':role})
# Give clothing meshes stable names for material adapters and cheap sole sampling.
body_primitives=out['meshes'][2]['primitives'];roles={2:'skin',3:'shirt',4:'pants',5:'shoes',6:'trim'}
for j,q in enumerate(body_primitives):
 name='Runner '+roles[q['material']]
 if j==0:out['meshes'][2]={'name':name,'primitives':[q]};out['nodes'][67]['name']=name
 else:
  out['meshes'].append({'name':name,'primitives':[q]});out['nodes'].append({'name':name,'mesh':len(out['meshes'])-1,'skin':0});out['scenes'][0]['nodes'].append(len(out['nodes'])-1)
for s in out['skins']:s['inverseBindMatrices']=copied(G,B,s['inverseBindMatrices'])
# Hair uses the same skin: every vertex is rigidly weighted to Head.
H=json.loads((P/'Hair_Buzzed.gltf').read_text());HB=(P/'Hair_Buzzed.bin').read_bytes();hq=H['meshes'][0]['primitives'][0];ha={k:copied(H,HB,i) for k,i in hq['attributes'].items() if k in ['POSITION','NORMAL','TEXCOORD_0']};count=H['accessors'][hq['attributes']['POSITION']]['count'];head=out['skins'][0]['joints'].index(next(i for i,n in enumerate(G['nodes']) if n['name']=='Head'));ha['JOINTS_0']=accessor([(head,0,0,0)]*count,'VEC4',5123);ha['WEIGHTS_0']=accessor([(1.,0.,0.,0.)]*count,'VEC4');out['meshes'].append({'name':'Buzzed hair','primitives':[{'attributes':ha,'indices':copied(H,HB,hq['indices']),'material':0}]});out['nodes'].append({'name':'Buzzed hair','mesh':len(out['meshes'])-1,'skin':0});out['scenes'][0]['nodes'].append(len(out['nodes'])-1)
# Original diamond sewn to the shirt back, weighted to the upper spine.
spine=out['skins'][0]['joints'].index(next(i for i,n in enumerate(G['nodes']) if n['name']=='spine_03'))
ba={'POSITION':accessor([(0,1.43,-.174),(-.075,1.35,-.174),(0,1.27,-.174),(.075,1.35,-.174)]),'NORMAL':accessor([(0,0,-1)]*4),'JOINTS_0':accessor([(spine,0,0,0)]*4,'VEC4',5123),'WEIGHTS_0':accessor([(1.,0.,0.,0.)]*4,'VEC4')}
out['meshes'].append({'name':'Runner diamond','primitives':[{'attributes':ba,'indices':accessor([(0,),(2,),(1,),(0,),(3,),(2,)],'SCALAR',5123),'material':6}]});out['nodes'].append({'name':'Runner diamond','mesh':len(out['meshes'])-1,'skin':0});out['scenes'][0]['nodes'].append(len(out['nodes'])-1)
def mul(a,b):
 x,y,z,w=a;X,Y,Z,W=b;return [w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z]
names={n['name']:i for i,n in enumerate(G['nodes'])};out['animations']=[]
for src in A['animations']:
 if src['name'] not in ['Idle_Loop','Walk_Loop','Jog_Fwd_Loop','Sprint_Loop','Interact']:continue
 dst={'name':src['name'],'samplers':[],'channels':[]}
 for c in src['channels']:
  sn=A['nodes'][c['target']['node']];name=sn['name'];path=c['target']['path']
  if name not in names or (path!='rotation' and not(name=='pelvis' and path=='translation')):continue
  tn=G['nodes'][names[name]];sampler=src['samplers'][c['sampler']];values=data(A,AB,sampler['output'])
  if path=='rotation':
   q=sn.get('rotation',[0,0,0,1]);inv=[-q[0],-q[1],-q[2],q[3]];delta=mul(tn.get('rotation',[0,0,0,1]),inv);values=[mul(delta,v) for v in values];typ='VEC4'
  else:
   base=tn.get('translation',[0,0,0]);sb=sn.get('translation',[0,0,0]);values=[[base[j]+v[j]-sb[j] for j in range(3)] for v in values];typ='VEC3'
  dst['channels'].append({'sampler':len(dst['samplers']),'target':{'node':names[name],'path':path}});dst['samplers'].append({'input':copied(A,AB,sampler['input']),'output':accessor(values,typ),'interpolation':'LINEAR'})
 floor_file=P/'grounding.json'
 if floor_file.exists():
  samples=json.loads(floor_file.read_text()).get(src['name'])
  if samples:
   dst['channels'].append({'sampler':len(dst['samplers']),'target':{'node':names['root'],'path':'translation'}})
   dst['samplers'].append({'input':accessor([(v[0],) for v in samples],'SCALAR'),'output':accessor([(0,v[1],0) for v in samples]),'interpolation':'LINEAR'})
 out['animations'].append(dst)
out['asset']={'version':'2.0','generator':'CHASE AM 0.9.1 CC0 derivative pipeline; Quaternius base + UAL1'};out.pop('extensionsUsed',None);out['buffers'][0]['byteLength']=len(blob)
j=json.dumps(out,separators=(',',':')).encode();j+=b' '*(-len(j)%4);blob+=b'\0'*(-len(blob)%4);glb=struct.pack('<III',0x46546c67,2,28+len(j)+len(blob))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(blob),0x004e4942)+blob
(P/'chase-runner.glb').write_bytes(glb);print('Hero GLB bytes',len(glb),'clips',[a['name'] for a in out['animations']])
