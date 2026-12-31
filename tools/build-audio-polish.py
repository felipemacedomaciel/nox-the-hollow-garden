"""Original second movements and combat effects for Nox; offline procedural sound design.
No external recordings, borrowed melodies, or paid services. Python standard library only.
The original Ogg tracks stay intact. Alternates are loaded on demand."""
from array import array
from pathlib import Path
import math, random, wave, hashlib, json
SR=22050; TAU=math.tau
ROOT=Path(__file__).resolve().parents[1]/"assets"/"audio"
RNG=random.Random(17039)
hz=lambda n:440*2**((n-69)/12)
def clip(x):return math.tanh(x)
def wav(path,samples,channels=1):
 pcm=array("h",(round(max(-1,min(1,v))*32760) for v in samples))
 with wave.open(str(path),"wb") as f:
  f.setnchannels(channels);f.setsampwidth(2);f.setframerate(SR);f.writeframes(pcm.tobytes())
 peak=max(abs(x) for x in pcm)/32760
 rms=math.sqrt(sum((x/32760)**2 for x in pcm)/len(pcm))
 print(path.name,round(len(pcm)/SR/channels,2),round(rms,4),round(peak,4),flush=True)
 return {"duration":round(len(pcm)/SR/channels,3),"rms":round(rms,5),"peak":round(peak,5),"sha256":hashlib.sha256(path.read_bytes()).hexdigest()}
# Authored timbres: damped strings, felt hammer, resonant bells, breathy organ and skin drum.
# Cached note bodies; envelopes are attack/release continuous and each note begins phase-zero.
CACHE={}
def voice(kind,midi,duration):
 key=(kind,midi,round(duration*SR))
 if key in CACHE:return CACHE[key]
 n=key[2];d=n/SR;f=hz(midi);arr=array("f")
 seed=int(midi*3529+n*13+sum(map(ord,kind)));rng=random.Random(seed);lp=0;phase=0
 for i in range(n):
  t=i/SR;u=t/d;phi=TAU*f*t
  noise=rng.uniform(-1,1);lp+=.12*(noise-lp)
  if kind=="felt":
   e=min(1,t/.007)*math.exp(-t*(2.25+f/4200))*min(1,(d-t)/.15)
   tone=.73*math.sin(phi)+.22*math.sin(phi*2.004)*math.exp(-t*1.8)+.13*math.sin(phi*3.011)*math.exp(-t*3.0)+.055*math.sin(phi*4.027)*math.exp(-t*7)+.025*lp*math.exp(-t*30)
  elif kind=="harp":
   e=min(1,t/.009)*math.exp(-t*3.4)*min(1,(d-t)/.12)
   tone=.64*math.sin(phi)+.22*math.sin(phi*2.002)*math.exp(-t*2.0)+.14*math.sin(phi*3.001)*math.exp(-t*2.9)+.07*math.sin(phi*5.014)*math.exp(-t*6)
  elif kind=="water":
   e=min(1,t/.011)*math.exp(-t*2.8)*min(1,(d-t)/.16)
   tone=.65*math.sin(phi)+.24*math.sin(phi*2.761)*math.exp(-t*3)+.12*math.sin(phi*4.097)*math.exp(-t*7)+.045*math.sin(phi*.503)
  elif kind=="glass":
   e=min(1,t/.005)*math.exp(-t*2.5)*min(1,(d-t)/.25)
   tone=.58*math.sin(phi)+.26*math.sin(phi*2.386)*math.exp(-t*3.5)+.13*math.sin(phi*3.805)*math.exp(-t*5)+.06*math.sin(phi*5.29)*math.exp(-t*9)
  elif kind=="string":
   e=min(1,t/.22)*min(1,(d-t)/.26)
   vibr=.075*math.sin(TAU*4.1*t)+.027*math.sin(TAU*.71*t)
   tone=(.66*math.sin(phi+vibr)+.20*math.sin(2.002*phi+2*vibr)+.095*math.sin(3.001*phi+3*vibr)+.039*math.sin(4.006*phi))* (.91+.09*math.sin(TAU*1.4*t))
  elif kind=="organ":
   e=min(1,t/.16)*min(1,(d-t)/.18)
   tone=(.53*math.sin(phi)+.17*math.sin(phi*.5)+.15*math.sin(phi*2)+.09*math.sin(phi*3.002)+.055*math.sin(phi*4.005))*(.96+.04*math.sin(TAU*1.7*t))
  elif kind=="bass":
   e=min(1,t/.016)*math.exp(-t*2.4)*min(1,(d-t)/.12)
   tone=.8*math.sin(phi)+.18*math.sin(2.001*phi)+.10*math.sin(3*phi)*math.exp(-t*3)
  elif kind=="drum":
   e=min(1,t/.006)*math.exp(-t*6.3)*min(1,(d-t)/.07)
   phase+=TAU*(f*.52+65*math.exp(-t*23))/SR
   tone=.68*math.sin(phase)+.25*lp+.095*(noise-lp)*math.exp(-t*19)
  elif kind=="rim":
   e=min(1,t/.0025)*math.exp(-t*18)*min(1,(d-t)/.025)
   tone=.45*math.sin(phi)+.23*math.sin(2.71*phi)+.34*(noise-lp)
  else:
   e=min(1,t/.07)*min(1,(d-t)/.12)
   tone=.66*math.sin(phi)+.18*math.sin(phi*2)+.18*lp
  arr.append(tone*e)
 CACHE[key]=arr
 return arr

