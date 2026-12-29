"""Exercise pixel detection, evidence and interrupted-run recovery without Chromium."""

from copy import deepcopy
from itertools import product
import tempfile
from pathlib import Path
import unittest
import numpy as np
from PIL import Image

import common
import evidence
import matrix
import visual


class Pixels(unittest.TestCase):
    def test_exact_vs_visible(self):
        a = np.full((96, 96, 4), 150, dtype=np.uint8)
        a[..., 3] = 255
        b = a.copy()
        b[0, 0, 0] += 1
        row = visual.compare(a, b)
        self.assertEqual((row["different"], row["changed"]), (1, 0))
        b[16:32, 0:16, :3] = 0
        b[32:48, 16:32, :3] = 255
        row = visual.compare(a, b)
        self.assertEqual(row["different"], 513)
        self.assertEqual(row["changed"], 512)
        self.assertEqual({f for r in row["regions"] for f in r["flags"]}, {"dark patch", "white patch"})
        with self.assertRaises(ValueError):
            visual.compare(a, b[1:])

    def test_small_patch_across_tile_boundaries(self):
        before = np.full((480, 640, 4), 120, dtype=np.uint8)
        before[..., 3] = 255
        after = before.copy()
        after[72:88, 72:88, :3] = 0
        after[80:96, 48:64, :3] = 0
        after[152:168, 152:168, :3] = 255
        regions = visual.compare(before, after)["regions"]
        self.assertEqual(
            {tuple(r["rect"]) for r in regions if r["flags"]},
            {(72, 72, 88, 88), (48, 80, 64, 96), (152, 152, 168, 168)},
        )
        self.assertFalse(list(visual.small_patches(np.ones((8, 16), dtype=bool))))

    def test_blank(self):
        for colour, flag in (
            ((0, 0, 0, 255), "black"),
            ((255, 255, 255, 255), "white"),
            ((109, 104, 80, 0), "transparent"),
            ((255, 0, 255, 255), "magenta"),
        ):
            img = np.full((48, 48, 4), colour, dtype=np.uint8)
            findings = visual.suspect(img)
            self.assertIn(flag, findings)
            self.assertIn("flat", findings)

    def test_coverage(self):
        plan = common.load(matrix.HERE / "cafe.json")
        matrix.check_plan(plan)
        rows = []
        for profile, sky, season, view in product(
            matrix.PROFILES, matrix.SKIES, matrix.SEASONS, plan["views"]
        ):
            rows.append(
                dict(view, profile=profile, sky=sky, season=season, issues=[], percent=0, changed=0)
            )
        rows[-1]["issues"] = ["black"]
        rows[-2].update(changed=800, percent=40)
        self.assertEqual(len(rows), 576)
        selected = visual.choose(rows)
        self.assertLess(len(selected), 20)
        self.assertIn(rows[-1], selected)
        for field in ("profile", "season", "sky", "id"):
            self.assertEqual({r[field] for r in selected}, {r[field] for r in rows})
        for row in rows[36:62]:
            row["issues"] = ["dark patch"]
        again = visual.choose(rows)
        self.assertTrue(all(r in again for r in rows if r["issues"]))
        self.assertEqual(len(again), len({id(r) for r in again}))
        damaged = deepcopy(plan)
        damaged["views"].pop()
        with self.assertRaises(ValueError):
            matrix.check_plan(damaged)
        with self.assertRaises(ValueError):
            matrix.check_plan(dict(plan, clock={"day": "26:00"}))
        with self.assertRaises(ValueError):
            matrix.check_plan(dict(plan, views=plan["views"] * 2))


