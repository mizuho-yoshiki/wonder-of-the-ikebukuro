"""Regression tests on small, private fixtures; never invoke a real browser or AI."""

from copy import deepcopy
import json
from pathlib import Path
from types import SimpleNamespace
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from PIL import Image

import common
import metrics
import packet
import performance
import reporting
import selection


class Local(unittest.TestCase):
    def setUp(self):
        common.local().mkdir(exist_ok=True)
        work = tempfile.TemporaryDirectory(dir=common.LOCAL)
        self.addCleanup(work.cleanup)
        self.root = Path(work.name)

    def cli(self, *args, status=0):
        completed = subprocess.run(
            [sys.executable, "tools/dev", *map(str, args)], cwd=common.ROOT, capture_output=True, text=True
        )
        self.assertEqual(completed.returncode, status, completed.stderr[:300])
        return completed.stdout


class Selection(Local):
    def test_passages(self):
        md = self.root / "table.md"
        md.write_text(
            "# 店舗\n## 入口\n| 店名 | 店舗 |\n|---|---|\n| Ａ | カフェ |\n## 出口\n| B | 出口 |\n"
        )
        output = self.cli("read", md, "a", "--section", "入口")
        self.assertIn("3 | 店名", output)
        self.assertIn("5 | Ａ", output)
        self.assertNotIn("出口", output)
        self.assertIn("5 | Ａ", self.cli("read", md, "a", "--limit", 1))
        self.cli("read", md, "カフェ", "--start", 6, status=2)

    def test_json(self):
        doc = self.root / "world.json"
        data = [{"id": 3, "p": [3, 5], "active": True}, {"id": 4, "p": [9, 0], "active": False}]
        common.save(doc, {"d": {"rows": data}})
        output = self.cli("read", doc, "--path", "d.rows", "--where", "active=true", "--fields", "id,p.1")
        self.assertIn('d.rows[0] {"id":3,"p.1":5}', output)
        self.assertNotIn("false", output)
        self.cli("read", doc, "--path", "d.rows.4", status=2)
        self.assertEqual(len(selection.outline(dict.fromkeys(range(29), 0))), 29)

    def test_code_and_paths(self):
        file = self.root / "opaque.ts"
        file.write_text("const map='data:image/png;base64," + "A" * 16000 + "'; publicName=1\n")
        out = self.cli("read", file, "publicName")
        self.assertIn("publicName", out)
        self.assertNotIn("A" * 64, out)
        self.assertLess(len(out), 240)
        self.cli("read", "../outside", status=2)
        self.cli("read", ".git/config", status=2)
        with self.assertRaises(ValueError):
            common.local("../outside")
        with self.assertRaises(ValueError):
            common.local("logs", "/tmp")

    def test_mask_log_at_source(self):
        f = self.root / "private.log"
        f.write_text('{"token":"private-test-value"}\n--token test_value\nnormal line\n')
        out = self.cli("read", f, "--links")
        self.assertIn("normal line", out)
        self.assertNotIn("private-test-value", out)
        self.assertNotIn("test_value", out)
        with self.assertRaises(ValueError):
            packet.scrub("Codex: no issues")
        with self.assertRaises(ValueError):
            packet.scrub("--token test_value")

    def test_multiline_logs(self):
        sample = 'Header\n"token":\n\n"private-test-value"\nAuthorization:\nWarning: credential\n-----BEGIN PRIVATE KEY-----\nFAIL sensitive\n-----END PRIVATE KEY-----\nnormal'
        file = self.root / "sensitive.log"
        file.write_text(sample)
        out = self.cli("read", file, "--links", "--start", "2")
        self.assertIn("10 normal", out)
        report = reporting.summarize(sample, 1)
        self.assertNotEqual(report["exit"], 0)
        for secret in ("private-test-value", "credential", "sensitive"):
            self.assertNotIn(secret, out.split("\n", 1)[1])
            self.assertNotIn(secret, json.dumps(report))
        file = self.root / "record.json"
        file.write_text('{"data":{"access_token":"private-test-value"}}')
        self.assertNotIn("private-test-value", self.cli("read", file, "--path", "data.access_token"))

    def test_split_authorization(self):
        file = self.root / "header.log"
        for prefix in ["Authorization: Bearer", "Authorization: Basic", "Bearer"]:
            value = prefix + "\nFAIL exampleID"
            file.write_text(value)
            self.assertNotIn("exampleID", self.cli("read", file))
            self.assertNotIn("exampleID", json.dumps(reporting.summarize(value, 1)))

    def test_no_partial_json(self):
        path = self.root / "record.json"
        common.save(path, {"old": 1})
        with self.assertRaises(ValueError):
            common.save(path, {"new": float("nan")})
        self.assertEqual(common.load(path), {"old": 1})


