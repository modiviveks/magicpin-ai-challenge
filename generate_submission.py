"""
magicpin AI Challenge — Submission Generator
Strictly loads canonical dataset files and generates submission.jsonl
with zero mock fallbacks.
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
            # Also index by inner id/slug if available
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
    
    # Load categories from both seed and expanded directories
    categories = load_json_dir(os.path.join(base_dir, "dataset", "categories"))
    categories.update(load_json_dir(os.path.join(expanded_dir, "categories")))
    
    merchants = load_json_dir(os.path.join(expanded_dir, "merchants"))
    merchants.update(load_json_dir(os.path.join(base_dir, "dataset", "merchants")))
    
    customers = load_json_dir(os.path.join(expanded_dir, "customers"))
    customers.update(load_json_dir(os.path.join(base_dir, "dataset", "customers")))
    
    triggers = load_json_dir(os.path.join(expanded_dir, "triggers"))
    triggers.update(load_json_dir(os.path.join(base_dir, "dataset", "triggers")))

    test_pairs_path = os.path.join(expanded_dir, "test_pairs.json")
    if not os.path.exists(test_pairs_path):
        test_pairs_path = os.path.join(base_dir, "dataset", "test_pairs.json")

    with open(test_pairs_path, "r", encoding="utf-8") as f:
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

        trigger = triggers.get(tid)
        if not trigger:
            raise ValueError(f"Missing trigger context: {tid}")

        merchant = merchants.get(mid)
        if not merchant:
            raise ValueError(f"Missing merchant context: {mid}")

        cat_slug = merchant.get("category_slug") or trigger.get("payload", {}).get("category") or "dentists"
        category = categories.get(cat_slug)
        if not category:
            raise ValueError(f"Missing category context: {cat_slug}")

        customer = customers.get(cid) if cid else None
        if cid and not customer:
            raise ValueError(f"Missing customer context: {cid}")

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

    print(f"Successfully generated {len(lines)} verified rows in {submission_path}")

if __name__ == "__main__":
    main()