MIN=(0,3,7); MAJ=(0,4,7); SUS=(0,5,7); DIM=(0,3,6); M7=(0,4,7,11)
# Roots and voicings are an original harmonic plan. No external reference melody.
# Motifs are successive scale notes relative to the sounding chord, with bespoke rhythms.
TRACKS={
 "garden":dict(bpm=76,meter=4,bars=20,chords=[(50,MIN),(46,M7),(43,MIN),(48,MAJ),(53,MAJ),(45,SUS),(46,M7),(45,(0,4,7,10))],lead="felt",air="string",pluck="harp",motif=[(0.2,12,1.3),(1.85,7,1.15),(3.15,10,.6)],fig=[0,7,12,10,3,7],rms=.109),
 "corruption":dict(bpm=88,meter=4,bars=20,chords=[(50,MIN),(49,DIM),(46,MIN),(45,(0,4,7,10)),(43,MIN),(51,MAJ),(46,MIN),(45,SUS)],lead="glass",air="string",pluck="felt",motif=[(.8,12,1.35),(2.35,6,.8),(3.1,7,.75)],fig=[0,7,3,10,0,6],rms=.110),
 "lagoon":dict(bpm=89,meter=6,bars=16,chords=[(52,MIN),(55,M7),(57,(0,4,7,9)),(48,M7),(50,SUS),(47,MIN),(53,M7),(52,(0,3,7,9))],lead="water",air="string",pluck="harp",motif=[(.25,14,2.4),(2.65,9,1.5),(4.4,12,1.0)],fig=[0,7,12,14,7,9],rms=.109),
 "tower":dict(bpm=80,meter=4,bars=20,chords=[(52,MIN),(48,M7),(45,MIN),(47,(0,4,7,10)),(55,MAJ),(51,DIM),(48,MIN),(47,SUS)],lead="glass",air="organ",pluck="felt",motif=[(.1,19,2.5),(2.65,12,1.15)],fig=[0,7,3,7,12,3],rms=.105),
 "abyss":dict(bpm=92,meter=4,bars=24,chords=[(48,MIN),(44,MAJ),(41,MIN),(49,DIM),(48,MIN),(43,SUS),(46,MIN),(43,(0,4,7,10))],lead="organ",air="string",pluck="bass",motif=[(.7,12,1.7),(2.7,6,1.2)],fig=[0,0,7,3,12,7],rms=.112),
 "boss":dict(bpm=121,meter=4,bars=24,chords=[(38,MIN),(37,DIM),(34,MIN),(33,(0,4,7,10)),(38,MIN),(41,MIN),(36,DIM),(33,SUS)],lead="string",air="string",pluck="bass",motif=[(.35,19,1.35),(1.95,12,.85),(3.0,15,.9)],fig=[0,7,0,3,12,0,6,7],rms=.117,combat=True),
 "axolote":dict(bpm=116,meter=6,bars=18,chords=[(42,MIN),(40,SUS),(45,MAJ),(38,MAJ),(43,DIM),(42,MIN),(47,MIN),(41,(0,4,7,10))],lead="water",air="string",pluck="harp",motif=[(.25,19,1.8),(2.2,15,.6),(3.0,14,1.5),(4.8,12,.95)],fig=[0,7,12,3,10,14,7,0],rms=.116,combat=True),
 "crab":dict(bpm=104,meter=5,bars=20,chords=[(40,MIN),(36,MAJ),(41,DIM),(35,(0,4,7,10)),(40,MIN),(43,MIN),(34,DIM),(35,SUS)],lead="glass",air="organ",pluck="bass",motif=[(.4,19,2.1),(2.65,7,1.2),(4.0,12,.85)],fig=[0,7,0,12,3,6,0,7],rms=.116,combat=True),
 "vesper":dict(bpm=108,meter=4,bars=24,chords=[(38,MIN),(39,DIM),(34,MIN),(37,DIM),(41,MIN),(36,SUS),(35,DIM),(37,(0,4,7,10))],lead="felt",air="string",pluck="bass",motif=[(.3,15,1.35),(1.85,13,.55),(2.6,19,1.1)],fig=[0,7,1,0,13,6,0,7],rms=.079,combat=True)
}
def note_events(name,c):
 beat=60/c["bpm"];bar=c["meter"]*beat;bars=c["bars"];events=[]
 combat=c.get("combat",False);meter=c["meter"]
 def add(t,voice,n,amp,dur,pan=0):events.append((t,voice,n,amp,max(.1,dur),pan))
 for j in range(bars):
  cidx=j%len(c["chords"]);root,chord=c["chords"][cidx]
  begin=j*bar;section=int(j*4/bars)
  # Four sections: establish; develop different register; reduced/tension; recapitulate altered motif.
  # Soft arched harmony, not constant square-wave pulses. Bass breathes between phrases.
  vel=[.86,1.05,.72,.97][section]
  for k,interval in enumerate(chord[:3]):
   note=root+12+interval
   add(begin+.03*k,c["air"],note,(.055 if combat else .045)*vel*(1-.1*k),bar*1.15,[-.37,.12,.32][k])
  if section!=2 or combat:
   add(begin,"bass",root-12,.077*vel*(1.25 if combat else 1),bar*.78,0)
  else:add(begin+.65*beat,"bass",root-12,.045,bar*.75,0)
  if combat or name in ("abyss","corruption"):
   step=beat/2 if combat else beat
   fig=c["fig"];off_count=meter*2 if combat else meter
   for k in range(off_count):
    pattern=fig[(k+section*2+(j%2 if section==1 else 0))%len(fig)]
    if section==2 and k%3==1:continue
    accent=1.0 if k%3==0 else .65
    add(begin+k*step,c["pluck"],root+pattern,.09*vel*accent*(1.1 if combat else .76),step*.86,-.19 if k%2==0 else .12)
   hits=[0,1.5,meter-1] if section%2==0 else [0,1,meter-2,meter-.5]
   if not combat:hits=hits[:2] if section!=2 else [0]
   for k,at in enumerate(hits):
    add(begin+at*beat,"drum",root-12,.16*vel*(1 if k==0 else .55)*(1.1 if combat else .56),.46,0)
   if combat:
    for k in [1,meter-1]:
     if section!=2 or k==meter-1:add(begin+k*beat+.12*beat,"rim",root+12,.045*vel,.22,.35 if k%2 else -.28)
  elif section!=2:
   # sparse arpeggio with off-beat voicings, alternating direction and rests
   times=[.55,1.55,2.75] if meter==4 else [.55,2.55,4.3]
   order=chord if (j+section)%2 else tuple(reversed(chord))
   for k,at in enumerate(times):add(begin+at*beat,c["pluck"],root+12+order[k%len(order)]+(12 if section==1 and k==2 else 0),.052*vel*(1 if k==0 else .72),beat*1.8,[-.28,.31,-.18][k])
  # A bespoke phrase, varied by section and bar position. No melody borrowed from existing game scores.
  if j%4!=3 or section==3:
   for k,(at,degree,dur) in enumerate(c["motif"]):
    if at>=meter:continue
    if section==2 and k!=0:continue
    note=root+degree
    if section==1:note+=7 if k==1 and j%2==0 else 0
    if section==3 and k==0:note-=12 if j%4==1 else 0
    add(begin+at*beat,c["lead"],note,(.095 if combat else .116)*vel*(1 if k==0 else .7),dur*beat,.27 if k%2==0 else -.23)
  if j%4==3:
   # deliberate turnaround: suspension rings into the next bar; no end-of-file click
   add(begin+(meter-.65)*beat,"glass" if name in ("tower","crab","lagoon") else "felt",root+19,.045*vel,beat*2.1,.29)
 return events,bars*bar
