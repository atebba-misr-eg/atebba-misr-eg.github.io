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

# ٠ج) السايت ماب من مصدره الوحيد — gen-pages بيدمج بلوكات قديمة فيها كروت noindex
node .github/scripts/sitemap.mjs || die "توليد السايت ماب فشل - مفيش نشر"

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

# ٤) استنى Pages يخلص: النسخة الجديدة + عدد صفوف data.csv الحي يطابق المحلي (Pages بيبني على مراحل)
WANT=$(grep -o 'app\.js?v=[a-z0-9]*' index.html | head -1 | cut -d= -f2)
ROWS=$(( $(grep -c '' data.csv) - 1 ))
BUILT=0
for i in $(seq 1 60); do
  LIVE=$(curl -fsS "https://atebba-misr-eg.github.io/?cb=$RANDOM" | grep -o 'app\.js?v=[a-z0-9]*' | head -1 | cut -d= -f2)
  LROWS=$(( $(curl -fsS "https://atebba-misr-eg.github.io/data.csv?cb=$RANDOM" | grep -c '') - 1 ))
  if [ "${LIVE:-}" = "$WANT" ] && [ "$LROWS" = "$ROWS" ]; then BUILT=1; break; fi
  sleep 10
done
if [ "$BUILT" != 1 ]; then
  say "تحذير: Pages لسه بيبني (نسخة $LIVE/$WANT · صفوف $LROWS/$ROWS) — مش هعمل rollback"
  say "OK: اتدفع على main ($(git rev-parse --short HEAD)) — الفحص الحي اتخطى لأن البناء لسه شغال"
  exit 0
fi
say "الصفحة الحية بقت على النسخة الجديدة ($WANT · $ROWS صف)"

# ٥) فحص حي + رجوع أوتوماتيك
if node tools/preflight.mjs --live; then
  git tag -f last-good >/dev/null 2>&1
  $GIT -c credential.helper='!f() { echo "username=x-access-token"; echo "password=$(cat '"$TOKEN_FILE"')"; }; f' push -f origin "refs/tags/last-good" >/dev/null 2>&1 && say "last-good اتحدّث على $(git rev-parse --short HEAD)"
  say "OK: النشر سليم"
  exit 0
fi

say "الفحص الحي فشل - بشوف last-good"
git fetch -q origin tag last-good --force || die "مش لاقي tag last-good"
GOOD=$(git rev-list -n1 last-good)
BEHIND=$(git rev-list --count "$GOOD..HEAD" 2>/dev/null || echo 999)
if [ "${BEHIND:-999}" -gt 40 ]; then
  say "FAIL: الفحص الحي فشل، و last-good متأخر بـ$BEHIND كوميت — مش هعمل rollback تلقائي (ده هيرجّع الموقع لورا). راجع يدويًا."
  exit 2
fi
git reset -q --hard "$GOOD" || die "الرجوع فشل"
push_with_token --force || die "بوش الرجوع فشل"
say "رجعت لـ $(git rev-parse --short HEAD) ($(git log -1 --format=%s))"
exit 2
