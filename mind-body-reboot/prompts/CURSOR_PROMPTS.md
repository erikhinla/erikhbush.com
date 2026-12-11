# Ready-to-Paste Cursor Prompts — Mind Body Reboot

Open Cursor Composer (`Cmd+I` / `Ctrl+I`) inside this repo and paste any prompt below. `.cursorrules` will keep all edits aligned with your brand voice and visual system.

---

## 1. Configure Practitioner Email, Subpath & Portraits
> Update `app/app.js` so `CONFIG.practitionerEmail` is `[YOUR_EMAIL]` and `CONFIG.sitePathLabel` is `erikhbush.com/mindbodyreboot?mode=reset`. Add my circular cropped grey blazer portrait from `assets/portraits/erik-blazer.jpg` neatly into the Reboot Pass header and a subtle "About Erik" drawer without cluttering the 60-second Mind screen.

## 2. Add Meta Pixel & GA4 Event Tracking
> Add the Meta Pixel base script (ID: `[YOUR_PIXEL_ID]`) and GA4 tag (ID: `[YOUR_GA4_ID]`) into `app/index.html`. Verify that `trackEvent('Reset_Started')`, `trackEvent('BodyCheck_Completed')`, and `trackEvent('SessionPass_Booked')` in `app/app.js` fire cleanly with zero console errors.

## 3. Deploy to My Ubuntu/Debian VPS
> Help me configure `deploy/.env` and `deploy/nginx.subpath.conf` to host `app/` at `erikhbush.com/mindbodyreboot` on my VPS (IP: `[YOUR_VPS_IP]`, user: `[YOUR_SSH_USER]`), keeping `/brainbodyreboot` redirecting to `/mindbodyreboot` while preserving `?mode=reset`. Walk me through running `deploy/deploy.sh` and verifying SSL and `X-Robots-Tag: noindex, nofollow`.

## 4. Connect a Real Booking Backend (Optional Upgrade)
> Keep the Apple-Wallet Reboot Pass UI in `app/index.html` and `app/styles.css`, but wire the form submission in `app/app.js` to send a JSON payload to my n8n / webhook URL `[YOUR_WEBHOOK_URL]` before opening the Google Calendar invite so I receive an instant SMS or email confirmation.

## 5. Generate Additional Branded Social Pages or Printable Flyers
> Using the design tokens in `app/styles.css` (sunlit limestone `#EAE6DE`, warm alabaster `#F7F5F0`, smoked eucalyptus `#1F564F`, Fraunces + Plus Jakarta Sans + IBM Plex Mono), create a print-ready HTML page `app/flyer.html` that renders cleanly to PDF for local gym/club handoffs with a QR code pointing to `erikhbush.com/mindbodyreboot?mode=reset`.

## 6. Copy Audit Against Voice Guardrails
> Audit every string in `app/index.html` and `app/app.js` against `.cursor/rules/brand-voice.mdc`. Flag and rewrite any exclamation marks, filler words, percentages, or spa clichés so every line stays plain, kind, and focused on felt outcomes.
