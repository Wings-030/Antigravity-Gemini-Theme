"""Build a Gemini Starlight ZIP from tracked files at the checked-out revision."""

import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
from xml.etree import ElementTree
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
NAME = "antigravity-gemini-theme"


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def package(tag):
    if not re.fullmatch(r"v[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?", tag):
        raise ValueError("Expected a tag like v1.0.3 or v1.0.4-rc.1")

    files = git("ls-tree", "-r", "--name-only", "HEAD", "--", "plugin.json",
                "README.md", "README.zh-CN.md", "LICENSE", "themes", "assets")
    data = {path: git("show", "HEAD:" + path) for path in files.decode().splitlines()}
    manifest = json.loads(data["plugin.json"])
    if manifest["name"] != NAME:
        raise ValueError("Unexpected plugin name")
    manifest["version"] = tag[1:]
    data["plugin.json"] = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode()

    # Keep README previews usable without bundling the study files or demo GIFs.
    raw = f"https://raw.githubusercontent.com/Wings-030/Antigravity-Gemini-Theme/{tag}/"
    for doc in ("README.md", "README.zh-CN.md"):
        text = data[doc].decode()
        data[doc] = re.sub(r'(src="|href="|\]\()(?=studies/|previews/)',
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

    archive = ROOT / "dist" / f"{NAME}-{tag}.zip"
    archive.parent.mkdir(exist_ok=True)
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
    package(sys.argv[1])
