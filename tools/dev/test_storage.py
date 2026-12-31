"""Exercise the local storage policy only inside isolated fixtures."""
from contextlib import redirect_stdout
from io import StringIO
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import common
import storage as disk


@unittest.skipUnless(os.name == "posix", "local storage lock")
class Storage(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(dir=common.LOCAL.parent)
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name)
        for ctx in (patch.object(common, "LOCAL", self.home), patch.object(disk, "fast_available", return_value=False),
                    patch.object(disk, "free", return_value=4096), patch.object(disk, "evidence", return_value=["proof"]),
                    redirect_stdout(StringIO())):
            ctx.__enter__()
            self.addCleanup(ctx.__exit__, None, None, None)
        disk.registry().mkdir()
        self.folder = disk.job("pass", False)
        self.folder.mkdir(parents=True, mode=0o700)
        self.folder.parent.chmod(0o700)
        self.frame = self.folder / "phone-lite-autumn-night-bakery.png"
        self.frame.write_bytes(b"png")
        self.metric = self.folder / "phone-lite-autumn.json"
        self.metric.write_text("{}")
        self.meta = disk.record("pass")
        self.ready("capture")

    def ready(self, kind):
        signature, size, _ = disk.inventory(self.folder, kind)
        common.save(self.meta, dict(state="ready", fast=False, kind=kind, signature=signature, bytes=size))

    def release(self, days=8):
        with patch.object(disk.time, "time", return_value=disk.time.time() - days * disk.DAY):
            disk.finish(["pass"], "1.6.15")

    def test_status_then_automatic_clean_keeps_metrics_and_unmanaged_files(self):
        self.release()
        self.assertTrue((self.home / "storage-metrics/pass.json.gz").is_file())
        other = self.home / "original.blend"
        other.write_bytes(b"original")
        self.assertEqual(disk.prepare(), [("pass", 3)])
        self.assertTrue(self.frame.exists())
        self.assertEqual(disk.preflight(), [("pass", 3)])
        self.assertFalse(self.frame.exists())
        self.assertEqual(self.metric.read_text(), "{}")
        self.assertEqual(other.read_bytes(), b"original")
        self.assertEqual(disk.preflight(), [])
        self.assertEqual(common.load(self.meta)["state"], "retired")

    def test_build_only(self):
        self.metric.unlink()
        self.frame.unlink()
        (self.folder / "assets").mkdir()
        for name in ("index.html", "version.json", "assets/demo-hash.glb"):
            (self.folder / name).write_bytes(b"test")
        self.ready("build")
        self.release()
        self.assertEqual(disk.preflight(), [("pass", 12)])
        self.assertFalse((self.folder / "assets/demo-hash.glb").exists())

    def test_low_space_respects_one_day_and_reserved_capacity(self):
        self.release(0.5)
        with patch.object(disk, "free", return_value=250):
            self.assertEqual(disk.preflight(), [])
            with self.assertRaises(ValueError):
                disk.preflight(need=150)
            self.assertTrue(self.frame.exists())
            with patch.object(disk.time, "time", return_value=disk.time.time() + disk.DAY):
                self.assertEqual(disk.preflight(), [("pass", 3)])

    def test_no_automatic_release_or_failed_run(self):
        self.assertEqual(disk.preflight(), [])
        common.save(self.meta, dict(state="unconfirmed"))
        self.assertEqual(disk.preflight(), [])
        with self.assertRaises(ValueError):
            self.release()
        self.assertTrue(self.frame.exists())

    def test_protect_changes_and_missing_evidence(self):
        self.release()
        with patch.object(disk, "evidence", return_value=["changed"]):
            self.assertEqual(disk.preflight(), [])
        marker = self.folder / "KEEP"
        marker.touch()
        self.assertEqual(disk.preflight(), [])
        marker.unlink()
        self.frame.write_bytes(b"new")
        self.assertEqual(disk.preflight(), [])
        self.assertEqual(self.frame.read_bytes(), b"new")

    def test_do_not_follow_directory_or_file_links(self):
        self.release()
        sibling = self.home / "elsewhere"
        self.folder.rename(sibling)
        self.folder.symlink_to(sibling)
        self.assertEqual(disk.preflight(), [])
        self.folder.unlink()
        sibling.rename(self.folder)
        saved = self.home / "master"
        self.frame.rename(saved)
        self.frame.symlink_to(saved)
        self.assertEqual(disk.preflight(), [])
        self.frame.unlink()
        os.link(saved, self.frame)
        self.assertEqual(disk.preflight(), [])
        self.assertEqual(saved.read_bytes(), b"png")

    def test_paths_and_bad_records(self):
        for label in ("../outside", ".", "/root", "a/b", "", ".dev"):
            with self.assertRaises(ValueError):
                disk.job(label, False)
        self.meta.write_text("{")
        self.assertEqual(disk.preflight(), [])
        self.assertTrue(self.frame.exists())

    def test_active_build_and_missing_volume(self):
        self.release()
        with patch.dict(os.environ, BASE=str(self.folder)):
            self.assertEqual(disk.preflight(), [])
        (self.home / "dist").symlink_to(self.folder)
        with patch.object(disk, "ROOT", self.home):
            self.assertEqual(disk.preflight(), [])
        with self.assertRaises(ValueError):
            disk.job("pass", True)
        self.assertTrue(self.frame.exists())

    def test_extra_file_blocks_entire_job(self):
        self.release()
        (self.folder / "photograph.jpg").write_bytes(b"original")
        self.assertEqual(disk.preflight(), [])
        self.assertTrue(self.frame.exists())

    def test_preflight_for_capture_matrix(self):
        with patch.dict(os.environ, {}, clear=True):
            self.assertEqual(disk.capture_budget(["a", "b"]), 192)
            os.environ.update(PROFILES="pc-lite", SKIES="rain", SEASONS="autumn")
            self.assertEqual(disk.capture_budget(["a", "b"]), 98)
