"""Verify the static app's local links and sample JSON without building anything."""
import json
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class LocalAssets(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in {"src", "href"} and value and value.startswith("./"):
                path = (ROOT / value.split("?", 1)[0][2:]).resolve()
                if not path.is_relative_to(ROOT) or not path.exists():
                    raise ValueError(f"missing or invalid local asset: {value}")


LocalAssets().feed((ROOT / "index.html").read_text(encoding="utf-8"))
json.loads((ROOT / "data/sample_packs.json").read_text(encoding="utf-8"))
print("Static app links and sample JSON are valid")
