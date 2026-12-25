"""Build a Gemini Starlight ZIP from tracked files at the checked-out revision."""

import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
from xml.etree import ElementTree
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
NAME = "antigravity-gemini-theme"


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def package(tag, *, candidate=False):
    if not re.fullmatch(r"v[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?", tag):
        raise ValueError("Expected a tag like v1.0.3 or v1.0.4-rc.1")

    paths = (
        "plugin.json",
        "hooks.json",
        "README.md",
        "README.zh-CN.md",
        "LICENSE",
        "themes",
        "assets",
        "companion",
        "sidecars/starlight-pet/sidecar.json",
        "sidecars/starlight-pet/launcher.mjs",
        "sidecars/starlight-pet/panel.html",
    )
    if candidate:
        # A local review build can show its previews before the release tag exists.
        files = git("ls-files", "--", *paths, "previews/*.gif")
        data = {path: (ROOT / path).read_bytes() for path in files.decode().splitlines()}
    else:
        files = git("ls-tree", "-r", "--name-only", "HEAD", "--", *paths)
        data = {path: git("show", "HEAD:" + path) for path in files.decode().splitlines()}

    # Bundle prebuilt Tauri companion binary if present in sidecars/starlight-pet/bin/
    bin_dir = ROOT / "sidecars" / "starlight-pet" / "bin"
    if bin_dir.is_dir():
        for bin_file in bin_dir.iterdir():
            if bin_file.is_file() and bin_file.name.startswith("starlight-pet"):
                rel = bin_file.relative_to(ROOT).as_posix()
                data[rel] = bin_file.read_bytes()
    manifest = json.loads(data["plugin.json"])
    if manifest["name"] != NAME:
        raise ValueError("Unexpected plugin name")
    manifest["version"] = tag[1:]
    data["plugin.json"] = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode()

    if not candidate:
        # Keep README previews usable without bundling the study files or demo GIFs.
        raw = f"https://raw.githubusercontent.com/Wings-030/Antigravity-Gemini-Theme/{tag}/"
        for doc in ("README.md", "README.zh-CN.md"):
            text = data[doc].decode()
            data[doc] = re.sub(r'(src="|srcset="|href="|\]\()(?=studies/|previews/)',
                               lambda m: m[0] + raw, text).encode()

    required = [manifest["logo"], "LICENSE"]
    for mode in ("dark", "light"):
        theme = json.loads(data[f"themes/gemini-starlight-{mode}.json"])
        for surface in ("home", "chat", "chatColumn"):
            required.append(theme["wallpapers"][surface]["src"])
    for path in required:
        if not data.get(path):
            raise ValueError(f"Missing asset: {path}")
        if path.endswith(".svg"):
            ElementTree.fromstring(data[path])

    output = ROOT / "dist"
    archive = (output / "candidate" if candidate else output) / f"{NAME}-{tag}.zip"
    archive.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(archive, "w") as out:
        for path, content in data.items():
            entry = ZipInfo(f"{NAME}/{path}")
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            out.writestr(entry, content, compress_type=ZIP_DEFLATED)

    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    archive.with_suffix(".zip.sha256").write_bytes(f"{digest}  {archive.name}\n".encode())
    print(f"{archive.name}  {len(data)} files  SHA256 {digest}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tag")
    parser.add_argument("--candidate", action="store_true",
                        help="Package tracked working files and offline previews in dist/candidate")
    args = parser.parse_args()
    package(args.tag, candidate=args.candidate)
