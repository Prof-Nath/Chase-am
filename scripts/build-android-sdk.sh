#!/bin/sh
# Reproducible dependency-free fallback for this plain Android Activity shell.
# Run npm run android:prepare:3d first. Debug signing material stays outside Git.
set -eu
: "${ANDROID_HOME:?Set ANDROID_HOME to the official Android SDK}"
tools="$ANDROID_HOME/build-tools/35.0.0"
platform="$ANDROID_HOME/platforms/android-35/android.jar"
build="android/app/build/sdk-debug"
mkdir -p "$build/classes" "$build/gen" "$build/dex"
python3 - "$build/AndroidManifest.xml" <<'PY'
from pathlib import Path
import sys
text=Path('android/app/src/main/AndroidManifest.xml').read_text()
text=text.replace('<manifest xmlns:android=', '<manifest package="com.theblues.chaseam.debug.beta4fix" xmlns:android=')
text=text.replace('android:name=".MainActivity"','android:name="com.theblues.chaseam.MainActivity"')
Path(sys.argv[1]).write_text(text)
PY
"$tools/aapt2" compile --dir android/app/src/main/res -o "$build/resources.zip"
"$tools/aapt2" link -o "$build/unsigned.apk" -I "$platform" --manifest "$build/AndroidManifest.xml" --java "$build/gen" --min-sdk-version 26 --target-sdk-version 35 --version-code 14 --version-name 1.0-private-beta.4.1-favicon --debug-mode "$build/resources.zip"
find android/app/src/main/java -name '*.java' > "$build/java-sources.txt"
javac -encoding UTF-8 -source 17 -target 17 -classpath "$platform" -d "$build/classes" @"$build/java-sources.txt"
find "$build/classes" -name '*.class' > "$build/class-files.txt"
"$tools/d8" --lib "$platform" --min-api 26 --output "$build/dex" @"$build/class-files.txt"
python3 - "$build" <<'PY'
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import sys
b=Path(sys.argv[1])
with ZipFile(b/'unsigned.apk','a',ZIP_DEFLATED) as z:
 z.write(b/'dex/classes.dex','classes.dex')
 for p in sorted(Path('android/app/src/main/assets').iterdir()): z.write(p,'assets/'+p.name)
PY
"$tools/zipalign" -f 4 "$build/unsigned.apk" "$build/aligned.apk"
keystore="${CHASE_DEBUG_KEYSTORE:-$build/debug.keystore}"
if [ ! -f "$keystore" ]; then keytool -genkeypair -keystore "$keystore" -storepass android -alias androiddebugkey -keypass android -dname 'CN=Android Debug,O=Android,C=US' -keyalg RSA -keysize 2048 -validity 10000; fi
"$tools/apksigner" sign --ks "$keystore" --ks-pass pass:android --key-pass pass:android --out "$build/CHASE-AM-Beta4.1-favicon-fix-debug.apk" "$build/aligned.apk"
"$tools/apksigner" verify --verbose --print-certs "$build/CHASE-AM-Beta4.1-favicon-fix-debug.apk"
sha256sum "$build/CHASE-AM-Beta4.1-favicon-fix-debug.apk"
