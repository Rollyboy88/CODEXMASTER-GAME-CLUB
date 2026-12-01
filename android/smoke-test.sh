#!/usr/bin/env bash
set -euo pipefail

package=com.codexmaster.gameclub
adb install dist/Codexmaster-Game-Club.apk
adb shell am start -W -n "$package/.MainActivity"
for attempt in {1..12}; do
    adb shell uiautomator dump /sdcard/arcade-window.xml >/dev/null
    if adb shell cat /sdcard/arcade-window.xml | grep -F 'Play Crown Table' >/dev/null; then
        echo "Android arcade lobby loaded"
        exit 0
    fi
    sleep 2
done
adb shell cat /sdcard/arcade-window.xml
adb logcat -d -b crash
exit 1
