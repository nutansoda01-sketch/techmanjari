"""Fetch attributed Wikimedia Commons photographs and write their provenance."""
import html
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

DEST = Path(__file__).resolve().parents[1] / "data/sample-images"
SCENES = {
    "pothole": "Pothole in an asphalt pavement.jpg",
    "multiple-potholes": "Potholes.jpg",
    "painted-bump": "Speed bump with checkerboard marking (42111632422).jpg",
    "unpainted-bump": "Speed bump before bend near Aggons Farm - geograph.org.uk - 1531727.jpg",
    "clear-road": "Straight and empty road (6167822122).jpg",
    "dhaka": "Speed breaker in dhaka.jpg",
    "approach": "Road 16.jpg",
    "speedbump": "SpeedBump.JPG",
    "rubber-hump": "Rubber Speed Hump.JPG",
    "asphalt-hump": "Asphalt Speed Hump.jpg",
    "road-shadows": "A Shaded Road - geograph.org.uk - 182935.jpg",
}


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "RoadSense-Exhibition/1.0 (educational sample attribution)"})
    with urllib.request.urlopen(request, timeout=40) as response:
        return response.read()


def main():
    DEST.mkdir(parents=True, exist_ok=True)
    records = []
    for name, title in SCENES.items():
        params = dict(action="query", titles="File:" + title, prop="imageinfo",
                      iiprop="url|extmetadata", iiurlwidth=960, format="json")
        result = json.loads(fetch("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)))
        info = next(iter(result["query"]["pages"].values()))["imageinfo"][0]
        def meta(key):
            return html.unescape(re.sub("<[^>]+>", "", info["extmetadata"].get(key, {}).get("value", "")))
        license_name = meta("LicenseShortName")
        if not license_name.startswith(("CC BY", "CC0", "Public domain")):
            raise ValueError(f"Review license for {title}: {license_name}")
        url = info["thumburl"] if info.get("thumbwidth") == 960 else info["url"]
        url = url.split("?")[0]
        path = DEST / (name + ".jpg")
        if not path.exists():
            data = fetch(url)
            if not data.startswith(b"\xff\xd8"):
                raise ValueError(f"Invalid JPEG for {title}")
            path.write_bytes(data)
        records.append(dict(file=path.name, title=title, author=meta("Artist"), license=license_name,
                            license_url=meta("LicenseUrl"), source=info["descriptionurl"], download=url))
        (DEST / "attribution.json").write_text(json.dumps(records, indent=2, ensure_ascii=False), encoding="utf-8")
        print(name, license_name, flush=True)


if __name__ == "__main__":
    main()
