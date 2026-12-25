"""Download the two upstream Next fonts before the offline build."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36")


def get(url):
    return subprocess.check_output(["/usr/bin/curl", "-q", "--fail", "--silent", "--show-error",
                                    "--max-time", "25", "--retry", "2", "-A", UA, url])


def cache(directory):
    directory.mkdir(mode=0o700)
    styles = {}
    for family in ("Geist", "Geist+Mono"):
        url = f"https://fonts.googleapis.com/css2?family={family}:wght@100..900&display=swap"
        css = get(url).decode()
        fonts = set(re.findall(r"url\(([^)]*)\)", css))
        if not 1 <= len(fonts) <= 20 or "@import" in css or "/* latin */" not in css:
            raise ValueError("Check Google Fonts CSS")
        for link in sorted(fonts):
            if not re.fullmatch(r"https://fonts\.gstatic\.com/s/geist(?:mono)?/v\d+/[\w.-]+\.woff2", link):
                raise ValueError("Review upstream font host or format")
            data = get(link)
            if data[:4] != b"wOF2" or not 1024 < len(data) < 1024*1024:
                raise ValueError("Invalid WOFF2")
            name = hashlib.sha256(data).hexdigest() + ".woff2"
            (directory/name).write_bytes(data)
            css = css.replace(link, "/app/fonts/"+name)
        styles[url] = css
    (directory/"responses.json").write_text(json.dumps(styles, sort_keys=True))
    print("Cached WOFF2 files", len(list(directory.glob("*.woff2"))))


if __name__ == "__main__":
    cache(Path(sys.argv[1]))
