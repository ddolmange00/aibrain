"""build_shelf_index.py 단위 테스트 — 임시 폴더에서만 돈다(실물 서재를 건드리지 않는다).

    python tests/test_build_shelf_index.py        # database 루트에서
"""
from __future__ import annotations

import importlib.util
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "build_shelf_index.py"
spec = importlib.util.spec_from_file_location("build_shelf_index", SCRIPT)
bsi = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bsi)

SHELF = """---
title: t
---
## 테스트 책
- id: demo
- 종류: 지식
- 뿌리: demo
- 표지: demo/README.md
- 설명: 시험용

| 장 | 경로 | 문서 | 제외 | 설명 |
|---|---|---|---|---|
| 첫 장 | demo/ch | | | 설명 |
"""

README_HAND = """---
title: 첫 장
summary: 장 표지
tags: [x]
status: active
updated: 2026-10-10
---
# 첫 장

손글씨 큰 정리 — 생성기가 건드리면 안 된다.

## 목차

<!-- toc:start -->
오래된 내용
<!-- toc:end -->

## 끝

블록 뒤 손글씨도 그대로.
"""


def make(root: Path, doc_body: str = "본문\n") -> None:
    (root / "SHELF.md").write_text(SHELF, encoding="utf-8", newline="")
    (root / "demo/ch").mkdir(parents=True)
    (root / "demo/README.md").write_text("# 표지\n", encoding="utf-8")
    (root / "demo/ch/README.md").write_text(README_HAND, encoding="utf-8", newline="")
    (root / "demo/ch/a.md").write_text(
        "---\ntitle: 문서 A\nsummary: A 요약\ntags: [x]\nstatus: active\nupdated: 2026-10-10\n---\n" + doc_body,
        encoding="utf-8",
        newline="",
    )


class ShelfTest(unittest.TestCase):
    def test_toc_replaced_and_outside_text_preserved(self):
        with tempfile.TemporaryDirectory() as t:
            root = Path(t)
            make(root)
            before = (root / "demo/ch/README.md").read_text(encoding="utf-8")
            bsi.Shelf(root).build()
            after = (root / "demo/ch/README.md").read_text(encoding="utf-8")
            self.assertEqual(before.split(bsi.TOC_START)[0], after.split(bsi.TOC_START)[0])
            self.assertEqual(before.split(bsi.TOC_END)[1], after.split(bsi.TOC_END)[1])
            self.assertIn("[문서 A](a.md) — A 요약", after)
            self.assertNotIn("오래된 내용", after)

    def test_idempotent(self):
        with tempfile.TemporaryDirectory() as t:
            root = Path(t)
            make(root)
            bsi.Shelf(root).build()
            snap = {p: p.read_bytes() for p in root.rglob("*") if p.is_file()}
            changed = bsi.Shelf(root).build()
            self.assertEqual(changed, [])
            self.assertEqual(snap, {p: p.read_bytes() for p in root.rglob("*") if p.is_file()})

    def test_broken_link_detected(self):
        with tempfile.TemporaryDirectory() as t:
            root = Path(t)
            make(root, "[없는 문서](missing.md) 와 [있는 문서](../README.md) 와 `[코드](x.md)`\n")
            bsi.Shelf(root).build()
            errors, _, stats = bsi.Shelf(root).check()
            self.assertEqual(stats["broken_links"], 1)
            self.assertTrue(any("missing.md" in e for e in errors))
            self.assertFalse(any("x.md" in e for e in errors))

    def test_double_membership_reported(self):
        with tempfile.TemporaryDirectory() as t:
            root = Path(t)
            make(root)
            (root / "SHELF.md").write_text(SHELF + "| 둘째 장 | demo/ch2 | demo/ch/a.md | | 중복 |\n", encoding="utf-8")
            (root / "demo/ch2").mkdir()
            (root / "demo/ch2/README.md").write_text("# 2\n<!-- toc:start -->\n<!-- toc:end -->\n", encoding="utf-8")
            errors, _, _ = bsi.Shelf(root).check()
            self.assertTrue(any("중복 소속" in e and "demo/ch/a.md" in e for e in errors))


if __name__ == "__main__":
    unittest.main()
