#!/bin/bash
set -e
cd "$(dirname "$0")"
export JAVA_HOME="${JAVA_HOME:-$HOME/jdk/jdk-17.0.13+11}"
export ANDROID_SDK_ROOT="${ANDROID_SDK_ROOT:-$HOME/android-sdk}"
export PATH=$JAVA_HOME/bin:$ANDROID_SDK_ROOT/build-tools/34.0.0:$PATH
BT=$ANDROID_SDK_ROOT/build-tools/34.0.0
JAR=$ANDROID_SDK_ROOT/platforms/android-34/android.jar
mkdir -p build app/src/main/assets
: "${BSS_KEYSTORE_PASSWORD:?Set BSS_KEYSTORE_PASSWORD before building}"
: "${BSS_KEY_PASSWORD:?Set BSS_KEY_PASSWORD before building}"
if [ ! -f build/bussim.keystore ]; then
  keytool -genkeypair -v -keystore build/bussim.keystore -alias bussim -keyalg RSA -keysize 2048 -validity 10000 -storepass "$BSS_KEYSTORE_PASSWORD" -keypass "$BSS_KEY_PASSWORD" -dname "CN=Kabir Bus Simulator, O=Kabir Creative, C=BD" >/dev/null 2>&1
fi
cp ../BangladeshBusSimulator.html app/src/main/assets/index.html
$BT/aapt2 compile --dir app/src/main/res -o build/res.zip
$BT/aapt2 link -o build/app-base.apk -I $JAR --manifest app/src/main/AndroidManifest.xml --java build/gen --min-sdk-version 24 --target-sdk-version 34 build/res.zip
find build/gen app/src/main/java -name '*.java' > build/sources.txt
rm -rf build/classes build/dex && mkdir -p build app/src/main/assets
: "${BSS_KEYSTORE_PASSWORD:?Set BSS_KEYSTORE_PASSWORD before building}"
: "${BSS_KEY_PASSWORD:?Set BSS_KEY_PASSWORD before building}"/classes build/dex
javac -encoding UTF-8 -cp $JAR -d build/classes @build/sources.txt
$BT/d8 --release --lib $JAR --output build/dex $(find build/classes -name '*.class')
cp build/app-base.apk build/app.apk
(cd app/src/main && zip -q -r ../../../build/app.apk assets)
(cd build/dex && zip -q ../app.apk classes.dex)
$BT/zipalign -f 4 build/app.apk build/app-aligned.apk
$BT/apksigner sign --ks build/bussim.keystore --ks-pass "pass:$BSS_KEYSTORE_PASSWORD" --key-pass "pass:$BSS_KEY_PASSWORD" --out ../BangladeshBusSimulator.apk build/app-aligned.apk
$BT/apksigner verify ../BangladeshBusSimulator.apk
ls -lh ../BangladeshBusSimulator.apk
echo DONE
