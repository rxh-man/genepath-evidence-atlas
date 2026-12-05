import importlib.util
from pathlib import Path
import unittest
spec = importlib.util.spec_from_file_location("hpo_matcher", Path(__file__).resolve().parents[1] / "matcher.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class MatcherTests(unittest.TestCase):
    def test_unique_exact_overlap_is_a_count(self):
        result = module.match_terms({"dataKind": "SYNTHETIC", "phenotypeTerms": ["HP:0000001", "HP:0000002", "HP:0000002"], "recordTerms": ["HP:0000002", "HP:0000003"]})
        self.assertEqual(result["matchedCount"], 1)
        self.assertEqual(result["matchedTerms"], ["HP:0000002"])
        self.assertNotIn("probability", result)

    def test_missing_is_not_zero(self):
        self.assertIsNone(module.match_terms({"dataKind": "SYNTHETIC"})["matchedCount"])

    def test_empty_explicit_lists_are_zero(self):
        self.assertEqual(module.match_terms({"dataKind": "SYNTHETIC", "phenotypeTerms": [], "recordTerms": []})["matchedCount"], 0)

    def test_personal_and_invalid_ids_fail(self):
        with self.assertRaises(ValueError): module.match_terms({"dataKind": "PATIENT"})
        with self.assertRaises(ValueError): module.match_terms({"dataKind": "SYNTHETIC", "phenotypeTerms": ["cough"], "recordTerms": []})

if __name__ == "__main__": unittest.main()