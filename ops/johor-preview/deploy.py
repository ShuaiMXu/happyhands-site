#!/usr/bin/env python3
"""Install the newest successful Studio artifact into the preview-only document root."""
import argparse
import fcntl
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import tarfile
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile

REPO = "ShuaiMXu/happyhands-site"
BRANCH = "deploy/johor-preview"
API = f"https://api.github.com/repos/{REPO}"
ARTIFACT = "johor-preview-dist"
MAX_ZIP = 1024**3
MAX_DIST = 3 * 1024**3
MIN_FREE = MAX_ZIP + MAX_DIST + 1024**3
SHA = re.compile(r"[a-f0-9]{40}")


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def request(path, token):
    return urllib.request.Request(API + path, headers={
        "Accept": "application/vnd.github+json",
        "Authorization": f"Bearer {token}",
        "User-Agent": "HappyHands-Johor-preview",
    })


def api_json(path, token):
    with urllib.request.build_opener(NoRedirect).open(request(path, token), timeout=15) as response:
        return json.load(response)


def get_candidate(token):
    query = urllib.parse.urlencode({"branch": BRANCH, "event": "push", "status": "success", "per_page": 1})
    runs = api_json("/actions/workflows/studio.yml/runs?" + query, token)["workflow_runs"]
    if not runs:
        return None
    run = runs[0]
    rev = run["head_sha"]
    if not SHA.fullmatch(rev) or run["head_branch"] != BRANCH or run["event"] != "push" or run["conclusion"] != "success" or run["head_repository"]["full_name"] != REPO:
        raise ValueError("Unexpected workflow run metadata")
    run_id = int(run["id"])
    items = api_json(f"/actions/runs/{run_id}/artifacts?name={ARTIFACT}", token)["artifacts"]
    items = [a for a in items if a["name"] == ARTIFACT and not a["expired"]]
    if len(items) != 1:
        raise ValueError("Expected one non-expired preview artifact")
    artifact = items[0]
    digest = artifact.get("digest", "")
    size = int(artifact["size_in_bytes"])
    if not re.fullmatch(r"sha256:[a-f0-9]{64}", digest) or not 0 < size <= MAX_ZIP:
        raise ValueError("Invalid artifact size or digest")
    return rev, run_id, int(artifact["id"]), digest[7:]


def download(artifact_id, token, dest, expected):
    try:
        urllib.request.build_opener(NoRedirect).open(
            request(f"/actions/artifacts/{artifact_id}/zip", token), timeout=15)
    except urllib.error.HTTPError as error:
        location = error.headers.get("Location")
        if error.code != 302 or not location or urllib.parse.urlsplit(location).scheme != "https":
            raise
    else:
        raise ValueError("Expected GitHub to return a signed artifact URL")
    # The bearer credential is never sent to the artifact storage host.
    sha = hashlib.sha256()
    total = 0
    with urllib.request.urlopen(location, timeout=60) as source, dest.open("wb") as output:
        while chunk := source.read(1024 * 1024):
            total += len(chunk)
            if total > MAX_ZIP:
                raise ValueError("Artifact size limit exceeded")
            sha.update(chunk)
            output.write(chunk)
    if sha.hexdigest() != expected:
        raise ValueError("GitHub artifact digest mismatch")


def extract(archive, target):
    total = 0
    with zipfile.ZipFile(archive) as z:
        if z.namelist() != ["preview-dist.tar.gz"] or z.infolist()[0].file_size > MAX_ZIP:
            raise ValueError("Unexpected files in artifact")
        with z.open("preview-dist.tar.gz") as payload, tarfile.open(mode="r|gz", fileobj=payload) as tar:
            for i, member in enumerate(tar, 1):
                path = PurePosixPath(member.name)
                if i > 100_000 or path.is_absolute() or ".." in path.parts or not path.parts or path.parts[0] != "dist":
                    raise ValueError("Invalid artifact path")
                rel = path.relative_to("dist")
                if rel.parts and (rel.parts[0] == "skillry-full" or any(part in {".git", ".env"} or part.startswith(".env.") for part in rel.parts)):
                    raise ValueError("Prohibited artifact path")
                file = target.joinpath(*rel.parts)
                if member.isdir():
                    file.mkdir(parents=True, exist_ok=True)
                elif member.isfile() and rel.parts:
                    total += member.size
                    if total > MAX_DIST:
                        raise ValueError("Expanded artifact size limit exceeded")
                    file.parent.mkdir(parents=True, exist_ok=True)
                    with tar.extractfile(member) as source, file.open("xb") as output:
                        shutil.copyfileobj(source, output)
                else:
                    raise ValueError("Unsupported tar member")


