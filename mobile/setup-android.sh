#!/bin/bash
# Installs the Android pieces needed to build and test the Swipit app.
# Google will show its licence terms; read them and type  y  then Enter to accept.
#   bash mobile/setup-android.sh
set -u
export ANDROID_HOME=/opt/homebrew/share/android-commandlinetools
SM="$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
"$SM" --install \
  "platform-tools" \
  "build-tools;37.0.0" \
  "platforms;android-37.0" \
  "emulator" \
  "system-images;android-36.1;google_apis_playstore;arm64-v8a" \
  && echo && echo "✓ Android tools installed. Go back to the chat and type: done"
