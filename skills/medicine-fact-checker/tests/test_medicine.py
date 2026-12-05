import hashlib
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
spec = importlib.util.spec_from_file_location("medicine_checker", Path(__file__).resolve().parents[1] / "checker.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class MedicineTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name)
        self.claim = "CFTR TEST_MEDICINE TEST_ALLELE covered: true"
        raw = (self.claim + "\n").encode()
        (self.root / "source.txt").write_bytes(raw)
        (self.root / "MANIFEST.json").write_text(json.dumps({"files": [{"path": "source.txt", "status": "downloaded", "source": "Fixture", "url": "https://example.org/source", "sha256": hashlib.sha256(raw).hexdigest(), "termsDateAccessed": "2026-12-05"}]}))
        self.input = {"dataKind": "PUBLIC_RECORD", "gene": "CFTR", "medicine": "TEST_MEDICINE", "allele": "TEST_ALLELE", "facts": {"cpicPairCovered": {"file": "source.txt", "exactClaim": self.claim, "value": True, "year": "2026"}}}

    def test_opened_exact_dated_claim_verifies_only_one_field(self):
        result = module.check_facts(self.input, self.root)
        self.assertEqual(result["facts"]["cpicPairCovered"]["status"], "Verified")
        self.assertTrue(result["facts"]["cpicPairCovered"]["dateOpened"])
        for field in ["guidelineNamesAllele", "drugLabelListsVariant"]: self.assertEqual(result["facts"][field]["status"], "Not yet verified")
        self.assertEqual(result["qatarAccess"], "NOT VERIFIED")

    def test_opened_unmatched_claim_is_unverified(self):
        self.input["facts"]["cpicPairCovered"]["exactClaim"] = "CFTR TEST_MEDICINE unrelated"
        self.assertEqual(module.check_facts(self.input, self.root)["facts"]["cpicPairCovered"]["status"], "Not yet verified")

    def test_modified_source_is_unverified(self):
        (self.root / "source.txt").write_text(self.claim + "\nChanged")
        self.assertEqual(module.check_facts(self.input, self.root)["facts"]["cpicPairCovered"]["status"], "Not yet verified")

    def test_missing_year_is_unverified(self):
        self.input["facts"]["cpicPairCovered"].pop("year")
        self.assertEqual(module.check_facts(self.input, self.root)["facts"]["cpicPairCovered"]["status"], "Not yet verified")

    def test_value_cannot_contradict_exact_source_line(self):
        self.input["facts"]["cpicPairCovered"]["value"] = False
        self.assertEqual(module.check_facts(self.input, self.root)["facts"]["cpicPairCovered"]["status"], "Not yet verified")

    def test_synthetic_never_verifies(self):
        self.input["dataKind"] = "SYNTHETIC"
        self.assertEqual(module.check_facts(self.input, self.root)["facts"]["cpicPairCovered"]["status"], "Not yet verified")

    def test_missing_context_and_path_escape_do_not_verify(self):
        self.input["medicine"] = "OTHER"
        self.assertEqual(module.check_facts(self.input, self.root)["facts"]["cpicPairCovered"]["status"], "Not yet verified")
        self.input["facts"]["cpicPairCovered"]["file"] = "../source.txt"
        self.assertIsNone(module.check_facts(self.input, self.root)["facts"]["cpicPairCovered"]["dateOpened"])

if __name__ == "__main__": unittest.main()