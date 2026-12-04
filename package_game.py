"""Package the static game and the files needed to develop and publish it."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "release"
WEB = [
    "index.html", "game.html", "preview.js", "preview.css",
    "app.js", "art.js", "asset-catalog.js", "battle.js", "content.js", "model.js",
    "verdant-base.css", "v2.css", "expansion.css", "resources.css", "loadouts.css",
    "shop.css", "polish.css",
]
SOURCE = WEB + [
    ".gitignore", ".github/workflows/pages.yml", "README.md", "package.json",
    "server.cjs", "tests.mjs", "package_game.py",
    "previews/game-resource-atlas.svg", "previews/game-resource-manifest.csv",
]


def write_archive(name, files):
    target = OUTPUT / name
    temporary = target.with_suffix(".tmp")
    with ZipFile(temporary, "w", compression=ZIP_DEFLATED, compresslevel=9) as archive:
        for path in files:
            archive.write(ROOT / path, path)
    temporary.replace(target)
    print(f"{name}: {len(files)} files, {target.stat().st_size:,} bytes")


if __name__ == "__main__":
    OUTPUT.mkdir(exist_ok=True)
    write_archive("verdant-hunt-web.zip", WEB)
    write_archive("verdant-hunt-source.zip", SOURCE)