def render_score(name,c):
 events,length=note_events(name,c);N=round(length*SR);left=array("f",[0])*N;right=array("f",[0])*N
 for at,kind,note,amp,dur,pan in events:
  a=voice(kind,note,dur);off=round(at*SR);lp=amp*math.sqrt((1-pan)/2);rp=amp*math.sqrt((1+pan)/2)
  for i,v in enumerate(a):
   k=(off+i)%N;left[k]+=v*lp;right[k]+=v*rp
 # Short wrap-around spatial taps: stereo room, no external samples. Work on copies to avoid runaway reverb.
 L=left[:];R=right[:];a=round(.091*SR);b=round(.173*SR);c1=round(.279*SR)
 for i in range(N):
  left[i]=L[i]+.12*R[(i-a)%N]+.073*L[(i-b)%N]+.036*R[(i-c1)%N]
  right[i]=R[i]+.12*L[(i-a)%N]+.073*R[(i-b)%N]+.036*L[(i-c1)%N]
 rms=math.sqrt((sum(x*x for x in left)+sum(x*x for x in right))/(2*N));gain=c["rms"]/max(.001,rms)
 def pcm():
  for i in range(N):
   # conservative soft ceiling; full rms is aligned with existing Ogg assets
   fade=min(1,(i+1)/55,(N-i)/55)
   yield .79*clip(left[i]*gain/.79)*fade
   yield .79*clip(right[i]*gain/.79)*fade
 meta=wav(ROOT/"music"/(name+"-variation.wav"),pcm(),2);CACHE.clear();return meta
