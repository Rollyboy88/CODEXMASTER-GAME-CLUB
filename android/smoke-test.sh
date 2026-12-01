#!/usr/bin/env bash
set -euo pipefail

package=com.codexmaster.gameclub
adb install dist/Codexmaster-Game-Club.apk
for launch in {1..2}; do
    adb shell am force-stop "$package"
    adb shell am start -n "$package/.MainActivity"
    for attempt in {1..10}; do
        adb shell rm -f /sdcard/arcade-window.xml
        if timeout 12 adb shell uiautomator dump /sdcard/arcade-window.xml >/dev/null; then
            hierarchy=$(adb shell cat /sdcard/arcade-window.xml || true)
            if [[ "$hierarchy" == *'Play Crown Table'* ]]; then
                echo "Android arcade lobby loaded after account selection"
                exit 0
            fi
            guest=$(python3 -c '
import re, sys, xml.etree.ElementTree as ET
try:
    for node in ET.fromstring(sys.stdin.read().strip()).iter("node"):
        if "Continue as guest" in (node.get("text"), node.get("content-desc")):
            x1, y1, x2, y2 = map(int, re.findall(r"\d+", node.get("bounds")))
            print((x1+x2)//2, (y1+y2)//2)
            break
except (ET.ParseError, ValueError):
    pass
' <<< "$hierarchy")
            if [[ -n "$guest" ]]; then
                read -r x y <<< "$guest"
                adb shell input tap "$x" "$y"
            fi
        fi
        sleep 2
    done
done
adb shell cat /sdcard/arcade-window.xml || true
adb logcat -d -b crash
exit 1
