#!/usr/bin/env bash
# Build Linux x64 Electron packages from pinned Code-OSS + product overlay.
# No root/sudo. Without LINUX_GPG_PRIVATE_KEY → unsigned-preview.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CACHE="$ROOT/.cache/vscode"
OUT="$ROOT/dist-artifacts/linux-x64-installer"
META="$ROOT/build-metadata"
LOG="$META/electron-installer-linux.log"
mkdir -p "$OUT" "$META"

WANT="v24.22.3"
HAVE="$(node -v)"
if [[ "$HAVE" != "$WANT" ]]; then
  echo "Node $HAVE != required $WANT — refusing Electron installer build" >&2
  cat > "$META/ELECTRON_INSTALLER_STATUS.md" <<EOF
# Electron installer status
- when: $(date -u +%Y-%m-%dT%H:%M:%SZ)
- platform: linux-x64
- success: false
- reason: node_mismatch have=$HAVE want=$WANT
EOF
  exit 2
fi

bash "$ROOT/scripts/fetch-upstream.sh"
bash "$ROOT/scripts/apply-product.sh"
node "$ROOT/scripts/prepare-linux-desktop-package.mjs" "$CACHE"
bash "$ROOT/scripts/bundle-extension.sh"

if grep -q 'marketplace\.visualstudio\.com' "$CACHE/product.json"; then
  echo "Marketplace URL leaked" >&2
  exit 1
fi
grep -q 'AI-HUB IDE' "$CACHE/product.json"
if grep -Eq '"quality"[[:space:]]*:' "$CACHE/product.json"; then
  echo "Merged product.json must omit quality" >&2
  exit 1
fi
if grep -q 'GitHub\.copilot' "$CACHE/product.json"; then
  echo "Merged product.json still contains GitHub Copilot product hooks" >&2
  exit 1
fi
if ! grep -q 'aihub.disabled-chat-agent' "$CACHE/product.json"; then
  echo "Merged product.json missing required defaultChatAgent stub" >&2
  exit 1
fi

# @vscode/ripgrep postinstall uses api.github.com unless the archive is already cached.
# Prefetch from the GitHub release download URL so CI is not blocked by unauthenticated 403s.
if [[ -z "${GITHUB_TOKEN:-}" && -n "${GH_TOKEN:-}" ]]; then
  export GITHUB_TOKEN="$GH_TOKEN"
fi
RG_CACHE="${TMPDIR:-/tmp}/vscode-ripgrep-cache-1.17.1"
RG_ASSET="ripgrep-v15.0.1-x86_64-unknown-linux-musl.tar.gz"
mkdir -p "$RG_CACHE"
if [[ ! -s "$RG_CACHE/$RG_ASSET" ]]; then
  echo "Prefetching $RG_ASSET for @vscode/ripgrep"
  curl -fsSL -o "$RG_CACHE/$RG_ASSET" \
    "https://github.com/microsoft/ripgrep-prebuilt/releases/download/v15.0.1/${RG_ASSET}"
fi

cd "$CACHE"
corepack enable
corepack prepare pnpm@12.26.0 --activate
if [[ ! -d node_modules ]]; then
  echo "pnpm install --frozen-lockfile (long)…"
  pnpm install --frozen-lockfile 2>&1 | tee "$LOG"
fi

# AIHUB_RELEASE_DEB_SEQUENCE_V1
# Build the application before preparing the Debian package.

TASKS="$(pnpm run gulp --tasks-simple 2>&1)"
CANDIDATE="vscode-linux-x64"

for task in \
  vscode-linux-x64 \
  vscode-linux-x64-prepare-deb \
  vscode-linux-x64-build-deb
do
  if ! grep -Fxq "$task" <<< "$TASKS"; then
    echo "Required gulp task unavailable: $task" | tee -a "$LOG"
    exit 1
  fi
done

echo "Building Linux application payload" | tee -a "$LOG"

pnpm run gulp vscode-linux-x64 2>&1 | tee -a "$LOG"

PAYLOAD="$ROOT/.cache/VSCode-linux-x64"

