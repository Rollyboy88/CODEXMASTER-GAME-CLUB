#!/usr/bin/env bash
set -euo pipefail

package=com.codexmaster.gameclub
adb install dist/Codexmaster-Game-Club.apk
for launch in {1..2}; do
    adb shell am force-stop "$package"
    adb shell am start -n "$package/.MainActivity"
    for attempt in {1..10}; do
        adb shell rm -f /sdcard/arcade-window.xml
        if timeout 12 adb shell uiautomator dump /sdcard/arcade-window.xml >/dev/null &&
            adb shell cat /sdcard/arcade-window.xml | grep -F 'Play Crown Table' >/dev/null; then
            echo "Android arcade lobby loaded"
            exit 0
        fi
        sleep 2
    done
done
adb shell cat /sdcard/arcade-window.xml || true
adb logcat -d -b crash
exit 1
