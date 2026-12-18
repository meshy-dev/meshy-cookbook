"""Offline checks for the Markdown that GitHub, GameJams and the ZIPs share."""
import json
import re
import unittest
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
GUIDES = ROOT / "starters/quickstarts"
# The first two prompts of Image to 3D connect the desktop apps.
# Prices are ceilings per paid prompt, in guide order.
STEPS = {
    "image-to-3d": (6, {3: 20}),
    "text-to-3d": (2, {1: 20}),
    "rigging-and-animation": (4, {1: 20, 2: 6, 3: 3}),
    "retexturing": (2, {1: 10}),
}


class Quickstarts(unittest.TestCase):
    def test_guide_index_and_credit_boundaries(self):
        index = (GUIDES / "README.md").read_text()
        metadata = json.loads((GUIDES / "guides.json").read_text())
        self.assertEqual(list(metadata), list(STEPS))
        choices, setup = index.split("## Connect your tools")
        for tool in ("Meshy MCP", "Meshy CLI"):
            self.assertIn(tool, setup)
        for name, (count, paid) in STEPS.items():
            with self.subTest(name=name):
                self.assertIn(f"]({name}.md)", choices)
                doc = (GUIDES / (name + ".md")).read_text()
                blocks = re.findall(r"^```text\n(.*?)\n```$", doc, re.M | re.S)
                self.assertEqual(len(blocks), count)
                self.assertEqual(len(metadata[name]["labels"]), count)
                self.assertEqual(metadata[name]["paid"], list(paid))
                self.assertIn("get_account", blocks[min(paid) - 1])
                self.assertIn("get_balance", blocks[min(paid) - 1])
                for step, credits in paid.items():
                    self.assertIn(f"{credits} credits", metadata[name]["labels"][step])
                    self.assertIn(f"Maximum {credits} credits", blocks[step])
                    self.assertIn("No paid retries", blocks[step])
                self.assertNotIn("01-quickstart/", doc)
                self.assertNotIn("02-starter-repo/", doc)

    def test_links_and_samples_resolve_in_a_clean_clone(self):
        for page in GUIDES.glob("*.md"):
            for ref in re.findall(r'(?:\]\(|<img src=")([^\s")]+)', page.read_text()):
                with self.subTest(page=page.name, ref=ref):
                    url = urlsplit(ref)
                    if url.scheme:
                        self.assertEqual(url.scheme, "https")
                        continue
                    target = (page.parent / unquote(url.path)).resolve() if url.path else page
                    self.assertTrue(target.is_relative_to(ROOT))
                    self.assertTrue(target.is_file())
                    if url.fragment:
                        headings = re.findall(r"^#+ (.+)$", target.read_text(), re.M)
                        anchors = [re.sub(r"[^\w -]", "", title.lower()).replace(" ", "-")
                                   for title in headings]
                        self.assertIn(url.fragment, anchors)

    def test_existing_recipe_and_game_provide_the_samples(self):
        rigging = (GUIDES / "rigging-and-animation.md").read_text()
        for file in ["input/concept-art.png", "assets/result.png", "assets/jump.gif"]:
            self.assertIn("../../examples/09-image-to-animated-character/" + file, rigging)
        paint = (GUIDES / "retexturing.md").read_text()
        self.assertIn("../games/pips-fuel-run/assets/pip.glb", paint)
        self.assertIn("assets/pip-blue.png", paint)
        self.assertFalse(list(GUIDES.rglob("*.glb")))