class Reporting(Local):
    def test_aggregate(self):
        log = "ℹ tests 23\nℹ pass 23\nℹ fail 0\nnormal door 8 53 4900\nlite door 44 5000\n"
        result = reporting.summarize(log, 0)
        self.assertEqual(result["peaks"], dict(views=2, calls=53, triangles=5000))
        self.assertIn("23/23", reporting.short_report(result))
        self.assertFalse(result["errors"])

    def test_known_issue_still_fails(self):
        warning = "(node:123) Warning: obsolete property"
        first = reporting.summarize(warning, 0)
        raw = (
            warning.replace("123", "777")
            + "\n"
            + warning
            + "\n"
            + "x " * 135
            + "warning: new\nnot ok 3 - test\n at fixture.ts:4:8"
        )
        second = reporting.summarize(raw, 4, first["warnings"])
        self.assertEqual(len(second["known"]), 1)
        self.assertEqual(second["warnings"][second["known"][0]], 2)
        self.assertIn("fixture.ts", reporting.short_report(second))
        self.assertIn("warning: new", reporting.short_report(second))
        self.assertEqual(second["exit"], 4)

    def test_optional_codec_still_requires_all_delivered_models(self):
        notice = (
            "ERROR Draco mesh compression is not available because library could not be found at /example"
        )
        for status, end in ((1, "Identical GLBs: 2/2"), (0, "Identical GLBs: 1/2"), (0, "")):
            self.assertNotEqual(reporting.summarize(notice + "\n" + end, status)["exit"], 0)
        result = reporting.summarize(notice + "\nIdentical GLBs: 2/2", 0)
        self.assertEqual(result["exit"], 0)
        self.assertEqual(sum(result["warnings"].values()), 1)

    def test_mixed_status(self):
        report = reporting.summarize("# tests 3\n# fail 1", 0)
        self.assertEqual(report["commandExit"], 0)
        self.assertNotEqual(report["exit"], 0)
        self.assertNotIn("成功", reporting.short_report(report))

    def test_incomplete_is_not_success(self):
        for line in (
            "ℹ tests 0",
            "ℹ tests 6\nℹ pass 5",
            "ℹ tests 6\nℹ skipped 1",
            "Ran 4 tests in 0s\nOK (skipped=1)",
            "ℹ todo 7",
        ):
            self.assertEqual(reporting.summarize(line, 0)["exit"], 1)
        self.assertEqual(reporting.summarize("PASS one", 0, minimum=2)["exit"], 1)
        self.assertEqual(reporting.summarize("PASS one", 0, minimum=1)["checked"], 1)
        a = reporting.summarize("warning --token test_one", 0)
        b = reporting.summarize("warning --token test_two", 0, a["warnings"])
        self.assertEqual(len(b["new"]), 1)
        self.assertFalse(b["known"])

    def test_silent_and_unknown_are_not_pass_counts(self):
        self.assertEqual(reporting.summarize("", 0)["exit"], 1)
        unknown = reporting.summarize("Done", 0)
        self.assertIn("件数未確認", reporting.short_report(unknown))
        self.assertEqual(reporting.summarize("pc OK\nphone OK", 0, minimum=2)["checked"], 2)

    def test_incomplete_summary(self):
        for line in ("ℹ tests 3", "Ran 3 tests in 0.05s", "# tests 2\n# pass 2\n# tests 1"):
            self.assertEqual(reporting.summarize(line, 0)["exit"], 1)
        self.assertEqual(reporting.summarize("Ran 3 tests in 0.05s\nOK", 0)["exit"], 0)

    def test_smaller_run_and_command_mismatch(self):
        name = self.root.name
        script = self.root / "proof.py"
        names = [name + "a", name + "b"]
        for n in names:
            self.addCleanup(self.cleanup_log, common.local("logs", n))
        script.write_text('print("PASS a\\nPASS b")')
        cmd = ("--", sys.executable, script)
        self.cli("run", names[0], *cmd)
        ref = common.local("logs", names[0], "result.json")
        self.cli("run", "--known", ref, names[1], "--", sys.executable, "-V", status=2)
        script.write_text('print("PASS a")')
        output = self.cli("run", "--known", ref, names[1], *cmd, status=1)
        self.assertIn("下限未満 1/2", output)

    def test_no_overwrite_and_exit(self):
        name = self.root.name
        folder = common.local("logs", name)
        self.addCleanup(self.cleanup_log, folder)
        result = self.cli("run", name, "--", sys.executable, "-c", "print('FAIL west');exit(7)", status=7)
        self.assertIn("FAIL west", result)
        self.cli("run", name, "--", sys.executable, "-V", status=2)
        self.assertEqual((folder / "full.log").read_text(), "FAIL west\n")
        self.assertEqual(common.load(folder / "result.json")["exit"], 7)

    @staticmethod
    def cleanup_log(folder):
        for name in ("full.log", "result.json", "summary.txt"):
            (folder / name).unlink(missing_ok=True)
        folder.rmdir()


