#!/usr/bin/env python3
"""Compare three published discovery files to the checked-out deployment commit."""
import argparse
import hashlib
import json
import time
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[2]
BASE = "https://okbabde-netizen.github.io/"
FILES = ("sitemap.xml", "llms.txt", "research-feed.xml")
def verify(root, fetch, sleep=time.sleep):
    results = []
    for name in FILES:
        expected = (root / name).read_bytes()
        url = BASE + name
        row = {"url": url, "expected_sha256": hashlib.sha256(expected).hexdigest(), "match": False}
        for attempt in range(1, 5):
            row["attempts"] = attempt
            try:
                body, final, status = fetch(url)
                row.update(http=status, actual_sha256=hashlib.sha256(body).hexdigest(),
                           match=(status == 200 and final == url and body == expected))
                if row["match"]:
                    row.pop("error", None)
                    break
                row["error"] = "HTTP, redirect or content mismatch"
            except Exception as e:
                row["error"] = str(e)
            if attempt < 4:
                sleep(10 * attempt)
        results.append(row)
    return results

def fetch(url):
    req = Request(url, headers={"User-Agent": "AcademicDiscoveryAudit/3.0", "Cache-Control": "no-cache"})
    with urlopen(req, timeout=25) as f:
        return f.read(), f.geturl(), f.status

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--output", required=True, type=Path)
    args = p.parse_args()
    rows = verify(ROOT, fetch)
    report = {"files": rows, "all_match": all(r["match"] for r in rows),
              "scope": "Public HTTP byte verification; not indexing or crawler evidence."}
    args.output.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))
    raise SystemExit(0 if report["all_match"] else 1)
