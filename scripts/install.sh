#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/setup-env.sh"
cd "$(dirname "$SCRIPT_DIR")"

pnpm install --no-frozen-lockfile
