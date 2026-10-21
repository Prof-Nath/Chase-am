#!/usr/bin/env python3
"""Restore the original, verified CHASE AM! Beta 4 Git history."""
import base64
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile

def main():
    base = Path(__file__).resolve().parent
    manifest = json.loads((base / "history-manifest.json").read_text())
    destination = Path(sys.argv[1] if len(sys.argv) > 1 else "../chase-am-beta4-full-history").resolve()
    if destination.exists():
        raise SystemExit("Destination already exists. Choose a new directory; nothing was changed.")
    encoded = b"".join((base / p["name"]).read_bytes() for p in manifest["parts"])
    if len(encoded) != manifest["encoded_bytes"]:
        raise SystemExit("History part size mismatch.")
    data = base64.b64decode(encoded, validate=True)
    if len(data) != manifest["bundle_bytes"] or hashlib.sha256(data).hexdigest() != manifest["bundle_sha256"]:
        raise SystemExit("History archive checksum mismatch.")
    with tempfile.TemporaryDirectory(prefix="chase-am-history-") as temp:
        bundle = Path(temp) / "CHASE-AM-Beta4-History.bundle"
        bundle.write_bytes(data)
        subprocess.run(["git", "clone", "--branch", manifest["original_branch"], str(bundle), str(destination)], check=True)
    subprocess.run(["git", "-C", str(destination), "fsck", "--full"], check=True)
    head = subprocess.check_output(["git", "-C", str(destination), "rev-parse", "HEAD"], text=True).strip()
    count = int(subprocess.check_output(["git", "-C", str(destination), "rev-list", "--all", "--count"], text=True))
    if head != manifest["source_checkpoint"] or count != manifest["commit_count"]:
        raise SystemExit("Restored checkout does not match the recorded checkpoint/history count.")
    print("Restored:", destination)
    print("Checkpoint:", head)
    print("Original commits:", count)
    print("The new clone's origin points to the temporary bundle used for recovery; no GitHub branch was modified.")

if __name__ == "__main__":
    main()
