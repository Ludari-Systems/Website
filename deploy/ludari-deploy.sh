#!/usr/bin/env bash
# Ludari Auto-Deploy (Pull-Variante)
# Holt neue Commits von GitHub (main) und kopiert die Website nach $WEB_DIR.
# Läuft als User "deploy" per Cron. Lädt NIE etwas zu GitHub hoch.
# php/, cache/ und stats/ am Server werden nicht angefasst.
set -euo pipefail

REPO_URL="https://github.com/Ludari-Systems/Website.git"
BRANCH="main"
REPO_DIR="${REPO_DIR:-$HOME/website-repo}"
WEB_DIR="${WEB_DIR:-/var/www/ludari}"

log() { echo "[$(date '+%F %T')] $*"; }

STATE_FILE="$HOME/.ludari-deployed-commit"   # wird erst NACH erfolgreichem Upload geschrieben

if [ ! -d "$REPO_DIR/.git" ]; then
    git clone --quiet --depth 1 --branch "$BRANCH" "$REPO_URL" "$REPO_DIR"
fi

cd "$REPO_DIR"
git fetch --quiet --depth 1 origin "$BRANCH"
NEW_COMMIT="$(git rev-parse FETCH_HEAD)"

if [ "$NEW_COMMIT" = "$(cat "$STATE_FILE" 2>/dev/null)" ] && [ "${1:-}" != "--force" ]; then
    exit 0  # nix Neues
fi

git reset --quiet --hard FETCH_HEAD

# Sicherheitscheck: Server-only Dateien dürfen nie aus dem Repo kommen
if git ls-files | grep -qE '^(php|cache|stats)/|(^|/)\.env$|config\.local\.php$'; then
    log "ABBRUCH: verbotene Dateien im Repo gefunden – nichts deployed."
    exit 1
fi

rsync -rl --checksum --omit-dir-times --no-perms --no-owner --no-group \
    --exclude '.git/' --exclude '.github/' --exclude 'deploy/' \
    --exclude 'README.md' --exclude '.gitignore' \
    --exclude 'php/' --exclude 'cache/' --exclude 'stats/' \
    "$REPO_DIR/" "$WEB_DIR/"

echo "$NEW_COMMIT" > "$STATE_FILE"
log "Deployed $(git rev-parse --short HEAD): $(git log -1 --format=%s)"
