#!/bin/bash
# Usage: SDK=/path/to/android-sdk KEYSTORE=/path/to/keystore KSPASS=... android/build.sh
set -e; cd "$(dirname "$0")/.."; node tools/build.mjs; node tools/pack.mjs
BT=$(ls -d "$SDK"/build-tools/* | tail -1); J="$SDK/platforms/android-36/android.jar"; O=dist/apk; rm -rf "$O"; mkdir -p "$O/assets" "$O/obj" "$O/dex"
cp -r dist/index.html dist/art "$O/assets/"; "$BT/aapt2" compile --dir android/res -o "$O/res.zip"
"$BT/aapt2" link -I "$J" --manifest android/AndroidManifest.xml -A "$O/assets" "$O/res.zip" -o "$O/a.apk"
javac -nowarn -source 11 -target 11 -classpath "$J" -d "$O/obj" android/src/com/imperium/rpg/MainActivity.java 2>/dev/null
"$BT/d8" --lib "$J" --min-api 24 --output "$O/dex" $(find "$O/obj" -name '*.class'); (cd "$O/dex" && zip -q ../a.apk classes.dex)
"$BT/zipalign" -f 4 "$O/a.apk" "$O/b.apk"; "$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass "pass:$KSPASS" --out dist/IMPERIUM.apk "$O/b.apk"; "$BT/apksigner" verify --verbose dist/IMPERIUM.apk | head -4; ls -la dist/IMPERIUM.apk
