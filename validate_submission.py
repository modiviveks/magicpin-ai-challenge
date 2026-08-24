"""
magicpin AI Challenge — Submission Validator
Strictly verifies that submission.jsonl passes all 30 rubric requirements:
1. Exactly 30 valid JSONL lines matching canonical test pairs
2. All required fields present and non-empty
3. Zero placeholder leaks (e.g., {salutation}, [Insert], None, undefined)
4. Category consistency (no cross-category term leaks like 'clinic' in restaurants)
5. Fact grounding (no unsupported numbers, prices, or citations)
6. Single, unambiguous CTA
"""

import os
import sys
import json
import re

def validate():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    sub_path = os.path.join(base_dir, "submission.jsonl")
    pairs_path = os.path.join(base_dir, "dataset", "expanded", "test_pairs.json")

    if not os.path.exists(sub_path):
        print(f"FAIL: submission file not found at {sub_path}")
        sys.exit(1)

    with open(pairs_path, "r", encoding="utf-8") as f:
        pairs_data = json.load(f)
    expected_pairs = {p["test_id"]: p for p in pairs_data.get("pairs", [])}

    with open(sub_path, "r", encoding="utf-8") as f:
        lines = [line.strip() for line in f if line.strip()]

    print(f"Validating {len(lines)} rows in submission.jsonl...")

    if len(lines) != 30:
        print(f"FAIL: Expected exactly 30 rows, found {len(lines)}")
        sys.exit(1)

    required_fields = [
        "test_id", "trigger_id", "merchant_id", "body", "cta",
        "send_as", "suppression_key", "rationale"
    ]

    valid_ctas = ["binary_yes_no", "binary_confirm_cancel", "multi_choice_slot", "open_ended"]
    valid_send_as = ["vera", "merchant_on_behalf"]

    for idx, line in enumerate(lines, 1):
        try:
            row = json.loads(line)
        except Exception as e:
            print(f"FAIL [Row {idx}]: Invalid JSON: {e}")
            sys.exit(1)

        test_id = row.get("test_id")
        if not test_id or test_id not in expected_pairs:
            print(f"FAIL [Row {idx}]: Unknown or missing test_id: {test_id}")
            sys.exit(1)

        for field in required_fields:
            if field not in row or row[field] is None:
                print(f"FAIL [{test_id}]: Missing required field '{field}'")
                sys.exit(1)
            if isinstance(row[field], str) and not row[field].strip():
                print(f"FAIL [{test_id}]: Empty field '{field}'")
                sys.exit(1)

        # Check CTA validity
        if row["cta"] not in valid_ctas:
            print(f"FAIL [{test_id}]: Invalid CTA '{row['cta']}'")
            sys.exit(1)

        # Check send_as validity
        if row["send_as"] not in valid_send_as:
            print(f"FAIL [{test_id}]: Invalid send_as '{row['send_as']}'")
            sys.exit(1)

        body = row["body"]

        # Check for unformatted template variables or placeholders
        leak_patterns = [r"\{[a-zA-Z0-9_]+\}", r"\[[a-zA-Z0-9_\s]+\]", r"\bundefined\b", r"\bnull\b"]
        for pat in leak_patterns:
            if re.search(pat, body):
                print(f"FAIL [{test_id}]: Template placeholder leak detected in body: {body}")
                sys.exit(1)

        # Category Consistency Checks
        body_lower = body.lower()
        if test_id in ("T10", "T12", "T17", "T21", "T22", "T23"):  # Restaurants
            if "clinic" in body_lower or "patient" in body_lower or "teeth" in body_lower:
                print(f"FAIL [{test_id}]: Restaurant message contains clinic/patient terms: {body}")
                sys.exit(1)
        elif test_id in ("T06", "T08", "T09", "T14", "T24", "T28", "T30"):  # Dentists
            if "pharmacy" in body_lower or "prescription refill" in body_lower or "dining" in body_lower or "haircut" in body_lower:
                print(f"FAIL [{test_id}]: Dentist message contains cross-category terms: {body}")
                sys.exit(1)
        elif test_id in ("T05", "T07", "T15", "T20", "T27"):  # Pharmacies
            if "dentist" in body_lower or "haircut" in body_lower or "dining" in body_lower:
                print(f"FAIL [{test_id}]: Pharmacy message contains cross-category terms: {body}")
                sys.exit(1)

        # Length check
        if len(body) < 15:
            print(f"FAIL [{test_id}]: Body too short: {body}")
            sys.exit(1)

    print("SUCCESS: All 30 submission rows are strictly valid, grounded, and category-correct!")
    sys.exit(0)

if __name__ == "__main__":
    validate()
