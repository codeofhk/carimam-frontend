#!/usr/bin/env bash
set -e

SOURCE_DIR="$(pwd)"
TARGET_DIR="$SOURCE_DIR/../carimam-public"

echo "Source: $SOURCE_DIR"
echo "Target: $TARGET_DIR"

# Make sure target exists
if [ ! -d "$TARGET_DIR" ]; then
    echo "ERROR: Target directory does not exist: $TARGET_DIR"
    exit 1
fi

# --------------------------------------------------
# 1. Copy the home route
# --------------------------------------------------

mkdir -p "$TARGET_DIR/src/routes"

cp "$SOURCE_DIR/src/routes/(home)/+page.svelte" \
   "$TARGET_DIR/src/routes/+page.svelte"

cp "$SOURCE_DIR/src/routes/(home)/+layout.svelte" \
   "$TARGET_DIR/src/routes/+layout.svelte"


# --------------------------------------------------
# 2. Copy all homepage components
# --------------------------------------------------

mkdir -p "$TARGET_DIR/src/lib/components"

cp -R "$SOURCE_DIR/src/lib/components/homepage" \
      "$TARGET_DIR/src/lib/components/"


# --------------------------------------------------
# 3. Copy public images/logos
# --------------------------------------------------

mkdir -p "$TARGET_DIR/static/images"

if [ -d "$SOURCE_DIR/static/images/logos" ]; then
    cp -R "$SOURCE_DIR/static/images/logos" \
          "$TARGET_DIR/static/images/"
fi


# --------------------------------------------------
# 4. Copy other homepage static assets if needed
# --------------------------------------------------

# Copy robots.txt if it exists
if [ -f "$SOURCE_DIR/static/robots.txt" ]; then
    cp "$SOURCE_DIR/static/robots.txt" \
       "$TARGET_DIR/static/robots.txt"
fi


echo
echo "========================================"
echo "Public homepage files copied successfully"
echo "========================================"
echo
echo "Target:"
echo "$TARGET_DIR"
echo
echo "Next:"
echo "cd $TARGET_DIR"
echo "npm run dev"
