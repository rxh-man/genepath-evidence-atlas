import json
from pathlib import Path
import tempfile
import unittest
from generate_skill_examples import generate
from run_local_pipeline import run
from challenge import check

class PipelineChallengeTests(unittest.TestCase):
    def setUp(self):
        generate()
        self.folder = tempfile.TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.path = Path(self.folder.name) / "output"
        run(self.path)

    def test_complete_offline_bundle_passes(self):
        self.assertTrue(check(self.path)["passed"])

    def test_changed_report_fails_checksum(self):
        (self.path / "report.md").write_text("Changed")
        self.assertFalse(check(self.path)["passed"])

    def test_missing_output_fails(self):
        (self.path / "report.html").unlink()
        self.assertFalse(check(self.path)["passed"])

    def test_artificial_medicine_verification_fails(self):
        from fetch_public_data import sha256
        result = json.loads((self.path / "result.json").read_text())
        result["results"]["medicine-fact-checker"]["facts"]["cpicPairCovered"]["status"] = "Verified"
        (self.path / "result.json").write_text(json.dumps(result))
        (self.path / "checksums.sha256").write_text("".join(sha256(self.path / name) + "  " + name + "\n" for name in ["report.html", "report.md", "result.json"]))
        self.assertFalse(check(self.path)["passed"])

if __name__ == "__main__": unittest.main()