def hit(kind,v):
 rng=random.Random(9827+sum(map(ord,kind))*97+v*241)
 duration={"stomp":.25,"clash":.29,"blood":.24,"hurt":.28,"break":.40,"death":.31,"spore":.28}[kind]
 phase=0;lp=0;last=0;raw=[];pitch=1+(v-2)*.075;N=round(duration*SR)
 for i in range(N):
  t=i/SR;u=t/duration;noise=rng.uniform(-1,1);lp+=.13*(noise-lp);hi=noise-lp
  e=min(1,t/.0018,(duration-t)/.045)
  if kind=="stomp":
   phase+=TAU*pitch*(45+95*math.exp(-t*28))/SR
   a=(.66*math.sin(phase)+.27*lp)*math.exp(-t*14)+.23*hi*math.exp(-t*42)+.14*math.sin(TAU*392*pitch*t)*math.exp(-t*19)
  elif kind=="clash":
   a=.26*hi*math.exp(-t*46)+(.35*math.sin(TAU*487*pitch*t)+.28*math.sin(TAU*1117*pitch*t)+.16*math.sin(TAU*1769*pitch*t))*math.exp(-t*13)
  elif kind=="blood":
   phase+=TAU*pitch*(192-126*u)/SR
   a=.37*math.sin(phase)*math.exp(-t*19)+.50*lp*math.exp(-t*10)+.13*hi*(1-abs(2*u-1))+.10*math.sin(TAU*719*pitch*t)*math.exp(-t*31)
  elif kind=="hurt":
   phase+=TAU*pitch*(104-54*u)/SR
   a=.47*math.sin(phase+.45*math.sin(2*phase))*math.exp(-t*11)+.34*lp*math.exp(-t*10)+.18*hi*math.exp(-t*32)+.14*math.sin(TAU*316*pitch*t)*math.exp(-t*14)
  elif kind=="break":
   env=sum(math.exp(-(t-q)*30) if t>=q else 0 for q in [0,.065,.115,.197])
   a=env*(.32*hi+.20*lp+.14*math.sin(TAU*570*pitch*t)+.10*math.sin(TAU*1487*pitch*t))
  elif kind=="death":
   phase+=TAU*pitch*(147-96*u)/SR;a=(.38*math.sin(phase)+.46*lp+.10*hi)*math.sin(math.pi*u)**.6*math.exp(-t*6)
  else:
   phase+=TAU*pitch*(310-195*u)/SR;a=.42*lp*math.exp(-t*12)+.15*math.sin(phase)*math.exp(-t*9)+.09*hi*math.exp(-t*17)
  raw.append(a*e)
 target={"stomp":.69,"clash":.59,"blood":.60,"hurt":.66,"break":.63,"death":.51,"spore":.47}[kind];peak=max(abs(x) for x in raw);return [x*target/max(.001,peak) for x in raw]
if __name__=="__main__":
 metadata={"music":{},"effects":{}}
 for name,c in TRACKS.items():metadata["music"][name]=render_score(name,c)
 for kind in ("stomp","clash","blood","hurt","break","death","spore"):
  for v in range(1,4):
   name="combat-"+kind+"-"+str(v);metadata["effects"][name]=wav(ROOT/"sfx"/(name+".wav"),hit(kind,v))
 (ROOT/"audio-polish-manifest.json").write_text(json.dumps(metadata,indent=2)+"\n",encoding="utf-8")
