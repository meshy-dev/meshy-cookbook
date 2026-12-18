"""Check the offline project inputs without executing JavaScript or calling Meshy."""

import json
import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile

from scripts import publish
from starters.tools import package


class GameStarterTests(unittest.TestCase):
    def test_index_and_project_links_work_before_build(self):
        root = package.ROOT
        for doc in ["AGENTS.md", "SOURCES.md", "tools/README.md"]:
            publish.check_markdown(publish.ROOT, root / doc)
        targets = {path for _, path in publish.check_markdown(publish.ROOT, root / "README.md")}
        for game in package.catalog():
            folder = package.GAMES / game["id"]
            with self.subTest(game=game["id"]):
                files = package.project_files(folder)
                self.assertIn(folder / "README.md", targets)
                self.assertIn(folder / "docs/preview.jpg", targets)
                self.assertIn(game["edit"], files)
                self.assertNotIn("Play.html", files)
                self.assertEqual(json.loads(files["package.json"])["name"], game["id"])
                readme = files["README.md"].decode()
                self.assertTrue(readme.startswith(f'# {game["name"]}\n'))
                self.assertEqual(readme.count("```text\n"), 1)
                self.assertIn("node scripts/create-game.mjs", readme)
                for name in files:
                    if name.endswith(".md"):
                        # Resolve within one game so a ZIP cannot depend on the rest of the repo.
                        for _, path in publish.check_markdown(folder, folder / name):
                            self.assertIn(path.relative_to(folder).as_posix(), files)

    def test_assets_match_provenance_and_notices(self):
        games = {game["id"]: game for game in package.catalog()}
        projects = {slug: package.project_files(package.GAMES / slug) for slug in games}
        package.verify_models(projects)
        for slug, game in games.items():
            files = projects[slug]
            self.assertEqual(files["assets/COOKBOOK-LICENSE.txt"], (publish.ROOT / "LICENSE").read_bytes())
            self.assertIn("assets/THREE-LICENSE.txt", files)
            for name, data in files.items():
                if name.endswith(".woff2"):
                    self.assertIn(f"assets/{Path(name).stem.upper()}-OFL.txt", files)
                if name.endswith(".glb"):
                    self.assertEqual(data[:4], b"glTF")
            if "remixOf" in game:
                self.assertIn(game["remixOf"], games)
                self.assertIn(game["assetFrom"], games)
                self.assertEqual(files["assets/hero.glb"], projects[game["assetFrom"]]["assets/hero.glb"])

    def test_packaging_rejects_unreviewed_models(self):
        projects = {g["id"]: package.project_files(package.GAMES / g["id"]) for g in package.catalog()}
        for model in ["hero.glb", "personal.glb"]:
            with self.subTest(model=model), self.assertRaisesRegex(ValueError, "models.sha256"):
                changed = {**projects["cloudskip"], f"assets/{model}": b"glTF-test"}
                package.verify_models({**projects, "cloudskip": changed})

    def test_manifest_excludes_personal_files_and_rejects_unsafe_paths(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp).resolve() / "game"
            for name, data in package.project_files(package.GAMES / "cloudskip").items():
                (folder / name).parent.mkdir(parents=True, exist_ok=True)
                (folder / name).write_bytes(data)
            (folder / ".env").write_text("private")
            (folder / "assets/private.glb").write_bytes(b"private")
            files = package.project_files(folder)
            self.assertNotIn(".env", files)
            self.assertNotIn("assets/private.glb", files)
            manifest = folder / package.MANIFEST
            original = json.loads(manifest.read_bytes())
            for name in [".env", "../outside", "/absolute", "assets/../personal.glb", original[0]]:
                with self.subTest(name=name), self.assertRaises(ValueError):
                    manifest.write_text(json.dumps(original + [name]))
                    package.project_files(folder)
            manifest.write_text(json.dumps(original + ["assets/link.glb"]))
            (folder / "assets/link.glb").symlink_to(folder / ".env")
            with self.assertRaises(ValueError):
                package.project_files(folder)

    def test_zip_is_stable_and_has_one_project_root(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "demo.zip"
            files = {"src/game.js": b"sample", "README.md": b"demo"}
            package.write_zip(path, files)
            first = path.read_bytes()
            package.write_zip(path, dict(reversed(files.items())))
            self.assertEqual(first, path.read_bytes())
            with ZipFile(path) as archive:
                self.assertEqual(archive.namelist(), ["demo/README.md", "demo/src/game.js"])

    def test_gallery_rejects_stale_game_and_prompt(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp).resolve()
            for name in package.GALLERY_FILES:
                (folder / name).write_text("sample")
            (folder / "demo").mkdir()
            project = {"demo/Play.html": b"play", "demo/README.md": b"```text\nTest a & b\n```"}
            for name, data in project.items():
                (folder / name).write_bytes(data)
            (folder / "index.html").write_text('<a href="demo/Play.html">Play</a>')
            with self.assertRaisesRegex(ValueError, "prompt"):
                package.gallery_files(folder, project)
            index = '<a href="demo/Play.html">Play</a> Test a &amp; b'
            for stale in ["Test a &amp; b", index + '<a href="old/Play.html">Old</a>']:
                (folder / "index.html").write_text(stale)
                with self.assertRaisesRegex(ValueError, "play links"):
                    package.gallery_files(folder, project)
            (folder / "index.html").write_text(index)
            self.assertEqual(set(package.gallery_files(folder, project)), package.GALLERY_FILES)
            (folder / "demo/Play.html").write_text("old build")
            with self.assertRaisesRegex(ValueError, "differs"):
                package.gallery_files(folder, project)
