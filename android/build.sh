#!/usr/bin/env bash
# Construit GymSession.apk avec les seuls outils du SDK Android.
# Variables : ANDROID_HOME, KEYSTORE (conserver ce fichier : les mises à jour exigent la même clé), KEYPASS
set -euo pipefail
cd "$(dirname "$0")"
BT="$ANDROID_HOME/build-tools/35.0.1" # version testée, sinon la plus récente
[ -d "$BT" ] || BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
JAR=$(ls "$ANDROID_HOME"/platforms/android-3[4-9]*/android.jar | sort -V | head -1)
: "${KEYSTORE:?}" "${KEYPASS:?}"; export KEYPASS
rm -rf out assets GymSession.apk; mkdir -p out/{gen,classes,dex}; cp -r ../app assets
"$BT/aapt2" compile --dir res -o out/res.zip
"$BT/aapt2" link out/res.zip -o out/base.apk -I "$JAR" --manifest AndroidManifest.xml -A assets --java out/gen
javac -nowarn -source 11 -target 11 -classpath "$JAR" -d out/classes $(find src out/gen -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$JAR" --output out/dex $(find out/classes -name '*.class')
(cd out/dex && zip -q ../base.apk classes.dex)
"$BT/zipalign" -f -p 4 out/base.apk out/aligned.apk
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --out GymSession.apk out/aligned.apk
"$BT/apksigner" verify --print-certs GymSession.apk