class Review(Local):
    def test_private_fields_and_verdicts(self):
        private = [
            '{"token":"exampleABC"}',
            "ghp_" + "g" * 20,
            "連絡先：090-0000-0000",
            "name@example.invalid",
            "/home/example/shelf",
            "Bearer example12",
            "api_key='example1234'",
        ]
        for value in private:
            with self.subTest(value=value):
                with self.assertRaises(ValueError):
                    packet.scrub(value)
                self.assertNotIn(value, reporting.short_report(reporting.summarize("Error: " + value, 1)))
        for verdict in [
            "Claude Code は問題なし",
            "前回の判定は承認（Codex）",
            "Claude Code\n指摘を反映済み",
        ]:
            with self.assertRaises(ValueError):
                packet.scrub(verdict)
        self.assertNotIn("example.invalid", packet.scrub("A https://example.invalid/path"))
        for file in ("../outside", "design/reviews/old.md", "tools/.env.md", "workbench/private/ph.md"):
            with self.assertRaises(ValueError):
                packet.allowed(file)

    def test_scoped_diff(self):
        current = self.root / "shop.py"
        current.write_text("a\nb\nc\nd\n")
        entry = dict(file="src/shop.ts", lines=[2, 2])
        empty = SimpleNamespace(stdout="", returncode=0)
        record = SimpleNamespace(stdout="100644 fake", returncode=0)
        with patch.object(packet, "allowed", return_value=current):
            with patch.object(packet, "git", return_value=empty):
                lines = packet.excerpt(entry, "base").splitlines()
                self.assertEqual([l for l in lines if l.startswith("+")], ["+b"])
            old = SimpleNamespace(stdout="a\nx\ny\nd\n", returncode=0)
            with patch.object(packet, "git", side_effect=[record, old]):
                with self.assertRaises(ValueError):
                    packet.excerpt(entry, "base")
            self.assertEqual(packet.excerpt(entry).splitlines()[-1], "b")

    def test_image_consent_and_privacy(self):
        src, dst = self.root / "hero.png", self.root / "export.png"
        im = Image.new("RGBA", (2, 2), (90, 60, 30, 0))
        exif = im.getexif()
        exif[315] = "not for sharing"
        im.save(src, exif=exif)
        entry = dict(file=str(src.relative_to(common.ROOT)))
        with self.assertRaises(ValueError):
            packet.copy_picture(entry, dst)
        packet.copy_picture(dict(entry, cleared=True), dst)
        with Image.open(dst) as out:
            self.assertEqual(out.getpixel((0, 0)), (255, 255, 255))
            self.assertFalse(out.getexif())
        alias = self.root / "alias.png"
        alias.symlink_to(src)
        with self.assertRaises(ValueError):
            packet.copy_picture(dict(file=str(alias.relative_to(common.ROOT)), cleared=True), dst)

    def test_counts(self):
        self.assertEqual(metrics.count(10, 7)["reduction"], 30)
        self.assertIsNone(metrics.count(0, 0)["reduction"])


