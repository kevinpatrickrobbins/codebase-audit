# Handover Discipline

When you revise something you have already handed over, give the **whole replacement**, never a fragment to locate and splice in by hand.

## The rule

An artifact handed over is anything the user is expected to take away and use: a prompt to paste into another session, a message to send, a command to run, a block of copy, a config snippet, a file path list.

When any part of it turns out to be wrong:

- **DO** re-emit the complete corrected artifact in one block, ready to use as-is, even when only one line changed
- **DO** say briefly what moved — but after the artifact, not instead of it
- **DO NOT** supply a replacement line, a "change X to Y", or an instruction to find a sentence and swap it

## Why this matters

A fragment offloads the diffing onto the reader. They have to find the original, locate the target, and apply the edit correctly — work you can do exactly and they cannot verify at a glance.

It is worst for copy-pasteable artifacts, where a mis-applied splice silently changes what a downstream session is told to do, and the damage surfaces much later as behaviour nobody asked for.

The reader also may not have the original in front of them. It may be in another window, on another device, already pasted somewhere else, or scrolled far up a long transcript. "Replace the baseline sentence" assumes a context they might not have.

## Applies equally to

- **Files in the repo:** edit the file, then say what changed. Do not describe an edit and leave them to make it.
- **Chat-delivered text:** re-emit in full.
- **Multi-part handovers:** if one of three files changed, re-send that file complete. Do not send a patch for it.

## The one exception

If the artifact is genuinely large — a whole document, a long file — and the user has it open in the repo, editing it directly and reporting the change is the complete action. The rule is about not making someone hand-apply your corrections, not about volume for its own sake.
