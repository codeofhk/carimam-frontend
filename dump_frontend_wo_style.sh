
#!/usr/bin/env bash

SRC_DIR="src"
OUTPUT_FILE="frontend.txt"

if [ ! -d "$SRC_DIR" ]; then
  echo "Error: '$SRC_DIR' directory not found."
  exit 1
fi

: > "$OUTPUT_FILE"

if command -v tree >/dev/null 2>&1; then
  {
    echo "===================="
    echo "Directory Tree"
    echo "===================="
    echo ""
    tree "$SRC_DIR"
    echo ""
  } >> "$OUTPUT_FILE"
fi

find "$SRC_DIR" -type f \
  ! -iname "*.png" \
  ! -iname "*.jpg" \
  ! -iname "*.jpeg" \
  ! -iname "*.gif" \
  ! -iname "*.svg" \
  ! -iname "*.ico" \
  ! -iname "*.webp" \
  ! -iname "*.woff" \
  ! -iname "*.woff2" \
  ! -iname "*.ttf" \
  ! -iname "*.eot" \
  | sort | while IFS= read -r file; do
    {
      echo "--------------------"
      echo "File: /$file"
      echo "--------------------"
      echo ""

      # Remove all multiline <style> blocks
      perl -0777 -pe 's/<style\b[^>]*>.*?<\/style>//sg' "$file"

      echo ""
      echo ""
    } >> "$OUTPUT_FILE"
  done

echo "Done! Contents of '$SRC_DIR' saved to '$OUTPUT_FILE'."
