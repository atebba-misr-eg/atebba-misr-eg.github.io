#!/usr/bin/env bash
# نشر ميعادك: فحص محلي -> هاش للكاش -> كوميت وبوش -> فحص حي -> رجوع أوتوماتيك لو فشل
set -uo pipefail
cd "$(dirname "$0")/.."
REPO="atebba-misr-eg/atebba-misr-eg.github.io"
TOKEN_FILE="${GITHUB_TOKEN_FILE:-$(ls -1 "$HOME"/.vault/*/password 2>/dev/null | head -1)}"
MSG="${1:-نشر تلقائي}"
BRANCH=main

say(){ printf '%s\n' "$*"; }
die(){ say "FAIL: $*"; exit 1; }

[ -r "$TOKEN_FILE" ] || die "ملف التوكن مش موجود: $TOKEN_FILE"

GIT="git -c credential.helper= -c http.https://github.com/.extraheader="
push_with_token(){
  $GIT -c credential.helper='!f() { echo "username=x-access-token"; echo "password=$(cat '"$TOKEN_FILE"')"; }; f' push "$@" origin "$BRANCH"
}

# ٠) إعادة توليد صفحات الكروت من data.csv — إجبارى، ولو فشل مفيش نشر
export NODE_PATH="${NODE_PATH:-/tmp/toolsnpm/node_modules}"
node tools/gen-pages.mjs --repo . --out . || die "توليد صفحات الكروت فشل - مفيش نشر"
# ٠ب) توحيد الهيد (أيقونات + og + بيانات WebSite) في كل الصفحات
node tools/head-seo.mjs --write || die "توحيد الهيد فشل - مفيش نشر"

# ١) فحص محلي إلزامي
bash check.sh || die "الفحص المحلي فشل - مفيش نشر"

# ٢) هاش جديد للكاش
node tools/bump-cache.mjs | tail -3

# ٣) كوميت وبوش
git add -A
if git diff --cached --quiet; then
  say "مفيش تغييرات جديدة"
else
  git -c user.name="miadak-bot" -c user.email="rizkm781@gmail.com" commit -q -m "$MSG" || die "الكوميت فشل"
  say "كوميت: $(git rev-parse --short HEAD)"
fi
push_with_token || die "البوش فشل (صلاحية التوكن؟)"

# ٤) استنى Pages يخلص
WANT=$(grep -o 'app\.js?v=[a-z0-9]*' index.html | head -1 | cut -d= -f2)
for i in $(seq 1 30); do
  LIVE=$(curl -fsS "https://atebba-misr-eg.github.io/?cb=$RANDOM" | grep -o 'app\.js?v=[a-z0-9]*' | head -1 | cut -d= -f2)
  [ "$LIVE" = "$WANT" ] && break
  sleep 6
done
[ "${LIVE:-}" = "$WANT" ] || say "تحذير: الصفحة الحية لسه على نسخة قديمة ($LIVE) والمتوقع ($WANT)"

# ٥) فحص حي + رجوع أوتوماتيك
if node tools/preflight.mjs --live; then
  git tag -f last-good >/dev/null 2>&1
  $GIT push -f origin "refs/tags/last-good" >/dev/null 2>&1 && say "last-good اتحدّث على $(git rev-parse --short HEAD)"
  say "OK: النشر سليم"
  exit 0
fi

say "الفحص الحي فشل - برجع لآخر last-good"
git fetch -q origin tag last-good --force || die "مش لاقي tag last-good"
GOOD=$(git rev-list -n1 last-good)
git reset -q --hard "$GOOD" || die "الرجوع فشل"
push_with_token --force || die "بوش الرجوع فشل"
say "رجعت لـ $(git rev-parse --short HEAD) ($(git log -1 --format=%s))"
exit 2
