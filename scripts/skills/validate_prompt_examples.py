"""Check prompt skill models and request examples against a local Meshy API v2 OpenAPI file.

Run with the cookbook's development dependencies. This reads files only. Cross-field
model compatibility and prompt quality are covered separately by the skill evals.
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

from jsonschema import Draft202012Validator, FormatChecker, ValidationError
from markdown_it import MarkdownIt

SKILLS = Path(__file__).resolve().parents[2] / "skills"
PROMPT_SKILLS = {
    "meshy-text-to-3d-prompt": ("text-to-3d",),
    "meshy-image-prompt": ("text-to-image", "image-to-image", "image-to-3d", "multi-image-to-3d"),
    "meshy-texture-prompt": ("retexture",),
}
TASK_ID = "00000000-0000-4000-8000-000000000000"


def examples(path: Path):
    """Pair each JSON fence with its preceding POST endpoint in the same document."""
    endpoint = None
    for token in MarkdownIt().parse(path.read_text(encoding="utf-8")):
        if token.type == "inline":
            for part in token.children or ():
                if part.type == "code_inline" and part.content.startswith("POST /openapi/v2/"):
                    endpoint = part.content.removeprefix("POST /openapi")
        if token.type == "fence" and token.info.strip() == "json":
            line = token.map[0] + 1
            if not endpoint:
                raise SystemExit(f"{path}:{line}: missing POST endpoint before JSON example")
            try:
                body = json.loads(token.content)
            except json.JSONDecodeError as exc:
                raise SystemExit(f"{path}:{line + exc.lineno}: {exc.msg}") from exc
            yield line, endpoint, body
            endpoint = None


def request_schema(spec: dict, endpoint: str) -> dict:
    request = spec["paths"][endpoint]["post"]["requestBody"]
    return request["content"]["application/json"]["schema"]


def check_models(spec: dict, name: str) -> None:
    """Each standalone template needs the pinned model IDs, even those absent from examples."""
    models = set()
    for endpoint in PROMPT_SKILLS[name]:
        schema = request_schema(spec, f"/v2/{endpoint}")
        if "$ref" in schema:
            schema = spec["components"]["schemas"][schema["$ref"].split("/")[-1]]
        for field in ("ai_model", "texture_model"):
            if field in schema["properties"]:
                for value in schema["properties"][field]["enum"]:
                    if value and not value.endswith("latest"):
                        models.add(value)
    for file in ("SKILL.md", "assets/meta-prompt-code.txt", "assets/meta-prompt-plain.txt"):
        path = SKILLS / name / file
        # Match whole IDs so meshy-t2.5 cannot mask a missing meshy-t2.
        tokens = set(re.findall(r"\b[\w.-]+\b", path.read_text(encoding="utf-8")))
        missing = sorted(models - tokens)
        if missing:
            raise SystemExit(f"{name}/{file}: missing model IDs: {', '.join(missing)}")
    print(f"ok  {name}: {len(models)} model IDs in skill and both templates")


def validate(spec: dict, endpoint: str, body: dict) -> None:
    # New v2 requests reject unknown fields, including legacy parameter names.
    schema = {
        "components": spec["components"],
        "allOf": [request_schema(spec, endpoint)],
        "unevaluatedProperties": False,
    }
    if isinstance(body, dict) and re.fullmatch(r"<[a-z-]+-task-id>", str(body.get("input_task_id"))):
        body = {**body, "input_task_id": TASK_ID}
    Draft202012Validator(schema, format_checker=FormatChecker()).validate(body)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("openapi", type=Path, help="Local copy of https://docs.meshy.ai/api/v2/openapi.json")
    args = parser.parse_args()
    spec = json.loads(args.openapi.read_text(encoding="utf-8"))
    total = 0
    for name in PROMPT_SKILLS:
        try:
            check_models(spec, name)
        except KeyError as exc:
            raise SystemExit(f"{name}: missing schema key {exc}") from exc
        count = 0
        for path in sorted((SKILLS / name).rglob("*.md")):
            for line, endpoint, body in examples(path):
                label = f"{path.relative_to(SKILLS)}:{line}  POST /openapi{endpoint}"
                try:
                    validate(spec, endpoint, body)
                except KeyError as exc:
                    raise SystemExit(f"{label}: missing schema key {exc}") from exc
                except ValidationError as exc:
                    raise SystemExit(f"{label}: {exc.json_path}: {exc.message}") from exc
                print(f"ok  {label}")
                count += 1
        if not count:
            raise SystemExit(f"{name}: no JSON examples found")
        total += count
    print(f"{total} requests match the API v2 schema ({spec['info']['version']})")


if __name__ == "__main__":
    main()
