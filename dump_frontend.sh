#!/usr/bin/env bash
set -euo pipefail

SRC_DIR="${1:-src}"
OUTPUT_FILE="${2:-frontend.txt}"

if [ ! -d "$SRC_DIR" ]; then
  echo "Error: '$SRC_DIR' directory not found." >&2
  exit 1
fi

# Resolve absolute path of output file so we never accidentally ingest it
OUTPUT_ABS="$(cd "$(dirname "$OUTPUT_FILE")" && pwd)/$(basename "$OUTPUT_FILE")"

# Reset or create output file
: > "$OUTPUT_FILE"

# Write directory tree (falls back to find if 'tree' is not installed)
{
  echo "===================="
  echo "Directory Tree"
  echo "===================="
  echo ""
  if command -v tree >/dev/null 2>&1; then
    tree -a -I ".DS_Store" "$SRC_DIR"
  else
    find -L "$SRC_DIR" -not -name ".DS_Store" | LC_ALL=C sort
  fi
  echo ""
} >> "$OUTPUT_FILE"

is_binary_file() {
  local f="$1"
  # Treat empty files as text so they aren't misclassified as binary
  [ ! -s "$f" ] && return 1
  if command -v file >/dev/null 2>&1; then
    [[ "$(file --mime-encoding -b "$f")" == "binary" ]]
  else
    ! grep -Iq . "$f"
  fi
}

included_count=0
skipped_count=0

# Follow symlinks (-L) and iterate over every file in src/
while IFS= read -r file; do
  # Skip the output file itself if it happens to live inside SRC_DIR
  file_abs="$(cd "$(dirname "$file")" && pwd)/$(basename "$file")"
  if [ "$file_abs" = "$OUTPUT_ABS" ]; then
    continue
  fi

  # Skip OS junk and common media/font assets (Bash 3.2 / macOS compatible)
  base_name="$(basename "$file")"
  lower_name="$(printf '%s' "$base_name" | tr '[:upper:]' '[:lower:]')"
  case "$lower_name" in
    .ds_store|thumbs.db|\
    *.png|*.jpg|*.jpeg|*.gif|*.svg|*.ico|*.webp|*.avif|\
    *.woff|*.woff2|*.ttf|*.eot|*.otf|\
    *.mp4|*.webm|*.mp3|*.wav|*.pdf|*.zip|*.gz|*.tar)
      skipped_count=$((skipped_count + 1))
      continue
      ;;
  esac

  # Skip any remaining binary files automatically
  if is_binary_file "$file"; then
    skipped_count=$((skipped_count + 1))
    continue
  fi

  # Warn and continue if a file isn't readable instead of aborting
  if [ ! -r "$file" ]; then
    echo "Warning: Cannot read '$file', skipping." >&2
    skipped_count=$((skipped_count + 1))
    continue
  fi

  {
    echo "--------------------"
    echo "File: /$file"
    echo "--------------------"
    echo ""
    cat "$file"
    echo ""
    echo ""
  } >> "$OUTPUT_FILE"

  included_count=$((included_count + 1))
done < <(find -L "$SRC_DIR" -type f | LC_ALL=C sort)

echo "Done! Included $included_count files (skipped $skipped_count binary/asset files) from '$SRC_DIR' into '$OUTPUT_FILE'."