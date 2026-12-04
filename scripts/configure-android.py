from pathlib import Path
import json,os,re,xml.etree.ElementTree as ET
root=Path('android/app')
manifest=root/'src/main/AndroidManifest.xml'
ns='http://schemas.android.com/apk/res/android'
ET.register_namespace('android',ns)
tree=ET.parse(manifest)
main=next(a for a in tree.findall('./application/activity') if a.get(f'{{{ns}}}name','').endswith('MainActivity'))
main.set(f'{{{ns}}}screenOrientation','sensorLandscape')
tree.write(manifest,encoding='utf-8',xml_declaration=True)
activity=root/'src/main/java/com/ren/ironstreets/MainActivity.java'
activity.write_text('''package com.ren.ironstreets;
import android.os.Bundle;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
 @Override public void onCreate(Bundle state){super.onCreate(state); immersive();}
 @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus); if(focus) immersive();}
 private void immersive(){
 WindowCompat.setDecorFitsSystemWindows(getWindow(),false);
 WindowInsetsControllerCompat c=WindowCompat.getInsetsController(getWindow(),getWindow().getDecorView());
 c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
 c.hide(WindowInsetsCompat.Type.systemBars());
 }
}
''')
gradle=root/'build.gradle'
s=gradle.read_text()
name=json.loads(Path('package.json').read_text())['version']
assert re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+',name)
code=int(os.environ.get('BUILD_VERSION_CODE','1'))
assert 1<=code<=2100000000
s,n=re.subn(r'(?m)^(\s*versionCode\s+)\d+\s*$',lambda m:m[1]+str(code),s,count=1)
assert n==1
s,n=re.subn(r'(?m)^(\s*versionName\s+)["\'][^"\']+["\']\s*$',lambda m:m[1]+json.dumps(name),s,count=1)
assert n==1
gradle.write_text(s)
