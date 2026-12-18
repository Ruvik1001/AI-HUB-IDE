#!/usr/bin/env bash
# Detached GPG sign artifacts in a directory. Fail closed without key material.
set -euo pipefail
DIR="${1:?dir}"
if [[ -z "${LINUX_GPG_PRIVATE_KEY:-}" ]]; then
  echo "LINUX_GPG_PRIVATE_KEY missing" >&2
  exit 1
fi
TMP="$(mktemp)"
printf '%s\n' "$LINUX_GPG_PRIVATE_KEY" > "$TMP"
gpg --batch --import "$TMP"
rm -f "$TMP"
shopt -s nullglob
for f in "$DIR"/*.{deb,rpm,tar.gz,AppImage}; do
  [[ -f "$f" ]] || continue
  gpg --batch --yes --detach-sign --armor "$f"
  echo "signed $f"
done
