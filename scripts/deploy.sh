#!/usr/bin/env bash
#
# Deploy script for Kanopi Kita frontend (Next.js).
#
# Dijalankan di server produksi oleh GitHub Actions melalui SSH:
#   ssh ... 'bash -s' < scripts/deploy.sh
#
# Strategi:
#   - Build ke direktori terpisah (.next-new) sambil service lama tetap jalan.
#   - Setelah build sukses, .next lama dipindah ke .next-prev dan build baru
#     dipasang sebagai .next, lalu service di-restart (downtime ~1-2 detik).
#   - Jika package.json / package-lock.json berubah, service dihentikan dulu
#     selama npm ci agar tidak ada request yang membaca node_modules setengah jadi.
#
set -Eeuo pipefail

APP_DIR="${APP_DIR:-/root/kanopi/kanopi-apps/frontend}"
SERVICE="${SERVICE:-kanopi-frontend}"
BRANCH="${BRANCH:-main}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:3001/login}"
LOCK_FILE="${LOCK_FILE:-/tmp/kanopi-frontend-deploy.lock}"
HEALTH_RETRIES="${HEALTH_RETRIES:-30}"
HEALTH_INTERVAL_SECONDS="${HEALTH_INTERVAL_SECONDS:-2}"

NEW_BUILD_DIR="$APP_DIR/.next-new"
PREV_BUILD_DIR="$APP_DIR/.next-prev"
CURRENT_BUILD_DIR="$APP_DIR/.next"

log() {
  printf '[deploy %s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"
}

fail() {
  log "ERROR: $*"
  exit 1
}

command -v git >/dev/null 2>&1 || fail "git tidak ditemukan"
command -v npm >/dev/null 2>&1 || fail "npm tidak ditemukan"
command -v flock >/dev/null 2>&1 || fail "flock tidak ditemukan"
command -v curl >/dev/null 2>&1 || fail "curl tidak ditemukan"

[ -d "$APP_DIR/.git" ] || fail "$APP_DIR bukan repository git"
cd "$APP_DIR"

# Cegah dua deploy berjalan bersamaan.
exec 9>"$LOCK_FILE"
flock -n 9 || fail "Deploy lain sedang berjalan (lock: $LOCK_FILE)"

PREV_COMMIT="$(git rev-parse HEAD)"
NEED_INSTALL=0
SWAPPED=0

rollback() {
  local exit_code=$?

  if [ "$exit_code" -eq 0 ]; then
    return
  fi

  log "Deploy gagal (exit $exit_code). Rollback ke $PREV_COMMIT..."

  rm -rf "$NEW_BUILD_DIR" || true

  if [ "$SWAPPED" -eq 1 ] && [ -d "$PREV_BUILD_DIR" ]; then
    rm -rf "$CURRENT_BUILD_DIR" || true
    mv "$PREV_BUILD_DIR" "$CURRENT_BUILD_DIR" || true
  fi

  git reset --hard "$PREV_COMMIT" || true

  # Kembalikan node_modules yang sesuai dengan lockfile commit lama.
  if [ "$NEED_INSTALL" -eq 1 ]; then
    NEXT_TELEMETRY_DISABLED=1 npm ci --no-audit --no-fund || true
  fi

  systemctl restart "$SERVICE" || true

  log "Rollback selesai."
  log "Periksa log: journalctl -u $SERVICE -n 100 --no-pager"
}
trap rollback EXIT

log "Commit aktif saat ini: $PREV_COMMIT"
log "Mengambil kode terbaru dari origin/$BRANCH..."
git fetch --prune origin "$BRANCH"
git reset --hard "origin/$BRANCH"

# Install dependencies hanya jika lockfile berubah atau node_modules hilang.
if [ ! -d "$APP_DIR/node_modules" ] ||
  ! git diff --quiet "$PREV_COMMIT" HEAD -- package.json package-lock.json; then
  NEED_INSTALL=1
fi

if [ "$NEED_INSTALL" -eq 1 ]; then
  log "Dependency berubah. Service dihentikan sementara selama npm ci..."
  systemctl stop "$SERVICE" || true
  NEXT_TELEMETRY_DISABLED=1 npm ci --no-audit --no-fund
else
  log "Dependency tidak berubah, npm ci dilewati."
fi

log "Build ke $NEW_BUILD_DIR (service lama tetap berjalan)..."
rm -rf "$NEW_BUILD_DIR"
# Hapus cache TypeScript dan tipe rute build lama; jika tidak, tsconfig masih
# memuat .next/types lama dan build gagal saat rute dipindahkan/dihapus.
rm -rf "$CURRENT_BUILD_DIR/types" "$CURRENT_BUILD_DIR/dev/types" "$APP_DIR/tsconfig.tsbuildinfo"
NEXT_DIST_DIR=".next-new" NEXT_TELEMETRY_DISABLED=1 npm run build
[ -f "$NEW_BUILD_DIR/BUILD_ID" ] || fail "Build tidak menghasilkan $NEW_BUILD_DIR/BUILD_ID"

log "Swap build directory..."
rm -rf "$PREV_BUILD_DIR"
if [ -d "$CURRENT_BUILD_DIR" ]; then
  mv "$CURRENT_BUILD_DIR" "$PREV_BUILD_DIR"
fi
mv "$NEW_BUILD_DIR" "$CURRENT_BUILD_DIR"
SWAPPED=1

log "Restart service $SERVICE..."
systemctl restart "$SERVICE"

log "Menunggu service siap..."
for attempt in $(seq 1 "$HEALTH_RETRIES"); do
  if systemctl is-active --quiet "$SERVICE" &&
    curl -fsS -o /dev/null --max-time 5 "$HEALTH_URL"; then
    trap - EXIT
    log "Deploy sukses. Commit aktif: $(git rev-parse --short HEAD)"
    log "Build sebelumnya disimpan di $PREV_BUILD_DIR untuk rollback manual."
    exit 0
  fi
  sleep "$HEALTH_INTERVAL_SECONDS"
done

fail "Health check gagal setelah restart ($HEALTH_URL)"
