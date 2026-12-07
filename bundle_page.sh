#!/usr/bin/env sh

set -e

if [ -z "$1" ]; then
  echo "Usage: $0 <path/to/+page.svelte> [output_file.txt]"
  exit 1
fi

# Resolve the absolute path of the target file regardless of current directory
target_file=$(python3 -c 'import os, sys; print(os.path.realpath(sys.argv[1]))' "$1")

if [ ! -f "$target_file" ]; then
  echo "Error: File not found -> $1"
  exit 1
fi

# Find the SvelteKit 'src' directory by walking up from the target file
search_dir=$(dirname "$target_file")
src_dir=""
while [ "$search_dir" != "/" ]; do
  if [ "$(basename "$search_dir")" = "src" ] && [ -d "$search_dir/lib" ]; then
    src_dir="$search_dir"
    break
  fi
  search_dir=$(dirname "$search_dir")
done

if [ -z "$src_dir" ]; then
  echo "Error: Could not locate the 'src/' directory containing 'lib/' above $target_file"
  exit 1
fi

# Default output filename based on parent folder name (e.g., product_bundle.txt)
parent_dir=$(dirname "$target_file")
parent_name=$(basename "$parent_dir" | tr -d '[]')
if [ -z "$parent_name" ]; then
  parent_name=$(basename "$(dirname "$parent_dir")" | tr -d '()[]')
fi
out_file="${2:-${parent_name}_bundle.txt}"

# Recursively parse imports, avoid duplicates, and write the bundle
python3 - "$target_file" "$src_dir" "$out_file" << 'EOF'
import os, re, sys

target_file = sys.argv[1]
src_dir = sys.argv[2]
out_file = sys.argv[3]
lib_dir = os.path.join(src_dir, "lib")

visited = set()
files_to_bundle = []

# Matches static JS/Svelte/CSS imports: import ... from '...' or import '...'
import_pattern = re.compile(r"""import\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]""")

def resolve_import(imp_path, current_file_dir):
    if imp_path.startswith("$lib/"):
        base = os.path.join(lib_dir, imp_path[5:])
    elif imp_path.startswith("."):
        base = os.path.normpath(os.path.join(current_file_dir, imp_path))
    else:
        return None  # Ignore external packages like 'svelte' or '$app/stores'

    candidates = [
        base,
        f"{base}.svelte",
        f"{base}.js",
        f"{base}.ts",
        os.path.join(base, "index.js"),
        os.path.join(base, "index.ts"),
    ]
    for c in candidates:
        if os.path.isfile(c):
            return os.path.realpath(c)
    return None

def collect_files(file_path):
    if file_path in visited:
        return
    visited.add(file_path)
    files_to_bundle.append(file_path)

    try:
        with open(file_path, "r", encoding="utf-8") as f:
            content = f.read()
    except Exception:
        return

    current_dir = os.path.dirname(file_path)
    for match in import_pattern.findall(content):
        resolved = resolve_import(match, current_dir)
        if resolved:
            collect_files(resolved)

collect_files(target_file)

project_root = os.path.dirname(src_dir)
with open(out_file, "w", encoding="utf-8") as out:
    for fpath in files_to_bundle:
        rel_path = os.path.relpath(fpath, project_root)
        out.write("=" * 80 + "\n")
        out.write(f"FILE: {rel_path}\n")
        out.write("=" * 80 + "\n\n")
        with open(fpath, "r", encoding="utf-8") as f:
            out.write(f.read().rstrip() + "\n\n")

print(f"Bundled {len(files_to_bundle)} files into '{out_file}':")
for fpath in files_to_bundle:
    print(f"  - {os.path.relpath(fpath, project_root)}")
EOF