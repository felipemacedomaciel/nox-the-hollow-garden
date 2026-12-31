from array import array
from pathlib import Path
import math,random,wave
# Original sound design, rendered deterministically without samples or external services.
SR=24000
TAU=math.tau
root=Path("assets/audio")
rng=random.Random(11329)

def clip(x): return math.tanh(x)
def save(path, samples, channels=1):
    data=array("h",(round(max(-1,min(1,v))*32760) for v in samples))
    with wave.open(str(path),"wb") as f:
        f.setnchannels(channels);f.setsampwidth(2);f.setframerate(SR);f.writeframes(data.tobytes())
    print(path,len(data)/SR/channels, max(abs(v) for v in data)/32760)

def effect(name,dur,kind):
    pcm=[];lp=0.;phase=0.;prev=0.
    for i in range(round(dur*SR)):
        t=i/SR;u=t/dur
        n=rng.uniform(-1,1);lp=.84*lp+.16*n;hi=n-lp
        fade=min(1,t/.012,max(0,(dur-t)/.05))
        if kind=="roar":
            # Unvoiced rasp and resonant throat, not speech. Pitch drops and breaks.
            f=116-53*u+8*math.sin(TAU*5.2*t)
            phase+=TAU*f/SR
            throat=math.sin(phase+.55*math.sin(phase*.49))+.39*math.sin(2.01*phase)+.22*math.sin(3.04*phase)
            env=(1-math.exp(-t*12))*math.exp(-t*1.2)
            v=env*(.32*throat*(.84+.16*math.sin(TAU*18*t))+.52*lp+.075*hi)
        elif kind=="slash":
            f=290+690*math.sin(math.pi*u)**2;phase+=TAU*f/SR
            v=(math.sin(math.pi*u)**.7)*(.46*hi+.23*lp+.09*math.sin(phase)+.11*math.sin(phase*1.63))
        elif kind=="dive":
            phase+=TAU*(160-102*u)/SR
            v=.36*math.sin(phase)*math.exp(-t*8)+.56*lp*math.exp(-t*7)+.14*hi*math.exp(-t*12)
        elif kind=="fan":
            env=sum(math.exp(-(t-a)*23) if t>=a else 0 for a in [0,.095,.19])
            phase+=TAU*(210-100*u)/SR
            v=.25*env*math.sin(phase)+.29*env*lp+.17*env*hi
        elif kind=="wall":
            phase+=TAU*(67+32*math.sin(TAU*.7*t))/SR
            env=min(1,5*t)*math.exp(-t*.9)
            v=env*(.37*math.sin(phase+.7*math.sin(2*phase))+.18*math.sin(phase*2.011)+.35*lp+.13*hi)
        elif kind=="bones":
            env=sum(math.exp(-(t-a)*36) if t>=a else 0 for a in [0,.08,.16,.29,.37,.48])
            v=env*(.34*hi+.25*math.sin(TAU*690*t)*math.exp(-t*2)+.17*math.sin(TAU*1280*t)*math.exp(-t*2))
        elif kind=="shield":
            phase+=TAU*(280+940*u)/SR
            v=(.38*hi+.18*math.sin(phase)+.16*math.sin(phase*1.49))*math.exp(-t*6)
        elif kind=="approach":
            phase+=TAU*(40+13*u)/SR
            env=min(1,t*4)*math.sin(math.pi*u)**.8
            v=env*(.33*math.sin(phase)+.17*math.sin(phase*1.48)+.48*lp)
        pcm.append(.78*clip(v*fade))
    save(root/"sfx"/(name+".wav"),pcm)

for spec in [("vesper-approach",2.5,"approach"),("vesper-roar",1.45,"roar"),("vesper-slash",.34,"slash"),("vesper-dive",.62,"dive"),("vesper-fan",.47,"fan"),("vesper-wall",1.1,"wall"),("vesper-bones",.68,"bones"),("vesper-shield",.45,"shield")]:
    effect(*spec)

