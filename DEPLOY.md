# Deploy erikhbush.com home-20261129-agentic (run as root on the VPS)

    readlink /srv/www/erikhbush/current
    mkdir -p /srv/www/erikhbush/releases/home-20261129-agentic
    rsync -a /srv/www/tbtx-previews/20261129-erikhbush-home/ /srv/www/erikhbush/releases/home-20261129-agentic/
    ln -sfn /srv/www/erikhbush/releases/home-20261129-agentic /srv/www/erikhbush/current

Verify after swap:

    curl -s https://erikhbush.com | grep -c "Keep work moving"   # -> 1
    curl -s -o /dev/null -w "%{http_code}\n" https://erikhbush.com/scan  # -> 200
    curl -s -o /dev/null -w "%{http_code}\n" https://erikhbush.com/mindbodyreboot  # -> 200
    curl -s -o /dev/null -w "%{http_code}\n" https://erikhbush.com/mindbodyreboot/?mode=reset  # -> 200
    curl -s -o /dev/null -w "%{http_code}\n" https://erikhbush.com/brainbodyreboot  # -> 200 (redirect page)
    curl -s https://erikhbush.com | grep -c "transformby10x.ai"  # -> 0

Bundled: /mindbodyreboot is the live Mind Body Reboot app (modular HTML/CSS/JS pack).
/brainbodyreboot keeps a thin client redirect to /mindbodyreboot that preserves ?mode=reset.
Legacy monolithic Body & Brain Reboot HTML is archived in the repo at
mind-body-reboot/archive/brainbodyreboot-index-legacy-20261204.html (not shipped live).
Cursor rules, deploy templates, and marketing assets live under mind-body-reboot/
and are not overlaid by ship-release.sh.

    test -f mindbodyreboot/index.html && test -f mindbodyreboot/app.js
    # Preview: python3 -m http.server 8080 --directory mindbodyreboot

Rollback (instant, no reload):

    ln -sfn /srv/www/erikhbush/releases/home-20261118-t852 /srv/www/erikhbush/current

Notes:
- No nginx reload needed; the vhost root is /srv/www/erikhbush/current (symlink).
- Do NOT delete the old release folder (rollback target).
- /etc/nginx/sites-available/erikhbush.com stays untouched (chattr +i, correct state).
- Repo sync afterward: the staged home line still lives only on the VPS; push it to
  erikhinla/erikhbush.com as one commit (Erik's key is read-only for agents).
