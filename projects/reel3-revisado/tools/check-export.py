"""Check actual MP4 dimensions / codecs / duration, fully decode it and verify shared AAC packets."""
from pathlib import Path
import subprocess,json,hashlib,io
R=Path(__file__).resolve().parents[1];video=R/'build/reel-revisado.mp4'
meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-show_format','-show_streams','-of','json',str(video)],text=True))
v=next(x for x in meta['streams'] if x['codec_type']=='video');a=next(x for x in meta['streams'] if x['codec_type']=='audio')
assert (v['width'],v['height'])==(1080,1920)
assert v['codec_name']=='h264' and v['pix_fmt']=='yuv420p' and v['r_frame_rate']=='30/1'
assert v['color_space']=='bt709' and v['color_range']=='tv'
assert v['color_transfer']=='bt709' and v['color_primaries']=='bt709'
assert int(v['nb_read_frames'])==1977
assert a['codec_name']=='aac' and a['channels']==2
assert abs(float(meta['format']['duration'])-65.9)<.04
subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(video),'-map','0','-f','null','-'],check=True)
def aac(p):
    return subprocess.check_output(['ffmpeg','-v','error','-i',str(p),'-map','0:a:0','-c:a','copy','-f','adts','-'])
assert aac(video)==aac(R/'assets/mix.m4a'),'Preview / MP4 AAC packets differ'
raw=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(video),'-vn','-af','loudnorm=I=-16:TP=-1:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True,check=True).stderr
loud=json.loads(raw[raw.rfind('{'):raw.rfind('}')+1])
assert float(loud['input_tp'])<0
result={'duration':float(meta['format']['duration']),'width':1080,'height':1920,'fps':30,'frames':1977,'video_codec':v['codec_name'],'pixel_format':v['pix_fmt'],'color_space':v['color_space'],'audio_codec':a['codec_name'],'audio_channels':a['channels'],'shared_aac_packets':'identical','full_decode':'passed','integrated_LUFS':float(loud['input_i']),'true_peak_dBTP':float(loud['input_tp']),'size_bytes':video.stat().st_size,'sha256':hashlib.sha256(video.read_bytes()).hexdigest()}
(R/'build/review/export-verification.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result,indent=2))
