import hashlib
import json
from pathlib import Path
import tempfile
import unittest
from fetch_public_data import Fetcher, atomic_json
from public_data_sources import SOURCES

class FakeResponse:
    status_code = 200
    url = "https://example.org/file"
    headers = {}
    def __init__(self, content=b"content"): self.content = content
    def raise_for_status(self): pass
    def iter_content(self, size): yield self.content
    def close(self): pass

class FakeSession:
    def __init__(self): self.headers = {}; self.calls = 0; self.response = FakeResponse()
    def request(self, *args, **kwargs): self.calls += 1; return self.response

class PublicDownloadTests(unittest.TestCase):
    def setUp(self):
        self.folder = tempfile.TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.root = Path(self.folder.name)
        self.session = FakeSession()
        self.fetcher = Fetcher(self.root, wait=0, session=self.session)
        self.spec = {"name": "Test"}
        self.item = {"name": "file.txt", "url": "https://example.org/file"}
        self.terms = {"status": "permitted", "termsText": "Permission", "termsUrl": "https://example.org/terms", "dateAccessed": "2026-12-05", "attribution": "Test"}

    def test_unverified_terms_make_no_data_request(self):
        self.terms["status"] = "terms check needed"
        self.assertEqual(self.fetcher.download(self.spec, self.item, self.terms)["status"], "terms check needed")
        self.assertEqual(self.session.calls, 0)

    def test_manifest_has_actual_size_and_hash(self):
        result = self.fetcher.download(self.spec, self.item, self.terms)
        self.assertEqual(result["sizeBytes"], 7)
        self.assertEqual(result["sha256"], hashlib.sha256(b"content").hexdigest())

    def test_existing_checksum_prevents_overwrite_and_request(self):
        prior = self.fetcher.download(self.spec, self.item, self.terms)
        self.fetcher.manifest["files"] = [prior]
        self.session.calls = 0
        self.session.response = FakeResponse(b"changed")
        self.fetcher.download(self.spec, self.item, self.terms)
        self.assertEqual(self.session.calls, 0)
        self.assertEqual((self.root / "Test/file.txt").read_bytes(), b"content")

    def test_corrupted_checksum_requires_refresh(self):
        prior = self.fetcher.download(self.spec, self.item, self.terms)
        self.fetcher.manifest["files"] = [prior]
        (self.root / "Test/file.txt").write_text("corrupt")
        result = self.fetcher.download(self.spec, self.item, self.terms)
        self.assertEqual(result["status"], "skipped")
        self.assertEqual((self.root / "Test/file.txt").read_text(), "corrupt")

    def test_refresh_replaces_explicitly(self):
        prior = self.fetcher.download(self.spec, self.item, self.terms)
        self.fetcher.manifest["files"] = [prior]
        self.fetcher.refresh = True
        self.session.response = FakeResponse(b"refreshed")
        self.assertEqual(self.fetcher.download(self.spec, self.item, self.terms)["sha256"], hashlib.sha256(b"refreshed").hexdigest())

    def test_partial_without_validator_restarts_instead_of_appending(self):
        folder = self.root / "Test"
        folder.mkdir()
        (folder / "file.txt.part").write_text("old")
        self.fetcher.download(self.spec, self.item, self.terms)
        self.assertEqual((folder / "file.txt").read_bytes(), b"content")

    def test_validated_range_resume_appends_only_matching_range(self):
        folder = self.root / "Test"
        folder.mkdir()
        (folder / "file.txt.part").write_bytes(b"con")
        atomic_json(folder / "file.txt.part.json", {"validator": "etag", "url": self.item["url"]})
        self.session.response = FakeResponse(b"tent")
        self.session.response.status_code = 206
        self.session.response.headers = {"Content-Range": "bytes 3-6/7", "ETag": "etag"}
        result = self.fetcher.download(self.spec, self.item, self.terms)
        self.assertEqual(result["sha256"], hashlib.sha256(b"content").hexdigest())

    def test_wrong_range_never_creates_final_file(self):
        folder = self.root / "Test"
        folder.mkdir()
        (folder / "file.txt.part").write_bytes(b"con")
        atomic_json(folder / "file.txt.part.json", {"validator": "etag", "url": self.item["url"]})
        self.session.response.status_code = 206
        self.session.response.headers = {"Content-Range": "bytes 4-6/7"}
        self.assertEqual(self.fetcher.download(self.spec, self.item, self.terms)["status"], "skipped")
        self.assertFalse((folder / "file.txt").exists())

    def test_limit_leaves_no_final_file(self):
        self.fetcher.max_bytes = 2
        self.assertEqual(self.fetcher.download(self.spec, self.item, self.terms)["status"], "skipped")
        self.assertFalse((self.root / "Test/file.txt").exists())

    def test_allowlist_excludes_controlled_access_and_full_gnomad(self):
        blocked = {source["name"] for source in SOURCES if source.get("blocked")}
        self.assertEqual(blocked, {"CFTR2", "Controlled-access"})
        gnomad = next(source for source in SOURCES if source["name"] == "gnomAD")
        self.assertEqual([item["expected_gene"] for item in gnomad["files"]], ["CFTR", "PAH", "SMN1", "DMD"])

if __name__ == "__main__": unittest.main()