def verify(target, rev):
    release = json.loads((target / "release.json").read_text())
    if release.get("revision") != rev or release.get("dirty") is not False:
        raise ValueError("Unexpected website release metadata")
    if not (target / "apps/portal/index.html").is_file() or not any((target / "assets").glob("*.js")):
        raise ValueError("Missing portal HTML or JS")


def activate(root, rev):
    verify(root / "releases" / rev, rev)
    with tempfile.TemporaryDirectory(dir=root) as stage:
        link = Path(stage) / "current"
        link.symlink_to(f"releases/{rev}")
        os.replace(link, root / "current")


def current(root):
    link = root / "current"
    return Path(os.readlink(link)).name if link.is_symlink() else None


def smoke(rev):
    for attempt in range(3):
        try:
            opener = urllib.request.build_opener(NoRedirect)
            with opener.open("https://preview.happyhands.cc/release.json?revision=" + rev, timeout=8) as res:
                if json.load(res).get("revision") != rev:
                    raise ValueError("Preview is not serving the expected revision")
            with opener.open("https://preview.happyhands.cc/apps/portal/", timeout=8) as res:
                if res.headers.get_content_type() != "text/html" or not res.read(256):
                    raise ValueError("Preview portal did not return HTML")
            return
        except (OSError, ValueError):
            if attempt == 2:
                raise
            time.sleep(2)


def activate_checked(root, rev, check=None):
    previous = current(root)
    if check and previous is None:
        raise ValueError("Seed a known-good preview before turning on HTTP verification")
    activate(root, rev)
    if check:
        try:
            check(rev)
        except (OSError, ValueError):
            activate(root, previous)
            (root / ".paused").touch()
            raise


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--token-file", type=Path)
    parser.add_argument("--rollback", metavar="REVISION")
    parser.add_argument("--verify-preview", action="store_true")
    args = parser.parse_args()
    root = args.root.resolve()
    root.mkdir(parents=True, exist_ok=True)
    with (root / ".deploy.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if args.rollback:
            if not SHA.fullmatch(args.rollback):
                parser.error("invalid rollback revision")
            activate(root, args.rollback)
            # Freeze automatic activation until an operator removes this marker.
            (root / ".paused").touch()
            print("Rolled back; automatic activation paused.")
            return
        if (root / ".paused").exists():
            print("Preview deployment paused.")
            return
        if not args.token_file:
            parser.error("--token-file is required")
        token = args.token_file.read_text().strip()
        candidate = get_candidate(token)
        if not candidate:
            print("No successful preview build yet.")
            return
        rev, run_id, artifact, digest = candidate
        if current(root) == rev:
            print("Preview already current.")
            return
        releases = root / "releases"
        releases.mkdir(exist_ok=True)
        dest = releases / rev
        if not dest.exists():
            if shutil.disk_usage(root).free < MIN_FREE:
                raise ValueError("Not enough disk space to stage preview")
            with tempfile.TemporaryDirectory(dir=root) as stage:
                directory = Path(stage)
                archive = directory / "artifact.zip"
                download(artifact, token, archive, digest)
                dist = directory / "dist"
                dist.mkdir(mode=0o755)
                extract(archive, dist)
                verify(dist, rev)
                dist.rename(dest)
        activate_checked(root, rev, smoke if args.verify_preview else None)
        print(f"Activated preview {rev} from successful run {run_id}.")


if __name__ == "__main__":
    main()
