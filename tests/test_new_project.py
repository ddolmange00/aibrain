"""new_project.py 단위 테스트 — 생성물·중복 거부·dry-run.

**실물 레지스트리를 건드리지 않는다.** `~/orca/control/registry/projects.json` 은 읽어서
임시 디렉터리로 복사만 하고, 테스트 끝에 원본 바이트가 그대로인지 확인한다(다른 세션이
같은 파일을 고치고 있다 — 2026-09-15).

    python aibrain/tests/test_new_project.py        # orca 루트에서
"""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ORCA = Path(__file__).resolve().parents[2]
SCRIPT = ORCA / "aibrain" / "scripts" / "new_project.py"
REAL_REGISTRY = ORCA / "control" / "registry" / "projects.json"


class NewProjectTest(unittest.TestCase):
    def setUp(self) -> None:
        self.real_bytes = REAL_REGISTRY.read_bytes()
        self.tmp = Path(tempfile.mkdtemp(prefix="new_project_test_"))
        self.orca = self.tmp / "orca"
        self.reg = self.orca / "control" / "registry" / "projects.json"
        self.tasks = self.orca / "control" / "tasks"
        self.reg.parent.mkdir(parents=True)
        self.tasks.mkdir(parents=True)
        shutil.copyfile(REAL_REGISTRY, self.reg)       # 사본으로만 검증
        self.root = self.orca / "demoproj"

    def tearDown(self) -> None:
        shutil.rmtree(self.tmp, ignore_errors=True)
        # 실물 레지스트리 불변 — 이 테스트가 다른 세션의 작업을 건드리지 않았는가
        self.assertEqual(REAL_REGISTRY.read_bytes(), self.real_bytes,
                         "실물 projects.json 이 바뀌었습니다")

    def run_script(self, *extra: str, pid: str = "demoproj") -> subprocess.CompletedProcess:
        cmd = [sys.executable, str(SCRIPT), "--id", pid, "--label", "데모 프로젝트",
               "--root", str(self.root), "--orca", str(self.orca),
               "--registry", str(self.reg), "--tasks-dir", str(self.tasks),
               "--no-doctor", *extra]
        return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8")

    # ① 생성물 -------------------------------------------------------------
    def test_creates_skeleton_and_registers(self) -> None:
        before = self.reg.read_bytes().decode("utf-8")
        r = self.run_script()
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

        for rel in ("STRATEGY.md", "PLAN.md", "CHANGELOG.md", "aibrain/state/STATUS.md",
                    ".gitignore", "docs/research/README.md"):
            self.assertTrue((self.root / rel).is_file(), f"미생성: {rel}")
        self.assertTrue((self.tasks / "demoproj.jsonl").is_file(), "tasks jsonl 미생성")
        self.assertEqual((self.tasks / "demoproj.jsonl").read_bytes(), b"",
                         "tasks 는 빈 파일이어야 doctor WARN 이 안 난다")

        # 계획 4파일이 등록의 panels section 과 같은 제목을 갖는가(죽은 참조 0)
        plan = (self.root / "PLAN.md").read_text(encoding="utf-8")
        status = (self.root / "aibrain" / "state" / "STATUS.md").read_text(encoding="utf-8")
        self.assertIn("## 1. 슬라이스 순서", plan)
        self.assertIn("## 0. 큰 그림 — 무엇을 만들면 끝인가", plan)
        self.assertIn("## 커서", status)

        # 목표 정답지 뼈대 — PROJECT_LAYOUT §2·§7. 절이 빠지면 화면이 읽을 것이 없다.
        strategy = (self.root / "STRATEGY.md").read_text(encoding="utf-8")
        for head in ("## 0. 완성 형태", "## 1. 파이프라인 — 단계별 목표", "## 2. 계약 규약"):
            self.assertIn(head, strategy, f"STRATEGY.md 에 {head} 가 없다")
        self.assertIn("무엇을 해야 하는가", strategy,
                      "STRATEGY.md 는 목표를 적는 파일임을 스스로 밝혀야 한다")

        after = self.reg.read_bytes().decode("utf-8")
        self.assertIn(f"{self.root.name}/STRATEGY.md", after,
                      "등록 docs 에 STRATEGY.md 가 앞세워져야 한다")
        doc = json.loads(after)
        entry = next(p for p in doc["projects"] if p["id"] == "demoproj")
        self.assertEqual(entry["label"], "데모 프로젝트")
        self.assertEqual(entry["root"], self.root.resolve().as_posix())
        self.assertEqual(entry["tasks"], "control/tasks/demoproj.jsonl")
        self.assertEqual(entry["expose"], "none")
        self.assertEqual(entry["runtime"]["kind"], "none")
        self.assertEqual({p["path"] for p in entry["panels"]},
                         {"demoproj/PLAN.md", "demoproj/aibrain/state/STATUS.md"})
        for rel in entry["docs"] + [p["path"] for p in entry["panels"]]:
            self.assertTrue((self.orca / rel).is_file(), f"죽은 참조: {rel}")

        # 기존 항목은 한 글자도 안 바뀐다(텍스트 삽입 방식 검증)
        self.assertEqual(len(doc["projects"]), len(json.loads(before)["projects"]) + 1)
        head = before[:before.rindex("]")].rstrip()
        self.assertTrue(after.startswith(head), "기존 항목 텍스트가 변형됐습니다")
        self.assertIn("\r\n", after, "CRLF 줄바꿈이 보존돼야 합니다")

    # ② 중복 id 거부 --------------------------------------------------------
    def test_rejects_duplicate_id(self) -> None:
        before = self.reg.read_bytes()
        r = self.run_script(pid="stockbot-v3")        # 사본에 이미 있는 id
        self.assertEqual(r.returncode, 2, r.stdout)
        self.assertIn("이미 등록", r.stdout)
        self.assertEqual(self.reg.read_bytes(), before, "거부인데 레지스트리가 바뀌었습니다")
        self.assertFalse(self.root.exists(), "거부인데 폴더가 생겼습니다")

    def test_rejects_duplicate_root(self) -> None:
        self.assertEqual(self.run_script().returncode, 0)
        before = self.reg.read_bytes()
        r = self.run_script(pid="demoproj2")           # 같은 root, 다른 id
        self.assertEqual(r.returncode, 2, r.stdout)
        self.assertIn("같은 root", r.stdout)
        self.assertEqual(self.reg.read_bytes(), before)

    # ③ dry-run 은 아무것도 만들지 않는다 -----------------------------------
    def test_dry_run_writes_nothing(self) -> None:
        before = self.reg.read_bytes()
        r = self.run_script("--dry-run")
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertIn("dry-run", r.stdout)
        self.assertFalse(self.root.exists(), "dry-run 이 폴더를 만들었습니다")
        self.assertFalse((self.tasks / "demoproj.jsonl").exists())
        self.assertEqual(self.reg.read_bytes(), before, "dry-run 이 레지스트리를 고쳤습니다")


if __name__ == "__main__":
    unittest.main(verbosity=2)
