from pathlib import Path
import numpy as np, wave, json, hashlib
sr=22050; root=Path(__file__).resolve().parents[1]/'assets'/'audio';root.mkdir(parents=True,exist_ok=True)
# Original 16-bar composition, A minor, 4/4. Same motif, two arrangements.
chords=[(45,[57,60,64]),(41,[53,57,60]),(48,[55,60,64]),(43,[55,59,62]),(50,[57,62,65]),(41,[53,57,60]),(40,[56,59,64]),(45,[57,60,64])]*2
motif=[[76,0,79,81,0,79,76,74],[72,0,76,77,0,76,72,69],[76,0,79,84,0,81,79,76],[74,0,71,74,0,76,74,71],[77,0,81,79,0,77,76,74],[72,0,77,76,0,72,69,72],[71,0,76,80,0,79,76,71],[69,0,72,76,0,74,72,69]]
def hz(n):return 440*2**((n-69)/12)
receipts=[]
for name,bpm in [('explore',94),('chase',126)]:
 beat=60/bpm; length=16*4*beat; out=np.zeros((int(length*sr),2),np.float64);rng=np.random.default_rng(22062026);energetic=name=='chase'
 def add(at,signal,amp,pan=0):
  start=int(at*sr); a=signal*amp; pan=np.clip(pan,-1,1); l=np.sqrt((1-pan)/2);r=np.sqrt((1+pan)/2)
  # Wrap tails into loop start, preserving the final chord's decay at the seam.
  indices=(start+np.arange(len(a)))%len(out);np.add.at(out[:,0],indices,a*l);np.add.at(out[:,1],indices,a*r)
 def note(n,d,kind):
  t=np.arange(int(d*sr))/sr;f=hz(n)
  if kind=='pluck': sig=(np.sin(2*np.pi*f*t)+.32*np.sin(2*np.pi*f*2*t)+.13*np.sin(2*np.pi*f*3*t))*np.exp(-t*5/max(.2,d))
  elif kind=='bass':sig=(np.sin(2*np.pi*f*t)+.16*np.sin(2*np.pi*f*2*t))*np.exp(-t*2.2/max(.2,d))
  else:sig=sum(np.sin(2*np.pi*f*(1+detune)*t) for detune in [-.002,0,.002])/3;sig*=np.minimum(1,t/.12)*np.minimum(1,(d-t)/.22)
  return sig*np.minimum(1,t/.008)*np.minimum(1,(d-t)/.03)
 for bar,(bass,notes) in enumerate(chords):
  base=bar*4*beat
  for i,n in enumerate(notes):add(base,note(n,4*beat+.22,'pad'),.055 if energetic else .075,(i-1)*.55)
  for pos,offset in ([(0,0),(1.5,0),(2.5,7),(3.25,12)] if energetic else [(0,0),(2.5,7)]):add(base+pos*beat,note(bass+offset,beat*.7,'bass'),.27 if energetic else .19,-.06)
  for i,n in enumerate(motif[bar%8]):
   if n:add(base+i*.5*beat,note(n,beat*.9,'pluck'),.19 if energetic else .13,.25*np.sin(i))
  # Syncopated highlife-style offbeat chord voicings.
  for pos in ([.75,1.75,2.75,3.5] if energetic else [1.5,3.5]):
   for i,n in enumerate(notes):add(base+pos*beat,note(n+12,beat*.38,'pluck'),.047,(i-1)*.6)
  for pos in ([0,1.75,2.5] if energetic else [0,2]):
   t=np.arange(int(sr*.20))/sr;sig=np.sin(2*np.pi*(44*t+1.0*(1-np.exp(-45*t))))*np.exp(-t*22);add(base+pos*beat,sig,.28 if energetic else .14)
  for pos in [1,3]:
   t=np.arange(int(sr*.1))/sr;noise=rng.normal(0,1,len(t));sig=(.4*noise+.6*np.sin(2*np.pi*190*t))*np.exp(-t*45);add(base+pos*beat,sig,.10 if energetic else .045,.25)
  for i in range(16 if energetic else 8):
   t=np.arange(int(sr*.045))/sr;noise=rng.normal(0,1,len(t));sig=np.diff(noise,prepend=0)*np.exp(-t*90);add(base+i*(.25 if energetic else .5)*beat,sig,.028 if i%2 else .045,.65 if i%2 else -.65)
  for pos,n in [(1.25,67),(2.75,69),(3.75,64)]:
   t=np.arange(int(sr*.13))/sr;f=hz(n);sig=np.sin(2*np.pi*(f*t+.6*(1-np.exp(-t*25))))*np.exp(-t*30);add(base+pos*beat,sig,.09 if energetic else .045,-.5)
 out=np.tanh(out*1.3);peak=np.max(np.abs(out));out*=.86/max(.86,peak)
 pcm=np.round(out*32767).astype('<i2');p=root/f'unity-{name}.wav'
 with wave.open(str(p),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes(pcm.tobytes())
 receipts.append(dict(file=p.name,bpm=bpm,bars=16,key='A minor',seconds=length,peak=float(np.max(np.abs(out))),rms=float(np.sqrt(np.mean(out*out))),sha256=hashlib.sha256(p.read_bytes()).hexdigest()))
(root/'COMPOSITION.json').write_text(json.dumps({'title':'Unity Run','composer':'THE BLUES / CHASE AM! project','provenance':'Original project-authored melody, chord voicings, bass and synthesized percussion. No downloaded recordings or samples.','copyright':'Original project composition; included for CHASE AM! use.','tracks':receipts},indent=2))
print(json.dumps(receipts,indent=2))
