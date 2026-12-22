# ArVA (Architected Voice Agent)

Chat and voice guide for erikhbush.com. A small Node service (arva/server) calls claude-haiku-5-5 with the fact sheet in arva/kb, answers only from it, and takes a message for erik when it cannot. The widget (arva/arva.js) is one script tag on each page.

- Facts live in arva/kb/*.md. Edit a file, redeploy, done. The sheet is the only source ArVA answers from.
- Messages: saved to ARVA_DATA_DIR/messages.jsonl and relayed to erik by SMS (Twilio) and/or Telegram. Delivery channels are set in /etc/arva.env.
- Digest of messages and handed-off questions: node arva/admin-digest.js
- Live check: bash arva/test/smoke.sh
- Deploy files: arva/deploy (systemd unit, nginx location, env template).
- Offline test with a stand-in model: node arva/test/mock.js, then run the server with ARVA_ANTHROPIC_URL=http://127.0.0.1:8799.
