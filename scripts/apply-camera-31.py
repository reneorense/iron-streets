"""3.1 camera-only corrective build from 2.9, not from rejected 3.0."""
from pathlib import Path
import hashlib,json
p=Path('index.html')
s=p.read_text(encoding='utf-8')
assert '2.9 — Arcade Sound Revolution' in s
pos=s.index('const AUDIO29=')+len('const AUDIO29=')
bank,end=json.JSONDecoder().raw_decode(s[pos:])
audio_hash=hashlib.sha256(s[pos:pos+end].encode()).hexdigest()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
rep('2.9 — Arcade Sound Revolution','3.1 — Cinematic Camera')
rep('  const zoomRate = game.camZoomTarget > game.camZoom ? 14 : 6;\n  game.camZoom += (game.camZoomTarget - game.camZoom) * Math.min(1, rawDt * zoomRate);','  camera31(rawDt);')
rep('  if (game.camZoomTarget <= 1.19) {\n    game.camFocusX += (W * 0.5 - game.camFocusX) * Math.min(1, rawDt * 6);\n    game.camFocusY += (H * 0.78 - game.camFocusY) * Math.min(1, rawDt * 6);\n  }\n','')
rep('  game.camZoom = 1.18; game.camZoomTarget = 1.18; game.camZoomHold = 0;','  game.camCombat31=0; game.camFocusX=W*.5; game.camFocusY=H*.78; game.camZoom = 1.10; game.camZoomTarget = 1.10; game.camZoomHold = 0;')
rep('  game.camFocusX = Math.max(160, Math.min(W - 160, worldX - game.cameraX));\n  game.camFocusY = Math.max(260, Math.min(H - 60, worldY - 45));','  // Persistent camera controller owns framing; hit effects no longer snap the focus.')
rep('function render() {',Path('scripts/camera-31.js').read_text()+'\nfunction render() {\n  backing31();')
pos=s.index('const AUDIO29=')+len('const AUDIO29=')
_,end=json.JSONDecoder().raw_decode(s[pos:])
assert hashlib.sha256(s[pos:pos+end].encode()).hexdigest()==audio_hash
p.write_text(s,encoding='utf-8')
print('Camera 3.1 patch applied. Audio bank unchanged:',audio_hash)
