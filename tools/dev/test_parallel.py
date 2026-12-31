"""Exercise the real CLI in a disposable repository and a linked worktree."""

import json
import os
from pathlib import Path
import select
import shutil
import signal
import subprocess
import sys
import tempfile
import unittest


CLI = [sys.executable, "-B", "tools/dev", "heavy"]
PYTHON = [sys.executable, "-c"]


@unittest.skipUnless(os.name == "posix", "flock required")
class Heavy(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name) / "game"
        self.other = self.root.parent / "linked"
        dev = self.root / "tools/dev"
        dev.mkdir(parents=True)
        for module in Path(__file__).parent.glob("*.py"):
            shutil.copyfile(module, dev / module.name)
        self.env = {k: v for k, v in os.environ.items()
                    if not k.startswith("GIT_") and k != "IKEBUKURO_HEAVY_ACTIVE"}
        self.env["GIT_CONFIG_GLOBAL"] = os.devnull
        self.env["GIT_CONFIG_NOSYSTEM"] = "1"
        self.git("init", "-q")

    def git(self, *args):
        subprocess.run(["git", *args], check=True, cwd=self.root, env=self.env)

    def invoke(self, *args):
        return subprocess.run(CLI + list(args), cwd=self.root, capture_output=True, text=True,
                              env=self.env, timeout=5)

    def start(self, root, label, script):
        proc = subprocess.Popen(CLI + [label, "--", *PYTHON, script], cwd=root, env=self.env,
                                stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                text=True)
        self.addCleanup(proc.communicate, timeout=5)
        self.addCleanup(proc.terminate)
        return proc

    def rows(self, root):
        return [json.loads(line) for line in (root / ".dev/heavy.jsonl").read_text().splitlines()]

    def expect_line(self, stream, text):
        self.assertTrue(select.select([stream], [], [], 5)[0], "timed out waiting for " + text)
        self.assertIn(text, stream.readline())

    def test_shared_lock_and_release_on_failure(self):
        self.git("add", "tools/dev")
        self.git("-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-qm", "fixture")
        self.git("worktree", "add", "-q", "--detach", str(self.other))
        first = self.start(self.root, "test-one", "print('ready', flush=True); input(); exit(9)")
        self.expect_line(first.stdout, "ready")
        second = self.start(self.other, "test-two", "print('done')")
        self.expect_line(second.stderr, "待機")
        with self.assertRaises(subprocess.TimeoutExpired):
            second.wait(timeout=0.25)
        first.communicate("\n", timeout=5)
        self.assertEqual(first.returncode, 9)
        self.assertEqual(second.communicate(timeout=5)[0].strip(), "done")
        self.assertEqual(second.returncode, 0)
        self.assertEqual(self.rows(self.root)[0]["exit"], 9)
        row, = self.rows(self.other)
        self.assertEqual(row["label"], "test-two")
        self.assertGreaterEqual(row["waitSeconds"], 0.2)
        self.assertGreater(row["runSeconds"], 0)
        self.assertIn("workspace", row["freeDeltaMiB"])
        if row["cgroupStartMiB"] is not None:
            self.assertGreaterEqual(row["cgroupPeakMiB"], row["cgroupStartMiB"])

    def test_command_and_output_stay_out_of_log(self):
        result = self.invoke("pass", "--", *PYTHON, "import sys; print(*sys.argv[1:])", "--", "private_arg")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout, "-- private_arg\n")
        failed = self.invoke("missing", "--", "./private_arg")
        self.assertEqual(failed.returncode, 127)
        self.assertNotIn("private_arg", result.stderr + failed.stderr + str(self.rows(self.root)))
        self.assertEqual([row["exit"] for row in self.rows(self.root)], [0, 127])

    def test_reject_recursion_invalid_label_and_missing_command(self):
        self.assertEqual(self.invoke("nested", "--", *CLI, "inner", "--", *PYTHON, "pass").returncode, 2)
        self.assertEqual(self.invoke("empty", "--").returncode, 2)
        self.assertEqual(self.invoke("ghp_" + "x" * 24, "--", *PYTHON, "pass").returncode, 2)
        self.assertEqual([row["label"] for row in self.rows(self.root)], ["nested"])

    def test_no_wait_preserves_running_job(self):
        active = self.start(self.root, "active", "print('ready', flush=True); input()")
        self.expect_line(active.stdout, "ready")
        result = self.invoke("--max-wait", "0", "try", "--", *PYTHON, "print('unexpected')")
        self.assertEqual(result.returncode, 124)
        self.assertFalse(result.stdout)
        self.assertIsNone(active.poll())
        self.assertIsNone(self.rows(self.root)[0]["startedAt"])
        active.communicate("\n", timeout=5)
        self.assertEqual(active.returncode, 0)

    def test_interrupt_waiter_then_running_child(self):
        active = self.start(self.root, "active", "print('ready', flush=True); input()")
        self.expect_line(active.stdout, "ready")
        queued = self.start(self.root, "queued", "print('unexpected')")
        self.expect_line(queued.stderr, "待機")
        queued.send_signal(signal.SIGINT)
        self.assertEqual(queued.communicate(timeout=5)[0], "")
        self.assertEqual(queued.returncode, 130)
        active.terminate()
        self.assertEqual(active.wait(timeout=5), 143)
        self.assertEqual(self.invoke("next", "--", *PYTHON, "pass").returncode, 0)
        self.assertEqual([row["exit"] for row in self.rows(self.root)], [130, 143, 0])
