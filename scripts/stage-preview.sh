#!/usr/bin/env bash
# Stage this branch as a full-site preview at https://erikhbush.com/preview/<id>/
# Run as root on the VPS:  curl -fsSL <raw url of this file> | bash -s <id> [branch]
# Copies the live site (assets linked, not copied), overlays the branch's pages,
# styles and scripts, then points every root-relative link at the preview folder.
set -euo pipefail
ID="${1:?preview id}"
BRANCH="${2:-claude/project-thread-p18359}"
LIVE=/srv/www/erikhbush/current
RAW="https://raw.githubusercontent.com/erikhinla/erikhbush.com/$BRANCH"
# previews live in the served release's own preview folder
V="$(readlink -f "$LIVE")/preview"
[ -d "$V" ] || { echo "preview root not found: $V"; exit 1; }
P="$V/$ID"
PFX="/preview/$ID"
rm -rf "$P" && mkdir -p "$P"
rsync -a --exclude assets --exclude preview "$LIVE/" "$P/"
ln -sfn "$(readlink -f "$LIVE")/assets" "$P/assets"
for f in MANIFEST.json agentic-era/ae.css agentic-era/aec.css agentic-era/aec.js agentic-era/aesc.css agentic-era/index.html agentic-era/sc/LICENSE.txt agentic-era/sc/scrollcraft.css agentic-era/sc/scrollcraft.js arrows.css benefit-track.css benefit-track.js benefit-track.json brainbodyreboot/index.html contextmatters/appendix.css contextmatters/cm-light.css contextmatters/cm3.css contextmatters/cmsc.css contextmatters/cmsc.js contextmatters/exhibits-data.js contextmatters/exhibits.js contextmatters/exhibits/index.html contextmatters/fonts/OFL-JetBrainsMono.txt contextmatters/index.html contextmatters/sysml-v2/index.html ddd.js experience.css experience.js hang.html home/home.css home/home.js night/build.css night/build.js night/scene.js night/builds/reddit-report.jpg assets/b2c-couple.mp4 assets/b2c-couple.jpg assets/couple-fog.mp4 assets/couple-fog.jpg night/builds/voice-call.jpg night/builds/bbr-open.jpg home/hub-ui-1.jpg home/hub-ui-2.jpg arva/arva.js night/builds/production-hub-trailer.mp4 night/builds/production-hub-trailer.jpg night/fonts/instrument.woff2 night/fonts/newsreader-italic.woff2 night/fonts/newsreader.woff2 night/media/builds.jpg night/media/builds.mp4 night/media/contact.jpg night/media/contact.mp4 night/media/intro.jpg night/media/intro.mp4 night/media/scan.jpg night/media/scan.mp4 night/media/writing.jpg night/media/writing.mp4 night/media/scan-clear.jpg night/media/scan-clear.mp4 night/builds/reel/reddit_169.mp4 night/builds/reel/reddit_169.jpg night/builds/reel/reddit_916.mp4 night/builds/reel/reddit_916.jpg night/builds/reel/ph_169.mp4 night/builds/reel/ph_169.jpg night/builds/reel/ph_916.mp4 night/builds/reel/ph_916.jpg night/builds/reel/voice_169.mp4 night/builds/reel/voice_169.jpg night/builds/reel/voice_916.mp4 night/builds/reel/voice_916.jpg night/builds/reel/bbr_169.mp4 night/builds/reel/bbr_169.jpg night/builds/reel/bbr_916.mp4 night/builds/reel/bbr_916.jpg index.html media.js method.js pages.css privacy.html promptingcircumstance/build-off-the-foundation/index.html promptingcircumstance/index.html promptingcircumstance/just-stay-silent/index.html promptingcircumstance/passing-notes/index.html promptingcircumstance/rss.xml promptingcircumstance/send-me-the-link/index.html production-hub/index.html reddit-growth-kit/index.html voice-sales-assistant/index.html question-notes.js questions.js reading.js robots.txt scan.html scrollcraft.css scrollcraft.js sitemap.xml story.css story.html story.js terms.html thestorm.html typeset.js ; do
  mkdir -p "$P/$(dirname "$f")"
  curl -fsSL -o "$P/$f" "$RAW/$f" || { echo "fetch failed: $f"; exit 1; }
done
find "$P" -path "$P/assets" -prune -o -type f \( -name '*.html' -o -name '*.css' \) -print0 | xargs -0 sed -i -E \
  -e "s#=\"/([^/\"])#=\"$PFX/\1#g" \
  -e "s#=\"/\"#=\"$PFX/\"#g" \
  -e "s#url\((['\"]?)/([^/])#url(\1$PFX/\2#g" \
  -e "s#$PFX/(scan|story|privacy|terms|thestorm|hang)([\"\#?])#$PFX/\1.html\2#g"
chown -R --reference="$V" "$P"
find "$P" -path "$P/assets" -prune -o -type d -exec chmod 755 {} +
find "$P" -path "$P/assets" -prune -o -type f -exec chmod 644 {} +
echo "OK https://erikhbush.com$PFX/"
