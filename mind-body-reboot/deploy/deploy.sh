#!/usr/bin/env bash
set -euo pipefail

# Load .env if present
if [ -f "deploy/.env" ]; then
  export $(grep -v '^#' deploy/.env | xargs)
fi

VPS_USER="${VPS_USER:-root}"
VPS_HOST="${VPS_HOST:?Set VPS_HOST in deploy/.env}"
VPS_REMOTE_DIR="${VPS_REMOTE_DIR:-/var/www/mindbodyreboot}"

echo "Syncing app/ to ${VPS_USER}@${VPS_HOST}:${VPS_REMOTE_DIR} ..."
ssh "${VPS_USER}@${VPS_HOST}" "mkdir -p ${VPS_REMOTE_DIR}"
rsync -avz --delete app/ "${VPS_USER}@${VPS_HOST}:${VPS_REMOTE_DIR}/"

echo "Done. Verify at https://${DOMAIN:-erikhbush.com}${SUBPATH:-/mindbodyreboot}?mode=reset"
