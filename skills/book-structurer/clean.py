#!/usr/bin/env python3
"""
Clean script for book-structurer skill.
Strips extraction artifacts from raw-extracted JSON and produces clean text.

Usage: python3 clean.py <path-to-raw-extracted.json> <output-path>

Operations:
- Joins all chunks into continuous text
- Removes page markers (-- N of M --)
- Removes common page headers/footers
- Normalizes whitespace
- Preserves paragraph structure
"""

import json
import re
import sys

def clean_text(chunks):
    """Clean and concatenate all chunks into a single text."""
    
    # Join all chunks
    full_text = '\n'.join(chunks)
    
    # Remove page markers: -- N of M --
    full_text = re.sub(r'\n*--\s*\d+\s*of\s*\d+\s*--\n*', '\n', full_text)
    
    # Remove common page header/footer patterns:
    # Pattern: "CHAPTER_TITLE | PAGE_NUMBER" or "PAGE_NUMBER | BOOK_TITLE"
    # e.g., "RELAXATION | 7" or "264 | 112 ACTING GAMES"
    full_text = re.sub(
        r'\n\s*[A-Z][A-Z\s&,\'-]+\s*\|\s*\d+\s*\n',
        '\n',
        full_text
    )
    full_text = re.sub(
        r'\n\s*\d+\s*\|\s*\d*\s*[A-Z][A-Za-z\s&,\'-]+\n',
        '\n',
        full_text
    )
    
    # Remove standalone page numbers on their own line
    full_text = re.sub(r'\n\s*\d{1,3}\s*\n', '\n', full_text)
    
    # Fix tab-broken words (common OCR artifact where words are split by tabs)
    # e.g., "infor\tmation" -> "information"
    # Be conservative: only fix when a tab appears mid-word (letter-tab-letter)
    full_text = re.sub(r'([a-z])\t([a-z])', r'\1\2', full_text)
    
    # Fix hyphenated line breaks (word broken across lines with hyphen)
    # e.g., "stu-\ndents" -> "students"
    full_text = re.sub(r'(\w)-\n\s*(\w)', r'\1\2', full_text)
    
    # Normalize whitespace: collapse multiple blank lines to double newline
    full_text = re.sub(r'\n{3,}', '\n\n', full_text)
    
    # Collapse multiple spaces/tabs to single space (within lines)
    lines = full_text.split('\n')
    cleaned_lines = []
    for line in lines:
        # Collapse internal whitespace but preserve leading whitespace
        stripped = line.lstrip()
        if stripped:
            cleaned = re.sub(r'[ \t]+', ' ', stripped)
            cleaned_lines.append(cleaned)
        else:
            cleaned_lines.append('')
    
    full_text = '\n'.join(cleaned_lines)
    
    # Final trim
    full_text = full_text.strip()
    
    return full_text


def main():
    if len(sys.argv) < 3:
        print("Usage: python3 clean.py <path-to-raw-extracted.json> <output-path>")
        sys.exit(1)
    
    input_path = sys.argv[1]
    output_path = sys.argv[2]
    
    with open(input_path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    chunks = data.get('chunks', [])
    
    if not chunks:
        print("ERROR: No chunks found in the input file.")
        sys.exit(1)
    
    print(f"Processing {len(chunks)} chunks...")
    
    cleaned = clean_text(chunks)
    
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(cleaned)
    
    # Stats
    line_count = cleaned.count('\n') + 1
    char_count = len(cleaned)
    word_count = len(cleaned.split())
    
    print(f"Output written to: {output_path}")
    print(f"  Lines:      {line_count:,}")
    print(f"  Characters: {char_count:,}")
    print(f"  Words:      {word_count:,}")


if __name__ == '__main__':
    main()
