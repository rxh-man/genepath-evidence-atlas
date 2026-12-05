"""Terms-gated allowlist downloads with checksummed, atomic manifests.

Run locally, never from the website. Raw files stay in data/public and must be
ignored by git. Existing checksummed files cannot be replaced without --refresh.
"""
from __future__ import annotations
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import time
from datetime import datetime, timezone
import requests
from bs4 import BeautifulSoup
from public_data_sources import SOURCES

ROOT = Path(__file__).resolve().parents[1]
USER_AGENT = "GENEPATH-Public-Reference-Library/1.0 (public metadata; no personal input)"

def sha256(path):
    digest = hashlib.sha256()
    with Path(path).open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""): digest.update(block)
    return digest.hexdigest()

def atomic_json(path, value):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(path.name + ".tmp")
    temporary.write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    os.replace(temporary, path)

class Fetcher:
    def __init__(self, root, refresh=False, wait=0.7, max_bytes=2_000_000_000, session=None):
        self.root = Path(root)
        self.refresh, self.wait, self.max_bytes = refresh, wait, max_bytes
        self.session = session or requests.Session()
        self.session.headers.update({"User-Agent": USER_AGENT})
        self.manifest_path = self.root / "MANIFEST.json"
        self.manifest = json.loads(self.manifest_path.read_text()) if self.manifest_path.exists() else {"schemaVersion": 1, "sources": [], "files": []}
        self.last_request = 0.0

    def request(self, method, url, **kwargs):
        for attempt in range(3):
            time.sleep(max(0, self.wait - (time.monotonic() - self.last_request)))
            self.last_request = time.monotonic()
            try:
                response = self.session.request(method, url, timeout=(15, 60), **kwargs)
                response.raise_for_status()
                return response
            except requests.RequestException as error:
                transient = not isinstance(error, requests.HTTPError) or (error.response is not None and error.response.status_code in (429, 500, 502, 503, 504))
                if attempt == 2 or not transient: raise
                time.sleep(2 ** attempt)
        raise RuntimeError("Request attempts exhausted")

    def save(self):
        self.manifest["updatedAt"] = datetime.now(timezone.utc).isoformat()
        atomic_json(self.manifest_path, self.manifest)

    def terms(self, spec):
        accessed = datetime.now(timezone.utc).isoformat()
        if spec.get("blocked"):
            return dict(source=spec["name"], status="terms check needed", termsUrl=spec["terms_url"], dateAccessed=None, termsText="Not requested: excluded source requires agreement or controlled access.", attribution=spec["attribution"])
        try:
            try:
                response = self.request("GET", spec["terms_url"])
                text = BeautifulSoup(response.text, "html.parser").get_text(" ", strip=True) if "<html" in response.text.lower() else response.text
            except requests.RequestException:
                if not spec.get("browser_terms"): raise
                response = None
                text = ""
            marker = spec["permission_marker"]
            if spec.get("browser_terms") and marker.lower() not in text.lower():
                # Optional local browser is only for reading the public terms page.
                try:
                    from playwright.sync_api import sync_playwright
                    with sync_playwright() as playwright:
                        browser = playwright.chromium.launch(headless=True)
                        page = browser.new_page()
                        page.goto(spec["terms_url"], wait_until="domcontentloaded", timeout=30000)
                        page.wait_for_function("(marker) => document.body.innerText.toLowerCase().includes(marker.toLowerCase())", arg=marker, timeout=12000)
                        text = page.locator("body").inner_text()
                        browser.close()
                except Exception:
                    pass  # Without readable permission, no data download is allowed.
            permitted = marker.lower() in text.lower()
            # A blanket freely-available phrase is insufficient for trial redistribution.
            if spec["name"] == "ClinicalTrials.gov" and "copyright" in text.lower(): permitted = False
            return dict(source=spec["name"], status="permitted" if permitted else "terms check needed", termsUrl=response.url if response is not None else spec["terms_url"], dateAccessed=accessed, termsText=text or "Terms could not be read", termsSha256=hashlib.sha256(text.encode()).hexdigest(), attribution=spec["attribution"])
        except requests.RequestException as error:
            return dict(source=spec["name"], status="terms check needed", termsUrl=spec["terms_url"], dateAccessed=accessed, termsText="Terms could not be opened: " + type(error).__name__, attribution=spec["attribution"])

    def download(self, spec, item, terms):
        relative = spec["name"] + "/" + item["name"]
        path = self.root / relative
        prior = next((entry for entry in self.manifest["files"] if entry["path"] == relative), None)
        if prior and prior.get("sha256") and not self.refresh:
            if not path.exists() or sha256(path) != prior["sha256"]:
                return {**prior, "status": "skipped", "reason": "Existing checksum differs or file is missing; --refresh required. No overwrite."}
            return {**prior, "status": "downloaded", "reason": "Existing checksum matched; retained without a request."}
        entry = dict(source=spec["name"], path=relative, url=item["url"], dateAccessed=datetime.now(timezone.utc).isoformat(), licenceOrTerms=terms["termsText"], termsUrl=terms["termsUrl"], termsDateAccessed=terms["dateAccessed"], attribution=terms["attribution"], sizeBytes=None, sha256=None, status="skipped", query=item.get("query"))
        if terms["status"] != "permitted":
            return {**entry, "status": "terms check needed", "reason": "Permission not established; no data request made."}
        partial = path.with_name(path.name + ".part")
        path.parent.mkdir(parents=True, exist_ok=True)
        # Resume only when both byte ranges and a stable upstream validator exist.
        state_path = partial.with_name(partial.name + ".json")
        offset = partial.stat().st_size if partial.exists() and state_path.exists() and not self.refresh else 0
        state = json.loads(state_path.read_text()) if offset else {}
        headers = {"Range": f"bytes={offset}-", "If-Range": state["validator"]} if offset and state.get("validator") else {}
        try:
            response = self.request(item.get("method", "GET"), item["url"], headers=headers, stream=True, **({"json": item["payload"]} if "payload" in item else {}))
            resumed = bool(headers and response.status_code == 206)
            if resumed and not response.headers.get("Content-Range", "").startswith(f"bytes {offset}-"):
                raise ValueError("Unexpected range response")
            if not resumed: offset = 0
            validator = response.headers.get("ETag") or response.headers.get("Last-Modified")
            if validator: atomic_json(state_path, {"validator": validator, "url": item["url"]})
            total = offset
            with partial.open("ab" if resumed else "wb") as stream:
                for block in response.iter_content(1024 * 1024):
                    total += len(block)
                    if total > self.max_bytes: raise ValueError("File exceeds --max-bytes limit")
                    stream.write(block)
            response.close()
            if total == 0: raise ValueError("Empty response")
            if path.suffix == ".json":
                data = json.loads(partial.read_text())
                if isinstance(data, dict) and data.get("errors"): raise ValueError("API returned errors, not data")
                if spec["name"] == "gnomAD":
                    gene = data.get("data", {}).get("gene")
                    if not gene or gene.get("symbol") != item["expected_gene"]: raise ValueError("Gene mismatch or absent frequency data")
                if spec["name"] == "Ensembl" and (data.get("display_name") != item["expected_gene"] or data.get("assembly_name") != "GRCh38"): raise ValueError("Gene or assembly mismatch")
            if path.suffix in (".csv", ".tsv") and b"<html" in partial.read_bytes()[:1000].lower(): raise ValueError("HTML page returned instead of a table")
            if path.name == "hp.obo":
                match = re.search(r"^data-version:\s*(.+)$", partial.read_text(), re.M)
                entry["release"] = match.group(1) if match else "not supplied"
            if path.name == "phenotype_annotation.tab":
                match = re.search(r"^#(?:date|version):\s*(.+)$", partial.read_text(), re.M)
                entry["release"] = match.group(1) if match else "not supplied"
            os.replace(partial, path)
            state_path.unlink(missing_ok=True)
            entry.update(status="downloaded", sizeBytes=path.stat().st_size, sha256=sha256(path), resolvedUrl=response.url)
        except (requests.RequestException, ValueError, OSError) as error:
            entry["reason"] = type(error).__name__ + ": " + str(error)[:180]
        return entry

    def run(self, selected=None):
        for spec in SOURCES:
            if selected and spec["name"] not in selected: continue
            terms = self.terms(spec)
            self.manifest["sources"] = [row for row in self.manifest["sources"] if row["source"] != spec["name"]] + [terms]
            self.save()
            for item in spec["files"]:
                entry = self.download(spec, item, terms)
                self.manifest["files"] = [row for row in self.manifest["files"] if row["path"] != entry["path"]] + [entry]
                self.save()
                print(spec["name"], item["name"], entry["status"], entry.get("reason", ""), flush=True)
            if spec["name"] == "CPIC" and terms["status"] == "permitted":
                # Only follow guideline IDs actually returned by the opened CPIC pair files.
                for item in spec["files"]:
                    if not item["name"].endswith("-pairs.json"): continue
                    path = self.root / "CPIC" / item["name"]
                    if not path.exists(): continue
                    pairs = json.loads(path.read_text())
                    for identifier in sorted({row["guidelineid"] for row in pairs if row.get("guidelineid")}):
                        guideline = dict(name=item["name"].replace("-pairs.json", f"-guideline-{identifier}.json"), url=f"https://api.cpicpgx.org/v1/guideline?id=eq.{identifier}")
                        entry = self.download(spec, guideline, terms)
                        self.manifest["files"] = [row for row in self.manifest["files"] if row["path"] != entry["path"]] + [entry]
                        self.save()
                        print("CPIC", guideline["name"], entry["status"], flush=True)
        return self.manifest

