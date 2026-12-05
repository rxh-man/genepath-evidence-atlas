"""Bounded CFTR HGVS explanation using biocommons.hgvs, without network calls."""
import re
import sys
from pathlib import Path
from hgvs.parser import Parser
from hgvs.exceptions import HGVSParseError
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from common import cli

PARSER = Parser()
NAME = re.compile(r"^(?P<transcript>NM_\d+\.\d+)\(CFTR\):c\.(?P<coding>[^ ]+)(?: \(p\.(?P<protein>.+)\))?$")

def decode(data):
    name = data.get("name", "")
    match = NAME.fullmatch(name)
    if not match or data.get("gene", "CFTR") != "CFTR": raise ValueError("Expected a versioned CFTR coding HGVS name; unsupported names are not guessed")
    try:
        coding = PARSER.parse_c_posedit(match["coding"])
        protein = PARSER.parse_p_posedit(match["protein"]) if match["protein"] else None
    except HGVSParseError as error: raise ValueError("Invalid HGVS notation") from error
    change = coding.edit.type
    effect = protein.edit.type if protein and protein.edit else "unknown"
    coding_words = {"sub": "One sequence letter is replaced at the recorded coding position.", "del": "The notation describes a deletion at the recorded coding positions.", "dup": "The notation describes a duplicated sequence at the recorded coding positions.", "ins": "The notation describes an inserted sequence.", "delins": "The notation describes a deletion with an inserted replacement.", "identity": "The notation describes an unchanged sequence at this position."}
    protein_words = {"identity": "The notation describes an unchanged protein letter at this position.", "del": "The notation describes a missing protein letter or segment.", "sub": "The notation describes a changed protein letter.", "fs": "The notation describes a shifted protein reading frame.", "unknown": "No protein effect is established from the supplied notation."}
    return dict(skill="cftr-variant-decoder", storedName=name, gene="CFTR", transcript=match["transcript"], change="c." + match["coding"], changeType=change, codingPosition=str(coding.pos), protein="p." + match["protein"] if match["protein"] else None, proteinEffect=effect, explanation=["CFTR is the gene name.", "The transcript identifies the reference sequence version.", coding_words.get(change, "This change type is outside the plain-word dictionary."), protein_words.get(effect, "This protein notation is outside the plain-word dictionary.")], limits=["Parsing a name does not validate the allele or source classification.", "The unchanged-letter notation does not by itself establish a benign classification."])

if __name__ == "__main__": cli(__file__, decode)