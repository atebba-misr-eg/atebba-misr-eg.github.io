#!/usr/bin/env bash
# فحص إلزامي قبل أي نشر لميعادك. أي فشل = مفيش كوميت على main.
set -uo pipefail
cd "$(dirname "$0")"
exec node tools/preflight.mjs "$@"
