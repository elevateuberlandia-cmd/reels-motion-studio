"""Mixa a voz original e os efeitos; gera o master compartilhado pela prévia e pelo MP4.

Mixagem linear, redução dos efeitos durante fala e normalização em duas passagens.
Sem waveshaping/tanh na voz. Uso: npm run audio.
"""
from pathlib import Path
import json
import re
import subprocess
import wave
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
BUILD=ROOT/'build';SR=48000
cues=json.loads((BUILD/'cues.json').read_text())
duration=json.loads((BUILD/'meta.json').read_text())['duration']
n=round(duration*SR)

def run(args):
    return subprocess.run(args,capture_output=True,check=True)

raw=run(['ffmpeg','-v','error','-i',str(ROOT/'assets/narration.mp3'),'-ar',str(SR),'-ac','2','-f','f32le','-']).stdout
voice=np.frombuffer(raw,dtype='<f4').reshape(-1,2)
if len(voice)>n:raise ValueError('A duração corta a narração.')
mix=np.zeros((n,2),dtype=np.float32);mix[:len(voice)]=voice
# Envelope de fala em blocos de 10 ms: ducking apenas dos efeitos.
hop=480;blocks=(len(voice)+hop-1)//hop
padded=np.pad(voice,((0,blocks*hop-len(voice)),(0,0)))
rms=np.sqrt(np.mean(padded.reshape(blocks,hop,2)**2,axis=(1,2)))
rms=np.convolve(rms,np.ones(9)/9,mode='same')
duck=.65-.25*np.clip(rms/.045,0,1)
cache={}
for c in cues:
    if c['sfx'] not in cache:
        with wave.open(str(ROOT/'assets/sfx'/(c['sfx']+'.wav')),'rb') as w:
            if w.getframerate()!=SR or w.getnchannels()!=1 or w.getsampwidth()!=2:raise ValueError('Formato inesperado do efeito')
            cache[c['sfx']]=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float32)/32768
    s=cache[c['sfx']];start=round(c['t']*SR);end=start+len(s)
    if start<0 or end>n:raise ValueError('Efeito cortado: '+str(c))
    indexes=np.arange(start,end)/hop
    gain=np.interp(indexes,np.arange(blocks),duck,left=1,right=1)
    effect=s*float(c['v'])*gain
    mix[start:end]+=effect[:,None]
floatfile=BUILD/'.mix-float.raw';mix.astype('<f4').tofile(floatfile)
source=['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar',str(SR),'-ac','2','-i',str(floatfile)]
try:
    first=run(source+['-af','loudnorm=I=-16:TP=-1.5:LRA=9:print_format=json','-f','null','-'])
    stats=json.loads(re.findall(r'\{\s*"input_i".*?\}',first.stderr.decode(),re.S)[-1])
    norm=('loudnorm=I=-16:TP=-1.5:LRA=9:linear=true:print_format=json'
          f":measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}")
    second=run(source+['-y','-af',norm,'-ar',str(SR),'-c:a','pcm_s16le',str(BUILD/'mix.wav')])
    final=json.loads(re.findall(r'\{\s*"input_i".*?\}',second.stderr.decode(),re.S)[-1])
    (BUILD/'audio-stats.json').write_text(json.dumps({'duration':duration,'cues':len(cues),'sample_rate':SR,'normalization':final},indent=2)+'\n')
finally:
    floatfile.unlink(missing_ok=True)
print(f"OK: master {duration:.2f}s, {len(cues)} eventos, {final['output_i']} LUFS, pico {final['output_tp']} dBTP.")
