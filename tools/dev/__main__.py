"""Local development commands. Never send reports from the build or game."""

import argparse
import importlib
import os
import subprocess
import sys

from common import ROOT


def main():
    os.chdir(ROOT)
    parser = argparse.ArgumentParser(prog="python3 tools/dev")
    actions = parser.add_subparsers(dest="action", required=True)
    importlib.import_module("storage").register(actions)
    importlib.import_module("parallel").register(actions)
    for module in ("selection", "reporting", "performance", "packet", "matrix", "evidence", "metrics"):
        importlib.import_module(module).register(actions)
    args = parser.parse_args()
    try:
        return args.run(args)
    except (ValueError, KeyError, OSError, subprocess.CalledProcessError) as error:
        print(f"{args.action}: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
