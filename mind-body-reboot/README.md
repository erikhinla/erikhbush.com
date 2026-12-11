# Mind Body Reboot — Complete Cursor & VPS Hosting Pack

A quiet, mobile-first recovery utility and private in-home bodywork booking web app for **Erik H. Bush**. Built to run as an unlisted subpage on your personal domain (such as `erikhbush.com/mindbodyreboot` or `/brainbodyreboot`), completely separate from your AI workflow and advertising business.

## Folder Structure

```text
mind-body-reboot/
├── .cursorrules                     # Global Cursor rules (brand voice, design system, guardrails)
├── .cursor/
│   └── rules/
│       ├── brand-voice.mdc          # Strict copywriting & tone guardrails
│       └── architecture.mdc         # App structure, tokens, and VPS conventions
├── app/
│   ├── index.html                   # Mind -> Body -> Reboot mobile-first web app
│   ├── styles.css                   # Sunlit limestone, liquid-glass, smoked eucalyptus UI
│   ├── app.js                       # 4-4-6 orb + Web Audio + haptics + 2-tap Body Check + State Card PNG + Google Calendar Pass
│   ├── manifest.webmanifest         # Add-to-Home-Screen PWA support
│   └── robots.txt                   # Keeps the subpage unlisted from search engines
├── deploy/
│   ├── Dockerfile                   # Lightweight nginx:alpine container
│   ├── docker-compose.yml           # Ready for VPS Docker hosting
│   ├── nginx.conf                   # Production Nginx config (subpath or standalone)
│   ├── Caddyfile                    # Automatic HTTPS Caddy alternative
│   ├── deploy.sh                    # One-command SSH/rsync deploy script
│   ├── .env.example                 # Practitioner email, domain, subpath, analytics IDs
│   └── VPS_SETUP_GUIDE.md           # Step-by-step Ubuntu/Debian VPS guide
├── docs/
│   ├── BRAND_AND_PRODUCT_BRIEF.md   # Canonical Mind Body Reboot brief
│   ├── MARKETING_ASSET_PACK.md      # Complete multi-platform copy, ads, scripts & rollout plan
│   └── PHOTO_CURATION_GUIDE.md      # Portrait selection & photo rules
├── prompts/
│   └── CURSOR_PROMPTS.md            # Ready-to-paste Cursor Agent prompts for editing & deployment
└── assets/
    ├── generated/                   # 2 Infographic Posters (3:4) + 5 IG Carousel Slides (4:5)
    └── portraits/                   # Drop your approved grey blazer & armchair portraits here
```

## Quickstart in Cursor

This pack lives inside `erikhinla/erikhbush.com`. The live subpath is the sibling folder `../mindbodyreboot/` (keep `app/` and that folder in sync when you edit).

1. Open the erikhbush.com repo in **Cursor** (rules under `.cursor/rules/` still apply when editing inside this pack).
2. Preview the live subpath:
   ```bash
   python3 -m http.server 8080 --directory mindbodyreboot
   ```
   Or from this pack folder: `python3 -m http.server 8080 --directory app`
3. Open `http://localhost:8080/?mode=reset` on desktop or mobile view.
4. Open `prompts/CURSOR_PROMPTS.md` to customize practitioner contact details, add portraits, connect analytics, or ship via `scripts/ship-release.sh`.
5. Read `SITE_INTEGRATION.md` for how `/mindbodyreboot` and `/brainbodyreboot` relate on the VPS.
