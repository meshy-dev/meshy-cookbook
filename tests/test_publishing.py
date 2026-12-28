"""Publishing tests use curated source fixtures, never ignored runtime models."""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import tempfile
import unittest
import zipfile
from pathlib import Path

import yaml

from scripts import publish


class PublishingTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.source = publish.ROOT
        cls.recipes = publish.load_recipes(cls.source)

    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name).resolve() / "repo"
        self.root.mkdir()
        shutil.copytree(self.source / "schemas", self.root / "schemas")
        shutil.copyfile(self.source / "authors.yaml", self.root / "authors.yaml")
        for recipe in self.recipes:
            for path in recipe.files | recipe.bundle:
                target = self.root / path.relative_to(self.source)
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(path, target)
        # Recipe 13 links to the games index, which stays in the repository.
        (self.root / "starters").mkdir()
        shutil.copyfile(self.source / "starters/README.md", self.root / "starters/README.md")
        (self.root / "README.md").write_text("# Fixture\n")
        (self.root / ".gitignore").write_text(".env\noutput/\nnode_modules/\ndist/\n")
        self.directory = self.root / "examples/01-image-to-3d-character"
        self.metadata_path = self.directory / "recipe.yaml"
        self.output = Path(self.temporary.name).resolve() / "export"

    def change_metadata(self, update):
        data = yaml.safe_load(self.metadata_path.read_text())
        update(data)
        self.metadata_path.write_text(yaml.safe_dump(data, sort_keys=False))

    def git(self, *args):
        return subprocess.run(["git", "-C", str(self.root), *args], check=True, capture_output=True, text=True).stdout.strip()

    def commit_fixture(self):
        self.git("init", "-q")
        self.git("add", ".")
        # No background gc or maintenance: it can still be writing to .git when the temporary directory is removed.
        self.git("-c", "user.name=Test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false",
                 "-c", "gc.auto=0", "-c", "maintenance.auto=false", "commit", "-qm", "Fixture")

    def test_validation_needs_no_runtime_output(self):
        self.assertFalse(list(self.root.glob("examples/*/*/output")))
        self.assertEqual(len(publish.load_recipes(self.root)), 17)

    def test_shared_recipe_prompts_are_agent_agnostic(self):
        # Client-specific commands belong in setup or troubleshooting prose.
        clients = r"\b(?:Claude Code|ChatGPT|Codex|Cursor|Copilot|Windsurf|Gemini CLI)\b|mcp__meshy__"
        for recipe in self.recipes:
            readme = (recipe.directory / "README.md").read_text()
            prompts = re.findall(r"^```text(?: open-in-agent)?\n(.*?)\n```$", readme, re.M | re.S)
            for index, prompt in enumerate(prompts, 1):
                with self.subTest(recipe=recipe.directory.name, prompt=index):
                    self.assertNotRegex(prompt, clients)

    def test_metadata_requires_valid_types_and_dates(self):
        self.change_metadata(lambda data: data.update(last_verified="not-a-date"))
        with self.assertRaisesRegex(publish.ValidationError, "last_verified"):
            publish.load_recipes(self.root)
        self.change_metadata(lambda data: data.update(last_verified="2026-09-21", contributor="partner"))
        with self.assertRaisesRegex(publish.ValidationError, "contributor"):
            publish.load_recipes(self.root)

    def test_authors_need_an_entry_in_authors_yaml(self):
        self.change_metadata(lambda data: data.update(authors=["someone-new"]))
        with self.assertRaisesRegex(publish.ValidationError, "'someone-new' needs an entry in authors.yaml"):
            publish.load_recipes(self.root)
        (self.root / "authors.yaml").write_text("someone-new:\n  name: Someone New\n  website: https://example.com/\n")
        with self.assertRaisesRegex(publish.ValidationError, "avatar"):
            publish.load_recipes(self.root)

    def test_community_recipes_may_ship_one_language(self):
        readme = self.directory / "README.md"
        readme.write_text(readme.read_text().replace(" · [TypeScript](typescript/main.ts)", ""))
        self.change_metadata(lambda data: data["languages"].pop("typescript"))
        with self.assertRaisesRegex(publish.ValidationError, "recipe.yaml"):
            publish.load_recipes(self.root)
        self.change_metadata(lambda data: data.update(contributor="community"))
        catalog = publish.build(self.root, self.output)
        self.assertEqual(list(catalog["recipes"][0]["languages"]), ["python"])
        self.assertEqual(catalog["authors"]["serafin-meshy"]["name"], "Serafin Sanchez")
        with zipfile.ZipFile(self.output / catalog["recipes"][0]["download"]) as bundle:
            self.assertIn("written in Python", bundle.read("AGENTS.md").decode())

    def test_agent_recipes_ship_prompts_and_configs_without_code(self):
        catalog = publish.build(self.root, self.output)
        entry = next(recipe for recipe in catalog["recipes"] if "agent" in recipe and "python" not in recipe["languages"])
        # The site reads `languages` for its code tabs, so an agent recipe exports an empty map, not a missing key.
        self.assertEqual(entry["languages"], {})
        agent_files = [file for file in entry["files"] if "/agent/" in file["source_path"]]
        self.assertEqual(len(agent_files), len(entry["agent"]["files"]))
        self.assertTrue(all((self.output / file["export_path"]).is_file() for file in agent_files))
        with zipfile.ZipFile(self.output / entry["download"]) as bundle:
            names = bundle.namelist()
            self.assertTrue(all(file["source_path"] in names for file in agent_files))
            self.assertFalse(any(name.startswith("shared/") for name in names))
            self.assertNotIn("package.json", names)
            self.assertIn("has no code to run", bundle.read("AGENTS.md").decode())
        self.change_metadata(lambda data: data.pop("languages"))
        with self.assertRaisesRegex(publish.ValidationError, r"list languages \(python, typescript\) or, .* an agent block"):
            publish.load_recipes(self.root)
        self.change_metadata(lambda data: data.update(agent={"runtime": "Node.js 22.12+", "files": ["README.md"]}))
        with self.assertRaisesRegex(publish.ValidationError, "agent files must be in agent/"):
            publish.load_recipes(self.root)

    def test_site_metadata_is_required_and_exported(self):
        catalog = publish.build(self.root, self.output)
        self.assertEqual(catalog["recipes"][0]["site"]["slug"], "generate-3d-character")
        self.assertEqual(json.loads((self.output / "catalog.json").read_text())["recipes"][0]["site"], catalog["recipes"][0]["site"])
        self.change_metadata(lambda data: data["site"].update(topics=["<script>"]))
        with self.assertRaisesRegex(publish.ValidationError, "site.topics"):
            publish.load_recipes(self.root)
        self.change_metadata(lambda data: data.pop("site"))
        with self.assertRaisesRegex(publish.ValidationError, "'site' is a required property"):
            publish.load_recipes(self.root)

    def test_site_slugs_and_topic_spellings_are_unique(self):
        other = yaml.safe_load((self.root / "examples/02-image-to-low-poly-prop/recipe.yaml").read_text())["site"]
        self.change_metadata(lambda data: data["site"].update(slug=other["slug"]))
        with self.assertRaisesRegex(publish.ValidationError, "site.slug must be unique"):
            publish.load_recipes(self.root)
        self.change_metadata(lambda data: data["site"].update(slug="generate-3d-character", topics=["Image to 3d"]))
        with self.assertRaisesRegex(publish.ValidationError, "use one spelling per topic"):
            publish.load_recipes(self.root)

    def test_game_index_link_points_to_github_and_keeps_games_out_of_site(self):
        catalog = publish.build(self.root, self.output)
        recipe = next(r for r in catalog["recipes"] if r["slug"] == "image-to-threejs-character")
        index = "starters/README.md"
        link = next(item for item in recipe["resolved_links"] if item["source_path"] == index)
        self.assertEqual(link["repository_url"], f"{publish.REPOSITORY}/blob/main/{index}")
        self.assertFalse((self.output / "starters").exists())
        with zipfile.ZipFile(self.output / recipe["download"]) as bundle:
            self.assertFalse(any(name.startswith("starters/") for name in bundle.namelist()))
            article = bundle.read(f'{recipe["source_directory"]}/README.md').decode()
            self.assertIn(link["repository_url"], article)

    def test_web_files_ship_in_the_zip_but_not_the_site_export(self):
        web = self.directory / "web"
        web.mkdir()
        (web / "package.json").write_text('{"private": true}\n')
        (web / "index.html").write_text("<!doctype html>\n")
        self.change_metadata(lambda data: data.update(web={"runtime": "Node.js 22+", "files": ["web/package.json", "web/index.html"]}))
        entry = publish.build(self.root, self.output)["recipes"][0]
        self.assertFalse(any("/web/" in file["source_path"] for file in entry["files"]))
        self.assertFalse((self.output / "recipes" / entry["slug"] / "web").exists())
        with zipfile.ZipFile(self.output / entry["download"]) as bundle:
            self.assertIn("examples/01-image-to-3d-character/web/index.html", bundle.namelist())
        self.change_metadata(lambda data: data["web"].update(files=["web/package.json", "web/index.html", "README.md"]))
        with self.assertRaisesRegex(publish.ValidationError, "web files must be in web/"):
            publish.load_recipes(self.root)

    def test_app_recipes_ship_the_app_in_the_zip_but_not_the_site_export(self):
        catalog = publish.build(self.root, self.output)
        entry = next(recipe for recipe in catalog["recipes"] if "app" in recipe)
        # Like an agent recipe, an app recipe has no language tabs on the site.
        self.assertEqual(entry["languages"], {})
        self.assertFalse(any("/app/" in file["source_path"] for file in entry["files"]))
        self.assertFalse((self.output / "recipes" / entry["slug"] / "app").exists())
        app = f"{entry['source_directory']}/app/"
        with zipfile.ZipFile(self.output / entry["download"]) as bundle:
            names = bundle.namelist()
            self.assertEqual(sorted(name for name in names if name.startswith(app)),
                             sorted(f"{entry['source_directory']}/{value}" for value in entry["app"]["files"]))
            self.assertFalse(any(name.startswith("shared/") for name in names))
            self.assertNotIn("package.json", names)
            self.assertIn("/app/AGENTS.md", bundle.read("AGENTS.md").decode())
        self.change_metadata(lambda data: data.update(app={"runtime": "Node.js 22+", "files": ["README.md"]}))
        with self.assertRaisesRegex(publish.ValidationError, "app files must be in app/"):
            publish.load_recipes(self.root)

    def test_every_app_file_is_listed_for_the_download(self):
        app = next(recipe for recipe in self.recipes if "app" in recipe.metadata)
        extra = self.root / app.directory.relative_to(self.source) / "app" / "src" / "extra.ts"
        extra.write_text("export {}\n")
        self.commit_fixture()
        with self.assertRaisesRegex(publish.ValidationError, "app files missing from app.files: app/src/extra.ts"):
            publish.load_recipes(self.root)

    def test_env_examples_hold_only_placeholders(self):
        example = self.directory / "python/.env.example"
        example.write_text("# Settings\nMESHY_API_KEY=\nALLOW_SERVER_MESHY=\n# AGENT_MODEL=any/model\n")
        publish.load_recipes(self.root)
        example.write_text("MESHY_API_KEY=\nOTHER_KEY=msy_live_secret\n")
        with self.assertRaisesRegex(publish.ValidationError, "only placeholders"):
            publish.load_recipes(self.root)

    def test_duplicate_yaml_keys_are_rejected(self):
        with self.metadata_path.open("a") as stream:
            stream.write("slug: overridden\n")
        with self.assertRaisesRegex(publish.ValidationError, "duplicate YAML"):
            publish.load_recipes(self.root)

    def test_missing_preview_fails_before_export(self):
        (self.directory / "assets/result.png").unlink()
        with self.assertRaisesRegex(publish.ValidationError, "Missing file"):
            publish.build(self.root, self.output)
        self.assertFalse(self.output.exists())

    def test_metadata_path_traversal_and_private_paths_are_rejected(self):
        self.change_metadata(lambda data: data["assets"].append("../../README.md"))
        with self.assertRaises(publish.ValidationError):
            publish.load_recipes(self.root)
        self.change_metadata(lambda data: data.update(assets=["python/.env"]))
        (self.directory / "python/.env").write_text("MESHY_API_KEY=fixture-secret\n")
        with self.assertRaisesRegex(publish.ValidationError, "private"):
            publish.load_recipes(self.root)

    def test_internal_symlink_cannot_be_a_markdown_asset(self):
        (self.directory / "input/alias.png").symlink_to("concept-art.png")
        with (self.directory / "README.md").open("a") as stream:
            stream.write("\n![Alias](input/alias.png)\n")
        with self.assertRaisesRegex(publish.ValidationError, "Symlinks"):
            publish.load_recipes(self.root)

    def test_broken_reference_link_and_heading_are_detected(self):
        readme = self.directory / "README.md"
        original = readme.read_text()
        readme.write_text(original + "\n[Missing][bad]\n\n[bad]: input/missing.png\n")
        with self.assertRaisesRegex(publish.ValidationError, "Missing file"):
            publish.load_recipes(self.root)
        readme.write_text(original + "\n[Missing heading](#does-not-exist)\n")
        with self.assertRaisesRegex(publish.ValidationError, "missing Markdown heading"):
            publish.load_recipes(self.root)

    def test_python_snippet_drift_is_detected(self):
        readme = self.directory / "README.md"
        readme.write_text(readme.read_text().replace('"should_texture": True,', '"should_texture": False,'))
        with self.assertRaisesRegex(publish.ValidationError, "Python snippet differs"):
            publish.load_recipes(self.root)

    def test_export_resolves_links_and_bundles_only_explicit_public_files(self):
        (self.root / ".env").write_text("MESHY_API_KEY=fixture-secret\n")
        (self.directory / "python/.env").write_text("MESHY_API_KEY=fixture-secret\n")
        output = self.directory / "python/output"
        output.mkdir()
        (output / "run.json").write_text('{"token":"fixture-secret"}')
        (output / "model.glb").write_bytes(b"fixture-secret")
        (self.directory / "input/unlisted.txt").write_text("fixture-secret")
        catalog = publish.build(self.root, self.output)
        recipe = catalog["recipes"][0]
        mapped = next(link for link in recipe["resolved_links"] if link["original"] == "../02-image-to-low-poly-prop/")
        self.assertEqual(mapped["page_slug"], "image-to-low-poly-prop")
        self.assertTrue((self.output / mapped["export_path"]).is_file())
        code = self.output / "recipes/image-to-3d-character/python/main.py"
        self.assertEqual(code.read_bytes(), (self.directory / "python/main.py").read_bytes())
        with zipfile.ZipFile(self.output / recipe["download"]) as bundle:
            names = bundle.namelist()
            self.assertIn("shared/python/meshy.py", names)
            self.assertIn("shared/typescript/meshy.ts", names)
            self.assertIn("examples/01-image-to-3d-character/python/.env.example", names)
            self.assertIn("examples/01-image-to-3d-character/typescript/package.json", names)
            self.assertNotIn("examples/01-image-to-3d-character/input/unlisted.txt", names)
            self.assertFalse(any("/output/" in name or name.endswith("/.env") for name in names))
            self.assertFalse(any(b"fixture-secret" in bundle.read(name) for name in names))
            self.assertEqual(json.loads(bundle.read("package.json"))["type"], "module")
            article = bundle.read("examples/01-image-to-3d-character/README.md").decode()
            self.assertIn(publish.REPOSITORY + "/blob/main/examples/02-image-to-low-poly-prop/README.md", article)
            self.assertNotIn("](../02-image-to-low-poly-prop/)", article)

    def test_repeated_exports_and_zips_are_byte_identical(self):
        publish.build(self.root, self.output)
        first = {path.relative_to(self.output): path.read_bytes() for path in self.output.rglob("*") if path.is_file()}
        publish.build(self.root, self.output)
        second = {path.relative_to(self.output): path.read_bytes() for path in self.output.rglob("*") if path.is_file()}
        self.assertEqual(first, second)

    def test_provenance_and_clean_release_requirement(self):
        with self.assertRaisesRegex(publish.ValidationError, "clean Git checkout"):
            publish.build(self.root, self.output, require_clean=True)
        self.commit_fixture()
        catalog = publish.build(self.root, self.output, require_clean=True)
        self.assertEqual(catalog["source"]["commit"], self.git("rev-parse", "HEAD"))
        self.assertIs(catalog["source"]["dirty"], False)
        (self.root / "README.md").write_text("# Changed\n")
        self.assertIs(publish.source_provenance(self.root)["dirty"], True)
        with self.assertRaisesRegex(publish.ValidationError, "clean Git checkout"):
            publish.build(self.root, self.output, require_clean=True)

    def test_unrecognized_output_is_not_deleted(self):
        self.output.mkdir()
        keep = self.output / "important.txt"
        keep.write_text("keep")
        with self.assertRaisesRegex(publish.ValidationError, "Refusing to replace"):
            publish.build(self.root, self.output)
        self.assertEqual(keep.read_text(), "keep")


if __name__ == "__main__":
    unittest.main()
