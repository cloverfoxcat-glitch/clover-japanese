"""Confirm GitHub's built-in main/root Pages deployment published this revision."""
import argparse
import json
import subprocess
import time


def api(path):
    return json.loads(subprocess.check_output(["gh", "api", path], text=True))


def confirm(repository, revision):
    pages = api(f"repos/{repository}/pages")
    if pages.get("build_type") != "legacy" or pages.get("source") != {"branch": "main", "path": "/"}:
        raise RuntimeError("Pages must use Deploy from a branch: main / (root)")
    for attempt in range(50):
        builds = api(f"repos/{repository}/pages/builds?per_page=100")
        matches = [build for build in builds if build.get("commit") == revision]
        if matches:
            build = matches[0]
            if build["status"] == "built":
                print(f"Published {revision}: {pages['html_url']}")
                return
            if build["status"] == "errored":
                raise RuntimeError(f"Pages failed: {build.get('error', {}).get('message', 'unknown error')}")
        print(f"Waiting for automatic deployment of {revision} ({attempt + 1}/50)", flush=True)
        time.sleep(10)
    raise RuntimeError(f"Timed out waiting for Pages revision {revision}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repository", required=True)
    parser.add_argument("--revision", required=True)
    args = parser.parse_args()
    confirm(args.repository, args.revision)
