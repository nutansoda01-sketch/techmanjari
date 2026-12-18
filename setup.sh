#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ ! -x .venv/bin/python ]]; then
  for candidate in "${PYTHON:-python3}" python3.12 python3.11; do
    if "$candidate" -c 'import sys; sys.exit(sys.version_info[:2] not in ((3,11),(3,12)))' 2>/dev/null; then
      "$candidate" -m venv .venv
      break
    fi
  done
fi
[[ -x .venv/bin/python ]] || { echo "Install Python 3.11 or 3.12 first."; exit 1; }
exec .venv/bin/python scripts/setup.py

