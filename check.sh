#!/usr/bin/env bash
# فحص إلزامي قبل أي نشر لميعادك. أي فشل = مفيش كوميت على main.
set -uo pipefail
cd "$(dirname "$0")"
# حماية إشعارات الموبايل: الـ id لازم يزيد دايمًا، ومفيش إشعار موجود يتمسح من غير قصد
node tools/push.mjs --check || exit 1
node tools/push.mjs --guard || exit 1
exec node tools/preflight.mjs "$@"
