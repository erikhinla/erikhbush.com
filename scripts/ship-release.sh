#!/usr/bin/env bash
# Ship this branch live on erikhbush.com as a new release, keeping the old one for rollback.
# Run as root on the VPS:  curl -fsSL <raw url of this file> | bash -s <release-id> [branch]
# The live folders are chattr-locked (immutable). This run checks and unlocks first,
# prints every lock it lifts, and puts each one back on exit, even on failure.
set -euo pipefail
ID="${1:?release id}"
BRANCH="${2:-claude/project-thread-p18359}"
ROOT=/srv/www/erikhbush
RAW="https://raw.githubusercontent.com/erikhinla/erikhbush.com/$BRANCH"
OLD=$(readlink -f "$ROOT/current")
NEW="$ROOT/releases/$ID"
locked() { lsattr -d "$1" 2>/dev/null | awk '{print $1}' | grep -q '[ia]'; }
echo "lock check:"; lsattr -d "$ROOT" "$ROOT/releases" "$OLD" 2>/dev/null | sed 's/^/  /'
[ -e "$NEW" ] && lsattr -d "$NEW" | sed 's/^/  /'

# Unlock first: every folder this run writes to, plus a leftover copy of this release.
RELOCK=()
for d in "$ROOT" "$ROOT/releases" "$OLD"; do
  if locked "$d"; then chattr -i -a "$d"; RELOCK+=("$d"); echo "unlocked for this run: $d"; fi
done
OLD_LOCKED=0; printf '%s\n' "${RELOCK[@]:-}" | grep -qx "$OLD" && OLD_LOCKED=1
restore() {
  for d in "${RELOCK[@]:-}"; do [ -n "$d" ] && [ -e "$d" ] && chattr +i "$d" && echo "locked again: $d"; done
  return 0
}
trap restore EXIT

if [ -e "$NEW" ]; then
  [ "$(readlink -f "$NEW")" = "$OLD" ] && { echo "$NEW is the live release already; pick a new release id"; exit 1; }
  KEEP="$NEW.kept-$(date +%Y%m%d%H%M%S)"
  mv "$NEW" "$KEEP"; echo "kept earlier copy of this release id as $KEEP (not deleted)"
fi

# Hardlinked copy, unless some live file is itself locked: a hardlink shares the
# lock, so those files could not be replaced. Then a full copy (locks are not copied).
LOCKED_FILES=$(lsattr -R "$OLD" 2>/dev/null | awk 'length($1) >= 10 && $1 ~ /^[-A-Za-z]+$/ && $1 ~ /[ia]/ {n++} END{print n+0}')
echo "locked files inside the live release: $LOCKED_FILES"
if [ "$LOCKED_FILES" = 0 ] && cp -al "$OLD" "$NEW" 2>/dev/null; then
  echo "copy: hardlinked"
else
  rm -rf "$NEW"
  NEED=$(du -sk "$OLD" | cut -f1); FREE=$(df -Pk "$ROOT/releases" | awk 'NR==2{print $4}')
  [ "$FREE" -gt $((NEED + 512000)) ] || { echo "not enough disk for a full copy: need ${NEED}K, free ${FREE}K (live untouched)"; exit 1; }
  cp -a "$OLD" "$NEW"
  chattr -R -i -a "$NEW" 2>/dev/null || true
  echo "copy: full"
fi

