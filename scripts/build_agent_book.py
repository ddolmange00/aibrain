#!/usr/bin/env python3
"""에이전트 팀 책(books/agents/**) 생성기.

정본: main/teams/role-links.v1.json (팀·역할 슬롯·지침 참조) + main/agents/*.md · domains/invest/agents/*.md (실행 에이전트 정의).
이 스크립트는 정본을 복제하지 않고 **링크로 풀어 쓴 안내 페이지**만 만든다. 정의 파일은 읽기만 한다.

  python scripts/build_agent_book.py            # 쓰기 (멱등: 입력이 같으면 바이트 동일)
  python scripts/build_agent_book.py --root DIR

장 README 의 `<!-- toc:start -->` 블록 안은 build_shelf_index.py 가 채우므로 기존 내용을 그대로 보존한다.
"""
from __future__ import annotations

import argparse
import datetime as dt
import importlib.util
import json
import os
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location("bsi", HERE / "build_shelf_index.py")
bsi = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(bsi)

DEFS = [
    "main/agents/researcher.md",
    "main/agents/code-reviewer.md",
    "main/agents/test-auditor.md",
    "domains/invest/agents/strategy-reviewer.md",
    "domains/invest/agents/quant-analyst.md",
    "domains/invest/agents/onchain-analyst.md",
]
COMMON = ["main/instructions/PRINCIPLES.md", "main/agents/AGENTS.md"]
INVEST_COMMON = ["domains/invest/agents/README.md", "domains/invest/COMMON.md"]


def rel_link(src: str, dst: str) -> str:
    return bsi.link_target(src, dst)


def skill_id(ref: str) -> str | None:
    m = re.match(r"^(?:main/skills|domains/[^/]+/[^/]+/skills)/([^/]+)/", ref)
    return m.group(1) if m and m.group(1) != "_vendor" else None


def title_of(root: Path, rel: str) -> str:
    return bsi.Doc(root, rel).title


def first_sentence(s: str) -> str:
    s = bsi.clean_inline(s)
    m = re.match(r"^(.{20,200}?[.。])(\s|$)", s)
    return (m.group(1) if m else bsi.clip(s, 140)).strip()


def fm(title, summary, tags, updated, skills=None, related=None) -> str:
    L = ["---", f"title: {title}", f"summary: {summary}", f"tags: [{', '.join(tags)}]", "status: active", f"updated: {updated}"]
    if skills:
        L.append(f"skills: [{', '.join(skills)}]")
    if related:
        L.append("related: [" + ", ".join(related) + "]")
    L.append("---")
    return "\n".join(L) + "\n"


def keep_toc(path: Path) -> str:
    if path.is_file():
        m = re.search(re.escape(bsi.TOC_START) + r".*?" + re.escape(bsi.TOC_END), bsi.read_text(path), re.S)
        if m:
            return m.group(0)
    return bsi.TOC_START + "\n" + bsi.TOC_END


def skills_block(src: str, sk: list[str], smap: dict) -> str:
    if not sk:
        return bsi.SK_START + chr(10) + "쓰는 스킬 없음(지침 파일만 참조)" + chr(10) + bsi.SK_END
    line = "관련 스킬: " + ", ".join(f"[{s}]({rel_link(src, smap[s])})" if s in smap else s for s in sk)
    return bsi.SK_START + chr(10) + line + chr(10) + bsi.SK_END



def put(root: Path, rel: str, text: str, changed: list[str]) -> None:
    p = root / rel
    if not p.is_file() or bsi.read_text(p) != text:
        bsi.write_text(p, text)
        changed.append(rel)


