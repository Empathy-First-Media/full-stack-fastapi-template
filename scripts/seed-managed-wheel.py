"""Seed the managed wheel in a fresh local CI environment before locked sync.

Run from the repository root with Python 3.14 and uv on PATH. Set
UV_PROJECT_ENVIRONMENT to an empty, isolated environment directory.
PYTHON_WHEELHOUSE_ROOT must point at the approved local wheelhouse.
Then run the normal uv sync --locked --no-build command without exclusions.
"""

import os
import re
import subprocess
import sys
import tomllib
from pathlib import Path
from urllib.parse import urlsplit


def main() -> None:
    env = Path(os.environ["UV_PROJECT_ENVIRONMENT"]).resolve()
    root = Path(os.environ["PYTHON_WHEELHOUSE_ROOT"]).resolve(strict=True)
    if env.exists() and any(env.iterdir()):
        raise SystemExit("Use a fresh environment for local CI")

    lock = tomllib.loads(Path("uv.lock").read_text(encoding="utf-8"))
    (package,) = (p for p in lock["package"] if p["name"] == "dkimpy")
    (wheel,) = package["wheels"]
    version = package["version"]
    digest = wheel["hash"]
    if not re.fullmatch(r"[0-9]+(?:\.[0-9]+)+", version) or not re.fullmatch(
        r"sha256:[a-f0-9]{64}", digest
    ):
        raise SystemExit("Unexpected wheel version or SHA-256")
    filename = f"dkimpy-{version}-py3-none-any.whl"
    source = root / "third-party" / filename
    if (
        Path(urlsplit(wheel["url"]).path).name != filename
        or not source.is_file()
        or not source.resolve().is_relative_to(root)
    ):
        raise SystemExit("Missing or unexpected managed wheel")

    subprocess.run(
        ["uv", "venv", "--offline", "--python", sys.executable, str(env)], check=True
    )
    subprocess.run(
        [
            "uv",
            "pip",
            "install",
            "--python",
            str(env),
            "--no-index",
            "--no-cache",
            "--offline",
            "--no-build",
            "--no-deps",
            "--require-hashes",
            "--find-links",
            str(source.parent),
            "-r",
            "-",
        ],
        input=f"dkimpy=={version} --hash={digest}\n",
        text=True,
        check=True,
    )


if __name__ == "__main__":
    main()
