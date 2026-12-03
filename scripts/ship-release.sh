#!/usr/bin/env bash
# Ship this branch live on erikhbush.com as a new release, keeping the old one for rollback.
# Run as root on the VPS:  curl -fsSL <raw url of this file> | bash -s <release-id> [branch]
# The live folders are chattr-locked (immutable). The lock is lifted only on the
# folders that need a new entry, only for this run, and put back on exit, even on failure.
set -euo pipefail
ID="${1:?release id}"
BRANCH="${2:-claude/project-thread-p18359}"
ROOT=/srv/www/erikhbush
RAW="https://raw.githubusercontent.com/erikhinla/erikhbush.com/$BRANCH"
OLD=$(readlink -f "$ROOT/current")
NEW="$ROOT/releases/$ID"
[ -e "$NEW" ] && { echo "$NEW already exists"; exit 1; }

locked() { lsattr -d "$1" 2>/dev/null | awk '{print $1}' | grep -q i; }
RELOCK=()
for d in "$ROOT" "$ROOT/releases"; do
  if locked "$d"; then chattr -i "$d"; RELOCK+=("$d"); echo "unlocked for this run: $d"; fi
done
OLD_LOCKED=0; locked "$OLD" && OLD_LOCKED=1
restore() {
  for d in "${RELOCK[@]:-}"; do [ -n "$d" ] && chattr +i "$d" && echo "locked again: $d"; done
}
trap restore EXIT

# Hardlinked copy when the old files allow it; a full copy otherwise.
if ! cp -al "$OLD" "$NEW" 2>/dev/null; then
  rm -rf "$NEW"
  NEED=$(du -sk "$OLD" | cut -f1); FREE=$(df -Pk "$ROOT/releases" | awk 'NR==2{print $4}')
  [ "$FREE" -gt $((NEED + 512000)) ] || { echo "not enough disk for a full copy: need ${NEED}K, free ${FREE}K (live untouched)"; exit 1; }
  cp -a "$OLD" "$NEW"
  lsattr -R "$NEW" 2>/dev/null | awk '$1 ~ /i/ {print $2}' | while read -r p; do chattr -i "$p"; done
fi

for f in MANIFEST.json agentic-era/ae.css agentic-era/aec.css agentic-era/aec.js agentic-era/aesc.css agentic-era/index.html agentic-era/sc/LICENSE.txt agentic-era/sc/scrollcraft.css agentic-era/sc/scrollcraft.js arrows.css benefit-track.css benefit-track.js benefit-track.json brainbodyreboot/index.html contextmatters/appendix.css contextmatters/cm-light.css contextmatters/cm3.css contextmatters/cmsc.css contextmatters/cmsc.js contextmatters/exhibits-data.js contextmatters/exhibits.js contextmatters/exhibits/index.html contextmatters/fonts/OFL-JetBrainsMono.txt contextmatters/index.html contextmatters/sysml-v2/index.html ddd.js experience.css experience.js hang.html home/home.css home/home.js index.html media.js method.js pages.css privacy.html promptingcircumstance/build-off-the-foundation/index.html promptingcircumstance/index.html promptingcircumstance/just-stay-silent/index.html promptingcircumstance/passing-notes/index.html promptingcircumstance/rss.xml promptingcircumstance/send-me-the-link/index.html question-notes.js questions.js reading.js robots.txt scan.html scrollcraft.css scrollcraft.js sitemap.xml story.css story.html story.js terms.html thestorm.html typeset.js ; do
  mkdir -p "$NEW/$(dirname "$f")"
  rm -f "$NEW/$f"
  curl -fsSL -o "$NEW/$f" "$RAW/$f" || { echo "fetch failed: $f (live untouched)"; rm -rf "$NEW"; exit 1; }
done
grep -q typeset.js "$NEW/index.html" || { echo "overlay check failed (live untouched)"; rm -rf "$NEW"; exit 1; }
chown -R --reference="$OLD" "$NEW"
find "$NEW" -type d -exec chmod 755 {} +
find "$NEW" -type f -exec chmod 644 {} +
[ "$OLD_LOCKED" = 1 ] && chattr +i "$NEW"
ln -sfn "$NEW" "$ROOT/current"
echo "LIVE: $NEW"
for u in / /scan /story /contextmatters/ /contextmatters/exhibits/ /contextmatters/sysml-v2/ /agentic-era/ /promptingcircumstance/ /brainbodyreboot /thestorm /privacy /terms /typeset.js; do
  printf '%s %s\n' "$(curl -s -o /dev/null -w '%{http_code}' "https://erikhbush.com$u")" "$u"
done
printf 'fog links on home: %s\n' "$(curl -s https://erikhbush.com/ | grep -c '#fog' || true)"
printf 'new headline: %s\n' "$(curl -s https://erikhbush.com/agentic-era/ | grep -c 'Context shifts at every handoff' || true)"
if locked "$ROOT" || printf '%s\n' "${RELOCK[@]:-}" | grep -qx "$ROOT"; then
  echo "ROLLBACK: chattr -i $ROOT; ln -sfn $OLD $ROOT/current; chattr +i $ROOT"
else
  echo "ROLLBACK: ln -sfn $OLD $ROOT/current"
fi
