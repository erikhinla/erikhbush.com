# VPS Hosting Guide — Mind Body Reboot

The live app is pure static HTML, CSS, and JavaScript. It requires zero Node runtime or database on your VPS and loads in under 200ms on mobile.

On erikhbush.com production, prefer the repo-root layout:

- Live files: `mindbodyreboot/` (served from `/srv/www/erikhbush/current/mindbodyreboot`)
- Ship with: `scripts/ship-release.sh` (nginx site config stays untouched)

See `SITE_INTEGRATION.md` in this pack.

## Option 1: Host as an Unlisted Subpath via release overlay (recommended)

1. Merge this pack into `erikhinla/erikhbush.com` so `mindbodyreboot/` is on the branch you ship.
2. On the VPS, run `scripts/ship-release.sh` with a new release id and that branch.
3. Verify in a mobile browser: `https://erikhbush.com/mindbodyreboot?mode=reset`
4. Confirm `/brainbodyreboot?mode=reset` lands on the same app with the query kept.

## Option 1b: Standalone alias deploy (optional)

1. Copy `deploy/.env.example` to `deploy/.env` and fill in `VPS_USER`, `VPS_HOST`, and `VPS_REMOTE_DIR`.
2. Deploy the files from your local machine:
   ```bash
   chmod +x deploy/deploy.sh
   ./deploy/deploy.sh
   ```
3. Only if the site root does not already serve the folder, paste the `location` block from `deploy/nginx.subpath.conf` into Nginx.
4. Test and reload Nginx:
   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   ```
5. Verify in a mobile browser: `https://erikhbush.com/mindbodyreboot?mode=reset`

## Option 2: Docker Compose (Behind Existing Reverse Proxy)

```bash
cd deploy
docker compose up -d --build
```
This binds the app to `127.0.0.1:8088`, which you can reverse-proxy from Nginx, Caddy, or Traefik.

## Option 3: Caddy (Automatic HTTPS)

Copy `deploy/Caddyfile` into `/etc/caddy/Caddyfile`, adjust your domain or subpath, and run:
```bash
sudo systemctl reload caddy
```