if [[ ! -d "$PAYLOAD/resources/app/extensions" ]]; then
  echo "Linux application payload missing: $PAYLOAD" | tee -a "$LOG"
  exit 1
fi

node "$ROOT/scripts/strip-copilot-payload.mjs" "$PAYLOAD"
node "$ROOT/scripts/apply-core-branding.mjs" "$PAYLOAD"
node "$ROOT/scripts/hide-builtin-ai-chrome.mjs" "$PAYLOAD"
node "$ROOT/scripts/grep-packaged-ui.mjs" "$PAYLOAD"

test -f "$PAYLOAD/resources/app/extensions/ai-hub/package.json"

echo "Preparing Debian package" | tee -a "$LOG"

pnpm run gulp vscode-linux-x64-prepare-deb 2>&1 | tee -a "$LOG"

echo "Building Debian package" | tee -a "$LOG"

pnpm run gulp vscode-linux-x64-build-deb 2>&1 | tee -a "$LOG"

CANDIDATE="vscode-linux-x64 + prepare-deb + build-deb"

# Collect common outputs
shopt -s globstar nullglob
FOUND=( .build/linux/**/*.deb .build/linux/**/*.rpm .build/linux/**/*.tar.gz \
  VSCode-linux-x64/*.tar.gz ../.build/linux/**/*.deb )
shopt -u nullglob
if [[ ${#FOUND[@]} -eq 0 ]]; then
  cat > "$META/ELECTRON_INSTALLER_STATUS.md" <<EOF
# Electron installer status
- when: $(date -u +%Y-%m-%dT%H:%M:%SZ)
- platform: linux-x64
- success: false
- reason: no_deb_rpm_tarball_after_gulp
- log: $LOG
EOF
  exit 1
fi

cp -f "${FOUND[@]}" "$OUT/" || true
DEB=""
for f in "${FOUND[@]}"; do
  case "$f" in
    *.deb) DEB="$f"; break ;;
  esac
done
if [[ -z "$DEB" ]]; then
  echo "Linux installer build produced no .deb" | tee -a "$LOG"
  exit 1
fi
cp -f "$DEB" "$OUT/aihub-ide-setup.deb"
test -s "$OUT/aihub-ide-setup.deb"
dpkg-deb --info "$OUT/aihub-ide-setup.deb"
test "$(dpkg-deb -f "$OUT/aihub-ide-setup.deb" Package)" = "aihub-ide"
test "$(dpkg-deb -f "$OUT/aihub-ide-setup.deb" Architecture)" = "amd64"
test -n "$(dpkg-deb -f "$OUT/aihub-ide-setup.deb" Depends)"
UNSIGNED=1
if [[ -n "${LINUX_GPG_PRIVATE_KEY:-}" ]]; then
  bash "$ROOT/scripts/sign-linux-artifact.sh" "$OUT"
  UNSIGNED=0
fi
if [[ "$UNSIGNED" -eq 1 ]]; then
  echo "unsigned-preview" > "$OUT/UNSIGNED_PREVIEW.txt"
fi

export AIHUB_PLATFORM=linux-x64-installer
export AIHUB_CHANNEL="${AIHUB_CHANNEL:-preview}"
export AIHUB_UNSIGNED="$UNSIGNED"
export AIHUB_ARTIFACT_KIND=electron-installer
mkdir -p "$ROOT/dist-artifacts/_staging"
cp -f "$ROOT/product/product.json" "$ROOT/ThirdPartyNotices.txt" "$ROOT/dist-artifacts/_staging/"
cp -f "$OUT"/* "$ROOT/dist-artifacts/_staging/" 2>/dev/null || true
node "$ROOT/scripts/write-artifact-metadata.mjs"

cat > "$META/ELECTRON_INSTALLER_STATUS.md" <<EOF
# Electron installer status
- when: $(date -u +%Y-%m-%dT%H:%M:%SZ)
- platform: linux-x64
- success: true
- unsigned: $UNSIGNED
- gulp_task: $CANDIDATE
- claim: NOT claimed until clean VM install/launch/update/uninstall smoke
EOF

echo "Installer artifacts in $OUT (unsigned=$UNSIGNED)"
