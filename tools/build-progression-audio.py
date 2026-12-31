import math,random,wave,struct
from pathlib import Path
root=Path(__file__).resolve().parents[1]/"assets"/"audio"/"sfx"
sr=24000
rng=random.Random(413)
def make(name,dur,fn):
    vals=[fn(n/sr,n) for n in range(round(sr*dur))]
    peak=max(abs(v) for v in vals)
    target=.72 if name=="ability-bell" else .44
    gain=target/max(target,peak)
    with wave.open(str(root/(name+".wav")),"wb") as w:
        w.setparams((1,2,sr,0,"NONE","not compressed"))
        w.writeframes(b"".join(struct.pack("<h",round(max(-1,min(1,v*gain))*32767)) for v in vals))
def bell(t,n):
    # Small struck bronze bell: audible clapper transient, inharmonic partials,
    # a fuller ringing body followed by a natural damped tail.
    envelope=min(1,t/.0018)*max(0,1-(t/.87)**2)
    modes=[(342,.18,3.7),(685,.38,4.8),(819,.22,6.4),(1033,.12,8.2),(1373,.25,9.0),(2315,.11,15.0),(3457,.07,23.0)]
    ringing=sum(a*math.sin(2*math.pi*f*t+.13*i)*math.exp(-t*d) for i,(f,a,d) in enumerate(modes))
    strike=.15*math.sin(2*math.pi*2950*t)*math.exp(-t*70)
    return envelope*(ringing+strike)
def tide(t,n):
    return min(t/.014,1)*math.exp(-t*17)*(.14*math.sin(2*math.pi*(350*t+1050*t*t))+.08*rng.uniform(-1,1))
def counter(t,n):
    envelope=min(t/.006,1)*max(0,1-t/.32)
    return envelope*(.20*math.sin(2*math.pi*(410*t-510*t*t))*math.exp(-11*t)+.19*math.sin(2*math.pi*1050*t)*math.exp(-16*t)+.10*rng.uniform(-1,1)*math.exp(-18*t))
make("ability-bell",.88,bell)
make("ability-tide",.24,tide)
make("ability-counter",.34,counter)
