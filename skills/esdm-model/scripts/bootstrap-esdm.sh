#!/usr/bin/env sh
#
# bootstrap-esdm.sh — download the ESDM CLI binary for the current OS/arch into a
# project-local directory (default: ./.esdm/bin), WITHOUT touching the system PATH.
#
# It is idempotent: if a working binary is already present it does nothing but
# print the path. On success it prints the absolute path to the binary on stdout
# (all progress/diagnostics go to stderr) so a caller can capture it:
#
#     ESDM_BIN="$(sh bootstrap-esdm.sh)"
#
# Reference: https://www.esdm.io/getting-started/installing-esdm/
#
# Configuration (environment variables):
#   ESDM_VERSION      Release to install            (default: 0.12.0)
#   ESDM_INSTALL_DIR  Where to place the binary      (default: $PWD/.esdm/bin)
#   ESDM_BASE_URL     Download host                  (default: the official S3 bucket)
#
set -eu

ESDM_VERSION="${ESDM_VERSION:-0.12.0}"
ESDM_BASE_URL="${ESDM_BASE_URL:-https://esdm.s3.fr-par.scw.cloud}"
INSTALL_DIR="${ESDM_INSTALL_DIR:-$PWD/.esdm/bin}"

log() { printf '==> %s\n' "$*" >&2; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

# --- Detect OS --------------------------------------------------------------
uname_s="$(uname -s 2>/dev/null || echo unknown)"
case "$uname_s" in
  Linux)                         OS=linux;   EXT="" ;;
  Darwin)                        OS=darwin;  EXT="" ;;
  MINGW*|MSYS*|CYGWIN*|Windows*) OS=windows; EXT=".exe" ;;
  *) die "unsupported operating system: $uname_s (see https://www.esdm.io/getting-started/installing-esdm/)" ;;
esac

# --- Detect architecture ----------------------------------------------------
uname_m="$(uname -m 2>/dev/null || echo unknown)"
case "$uname_m" in
  x86_64|amd64)   ARCH=amd64 ;;
  aarch64|arm64)  ARCH=arm64 ;;
  *) die "unsupported CPU architecture: $uname_m" ;;
esac

TARGET="${INSTALL_DIR}/esdm${EXT}"

# --- Idempotency: already installed & working? ------------------------------
if [ -x "$TARGET" ] && "$TARGET" version >/dev/null 2>&1; then
  log "esdm already present at $TARGET"
  printf '%s\n' "$TARGET"
  exit 0
fi

binary="esdm-${OS}-${ARCH}${EXT}"
url="${ESDM_BASE_URL}/${ESDM_VERSION}/${binary}"

log "Installing ESDM ${ESDM_VERSION} for ${OS}/${ARCH}"
mkdir -p "$INSTALL_DIR"
tmp="${INSTALL_DIR}/.esdm.download.$$"
trap 'rm -f "$tmp"' EXIT

# --- Download ---------------------------------------------------------------
log "Downloading ${url}"
if command -v curl >/dev/null 2>&1; then
  curl --fail --location --silent --show-error -o "$tmp" "$url" \
    || die "download failed: $url"
elif command -v wget >/dev/null 2>&1; then
  wget -q -O "$tmp" "$url" || die "download failed: $url"
else
  die "neither curl nor wget is available to download the binary"
fi

# --- Verify checksum (known versions only; best-effort otherwise) -----------
expected=""
if [ "$ESDM_VERSION" = "0.12.0" ] && [ "$OS" = "linux" ]; then
  case "$ARCH" in
    amd64) expected="635d10c78bb1f1413d65a8a96f0d11e90e8de26e36b8301ff69f101ca8853768" ;;
    arm64) expected="2fd3477151aa78d83b65ae83dea6732ea9aa7b4b40d203d096dc264dab3318eb" ;;
  esac
fi
if [ -n "$expected" ]; then
  if command -v sha256sum >/dev/null 2>&1; then
    actual="$(sha256sum "$tmp" | awk '{print $1}')"
  elif command -v shasum >/dev/null 2>&1; then
    actual="$(shasum -a 256 "$tmp" | awk '{print $1}')"
  else
    actual=""
  fi
  if [ -n "$actual" ] && [ "$actual" != "$expected" ]; then
    die "checksum mismatch for ${binary}: expected ${expected}, got ${actual}"
  fi
  [ -n "$actual" ] && log "Checksum OK"
else
  log "no pinned checksum for ${ESDM_VERSION}/${OS}/${ARCH}; skipping verification"
fi

# --- Install & post-download steps ------------------------------------------
# (see https://www.esdm.io/getting-started/installing-esdm/#post-download-steps)
chmod +x "$tmp" 2>/dev/null || true
mv "$tmp" "$TARGET"
trap - EXIT

# macOS: a downloaded binary may carry a quarantine attribute that blocks
# execution ("cannot be opened because the developer cannot be verified").
# Strip it; harmless/no-op when absent or on other platforms.
if [ "$OS" = "darwin" ] && command -v xattr >/dev/null 2>&1; then
  xattr -d com.apple.quarantine "$TARGET" 2>/dev/null || true
fi

log "Installed esdm to ${TARGET}"
"$TARGET" version >&2 || die "the downloaded binary did not run"

printf '%s\n' "$TARGET"
