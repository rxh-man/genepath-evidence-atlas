"""Local-only CLI helpers shared by the repository's research skills."""
import argparse
from datetime import datetime, timezone
import json
from pathlib import Path

def load_input(path, allowed=("SYNTHETIC", "PUBLIC_RECORD")):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    if data.get("dataKind") not in allowed:
        raise ValueError("Input must be labelled SYNTHETIC or PUBLIC_RECORD; personal input is not accepted")
    return data

def cli(skill_path, processor):
    parser = argparse.ArgumentParser(description="Public-record or synthetic research input only; no medical advice")
    parser.add_argument("--demo", action="store_true", help="Run the generated SYNTHETIC example")
    parser.add_argument("--input", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if args.demo == bool(args.input): parser.error("Choose exactly one of --demo or --input")
    path = Path(skill_path).parent / "example_data/SYNTHETIC_input.json" if args.demo else args.input
    try:
        result = processor(load_input(path))
        result.update(dataKind="SYNTHETIC" if args.demo else load_input(path)["dataKind"], executedAt=datetime.now(timezone.utc).isoformat(), boundary="Research output only. Not a real patient result. No clinical or treatment advice.")
        args.output.mkdir(parents=True, exist_ok=True)
        target = args.output / "result.json"
        if target.exists(): raise ValueError("Output exists; choose a new output folder")
        target.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
        print(target)
    except (ValueError, OSError) as error: parser.exit(1, str(error) + "\n")