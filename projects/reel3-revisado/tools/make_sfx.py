"""Sintetiza os efeitos sonoros (WAV 44.1k mono) em assets/sfx. Sem dependências além de numpy."""
import numpy as np, wave, os
SR=44100; rng=np.random.default_rng(7)
out=os.path.join(os.path.dirname(__file__),'..','assets','sfx'); os.makedirs(out,exist_ok=True)
def T(d): return np.arange(int(SR*d))/SR
def env(n,a=0.003,r=0.1,curve=3):
    e=np.ones(n); na=max(1,int(a*SR)); e[:na]=np.linspace(0,1,na)
    nr=max(1,min(n,int(r*SR))); e[-nr:]*=np.linspace(1,0,nr)**curve; return e
def lp(x,fc):
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); s=0
    for i,v in enumerate(x): s=(1-a)*v+a*s; y[i]=s
    return y
def bp_noise(n,f0,f1):
    # ruído com filtro varrendo f0->f1 (state-variable simples)
    x=rng.standard_normal(n); y=np.zeros(n); lo=bd=0
    fs=np.linspace(f0,f1,n)
    for i in range(n):
        f=2*np.sin(np.pi*fs[i]/SR); lo+=f*bd; hi=x[i]-lo-0.35*bd; bd+=f*hi; y[i]=bd
    return y/np.max(np.abs(y))
def mix(*xs):
    n=max(len(x) for x in xs); o=np.zeros(n)
    for x in xs: o[:len(x)]+=x
    return o
def save(name,x,peak=0.9):
    x=x/np.max(np.abs(x))*peak
    with wave.open(os.path.join(out,name+'.wav'),'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
def whoosh(d=0.45,f0=300,f1=3800):
    n=int(SR*d); x=bp_noise(n,f0,f1); t=np.linspace(0,1,n); e=np.sin(np.pi*t)**1.6; return x*e
def thump(d=0.6,f=70):
    t=T(d); fr=f*np.exp(-t*6)+38; ph=2*np.pi*np.cumsum(fr)/SR
    x=np.sin(ph)*np.exp(-t*7); n=rng.standard_normal(len(t))*np.exp(-t*40)*0.5; return x+lp(n,2500)
def tone(f,d,dec=9,harm=(1,)):
    t=T(d); x=sum(np.sin(2*np.pi*f*h*t)/h for h in harm); return x*np.exp(-t*dec)*env(len(t),0.002,0.02,1)
save('whoosh',whoosh())
save('whoosh_short',whoosh(0.28,500,5000))
save('swipe',whoosh(0.22,900,2600),0.7)
save('impact',mix(thump(0.7,80),0.5*whoosh(0.25,2000,200)))
save('hit',thump(0.35,110))
save('click',mix(tone(1800,0.05,60,(1,2)),0.4*tone(3600,0.03,90)))
save('tick',tone(2600,0.03,100),0.6)
save('type',lp(rng.standard_normal(int(SR*0.025)),6000)*env(int(SR*0.025),0.0005,0.02,2),0.6)
save('pop',(lambda t:(np.sin(2*np.pi*np.cumsum(300+900*np.exp(-t*40))/SR)*np.exp(-t*30)))(T(0.12)))
# ding: acorde maior curto (sucesso)
d=T(0.9); save('ding',mix(tone(1318.5,0.9,5),tone(1760,0.9,5.5),0.6*tone(2217,0.9,6.5)))
save('success',np.concatenate([tone(880,0.12,14),tone(1175,0.12,14),tone(1760,0.7,5,(1,2))]))
# alerta: buzzer duplo grave
def buzz(d,f):
    t=T(d); x=np.sign(np.sin(2*np.pi*f*t))*0.6+np.sin(2*np.pi*f*2.01*t)*0.3; return lp(x,2200)*env(len(t),0.004,0.04,1)
gap=np.zeros(int(SR*0.06)); save('alert',np.concatenate([buzz(0.16,196),gap,buzz(0.22,185)]))
save('glitch',(lambda n:lp(rng.standard_normal(n),8000)*(np.sin(np.linspace(0,60,n))>0)*env(n,0.001,0.08,1))(int(SR*0.18)),0.7)
# moedas / dinheiro
c=np.zeros(int(SR*0.9))
for i,(f,tt) in enumerate([(2093,0),(2637,0.07),(3136,0.14),(4186,0.22)]):
    s=tone(f,0.5,7,(1,2.76)); o=int(tt*SR); c[o:o+len(s)]+=s[:len(c)-o]
save('cash',c)
save('riser',(lambda n:bp_noise(n,200,6000)*np.linspace(0.05,1,n)**2)(int(SR*0.9)))
save('stamp',mix(thump(0.5,95),0.6*lp(rng.standard_normal(int(SR*0.5)),4000)*np.exp(-T(0.5)*30)))
print('sfx ok',sorted(os.listdir(out)))