def licence_table(manifest):
    lines = ["# Public data licences", "", "Terms are source-access records, not biomedical verification. Raw files are local only. No medical advice is generated.", "", "| Source | Status | Licence or terms excerpt | Terms URL and date opened | Attribution |", "| --- | --- | --- | --- | --- |"]
    for row in manifest["sources"]:
        text = " ".join(row["termsText"].split())
        position = next((text.lower().find(needle) for needle in ["cc0", "creative commons", "may be freely", "anyone can download", "no restrictions"] if needle in text.lower()), 0)
        excerpt = text[max(0, position - 30):position + 700].replace("|", "/").replace("—", ", ")
        lines.append(f'| {row["source"]} | {row["status"]} | {excerpt} | {row["termsUrl"]} / {row["dateAccessed"] or "not opened"} | {row["attribution"]} |')
    return "\n".join(lines) + "\n"

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--refresh", action="store_true")
    parser.add_argument("--source", action="append", choices=[row["name"] for row in SOURCES])
    parser.add_argument("--wait", type=float, default=0.7)
    parser.add_argument("--max-bytes", type=int, default=2_000_000_000)
    args = parser.parse_args()
    if args.wait < 0.35 or args.max_bytes <= 0: parser.error("Use a wait of at least 0.35 seconds and a positive byte limit")
    manifest = Fetcher(ROOT / "data/public", args.refresh, args.wait, args.max_bytes).run(args.source)
    (ROOT / "docs/data_licences.md").write_text(licence_table(manifest), encoding="utf-8")