#!/usr/bin/env python3
"""Build the game downloads from isolated, allowlisted project copies. Never publish."""

from __future__ import annotations

import argparse
import hashlib
import html
import json
import re
import shutil
import subprocess
import tempfile
from base64 import b64encode
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
GAMES = ROOT / "games"
MANIFEST = "scripts/starter.json"
PROJECT_FILES = {
    "README.md", "AGENTS.md", "package.json", "package-lock.json",
    "docs/build.md", "docs/preview.jpg", MANIFEST, "scripts/create-game.mjs", "test/project.test.mjs",
}
# The manifest is also the list copied by create-game.mjs. Keep personal additions out.
EDITABLE = re.compile(
    r"\.gitignore|\.gitattributes|scripts/build\.mjs|src/[a-z0-9-]+\.(?:js|html|css)|"
    r"test/[a-z0-9-]+\.test\.mjs|assets/(?:[a-z0-9-]+\.(?:glb|woff2)|[A-Z-]+-(?:OFL|LICENSE)\.txt)"
)
GALLERY_FILES = {"index.html", "README.md", "AGENTS.md", "asset-cheat-sheet.html", "asset-cheat-sheet.pdf"}
COLLECTION = "meshy-game-starters"


def catalog() -> list[dict]:
    games = json.loads((ROOT / "games.json").read_text(encoding="utf-8"))
    ids = [game["id"] for game in games]
    if (not ids or len(ids) != len(set(ids)) or COLLECTION in ids
            or not all(re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug) for slug in ids)):
        raise ValueError("Expected unique, lowercase, hyphenated game IDs")
    if set(ids) != {p.name for p in GAMES.iterdir() if p.is_dir()}:
        raise ValueError("games.json must match the folders in starters/games")
    return games


def read_file(path: Path) -> bytes:
    if not path.is_file() or path.resolve() != path:
        raise ValueError(f"Expected a regular file with no symlinks: {path}")
    data = path.read_bytes()
    if b"meshy:ContentID=" in data or re.search(rb"\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b", data, re.I):
        raise ValueError(f"Remove generation identifiers from {path}")
    return data


def project_files(folder: Path) -> dict[str, bytes]:
    editable = json.loads(read_file(folder / MANIFEST))
    if (not isinstance(editable, list)
            or not all(isinstance(name, str) and EDITABLE.fullmatch(name) for name in editable)
            or len(set(editable)) != len(editable) or PROJECT_FILES.intersection(editable)):
        raise ValueError(f"Unexpected or duplicate entries in {folder / MANIFEST}")
    return {name: read_file(folder / name) for name in sorted(PROJECT_FILES.union(editable))}


def verify_models(projects: dict[str, dict[str, bytes]]) -> None:
    actual = sorted(
        f"{hashlib.sha256(data).hexdigest()}  games/{slug}/{name}"
        for slug, files in projects.items()
        for name, data in files.items() if name.endswith(".glb")
    )
    if actual != sorted(read_file(ROOT / "models.sha256").decode("utf-8").splitlines()):
        raise ValueError("Game models differ from models.sha256. Check the files and their sources.")


def build(folder: Path, files: dict[str, bytes]) -> bytes:
    for name, data in files.items():
        target = folder / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    npm = shutil.which("npm")
    if not npm:
        raise RuntimeError("Install Node.js and npm before building the games.")
    for args in (["ci", "--no-audit", "--no-fund"], ["run", "build"], ["run", "check"]):
        subprocess.run([npm, *args], cwd=folder, check=True)
    page = read_file(folder / "Play.html")
    for name, data in files.items():
        if name.endswith((".glb", ".woff2")) and b64encode(data) not in page:
            raise ValueError(f"{folder.name}/Play.html is missing {name}")
        if name.endswith(("-LICENSE.txt", "-OFL.txt")) and data not in page:
            raise ValueError(f"{folder.name}/Play.html is missing the notice for {name}")
    return page


def write_zip(path: Path, files: dict[str, bytes]) -> None:
    # A single root folder, stable order, fixed timestamps and regular file permissions.
    with ZipFile(path, "w") as archive:
        for name, data in sorted(files.items()):
            info = ZipInfo(f"{path.stem}/{name}")
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            compression = ZIP_STORED if name.endswith((".jpg", ".woff2")) else ZIP_DEFLATED
            archive.writestr(info, data, compress_type=compression, compresslevel=9)
    with ZipFile(path) as archive:
        if archive.namelist() != [f"{path.stem}/{name}" for name in sorted(files)]:
            raise ValueError(f"Unexpected paths in {path}")
        for name, data in files.items():
            if archive.read(f"{path.stem}/{name}") != data:
                raise ValueError(f"ZIP differs from its inputs at {name}")


def gallery_files(folder: Path, projects: dict[str, bytes]) -> dict[str, bytes]:
    # Only accept a reviewed, rendered gallery. Reuse our exact copies of the games.
    extras = {name: read_file(folder / name) for name in GALLERY_FILES}
    index = html.unescape(extras["index.html"].decode("utf-8"))
    play_links = set(re.findall(r"""href=["']([^"']+/Play\.html)["']""", index))
    if play_links != {name for name in projects if name.endswith("/Play.html")}:
        raise ValueError("Gallery play links must match the packaged games")
    for name, data in projects.items():
        if read_file(folder / name) != data:
            raise ValueError(f"Gallery project differs from this build: {name}")
        if name.endswith("/README.md"):
            prompt = re.search(r"^```text\n(.+?)\n```", data.decode("utf-8"), re.M | re.S)
            if not prompt or prompt[1] not in index:
                raise ValueError(f"Missing or outdated gallery prompt for {name}")
    return extras


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--gallery", type=Path, help="Also include a matching offline gallery and asset sheets")
    args = parser.parse_args()
    output = ROOT / "dist" / ("collection" if args.gallery else "games")
    if output.resolve() != output:
        parser.error("Output must not be a symlink")
    sources = {game["id"]: project_files(GAMES / game["id"]) for game in catalog()}
    verify_models(sources)
    output.mkdir(parents=True, exist_ok=True)
    projects = {}
    with tempfile.TemporaryDirectory(dir=output) as tmp:
        staging = Path(tmp).resolve()
        for slug, files in sources.items():
            print(f"Building {slug}", flush=True)
            files["Play.html"] = build(staging / slug, files)
            write_zip(staging / f"{slug}.zip", files)
            projects.update({f"{slug}/{name}": data for name, data in files.items()})
        if args.gallery:
            extras = gallery_files(args.gallery.resolve(), projects)
            write_zip(staging / f"{COLLECTION}.zip", {**projects, **extras})
        archives = sorted(staging.glob("*.zip"))
        checksums = staging / "SHA256SUMS"
        checksums.write_text("".join(
            f"{hashlib.sha256(path.read_bytes()).hexdigest()}  {path.name}\n" for path in archives
        ), encoding="utf-8")
        for artifact in [*archives, checksums]:
            artifact.replace(output / artifact.name)
    print(f"Wrote {len(archives)} ZIPs and SHA256SUMS to {output}")


if __name__ == "__main__":
    main()
