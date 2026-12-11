# Site Integration — erikhbush.com

Mind Body Reboot ships inside `erikhinla/erikhbush.com` in two places:

| Path | Role |
|---|---|
| `mindbodyreboot/` | Live static app at `https://erikhbush.com/mindbodyreboot` |
| `mind-body-reboot/` | Full Cursor + VPS pack (rules, docs, deploy templates, marketing assets) |
| `brainbodyreboot/` | Thin redirect to `/mindbodyreboot` that preserves `?mode=reset` |

## Why this layout

Production nginx for erikhbush.com roots at `/srv/www/erikhbush/current` and stays untouched (`chattr +i`). Static folders under the release are enough — no separate `/var/www/mindbodyreboot` alias is required.

Legacy Body & Brain Reboot HTML is archived at:

`mind-body-reboot/archive/brainbodyreboot-index-legacy-20261204.html`

## Local preview

```bash
python3 -m http.server 8080 --directory mindbodyreboot
```

Open `http://localhost:8080/?mode=reset`.

## Ship to the VPS

Use `scripts/ship-release.sh` from this repo. It overlays `mindbodyreboot/*` and the `brainbodyreboot` redirect into a new release. The Cursor pack folder is not copied to the live tree.

## Optional Docker / alias deploy

`mind-body-reboot/deploy/` still contains Dockerfile, Compose, Caddy, and nginx snippets for a standalone or alias install. Prefer the release overlay above for erikhbush.com.
