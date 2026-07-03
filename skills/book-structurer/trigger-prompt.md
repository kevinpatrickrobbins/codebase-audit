# Book Structurer — Trigger Prompt

## For Google Antigravity / Claude Code

Use the following prompt (or a variation) to trigger the book-structurer skill. The prompt is designed to work whether you're processing a single file or batching multiple books.

---

### Single File Prompt

```
I have a raw-extracted JSON file from a PDF book extraction. The file contains metadata and text chunks extracted using pypdf (or OCR). Please:

1. Assess the extraction quality
2. Detect the chapter structure
3. Clean up the text and output a properly formatted markdown file with chapters, sections, and clean prose

Here is the file: [attach raw-extracted.json]
```

### Batch Processing Prompt

```
I have a batch of raw-extracted JSON files from PDF book extractions. Each file contains metadata and text chunks. For each file:

1. Run a quality triage — tell me which files are usable and which need re-extraction
2. For usable files, detect the chapter structure and clean up the text
3. Output each as a properly formatted markdown file

The files are in: [path to directory]
```

### Minimal Trigger

Any of these shorter prompts should also trigger the skill:

- `"Clean up this extracted book JSON and format it as markdown"`
- `"Structure this raw PDF extraction into chapters"`
- `"I have a raw-extracted.json from a book — process it into clean markdown"`
- `"Take this OCR output and identify the chapters"`

---

## Expected Workflow

When triggered, the skill follows this sequence:

```
┌─────────────────────────┐
│  1. TRIAGE               │
│  Run triage.py           │
│  Assess quality          │
│  → GOOD / PARTIAL / UNUSABLE
└──────────┬──────────────┘
           │ (if GOOD or PARTIAL)
┌──────────▼──────────────┐
│  2. CLEAN                │
│  Run clean.py            │
│  Strip artifacts         │
│  Concatenate chunks      │
└──────────┬──────────────┘
           │
┌──────────▼──────────────┐
│  3. DETECT STRUCTURE     │
│  Run detect_structure.py │
│  + LLM analysis of sample│
│  Identify chapter pattern │
└──────────┬──────────────┘
           │
┌──────────▼──────────────┐
│  4. SPLIT & FORMAT       │
│  Apply detected structure │
│  Build markdown output   │
│  Fix remaining artifacts │
└──────────┬──────────────┘
           │
┌──────────▼──────────────┐
│  5. REVIEW & PRESENT     │
│  Verify chapter count    │
│  Spot-check completeness │
│  Save & present to user  │
└─────────────────────────┘
```

## Notes for Antigravity Integration

- **Model recommendation:** Sonnet 4.5 is the best cost/quality tradeoff for this task. Opus is overkill for most books; Haiku may miss structural nuances.
- **Context management:** Full books exceed context windows. The skill uses scripts for mechanical work (cleaning, regex detection) and only sends representative samples to the LLM for structural analysis.
- **Failure modes:** The skill is designed to fail gracefully. If extraction quality is too low, it stops early and tells the user to re-extract rather than producing garbage output.
- **Customization:** The cleaning and detection scripts handle common patterns. For unusual book formats, the LLM's pattern recognition fills the gaps — this is where the skill shines versus a pure script-based approach.
