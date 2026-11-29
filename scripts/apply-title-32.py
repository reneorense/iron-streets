"""Apply the approved title artwork without changing game logic or the audio bank."""
from pathlib import Path
import hashlib,json,base64,re
from PIL import Image
p=Path('index.html');s=p.read_text(encoding='utf-8')
assert '3.1 — Cinematic Camera' in s, 'Expected accepted camera baseline'
def audio_hash(src):
 pos=src.index('const AUDIO29=')+len('const AUDIO29=')
 _,end=json.JSONDecoder().raw_decode(src[pos:])
 return hashlib.sha256(src[pos:pos+end].encode()).hexdigest()
before=audio_hash(s)
version=json.loads(Path('package.json').read_text())['version']
asset=Path('title-poster.webp');data=asset.read_bytes()
assert hashlib.sha256(data).hexdigest()=='e150ee5ee569ef000f4e0f83fb97231cdac01e305c079838d4a2e3480cf74898','Unexpected title artwork'
with Image.open(asset) as im:assert im.format=='WEBP' and im.size==(1536,864)
start=s.index('    <!-- TITLE SCREEN -->');end=s.index('    <!-- CHARACTER / STYLE SELECT -->',start)
s=s[:start]+Path('scripts/title-32.html').read_text().replace('__VERSION32__',version)+'\n'+s[end:]
css=Path('scripts/title-32.css').read_text().replace('__POSTER32__','data:image/webp;base64,'+base64.b64encode(data).decode())
assert s.count('</style>')==1 and s.count('</script>')==1
s=s.replace('</style>',css+'\n</style>')
assert s.count('// Button Bindings')==1
s=s.replace('// Button Bindings',Path('scripts/title-32.js').read_text()+'\n// Button Bindings')
s=s.replace('3.1 — Cinematic Camera','3.2 — Cinematic Title Screen',1)
for id in ('screen-char','screen-levels','screen-howto','screen-scores','screen-settings'):
 a=s.index('id="'+id+'"');b=s.index('data-back="screen-title"',a);s=s[:b]+s[b:].replace('data-back="screen-title"','data-back="screen-options32"',1)
needle="  settingsReturnScreen = 'screen-title';\n  syncSettingsUI();"
assert s.count(needle)==1;s=s.replace(needle,"  settingsReturnScreen = 'screen-options32';\n  syncSettingsUI();")
assert audio_hash(s)==before,'Audio bank changed'
for id in ('btn-start-game','btn-options32','btn-credits32','btn-exit32','btn-char-select','btn-level-select','btn-how-to','btn-high-scores','btn-settings'):
 assert s.count('id="'+id+'"')==1,id
p.write_text(s,encoding='utf-8')
print('Title 3.2 integrated; approved art verified:',hashlib.sha256(data).hexdigest())
print('Existing audio bank unchanged:',before)
