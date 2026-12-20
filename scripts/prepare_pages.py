"""Package only the static app, version its assets, and identify the deployed revision."""
import argparse
import json
import re
import shutil
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class LocalAssets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = []

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in {"src", "href"} and value and value.startswith("./"):
                self.paths.append(value.split("?", 1)[0][2:])


def prepare(output, revision):
    if not re.fullmatch(r"[0-9a-f]{7,40}", revision):
        raise ValueError("revision must be a Git commit SHA")
    output = output.resolve()
    if output == ROOT or ROOT.is_relative_to(output):
        raise ValueError("output must not overwrite the repository or its parents")
    # Do not remove existing directories: a caller may have other work there.
    output.mkdir(parents=True, exist_ok=True)
    for name in ("index.html", "style.css", "app.js"):
        shutil.copy2(ROOT / name, output / name)
    for name in ("js", "data", "docs"):
        shutil.copytree(ROOT / name, output / name, dirs_exist_ok=True)
    html = (output / "index.html").read_text(encoding="utf-8")
    for name in ("style.css", "app.js", "js/sync.js"):
        html = html.replace(f'./{name}"', f'./{name}?v={revision}"')
    (output / "index.html").write_text(html, encoding="utf-8")
    app = (output / "app.js").read_text(encoding="utf-8")
    app = app.replace("'./data/sample_packs.json'", f"'./data/sample_packs.json?v={revision}'")
    (output / "app.js").write_text(app, encoding="utf-8")
    assets = LocalAssets()
    assets.feed(html)
    for asset in assets.paths:
        path = (output / asset).resolve()
        if not path.is_relative_to(output) or not path.exists():
            raise ValueError(f"missing or invalid local asset: {asset}")
    json.loads((output / "data/sample_packs.json").read_text(encoding="utf-8"))
    metadata = {"revision": revision, "built_at": datetime.now(timezone.utc).isoformat()}
    (output / "deployment.json").write_text(json.dumps(metadata) + "\n", encoding="utf-8")
    (output / ".nojekyll").touch()
    print(f"Static site prepared for {revision}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--revision", required=True)
    options = parser.parse_args()
    prepare(options.output, options.revision)
