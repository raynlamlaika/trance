#!/usr/bin/env python3

import os
import json

# --- Configuration ---
# Add the file extensions you want to include (must be a tuple with leading dots)
TARGET_EXTENSIONS = ('.sh', '.conf', '.jsx', '.json', '.css', '.html', '.js', 'Dockerfile')

# Folders to exclude completely from the search (must have a trailing comma if single item)
EXCLUDED_DIRS = ('node_modules', '.git', '__pycache__')

# The name of the output JSON file
OUTPUT_FILENAME = 'project_data.json'

# The root directory to start searching from ('.' means current directory)
ROOT_DIR = '.'
# --- End of Configuration ---


def pack_files_to_json():
    """
    Finds specified extension files, ALL empty files, and empty folders in the 
    directory tree and packs them into a single JSON file, excluding specified directories.
    """
    all_files_data = {}
    
    print(f"Starting file search in root directory: '{os.path.abspath(ROOT_DIR)}'")
    print(f"Looking for extensions: {TARGET_EXTENSIONS}")
    print(f"Excluding directories: {EXCLUDED_DIRS}")
    print("-" * 30)

    # os.walk recursively explores the directory tree
    for dirpath, dirnames, filenames in os.walk(ROOT_DIR):
        # Modify dirnames in-place to skip excluded directories entirely
        dirnames[:] = [d for d in dirnames if d not in EXCLUDED_DIRS]

        # Check for empty folder (no subdirectories and no files)
        if not dirnames and not filenames:
            rel_dir_path = os.path.relpath(dirpath, ROOT_DIR).replace('\\', '/')
            if rel_dir_path != '.':
                folder_key = rel_dir_path + '/'
                all_files_data[folder_key] = None
                print(f"  [+] Added empty folder: {folder_key}")
            continue

        for filename in filenames:
            file_path = os.path.join(dirpath, filename)
            
            # Create a clean, relative path for the JSON key
            relative_path = os.path.relpath(file_path, ROOT_DIR).replace('\\', '/')

            # Skip the script itself if it's in the directory
            if relative_path == os.path.basename(__file__):
                continue
            
            # Check if file is empty (size == 0)
            try:
                is_empty = os.path.getsize(file_path) == 0
            except OSError:
                is_empty = False

            # Check if file matches target extensions
            is_target_extension = filename.endswith(TARGET_EXTENSIONS)

            # Include if it matches the extension OR is an empty file
            if is_target_extension or is_empty:
                try:
                    with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                        content = f.read()
                        all_files_data[relative_path] = content
                        if is_empty:
                            print(f"  [+] Added empty file: {relative_path}")
                        else:
                            print(f"  [+] Added: {relative_path}")
                except Exception as e:
                    print(f"  [!] Error reading {file_path}: {e}")

    # Write the collected data to the JSON file
    try:
        with open(OUTPUT_FILENAME, 'w', encoding='utf-8') as f:
            # 'indent=2' makes the JSON file human-readable
            json.dump(all_files_data, f, indent=2, ensure_ascii=False)
        
        print("-" * 30)
        print(f"\n✅ Success! All data written to '{OUTPUT_FILENAME}'")
        print(f"    Total entries packed: {len(all_files_data)}")

    except Exception as e:
        print(f"\n❌ Error writing to JSON file: {e}")


if __name__ == "__main__":
    pack_files_to_json()