class Performance(unittest.TestCase):
    def setUp(self):
        self.old = dict(
            version="1",
            id="one",
            browser="A",
            phone=False,
            lite=False,
            pose=[0, 1, 0, 0, 75],
            width=920,
            height=560,
            calls=10,
            triangles=100,
            ms=20,
            fps=50,
            season="autumn",
            sky="rain",
            clock="21:15",
        )
        self.new = dict(self.old, version="2", calls=12, fps=45)

    def test_direction_and_thresholds(self):
        report = performance.compare([self.old, self.new], limits={"calls": 10, "fps": 5})
        self.assertEqual([a["field"] for a in report["alerts"]], ["calls", "fps"])
        self.assertEqual(report["rows"][0]["metrics"]["fps"]["percent"], -10)
        self.assertFalse(performance.compare([self.old, self.new], limits={"calls": 20})["alerts"])

    def test_no_mixing(self):
        for key, value in (
            ("phone", True),
            ("lite", True),
            ("browser", "B"),
            ("mobile", True),
            ("pose", [1, 2, 3]),
            ("season", "winter"),
            ("sky", "day"),
            ("clock", "13:00"),
        ):
            with self.subTest(key=key):
                report = performance.compare([self.old, dict(self.new, **{key: value})])
                self.assertFalse(report["rows"])
                self.assertEqual(len(report["missing"]), 2)
        with self.assertRaises(ValueError):
            performance.compare([self.old, self.old, self.new])
        with self.assertRaises(ValueError):
            performance.compare([dict(self.old, draws=False), self.new])
        self.assertTrue(performance.compare([self.old, self.new], limits={"meshBytes": 1})["missing"])

    def test_detect_unexpected_improvements(self):
        low_calls = dict(self.new, calls=1)
        report = performance.compare([self.old, low_calls], limits={"calls": 10}, both=True)
        self.assertEqual([r["field"] for r in report["alerts"]], ["calls"])
        self.assertEqual(report["mode"], "absolute")
        self.assertFalse(performance.compare([self.old, low_calls], limits={"calls": 10})["alerts"])

    def test_same_version_baseline(self):
        with self.assertRaises(ValueError):
            performance.compare([self.old], [self.old])

    def test_variants(self):
        data = {"rows": [dict(self.old, mode=v, draws={"cafe": 5}) for v in ("old", "finish")]}
        args = dict(variants=["old", "finish"])
        self.assertEqual(len(performance.compare(data, **args)["rows"]), 1)
        for change in ({"version": "999"}, {"draws": {"cafe": 0}}, {"draws": {}}):
            copy = deepcopy(data)
            copy["rows"][1].update(change)
            with self.assertRaises(ValueError):
                performance.compare(copy, **args)
        data["rows"][1]["draws"] = {"drug": 5}
        self.assertTrue(performance.compare(data, **args)["missing"])

    def test_published_measurements(self):
        def read(name):
            return common.load(common.ROOT / "design" / (name + ".json"))

        pairs = [
            (read("reviews/data/v1.5.7"), {}, 10),
            (read("reviews/data/v1.5.6.2"), dict(variants=["old", "finish"]), 16),
            (read("output/optician-v1.5.2.1"), dict(previous=read("output/optician-v1.5.2")), 4),
            (read("output/measure-v1.5.0"), dict(previous=read("output/measure-v1.4.0")), 16),
        ]
        for current, options, count in pairs:
            result = performance.compare(current, **options)
            self.assertEqual(len(result["rows"]), count)
            self.assertFalse(result["missing"])
        park = next(
            r["metrics"]
            for r in result["rows"]
            if r["condition"]["point"] == "parkfold"
            and r["condition"]["device"] == "pc"
            and r["condition"]["sky"] == "day"
        )
        self.assertAlmostEqual(park["ms"]["before"], 5165.7, places=1)
        self.assertEqual(park["geometries"]["before"], 922)
        self.assertEqual(park["registered"]["before"], 254)
        self.assertNotIn("fps", park)
