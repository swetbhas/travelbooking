#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/setup-env.sh"
cd "$(dirname "$SCRIPT_DIR")"

cleanup() {
  :
}

trap cleanup EXIT INT TERM

nohup python3 -m http.server 5173 >/tmp/travelbooking-http.log 2>&1 </dev/null &
echo "Travel Edit is running at http://localhost:5173/"
