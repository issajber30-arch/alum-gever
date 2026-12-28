"""Original chill house loop, 122 BPM, 16 bars plus tail. Everything is synthesised here."""
import numpy as np, wave
SR=48000; B=60/122; BAR=4*B; N=int((16*BAR+2)*SR); rng=np.random.default_rng(7)
def buf(): return np.zeros((N,2))
def put(b,t,x,g=1,pan=0):
    i=int(t*SR); x=x[:max(0,N-i)]; b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.414; b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.414
def T(d): return np.arange(int(d*SR))/SR
def band(x,lo,hi):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(F*(1/(1+(lo/np.maximum(f,1))**4))*(1/(1+(f/hi)**4)),len(x))
t=T(.34); kick=np.sin(2*np.pi*(47*t+ (120/28)*(1-np.exp(-28*t))))*np.exp(-9*t)*(1-np.exp(-900*t))
hat=lambda d:band(rng.normal(size=int(.3*SR)),7000,15000)*np.exp(-T(.3)/d)
c=T(.4); clap=band(rng.normal(size=len(c)),900,6500)*(np.exp(-c/.09)+.7*(np.exp(-np.abs(c-.011)/.003)+np.exp(-np.abs(c-.023)/.003)))
hz=lambda m:440*2**((m-69)/12)
def saw(f,t,cut):
    x=np.zeros_like(t); k=1
    while k*f<9000 and k<40: x+=np.sin(2*np.pi*k*f*t+k*1.3)/k/(1+(k*f/cut)**2); k+=1
    return x
def chord(ns,d,cut):
    t=T(d); x=sum(saw(hz(n)*(1+e),t,cut) for n in ns for e in(-.0025,.0025)); return x*(1-np.exp(-t*90))/len(ns)
CH=[[57,60,64,67,71],[53,57,60,64,67],[60,64,67,71,74],[55,59,62,64,69]]; ROOT=[33,29,36,31]
dr,mu,ba,pl=buf(),buf(),buf(),buf()
for bar in range(16):
    s=bar*BAR; ch=CH[bar%4]; full=2<=bar<14
    for q in range(4):
        if full or (bar>=14 and q==0): put(dr,s+q*B,kick,.95)
        if bar>=1 and bar<15: put(dr,s+(q+.5)*B,hat(.045),.3,.15)
        if full and q%2: put(dr,s+q*B,clap,.34)
        if bar>=4 and full:
            for z in(.25,.75): put(dr,s+(q+z)*B+.012,hat(.016),.13,-.3)
    d=T(BAR+.6); pad=chord(ch,BAR+.6,500+ (260*min(bar,6)))*np.minimum(1,d/.5)*np.minimum(1,(BAR+.6-d)/.6); put(mu,s,pad,.17)
    if bar>=2 and bar<15:
        for p in(0,.75,1.5,2.75,3.5):
            x=chord(ch,.5,1900); put(mu,s+p*B,x*np.exp(-T(.5)*9),.3,.25 if p%1 else -.2)
    if full:
        for p,o in((.5,0),(1.25,0),(1.5,12),(2.5,0),(3.25,7),(3.5,0)):
            t=T(.28); f=hz(ROOT[bar%4]+o); put(ba,s+p*B,np.tanh(1.6*np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t))*np.exp(-t*5)*(1-np.exp(-t*300)),.42)
    if bar>=6 and bar<15:
        for p,n in((0,76),(.75,79),(1.5,83),(2.5,81),(3.25,79)) if bar%2==0 else ((.5,74),(1.5,76),(2.75,71)):
            t=T(.7); f=hz(n); put(pl,s+p*B,np.sin(2*np.pi*f*t+1.2*np.exp(-t*12)*np.sin(2*np.pi*2*f*t))*np.exp(-t*6),.12,.35)
for k,g in((.75,.4),(1.5,.24),(2.25,.12)):
    i=int(k*B*SR); e=np.zeros_like(pl); e[i:]=pl[:-i,::-1]*g; mu+=e
ts=np.arange(N)/SR; ph=(ts%B)/B; duck=np.where((ts>2*BAR)&(ts<14*BAR),.32+.68*np.minimum(1,ph/.55)**1.4,1)[:,None]
ir=rng.normal(size=(int(1.6*SR),2))*np.exp(-np.arange(int(1.6*SR))/SR/.38)[:,None]; n=2**int(np.ceil(np.log2(N+len(ir)))); w=np.stack([np.fft.irfft(np.fft.rfft((mu+pl)[:,k],n)*np.fft.rfft(ir[:,k],n),n)[:N] for k in(0,1)],1); w/=np.abs(w).max()
x=dr+(mu+pl+w*.22)*duck+ba*np.maximum(duck,.45)
x*=np.minimum(1,np.maximum(0,(16*BAR+1.9-ts)/2.2))[:,None]
x=np.tanh(x/np.abs(x).max()*1.7); x*=.89/np.abs(x).max()
with wave.open('music.wav','wb') as f: f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((x*32767).astype('<i2').tobytes())
print(N/SR, 'rms', np.sqrt((x**2).mean()))