def build(root: Path) -> list[str]:
    changed: list[str] = []
    data = json.loads(bsi.read_text(root / "main/teams/role-links.v1.json"))
    rl = root / "main/teams/role-links.v1.json"
    updated = dt.date.fromtimestamp(rl.stat().st_mtime).isoformat()
    books = bsi.parse_shelf(bsi.read_text(root / "SHELF.md"))
    agents_book = next(b for b in books if b.id == "agents")
    team_title = {Path(c.path).name: c.title for c in agents_book.chapters}
    smap = bsi.skill_map(root)

    # 역할 → 정의 파일 역참조
    def_roles: dict[str, list[tuple[str, str, str]]] = {d: [] for d in DEFS}
    def_skills: dict[str, set[str]] = {d: set() for d in DEFS}

    for team in data["teams"]:
        tid = team["teamId"]
        tt = team_title.get(tid, tid)
        roles_md = []
        for r in team["roleSlots"]:
            refs = r.get("instructionRefs", [])
            sk = []
            for ref in refs:
                s = skill_id(ref)
                if s and s not in sk:
                    sk.append(s)
            others = [x for x in refs if not x.endswith("/SKILL.md")]
            page = f"books/agents/{tid}/{r['id']}.md"
            L = [fm(f"{r['title']} ({tt})", r["responsibility"], ["agents", tid], updated, sk,
                    [f"README.md"])]
            L.append(f"# {r['title']}\n")
            L.append(f"> {r['responsibility']}\n")
            L.append(f"- 팀: [{tt}](README.md)")
            L.append(f"- 배정: `{r.get('assignmentStatus', '')}` · 제공자 정책 `{r.get('providerPolicy', '')}`")
            L.append("- 정본: [role-links.v1.json](" + rel_link(page, "main/teams/role-links.v1.json") + ") — 이 페이지는 그 내용을 링크로 풀어 쓴 생성물(scripts/build_agent_book.py)\n")
            L.append("## 원칙\n")
            L += [f"- {x}" for x in r.get("instructions", [])]
            L.append("\n## 보는 지침\n")
            if others:
                for ref in others:
                    ex = (root / ref).is_file()
                    L.append(f"- [{title_of(root, ref) if ex else ref}]({rel_link(page, ref)}) — `{ref}`")
                    if ref in def_roles:
                        def_roles[ref].append((tid, r["id"], r["title"]))
                        def_skills[ref].update(sk)
            else:
                L.append("- (지침 파일 참조 없음)")
            L.append("\n## 쓰는 스킬\n")
            L.append(skills_block(page, sk, smap) + chr(10))
            put(root, page, "\n".join(L), changed)
            roles_md.append((r, sk))
        # 팀 README
        readme = f"books/agents/{tid}/README.md"
        L = [fm(tt, f"{tt} 팀의 역할 슬롯 {len(roles_md)}개 — 역할마다 보는 지침과 쓰는 스킬.", ["agents", tid], updated)]
        L.append(f"# {tt}\n")
        L.append("> 팀 원칙은 정본(role-links.v1.json)에서 가져온 것이다. 역할 페이지에서 보는 지침과 스킬을 따라간다.\n")
        L.append("## 팀 원칙\n")
        L += [f"- {x}" for x in team.get("principles", [])]
        L.append("\n## 역할과 스킬\n")
        L.append("| 역할 | 책임 | 쓰는 스킬 |\n|---|---|---|")
        for r, sk in roles_md:
            sl = ", ".join(f"[{s}]({rel_link(readme, smap[s])})" if s in smap else s for s in sk) or "-"
            L.append(f"| [{r['title']}]({r['id']}.md) | {r['responsibility']} | {sl} |")
        L.append("\n## 목차\n")
        L.append(keep_toc(root / readme))
        put(root, readme, "\n".join(L) + "\n", changed)

    # 정의 페이지
    for d in DEFS:
        doc = bsi.Doc(root, d)
        name = doc.fm.get("name") or Path(d).stem
        page = f"books/agents/definitions/{name}.md"
        roles = def_roles[d]
        sk = sorted(def_skills[d])
        tools = doc.fm.get("tools", "")
        model = doc.fm.get("model", "")
        L = [fm(f"{name} 에이전트", first_sentence(str(doc.fm.get("description", ""))), ["agents", "definition"], updated, sk)]
        L.append(f"# {name}\n")
        L.append(f"> {bsi.clean_inline(str(doc.fm.get('description', '')))}\n")
        L.append(f"- 정의 파일(하네스가 로드, 이동·수정 금지): [{d}]({rel_link(page, d)})")
        L.append(f"- 도구 `{tools}` · 모델 `{model}`")
        L.append("\n## 보는 지침\n")
        for ref in COMMON + (INVEST_COMMON if d.startswith("domains/invest") else []):
            L.append(f"- [{title_of(root, ref)}]({rel_link(page, ref)}) — `{ref}`")
        L.append("\n## 쓰는 스킬\n")
        L.append(skills_block(page, sk, smap))
        L.append("\n쓰는 스킬은 이 에이전트를 지침으로 참조하는 역할 슬롯(role-links 기준)의 스킬 합집합이다. 정의 파일 자체의 frontmatter `skills` 는 쓰지 않는다.\n")
        L.append("## 이 에이전트를 참조하는 역할\n")
        L += [f"- [{t}]({rel_link(page, f'books/agents/{tid}/{rid}.md')}) ({tid})" for tid, rid, t in roles] or ["- (role-links 에서 참조하는 역할 없음)"]
        put(root, page, "\n".join(L) + "\n", changed)
    return changed


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=str(HERE.parent))
    a = ap.parse_args()
    ch = build(Path(a.root))
    print(f"갱신 {len(ch)}개")
    for c in ch:
        print(" ", c)
