#!/usr/bin/env python3
"""
Fetch PageSpeed Insights data for a URL (both mobile + desktop).
Outputs structured JSON to stdout.

Usage:
    python fetch_pagespeed.py <url> [--strategy mobile|desktop|both]

API key: reads PAGESPEED_API_KEY env var if set; works without one (rate-limited).
"""

import sys
import json
import os
import urllib.request
import urllib.parse
import urllib.error
import argparse

API_BASE = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed"

CATEGORIES = ["performance", "accessibility", "best-practices", "seo"]

CORE_WEB_VITALS = ["first-contentful-paint", "largest-contentful-paint",
                   "total-blocking-time", "cumulative-layout-shift",
                   "speed-index", "interactive", "experimental-interaction-to-next-paint"]

def fetch(url, strategy, api_key=None):
    params = {
        "url": url,
        "strategy": strategy,
        "category": CATEGORIES,
    }
    if api_key:
        params["key"] = api_key

    # urllib doesn't support repeated keys — build query string manually
    query_parts = []
    for k, v in params.items():
        if isinstance(v, list):
            for item in v:
                query_parts.append(f"{urllib.parse.quote(k)}={urllib.parse.quote(item)}")
        else:
            query_parts.append(f"{urllib.parse.quote(k)}={urllib.parse.quote(str(v))}")
    full_url = f"{API_BASE}?{'&'.join(query_parts)}"

    try:
        with urllib.request.urlopen(full_url, timeout=60) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        print(json.dumps({"error": f"HTTP {e.code}: {body}"}))
        sys.exit(1)
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)


def extract_audit(audit_id, audits):
    a = audits.get(audit_id, {})
    return {
        "id": audit_id,
        "title": a.get("title", ""),
        "description": a.get("description", ""),
        "score": a.get("score"),
        "displayValue": a.get("displayValue", ""),
        "scoreDisplayMode": a.get("scoreDisplayMode", ""),
        "details": a.get("details"),
        "numericValue": a.get("numericValue"),
    }


def summarize(data, strategy):
    lr = data.get("lighthouseResult", {})
    audits = lr.get("audits", {})
    categories = lr.get("categories", {})

    # Scores
    scores = {k: round((v.get("score") or 0) * 100) for k, v in categories.items()}

    # Core web vitals
    cwv = {vid: extract_audit(vid, audits) for vid in CORE_WEB_VITALS}

    # Opportunities (score < 1, has savings)
    opportunities = []
    for aid, a in audits.items():
        if a.get("score") is not None and a["score"] < 1 and a.get("scoreDisplayMode") == "numeric":
            if a.get("details", {}) and a["details"].get("type") in ("opportunity", "table"):
                opportunities.append(extract_audit(aid, audits))
    opportunities.sort(key=lambda x: x.get("score") or 0)

    # Diagnostics (binary pass/fail that failed)
    diagnostics = []
    for aid, a in audits.items():
        if a.get("score") is not None and a["score"] < 1 and a.get("scoreDisplayMode") == "binary":
            diagnostics.append(extract_audit(aid, audits))

    # Failed audits (numeric, not already in opportunities)
    opp_ids = {o["id"] for o in opportunities}
    failed = []
    for aid, a in audits.items():
        if aid in opp_ids or aid in CORE_WEB_VITALS:
            continue
        if a.get("score") is not None and a["score"] < 0.9 and a.get("scoreDisplayMode") not in ("informative", "notApplicable", "manual"):
            failed.append(extract_audit(aid, audits))

    # Loading experience (field data from CrUX)
    loading_exp = data.get("loadingExperience", {})
    field_data = {}
    for metric, val in loading_exp.get("metrics", {}).items():
        field_data[metric] = {
            "category": val.get("category"),
            "percentile": val.get("percentile"),
        }

    return {
        "strategy": strategy,
        "url": data.get("id", ""),
        "scores": scores,
        "cwv": cwv,
        "opportunities": opportunities,
        "diagnostics": diagnostics,
        "failed": failed,
        "field_data": field_data,
        "fetchTime": lr.get("fetchTime", ""),
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("url")
    parser.add_argument("--strategy", default="both", choices=["mobile", "desktop", "both"])
    args = parser.parse_args()

    api_key = os.environ.get("PAGESPEED_API_KEY")

    strategies = ["mobile", "desktop"] if args.strategy == "both" else [args.strategy]

    results = {}
    for strategy in strategies:
        print(f"Fetching {strategy}...", file=sys.stderr)
        raw = fetch(args.url, strategy, api_key)
        results[strategy] = summarize(raw, strategy)

    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
