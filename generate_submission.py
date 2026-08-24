"""
Generates the submission.jsonl artifact containing 30 canonical test case results
for the magicpin AI Challenge evaluator.
"""

import os
import glob
import json
from bot import compose

def load_json_dir(directory: str):
    data = {}
    if not os.path.exists(directory):
        return data
    for filepath in glob.glob(os.path.join(directory, "*.json")):
        filename = os.path.basename(filepath)
        key = filename[:-5]
        with open(filepath, "r", encoding="utf-8") as f:
            content = json.load(f)
            data[key] = content
            # Also index by inner id if available
            if isinstance(content, dict):
                if "slug" in content:
                    data[content["slug"]] = content
                if "merchant_id" in content:
                    data[content["merchant_id"]] = content
                if "customer_id" in content:
                    data[content["customer_id"]] = content
                if "id" in content:
                    data[content["id"]] = content
    return data

def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    expanded_dir = os.path.join(base_dir, "dataset", "expanded")
    
    categories = load_json_dir(os.path.join(expanded_dir, "categories"))
    merchants = load_json_dir(os.path.join(expanded_dir, "merchants"))
    customers = load_json_dir(os.path.join(expanded_dir, "customers"))
    triggers = load_json_dir(os.path.join(expanded_dir, "triggers"))

    # Fallback to seed directory if needed
    if not categories:
        categories = load_json_dir(os.path.join(base_dir, "dataset", "categories"))

    with open(os.path.join(expanded_dir, "test_pairs.json"), "r", encoding="utf-8") as f:
        test_pairs_data = json.load(f)

    pairs = test_pairs_data.get("pairs", [])
    print(f"Loaded {len(pairs)} canonical test pairs.")

    submission_path = os.path.join(base_dir, "submission.jsonl")
    lines = []

    for item in pairs:
        test_id = item["test_id"]
        tid = item["trigger_id"]
        mid = item["merchant_id"]
        cid = item.get("customer_id")

        trigger = triggers.get(tid) or {"id": tid, "kind": "general_nudge", "payload": {}}
        merchant = merchants.get(mid) or {"merchant_id": mid, "category_slug": "dentists", "identity": {"name": "Partner"}}
        cat_slug = merchant.get("category_slug", "dentists")
        category = categories.get(cat_slug) or {"slug": cat_slug, "display_name": cat_slug}
        customer = customers.get(cid) if cid else None

        result = compose(category, merchant, trigger, customer)

        submission_entry = {
            "test_id": test_id,
            "trigger_id": tid,
            "merchant_id": mid,
            "customer_id": cid,
            "body": result["body"],
            "cta": result["cta"],
            "send_as": result["send_as"],
            "suppression_key": result["suppression_key"],
            "rationale": result["rationale"]
        }
        lines.append(json.dumps(submission_entry, ensure_ascii=False))

    with open(submission_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")

    print(f"Successfully generated {len(lines)} rows in {submission_path}")

if __name__ == "__main__":
    main()
