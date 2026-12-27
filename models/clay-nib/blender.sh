#!/bin/bash
# usage: blender.sh script.py [args]  - runs Blender with no window, prints the script's log
cd "$(dirname "$0")"; W="$(pwd -W)"; S="$1"; shift; \rm -f run.log done
"$(cygpath -u "$LOCALAPPDATA")/Microsoft/WindowsApps/blender-launcher.exe" -b --factory-startup --python "$W/wrap.py" -- "$W/$S" "$W" "$@" >/dev/null 2>&1
for i in $(seq 1 560); do [ -f done ] && break; sleep 1; done
cat run.log; [ -f done ] || echo "NO DONE MARKER"
