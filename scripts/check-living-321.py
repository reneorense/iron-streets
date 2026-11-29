import json,subprocess
from pathlib import Path
from PIL import Image
a=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json','title-living.mp4']))
assert len(a['streams'])==1
v=a['streams'][0]
assert v['codec_name']=='h264' and v['width']==1920 and v['height']==864
assert v['avg_frame_rate']=='30/1' and int(v['nb_frames'])==360
assert abs(float(a['format']['duration'])-12)<.04
assert Path('title-living.mp4').stat().st_size<15_000_000
with Image.open('title-wide.webp') as im:assert im.size==(1920,864)
print('Living poster verification passed: H.264, 1920x864, 30fps, 360 frames, 12 seconds, no audio.')