class Checkpoint(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.folder = Path(temp.name)
        self.group = ["pc-normal", "spring", "day"]
        self.key = "-".join(self.group)
        self.target = self.folder / self.key
        self.target.mkdir()
        self.view = dict(id="door", zone="outside", angle="near")
        self.config = dict(plan=dict(views=[self.view]), exact=True, compact=False)
        self.frame = dict(
            self.view,
            pose=[1, 1.61, 1, 0, 0, 60],
            minute=724,
            wet=0,
            mobile=False,
            season="spring",
            calls=80,
            triangles=1000,
            clear=True,
            reflected=False,
            issues=[],
            target="study/cafe",
            targetDraws=6,
        )
        a = np.random.default_rng(7).integers(0, 255, size=(28, 28, 3), dtype=np.uint8)
        for side in ("before", "after"):
            common.save(
                self.folder / f"{side}.json",
                dict(
                    profile="pc-normal",
                    season="spring",
                    sky="day",
                    clock="12:04",
                    browser="A",
                    rows=[self.frame],
                ),
            )
            Image.fromarray(a).save(self.folder / f"{side}-0.png")

    def inspect(self):
        return matrix.inspect(self.folder, self.target, self.config, self.key)

    def test_reuse_and_tampering(self):
        rows = self.inspect()
        self.assertEqual(rows[0]["before"], rows[0]["after"])
        self.assertEqual(matrix.collect(self.folder, self.config, self.group), rows)
        other = dict(self.config, before=dict(sha256="other"))
        with self.assertRaises(ValueError):
            matrix.collect(self.folder, other, self.group)
        (self.folder / rows[0]["before"]).write_bytes(b"corrupt")
        with self.assertRaises(ValueError):
            matrix.collect(self.folder, self.config, self.group)

    def test_new_footway(self):
        self.view["beforeAccess"] = "outside"
        self.assertIn("before: expected previous block", self.inspect()[0]["issues"])
        for side in ("before", "after"):
            path = self.folder / (side + ".json")
            obj = common.load(path)
            obj["rows"][0].update(clear=False, issues=["blocked", "reflection"])
            common.save(path, obj)
        row = self.inspect()[0]
        self.assertEqual(row["beforeAccess"], "outside")
        self.assertFalse(row["draw"][0]["clear"])
        self.assertEqual(row["issues"], ["before: reflection", "after: blocked", "after: reflection"])
        del self.view["beforeAccess"]
        self.assertIn("before: blocked", self.inspect()[0]["issues"])

    def test_metadata(self):
        self.inspect()
        (self.target / "data.json").write_text("{}")
        with self.assertRaises(ValueError):
            matrix.collect(self.folder, self.config, self.group)

    def test_pose(self):
        path = self.folder / "after.json"
        obj = common.load(path)
        obj["rows"][0]["pose"][1] += 0.3
        common.save(path, obj)
        with self.assertRaises(ValueError):
            self.inspect()

    def test_private_rgb_never_on_sheets(self):
        path = self.folder / "after-0.png"
        Image.new("RGBA", (28, 28), (128, 0, 30, 0)).save(path)
        rows = self.inspect()
        dest = self.folder / "pair.jpg"
        visual.sheet(self.folder, rows, dest)
        with Image.open(dest) as im:
            self.assertGreater(min(im.getpixel((814, 36))), 240)
        copy = self.folder / "small.webp"
        matrix.persist(path, copy, True)
        with Image.open(copy) as im:
            self.assertGreater(min(im.getpixel((14, 14))), 240)

    def test_anomaly_index(self):
        Image.new("RGB", (28, 28), "black").save(self.folder / "after-0.png")
        rows = self.inspect()
        self.assertIn("non-identical", rows[0]["issues"])
        self.assertIn("after: black", rows[0]["issues"])
        visual.sheet(self.folder, rows, self.folder / "pair.jpg")
        report = dict(
            rows=rows, pairs=1, warnings=[rows[0]["key"]], selection=[], sheets=["pair.jpg"], different=1
        )
        evidence.index(self.folder, report)
        output = (self.folder / "index.md").read_text()
        for value in (rows[0]["key"], "after: black", rows[0]["after"]):
            self.assertIn(value, output)
