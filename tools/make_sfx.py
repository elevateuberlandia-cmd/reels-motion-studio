"""Gera a paleta discreta de movimentos e contatos da revisão.

Ruído filtrado com ataques arredondados e ressonâncias mecânicas amortecidas.
A seleção ativa não usa bipes, moedas, alarmes ou arpejos de recompensa.
Arquivos WAV mono/48 kHz; geração determinística; apenas numpy.
"""
from pathlib import Path
import numpy as np
import wave
SR=48000
OUT=Path(__file__).resolve().parents[1]/'assets/sfx'
OUT.mkdir(exist_ok=True)
rng=np.random.default_rng(2407)

def noise(duration,lo,hi):
    n=round(duration*SR)
    f=np.fft.rfftfreq(n,1/SR)
    response=(f/lo)**2/(1+(f/lo)**2)/(1+(f/hi)**6)
    x=np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*response,n)
    return x/(np.sqrt(np.mean(x*x))+1e-12)

def soften(x,attack=.008,release=.045):
    x=x.copy();a=min(len(x),round(attack*SR));r=min(len(x),round(release*SR))
    x[:a]*=np.sin(np.linspace(0,np.pi/2,a))**2
    x[-r:]*=np.cos(np.linspace(0,np.pi/2,r))**2
    return x

def save(name,x,peak=.50):
    x=soften(x)
    x=x/(np.max(np.abs(x))+1e-12)*peak
    # Zero nas duas extremidades evita estalos ao agendar e interromper.
    x[0]=x[-1]=0
    with wave.open(str(OUT/(name+'.wav')),'wb') as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR)
        w.writeframes(np.round(x*32767).astype('<i2').tobytes())

# Movimento de ar suave, sem varreduras ressonantes agudas.
for name,duration,lo,hi,power in [('air',.34,170,2200,1.9),('glide',.47,110,1450,2.4)]:
    t=np.linspace(0,1,round(duration*SR))
    x=noise(duration,lo,hi)*np.sin(np.pi*t)**power
    save(name,x,.44)
# Contato curto: dois pequenos transientes filtrados, sem altura musical.
d=.075;t=np.arange(round(d*SR))/SR
x=noise(d,450,3200)*(np.exp(-t*92)+.23*np.exp(-np.maximum(t-.018,0)*150)*(t>.018))
save('touch',soften(x,.0015,.023),.40)
# Assentamento com corpo, sem o pitch descendente do efeito pop original.
for name,duration,decay,peak in [('body',.23,23,.48),('settle',.31,18,.43)]:
    t=np.arange(round(duration*SR))/SR
    x=(.7*noise(duration,70,620)+.3*noise(duration,400,1750))*np.exp(-t*decay)
    save(name,soften(x,.006,.06),peak)
# Resolução curta e arejada, com cauda longa suficiente para terminar inteira.
d=.86;t=np.linspace(0,1,round(d*SR))
x=noise(d,100,1200)*np.sin(np.pi*t)**1.7*np.exp(-t*2.5)
save('resolve',x,.40)
print('OK: 6 efeitos discretos gerados em 48 kHz.')
