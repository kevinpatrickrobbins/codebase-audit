#!/usr/bin/env python3
"""
Structure detection script for book-structurer skill.
Performs regex-based detection of common chapter and section patterns.

Usage: python3 detect_structure.py <path-to-cleaned-text>

This is a heuristic aid — the LLM should verify and adjust results.
Outputs detected patterns and chapter candidates to stdout as JSON.
"""

import json
import re
import sys
from collections import Counter

# Common chapter heading patterns, ordered by specificity
CHAPTER_PATTERNS = [
    {
        'name': 'CHAPTER_N_TITLE_SAMELINE',
        'regex': r'^(?:Chapter|CHAPTER)\s+(\d+)[:\.\s—–-]+\s*(.+)$',
        'description': 'Chapter N: Title on same line',
    },
    {
        'name': 'CHAPTER_N_TITLE_NEXTLINE',
        'regex': r'^(?:Chapter|CHAPTER)\s+(\d+)\s*$',
        'description': 'Chapter N on its own line (title on next line)',
    },
    {
        'name': 'PART_N',
        'regex': r'^(?:Part|PART)\s+(\d+|[IVXLC]+)[:\.\s—–-]*\s*(.*)$',
        'description': 'Part N with optional title',
    },
    {
        'name': 'ALLCAPS_HEADING',
        'regex': r'^([A-Z][A-Z\s&,\'-]{5,50})$',
        'description': 'ALL CAPS heading (potential chapter title)',
    },
    {
        'name': 'NUMBERED_SECTION',
        'regex': r'^(\d{1,3})\.\s+([A-Z][A-Z\s\',!?&-]{3,})$',
        'description': 'Numbered section: N. TITLE IN CAPS',
    },
    {
        'name': 'NUMBERED_SECTION_MIXED',
        'regex': r'^(\d{1,3})\.\s+([A-Z][A-Za-z\s\',!?&-]{3,})$',
        'description': 'Numbered section: N. Title in Mixed Case',
    },
]

def detect_patterns(text):
    """Scan text for chapter/section patterns and return candidates."""
    lines = text.split('\n')
    
    results = {
        'patterns_found': {},
        'chapters': [],
        'subsections': [],
        'front_matter_candidates': [],
        'back_matter_candidates': [],
    }
    
    pattern_counts = Counter()
    
    for i, line in enumerate(lines):
        stripped = line.strip()
        if not stripped:
            continue
        
        for pattern in CHAPTER_PATTERNS:
            match = re.match(pattern['regex'], stripped)
            if match:
                entry = {
                    'line_number': i + 1,
                    'text': stripped,
                    'pattern': pattern['name'],
                    'groups': list(match.groups()),
                }
                
                # Classify as chapter or subsection
                if pattern['name'].startswith('CHAPTER') or pattern['name'].startswith('PART'):
                    results['chapters'].append(entry)
                elif pattern['name'] == 'NUMBERED_SECTION' or pattern['name'] == 'NUMBERED_SECTION_MIXED':
                    results['subsections'].append(entry)
                elif pattern['name'] == 'ALLCAPS_HEADING':
                    # All-caps headings could be chapters or subsections
                    # Heuristic: if it's a common word like a chapter name, treat as chapter
                    results['chapters'].append(entry)
                
                pattern_counts[pattern['name']] += 1
                break  # Only match the most specific pattern
    
    # Detect front matter keywords
    front_keywords = ['INTRODUCTION', 'PREFACE', 'FOREWORD', 'ACKNOWLEDGMENT',
                      'DEDICATION', 'TABLE OF CONTENTS', 'CONTENTS']
    for i, line in enumerate(lines[:200]):  # Only check first 200 lines
        stripped = line.strip().upper()
        for kw in front_keywords:
            if kw in stripped:
                results['front_matter_candidates'].append({
                    'line_number': i + 1,
                    'text': line.strip(),
                    'keyword': kw,
                })
    
    # Detect back matter keywords
    back_keywords = ['BIBLIOGRAPHY', 'RESOURCES', 'REFERENCES', 'INDEX',
                     'ABOUT THE AUTHOR', 'APPENDIX', 'GLOSSARY', 'ENDNOTE',
                     'NOTES', 'AFTERWORD', 'EPILOGUE']
    for i, line in enumerate(lines):
        stripped = line.strip().upper()
        for kw in back_keywords:
            if kw in stripped and i > len(lines) * 0.5:  # Only in latter half
                results['back_matter_candidates'].append({
                    'line_number': i + 1,
                    'text': line.strip(),
                    'keyword': kw,
                })
    
    results['patterns_found'] = dict(pattern_counts)
    results['total_lines'] = len(lines)
    results['total_characters'] = len(text)
    
    return results


def main():
    if len(sys.argv) < 2:
        print("Usage: python3 detect_structure.py <path-to-cleaned-text>", file=sys.stderr)
        sys.exit(1)
    
    filepath = sys.argv[1]
    
    with open(filepath, 'r', encoding='utf-8') as f:
        text = f.read()
    
    results = detect_patterns(text)
    
    # Print human-readable summary to stderr
    print("=" * 60, file=sys.stderr)
    print("STRUCTURE DETECTION RESULTS", file=sys.stderr)
    print("=" * 60, file=sys.stderr)
    print(f"Total lines: {results['total_lines']:,}", file=sys.stderr)
    print(f"Total chars: {results['total_characters']:,}", file=sys.stderr)
    print(file=sys.stderr)
    
    print("Patterns found:", file=sys.stderr)
    for name, count in sorted(results['patterns_found'].items()):
        print(f"  {name}: {count}", file=sys.stderr)
    print(file=sys.stderr)
    
    print(f"Chapter candidates: {len(results['chapters'])}", file=sys.stderr)
    for ch in results['chapters'][:30]:
        print(f"  Line {ch['line_number']:5d}: {ch['text'][:70]}", file=sys.stderr)
    if len(results['chapters']) > 30:
        print(f"  ... and {len(results['chapters']) - 30} more", file=sys.stderr)
    print(file=sys.stderr)
    
    print(f"Subsection candidates: {len(results['subsections'])}", file=sys.stderr)
    for ss in results['subsections'][:20]:
        print(f"  Line {ss['line_number']:5d}: {ss['text'][:70]}", file=sys.stderr)
    if len(results['subsections']) > 20:
        print(f"  ... and {len(results['subsections']) - 20} more", file=sys.stderr)
    print(file=sys.stderr)
    
    if results['front_matter_candidates']:
        print("Front matter markers:", file=sys.stderr)
        for fm in results['front_matter_candidates']:
            print(f"  Line {fm['line_number']:5d}: {fm['text'][:70]}", file=sys.stderr)
        print(file=sys.stderr)
    
    if results['back_matter_candidates']:
        print("Back matter markers:", file=sys.stderr)
        for bm in results['back_matter_candidates']:
            print(f"  Line {bm['line_number']:5d}: {bm['text'][:70]}", file=sys.stderr)
        print(file=sys.stderr)
    
    # Print JSON to stdout for programmatic use
    print(json.dumps(results, indent=2))


if __name__ == '__main__':
    main()
