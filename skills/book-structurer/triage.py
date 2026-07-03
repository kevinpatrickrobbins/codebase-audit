#!/usr/bin/env python3
"""
Triage script for book-structurer skill.
Assesses the quality of a raw-extracted JSON file from a PDF extraction pipeline.

Usage: python3 triage.py <path-to-raw-extracted.json>

Outputs a quality report to stdout with:
- Overall quality rating (GOOD / PARTIAL / UNUSABLE)
- Chunk statistics
- Page coverage analysis
- Sample content preview
"""

import json
import re
import sys

def strip_page_markers(text):
    """Remove -- N of M -- page markers from text."""
    return re.sub(r'--\s*\d+\s*of\s*\d+\s*--', '', text)

def analyze_chunk(chunk):
    """Analyze a single chunk and return stats."""
    raw_length = len(chunk)
    stripped = strip_page_markers(chunk).strip()
    content_length = len(stripped)
    
    # Count page markers to estimate page coverage
    markers = re.findall(r'--\s*(\d+)\s*of\s*(\d+)\s*--', chunk)
    page_numbers = [int(m[0]) for m in markers]
    total_pages = int(markers[0][1]) if markers else 0
    
    # Check for OCR garbage (high ratio of non-alphanumeric characters)
    if content_length > 0:
        alnum_count = sum(1 for c in stripped if c.isalnum() or c.isspace())
        alnum_ratio = alnum_count / content_length
    else:
        alnum_ratio = 0
    
    return {
        'raw_length': raw_length,
        'content_length': content_length,
        'page_numbers': page_numbers,
        'total_pages': total_pages,
        'alnum_ratio': alnum_ratio,
        'has_content': content_length > 50,
        'preview': stripped[:200] if stripped else '[EMPTY]'
    }

def main():
    if len(sys.argv) < 2:
        print("Usage: python3 triage.py <path-to-raw-extracted.json>")
        sys.exit(1)
    
    filepath = sys.argv[1]
    
    with open(filepath, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    metadata = data.get('metadata', {})
    chunks = data.get('chunks', [])
    
    print("=" * 70)
    print("BOOK EXTRACTION QUALITY REPORT")
    print("=" * 70)
    print()
    print(f"Title:        {metadata.get('title', 'Unknown')[:80]}")
    print(f"Source:       {metadata.get('original_file', 'Unknown')[:80]}")
    print(f"Chunks:       {len(chunks)}")
    print(f"Processed at: {metadata.get('processed_at', 'Unknown')}")
    print()
    
    if not chunks:
        print("RATING: UNUSABLE")
        print("Reason: No chunks found in the file.")
        sys.exit(0)
    
    # Analyze all chunks
    analyses = [analyze_chunk(c) for c in chunks]
    
    # Compute aggregate stats
    total_content_chars = sum(a['content_length'] for a in analyses)
    chunks_with_content = sum(1 for a in analyses if a['has_content'])
    content_ratio = chunks_with_content / len(chunks) if chunks else 0
    avg_content_length = total_content_chars / len(chunks) if chunks else 0
    
    # Page coverage
    all_pages = set()
    total_pages = 0
    for a in analyses:
        all_pages.update(a['page_numbers'])
        if a['total_pages'] > total_pages:
            total_pages = a['total_pages']
    
    page_coverage = len(all_pages) / total_pages if total_pages > 0 else 0
    
    # Find missing page ranges
    if total_pages > 0:
        missing_pages = sorted(set(range(1, total_pages + 1)) - all_pages)
    else:
        missing_pages = []
    
    # Average alphanumeric ratio (text quality indicator)
    alnum_ratios = [a['alnum_ratio'] for a in analyses if a['has_content']]
    avg_alnum = sum(alnum_ratios) / len(alnum_ratios) if alnum_ratios else 0
    
    # Determine rating
    if content_ratio > 0.8 and avg_content_length > 500:
        rating = "GOOD"
    elif content_ratio > 0.3 and avg_content_length > 100:
        rating = "PARTIAL"
    else:
        rating = "UNUSABLE"
    
    print("-" * 70)
    print("STATISTICS")
    print("-" * 70)
    print(f"Total text:            {total_content_chars:,} characters")
    print(f"Chunks with content:   {chunks_with_content} / {len(chunks)} ({content_ratio:.0%})")
    print(f"Avg content per chunk: {avg_content_length:,.0f} characters")
    print(f"Total pages in source: {total_pages}")
    print(f"Pages with text:       {len(all_pages)} / {total_pages} ({page_coverage:.0%})" if total_pages > 0 else "Pages: Unknown")
    print(f"Avg text quality:      {avg_alnum:.0%} alphanumeric" if alnum_ratios else "Text quality: N/A")
    print()
    
    if missing_pages and len(missing_pages) <= 30:
        # Compress into ranges
        ranges = []
        start = missing_pages[0]
        end = start
        for p in missing_pages[1:]:
            if p == end + 1:
                end = p
            else:
                ranges.append(f"{start}-{end}" if start != end else str(start))
                start = p
                end = p
        ranges.append(f"{start}-{end}" if start != end else str(start))
        print(f"Missing pages:         {', '.join(ranges)}")
    elif missing_pages:
        print(f"Missing pages:         {len(missing_pages)} pages missing")
    print()
    
    print("-" * 70)
    print(f"RATING: {rating}")
    print("-" * 70)
    
    if rating == "GOOD":
        print("The extraction quality is good. Proceed with structure detection.")
    elif rating == "PARTIAL":
        print("The extraction has gaps. Structure detection should work but some")
        print("chapters or sections may be incomplete. Flag missing areas for the user.")
    else:
        print("The extraction is unusable — most chunks are empty or contain only")
        print("page markers. The PDF likely needs re-processing with a better OCR")
        print("tool (e.g., a vision-capable LLM or dedicated OCR software).")
    
    print()
    print("-" * 70)
    print("CONTENT PREVIEW (first chunk with content)")
    print("-" * 70)
    for a in analyses:
        if a['has_content']:
            print(a['preview'])
            break
    
    print()
    print("-" * 70)
    print("CHUNK SUMMARY")
    print("-" * 70)
    for i, a in enumerate(analyses):
        status = "OK" if a['has_content'] else "EMPTY"
        pages = f"pp.{min(a['page_numbers'])}-{max(a['page_numbers'])}" if a['page_numbers'] else "no pages"
        print(f"  Chunk {i:3d}: {status:5s} | {a['content_length']:6,} chars | {pages}")

if __name__ == '__main__':
    main()