for f in MANIFEST.json agentic-era/ae.css agentic-era/aec.css agentic-era/aec.js agentic-era/aesc.css agentic-era/index.html agentic-era/sc/LICENSE.txt agentic-era/sc/scrollcraft.css agentic-era/sc/scrollcraft.js arrows.css benefit-track.css benefit-track.js benefit-track.json brainbodyreboot/index.html contextmatters/appendix.css contextmatters/cm-light.css contextmatters/cm3.css contextmatters/cmsc.css contextmatters/cmsc.js contextmatters/exhibits-data.js contextmatters/exhibits.js contextmatters/exhibits/index.html contextmatters/fonts/OFL-JetBrainsMono.txt contextmatters/index.html contextmatters/sysml-v2/index.html ddd.js experience.css experience.js hang.html home/home.css home/home.js home/storefront.css night/build.css night/build.js night/builds/reddit-report.jpg night/builds/reddit-kit.mp4 night/builds/reddit-kit.jpg night/builds/hub.mp4 night/builds/hub.jpg night/builds/voice.mp4 night/builds/voice.jpg night/fonts/instrument.woff2 night/fonts/newsreader-italic.woff2 night/fonts/newsreader.woff2 night/media/builds.jpg night/media/builds.mp4 night/media/contact.jpg night/media/contact.mp4 night/media/intro.jpg night/media/intro.mp4 night/media/scan.jpg night/media/scan.mp4 night/media/writing.jpg night/media/writing.mp4 night/media/scan-clear.jpg night/media/scan-clear.mp4 night/builds/reel/reddit_169.mp4 night/builds/reel/reddit_169.jpg night/builds/reel/reddit_916.mp4 night/builds/reel/reddit_916.jpg night/builds/reel/ph_169.mp4 night/builds/reel/ph_169.jpg night/builds/reel/ph_916.mp4 night/builds/reel/ph_916.jpg night/builds/reel/voice_169.mp4 night/builds/reel/voice_169.jpg night/builds/reel/voice_916.mp4 night/builds/reel/voice_916.jpg night/builds/reel/bbr_169.mp4 night/builds/reel/bbr_169.jpg night/builds/reel/bbr_916.mp4 night/builds/reel/bbr_916.jpg index.html media.js method.js pages.css privacy.html promptingcircumstance/build-off-the-foundation/index.html promptingcircumstance/index.html promptingcircumstance/just-stay-silent/index.html promptingcircumstance/passing-notes/index.html promptingcircumstance/rss.xml promptingcircumstance/send-me-the-link/index.html production-hub/index.html reddit-growth-kit/index.html voice-sales-assistant/index.html question-notes.js questions.js reading.js robots.txt scan.html scrollcraft.css scrollcraft.js sitemap.xml story.css story.html story.js terms.html thestorm.html typeset.js ; do
  mkdir -p "$NEW/$(dirname "$f")"
  rm -f "$NEW/$f"
  curl -fsSL -o "$NEW/$f" "$RAW/$f" || { echo "fetch failed: $f (live untouched)"; rm -rf "$NEW"; exit 1; }
done
grep -q 'id="fog"' "$NEW/index.html" || { echo "overlay check failed (live untouched)"; rm -rf "$NEW"; exit 1; }
chown -R --reference="$OLD" "$NEW"
find "$NEW" -type d -exec chmod 755 {} +
find "$NEW" -type f -exec chmod 644 {} +
[ "$OLD_LOCKED" = 1 ] && chattr +i "$NEW"
ln -sfn "$NEW" "$ROOT/current"
echo "LIVE: $NEW"
for u in / /reddit-growth-kit /production-hub /voice-sales-assistant /scan /story /contextmatters/ /contextmatters/exhibits/ /contextmatters/sysml-v2/ /agentic-era/ /promptingcircumstance/ /brainbodyreboot /thestorm /privacy /terms /typeset.js; do
  printf '%s %s\n' "$(curl -s -o /dev/null -w '%{http_code}' "https://erikhbush.com$u")" "$u"
done
printf 'night fog home: %s\n' "$(curl -s https://erikhbush.com/ | grep -c 'id="fog"' || true)"
for u in /night/media/intro.mp4 /night/media/scan-clear.mp4 /night/builds/reel/ph_169.mp4 /night/builds/reel/ph_916.mp4 /night/fonts/newsreader.woff2; do printf '%s %s\n' "$(curl -s -o /dev/null -w '%{http_code}' "https://erikhbush.com$u")" "$u"; done
printf 'new headline: %s\n' "$(curl -s https://erikhbush.com/agentic-era/ | grep -c 'Context shifts at every handoff' || true)"
if locked "$ROOT" || printf '%s\n' "${RELOCK[@]:-}" | grep -qx "$ROOT"; then
  echo "ROLLBACK: chattr -i $ROOT; ln -sfn $OLD $ROOT/current; chattr +i $ROOT"
else
  echo "ROLLBACK: ln -sfn $OLD $ROOT/current"
fi
