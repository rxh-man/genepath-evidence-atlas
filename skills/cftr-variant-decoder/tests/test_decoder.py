import importlib.util
from pathlib import Path
import unittest
spec = importlib.util.spec_from_file_location("cf_decoder", Path(__file__).resolve().parents[1] / "decoder.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class DecoderTests(unittest.TestCase):
    def test_stored_synonymous_notation(self):
        result = module.decode({"name": "NM_000492.4(CFTR):c.3318T>C (p.Ile1106=)"})
        self.assertEqual(result["transcript"], "NM_000492.4")
        self.assertEqual(result["codingPosition"], "3318")
        self.assertEqual(result["changeType"], "sub")
        self.assertEqual(result["proteinEffect"], "identity")

    def test_deletion(self):
        result = module.decode({"name": "NM_000492.4(CFTR):c.1521_1523delCTT (p.Phe508del)"})
        self.assertEqual(result["changeType"], "del")
        self.assertEqual(result["proteinEffect"], "del")

    def test_missing_protein_is_unknown(self):
        self.assertEqual(module.decode({"name": "NM_000492.4(CFTR):c.1652G>A"})["proteinEffect"], "unknown")

    def test_wrong_gene_and_bad_syntax_fail(self):
        for text in ["NM_000277.3(PAH):c.451dup", "NM_000492.4(CFTR):c.letters", "NM_000492(CFTR):c.3318T>C"]:
            with self.assertRaises(ValueError): module.decode({"name": text})

if __name__ == "__main__": unittest.main()