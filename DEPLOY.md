# Deploy erikhbush.com home-20261129-agentic (run as root on the VPS)

    readlink /srv/www/erikhbush/current
    mkdir -p /srv/www/erikhbush/releases/home-20261129-agentic
    rsync -a /srv/www/tbtx-previews/20261129-erikhbush-home/ /srv/www/erikhbush/releases/home-20261129-agentic/
    ln -sfn /srv/www/erikhbush/releases/home-20261129-agentic /srv/www/erikhbush/current

Verify after swap:

    curl -s https://erikhbush.com | grep -c "Keep work moving"   # -> 1
    curl -s -o /dev/null -w "%{http_code}\n" https://erikhbush.com/scan  # -> 200
    curl -s -o /dev/null -w "%{http_code}\n" https://erikhbush.com/brainbodyreboot  # -> 200
    curl -s https://erikhbush.com | grep -c "transformby10x.ai"  # -> 0

Bundled 2026-11-29: /brainbodyreboot (Body & Brain Reboot, Erik 11-26 ruling off-pause)
ships inside this same release folder at brainbodyreboot/index.html, byte-identical to
the validated Cloud Hermes file (99,805 bytes, sha256 below). One swap = both changes;
this kills the ordering conflict (adding bbr to the old live tree would 404 on swap).

    sha256sum brainbodyreboot/index.html
    # 4a9553fa4a856f674f748bd13a52d02540c5d847cdd588e4f03401af77fe877a
    # (identical to source: ~/tbtx-drive-audit/deploy-prep/brainbodyreboot_index.html)

Rollback (instant, no reload):

    ln -sfn /srv/www/erikhbush/releases/home-20261118-t852 /srv/www/erikhbush/current

Notes:
- No nginx reload needed; the vhost root is /srv/www/erikhbush/current (symlink).
- Do NOT delete the old release folder (rollback target).
- /etc/nginx/sites-available/erikhbush.com stays untouched (chattr +i, correct state).
- Repo sync afterward: the staged home line still lives only on the VPS; push it to
  erikhinla/erikhbush.com as one commit (Erik's key is read-only for agents).
