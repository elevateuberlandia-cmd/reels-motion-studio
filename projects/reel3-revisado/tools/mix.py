"""Build build/mix.wav and assets/mix.m4a from the shared cues. Requires FFmpeg and NumPy."""
from pathlib import Path
import numpy as np,json,wave,subprocess
R=Path(__file__).resolve().parents[1];SR=44100;SFX_GAIN=.34
cues=json.loads((R/'build/cues.json').read_text());dur=json.loads((R/'build/meta.json').read_text())['duration']
n=int(dur*SR)+SR
raw=subprocess.run(['ffmpeg','-v','error','-i',str(R/'assets/narration.mp3'),'-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout
nar=np.frombuffer(raw,dtype='<f4');mix=np.zeros(n);length=min(len(nar),n);mix[:length]+=nar[:length]*.95
cache={}
for c in cues:
    name=c['sfx']
    if name not in cache:
        with wave.open(str(R/'assets/sfx'/f'{name}.wav')) as w:
            assert w.getframerate()==SR and w.getnchannels()==1 and w.getsampwidth()==2
            cache[name]=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float32)/32768
    x=cache[name]*c['v']*SFX_GAIN;o=int(c['t']*SR);e=min(n,o+len(x))
    if o<n:mix[o:e]+=x[:e-o]
# Preserve the original voice mastering; the changes are in individual cue gains.
mix=np.tanh(mix*1.1)/np.tanh(1.1);mix/=max(1,np.max(np.abs(mix))/.89);mix=mix[:int(dur*SR)]
with wave.open(str(R/'build/mix.wav'),'wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.stack([mix,mix],1)*32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg','-y','-v','error','-i',str(R/'build/mix.wav'),'-c:a','aac','-b:a','192k','-movflags','+faststart',str(R/'assets/mix.m4a')],check=True)
print(f'Shared mix: {len(mix)/SR:.3f}s, peak {np.max(np.abs(mix)):.4f}; preview/export use assets/mix.m4a')