# Original 16-bar loop: unsettled chromatic pedals, bowed partials and restrained
# ritual percussion; four movements, no sample or reference melody.
beat=.75;bar=4*beat;length=16*bar
roots=[38,39,34,37,38,41,32,39,38,36,35,37,34,39,37,38]
hz=lambda n:440*2**((n-69)/12)
chords=[(0,7,13),(0,6,12),(0,7,15),(0,6,13),(0,7,13),(0,3,12),(0,6,15),(0,6,12),(0,7,13),(0,5,13),(0,6,12),(0,6,13),(0,7,15),(0,6,12),(0,6,13),(0,7,13)]
events=[]
for j,root_note in enumerate(roots):
    start=j*bar
    # slow thunder, changing syncopation + low ostinato that evolves by section
    kicks=[0,1.5,2.75] if j<4 else [0,1,2.5,3.5] if j<8 else [0,.75,2,2.75,3.5] if j<12 else [0,1.5,2.25,3.25]
    for k in kicks: events.append((start+k*beat,"drum",hz(root_note-12),.65 if k==0 else .38,.45))
    note_pattern=[0,0,7,1,0,6,0,-1] if j<4 else [0,7,0,13,1,0,6,0] if j<8 else [0,6,1,0,7,13,0,1] if j<12 else [0,0,6,0,1,7,0,-1]
    for k,n in enumerate(note_pattern):
        events.append((start+k*beat/2,"plucked",hz(root_note+n),.22 if k%2==0 else .11,.26))
    if j in [1,3,5,8,10,12,14]:
        events.append((start+1.25*beat,"bell",hz(root_note+19+(j%3)),.17,1.65))
    if j in [3,7,11,15]: events.append((start+2.75*beat,"tremor",hz(root_note-12),.25,.85))
# Separate event tracks using preallocated arrays; no extra deps.
N=round(length*SR);left=array("f",[0])*N;right=array("f",[0])*N
for j,root_note in enumerate(roots):
    base=j*bar;ns=int(bar*SR);freqs=[hz(root_note+n) for n in chords[j]]
    for i in range(ns):
        t=i/SR;globalt=base+t;k=(round(base*SR)+i)%N
        envelope=min(1,t/.24,(bar-t)/.3)
        # No huge treble or synth bleeps: low, detuned, bowed textures.
        mono=0;side=0
        for vi,f in enumerate(freqs):
            phase=TAU*f*t+vi*1.8
            bowed=math.sin(phase)+.20*math.sin(phase*2.004)+.10*math.sin(phase*3.001)
            breath=.75+.25*math.sin(TAU*(.22+vi*.09)*globalt+vi)
            gain=[.10,.053,.041][vi]
            mono+=bowed*gain*breath
            side+=math.sin(TAU*(f*1.003)*t+vi)*gain*.20
        drone=.05*math.sin(TAU*freqs[0]*.5*t)
        left[k]+=(mono+side+drone)*envelope;right[k]+=(mono-side+drone)*envelope
for onset,kind,freq,amp,span in events:
    p=0.;lp=0.
    for i in range(round(span*SR)):
        t=i/SR;k=(round(onset*SR)+i)%N;n=rng.uniform(-1,1);lp=.9*lp+.1*n
        attack=min(1,t/.008)
        if kind=="drum":
            p+=TAU*(freq*.64+75*math.exp(-t*19))/SR
            v=(math.sin(p)*.75+.25*lp)*math.exp(-t*10)
        elif kind=="plucked":
            p+=TAU*freq/SR
            v=(math.sin(p)+.23*math.sin(2*p)+.09*math.sin(3*p))*math.exp(-t*11)
        elif kind=="bell":
            p+=TAU*freq/SR
            v=(math.sin(p)+.27*math.sin(2.38*p)+.08*math.sin(3.73*p))*math.exp(-t*3.4)
        else:
            p+=TAU*(freq+15*math.sin(TAU*3*t))/SR
            v=(.5*math.sin(p)+.5*lp)*math.sin(math.pi*t/span)**.8
        v*=amp*attack
        pan=.2 if kind=="bell" else -.07 if kind=="plucked" else 0
        left[k]+=v*(1-pan);right[k]+=v*(1+pan)
# Very short spatial echoes. Fixed-length loop retains seamless tails.
for i in range(N-1,-1,-1):
    l=left[i];r=right[i]
    left[i]=l+.10*right[(i-3700)%N]+.05*left[(i-7900)%N]
    right[i]=r+.10*left[(i-4900)%N]+.05*right[(i-10100)%N]
def frames():
    for i in range(N):
        gain=min(1,(i+1)/240,(N-i)/240)
        yield .64*clip(left[i]*1.05)*gain
        yield .64*clip(right[i]*1.05)*gain
save(root/"music"/"vesper.wav",frames(),2)
