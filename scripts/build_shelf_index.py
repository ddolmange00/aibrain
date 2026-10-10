#!/usr/bin/env python3
"""서가 색인 생성기 — SHELF.md 의 책·장 정의를 읽어

  1. 장 README 와 책 표지의 `<!-- toc:start -->` ~ `<!-- toc:end -->` 블록 갱신
  2. 스킬 주석 블록(`<!-- skills:start -->` ~ `<!-- skills:end -->`) 갱신 (frontmatter `skills` 가 있는 문서)
  3. database/llms.txt (AI 진입 목록) 생성
  4. --check : 깨진 상대 링크 · 없는 경로 · 중복 소속 · 고아 · frontmatter 누락 · 중복 후보 보고

표준 라이브러리만 쓴다. 같은 입력이면 같은 출력(시각·난수 없음). 블록 밖 텍스트는 건드리지 않는다.

사용:
  python scripts/build_shelf_index.py            # 생성(쓰기)
  python scripts/build_shelf_index.py --check    # 쓰기 없이 점검 보고 (하드 오류가 있으면 종료코드 1)
  python scripts/build_shelf_index.py --root DIR # database 루트 지정 (테스트용)
"""
from __future__ import annotations

import argparse
import fnmatch
import hashlib
import json
import re
import sys
from pathlib import Path
from urllib.parse import unquote

TOC_START = "<!-- toc:start -->"
TOC_END = "<!-- toc:end -->"
SK_START = "<!-- skills:start -->"
SK_END = "<!-- skills:end -->"
SKIP_DIRS = {"node_modules", ".git", "target", "dist", "__pycache__", "_vendor"}
REQUIRED_FM = ["title", "summary", "tags", "status", "updated"]
STATUS_OK = {"active", "stale", "draft", "archived", "superseded", "rejected"}
# 하네스가 로드하거나 import 되는 파일은 frontmatter 규약에서 뺀다(내용 그대로 주입되거나 파서가 따로 있음).
FM_EXEMPT_NAMES = {"SKILL.md"}
FM_EXEMPT_PATHS = {"main/instructions/PRINCIPLES.md", "main/instructions/CODEX.md"}
FM_EXEMPT_PARTS = ("/material/",)

KOR_KEYS = {"id": "id", "종류": "kind", "뿌리": "roots", "표지": "cover", "직속": "direct", "제외": "exclude", "설명": "desc"}


# ───────────────────────── 파일 입출력 ─────────────────────────
def read_text(p: Path) -> str:
    with open(p, "r", encoding="utf-8", errors="replace", newline="") as f:
        return f.read()


def write_text(p: Path, s: str) -> None:
    p.parent.mkdir(parents=True, exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="") as f:
        f.write(s)


def posix(p: Path | str) -> str:
    return str(p).replace("\\", "/")


# ───────────────────────── frontmatter ─────────────────────────
def split_fm(text: str) -> tuple[str, int]:
    """(frontmatter 원문, 본문 시작 오프셋). 없으면 ("", 0)."""
    if not (text.startswith("---\n") or text.startswith("---\r\n")):
        return "", 0
    m = re.search(r"^---[ \t]*\r?$", text[3:], re.M)
    if not m:
        return "", 0
    end = 3 + m.start()
    body = 3 + m.end()
    if text[body : body + 1] == "\n":
        body += 1
    return text[4:end], body


def _scalar(v: str) -> str:
    v = v.strip()
    if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
        dq = v[0] == '"'
        v = v[1:-1]
        if dq:
            v = v.replace('\\"', '"')
    return v


def parse_fm(fm: str) -> dict:
    out: dict = {}
    lines = fm.splitlines()
    i = 0
    while i < len(lines):
        m = re.match(r"^([A-Za-z_][\w-]*):[ \t]*(.*)$", lines[i])
        i += 1
        if not m:
            continue
        key, val = m.group(1), m.group(2).strip()
        if val.startswith("["):
            inner = val.strip()[1:]
            inner = inner[: inner.rfind("]")] if "]" in inner else inner
            out[key] = [_scalar(x) for x in inner.split(",") if x.strip()]
        elif val in (">", ">-", ">+", "|", "|-", "|+"):
            parts = []
            while i < len(lines) and (lines[i].startswith((" ", "\t")) or not lines[i].strip()):
                parts.append(lines[i].strip())
                i += 1
            out[key] = " ".join(p for p in parts if p)
        elif val == "":
            items = []
            while i < len(lines) and re.match(r"^\s+-\s+", lines[i]):
                items.append(_scalar(re.sub(r"^\s+-\s+", "", lines[i])))
                i += 1
            out[key] = items if items else ""
        else:
            out[key] = _scalar(val)
    return out


def first_heading(body: str) -> str:
    fenced = False
    for ln in body.splitlines():
        if ln.lstrip().startswith("```"):
            fenced = not fenced
            continue
        if not fenced and ln.startswith("# "):
            return ln[2:].strip()
    return ""


def clean_inline(s: str) -> str:
    s = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", s)
    s = re.sub(r"[`*]+", "", s)
    s = re.sub(r"(?<!\w)_+|_+(?!\w)", "", s)
    return re.sub(r"\s+", " ", s).strip()


def clip(s: str, n: int = 110) -> str:
    s = re.sub(r"\s+", " ", s).strip()
    return s if len(s) <= n else s[: n - 1].rstrip() + "…"


class Doc:
    def __init__(self, root: Path, rel: str):
        self.rel = rel
        self.path = root / rel
        self.text = read_text(self.path) if self.path.is_file() else ""
        fm, off = split_fm(self.text)
        self.fm = parse_fm(fm)
        self.body = self.text[off:]
        self.size = len(self.text.encode("utf-8"))

    @property
    def title(self) -> str:
        t = self.fm.get("title") or self.fm.get("name") or first_heading(self.body)
        return clean_inline(str(t)) if t else Path(self.rel).stem

    @property
    def summary(self) -> str:
        s = self.fm.get("summary") or self.fm.get("description") or ""
        return clip(clean_inline(str(s)))


# ───────────────────────── SHELF.md 파서 ─────────────────────────
class Chapter:
    def __init__(self, book, title, path, docs, exclude, desc):
        self.book, self.title, self.path, self.docs_spec, self.exclude, self.desc = book, title, path, docs, exclude, desc
        self.docs: list[str] = []

    @property
    def toc_file(self) -> str:
        return self.path if self.path.endswith(".md") else f"{self.path}/README.md"

    @property
    def dir(self) -> str:
        return posix(Path(self.path).parent) if self.path.endswith(".md") else self.path

    @property
    def key(self) -> str:
        return f"{self.book.id}/{self.title}"


class Book:
    def __init__(self, title):
        self.title = title
        self.id = ""
        self.kind = ""
        self.roots: list[str] = []
        self.cover = ""
        self.direct: list[str] = []
        self.exclude: list[str] = []
        self.desc = ""
        self.chapters: list[Chapter] = []


def csv(v: str) -> list[str]:
    return [x.strip() for x in v.split(",") if x.strip()]


def parse_shelf(text: str) -> list[Book]:
    _, off = split_fm(text)
    books: list[Book] = []
    cur: Book | None = None
    for ln in text[off:].splitlines():
        if ln.startswith("## "):
            cur = Book(ln[3:].strip())
            books.append(cur)
            continue
        if cur is None:
            continue
        m = re.match(r"^- (id|종류|뿌리|표지|직속|제외|설명):\s*(.*)$", ln)
        if m:
            k, v = KOR_KEYS[m.group(1)], m.group(2).strip()
            if k in ("roots", "direct", "exclude"):
                setattr(cur, k, csv(v))
            else:
                setattr(cur, k, v)
            continue
        if ln.startswith("|"):
            cells = [c.strip() for c in ln.strip().strip("|").split("|")]
            if len(cells) != 5 or cells[0] in ("장",) or set(cells[0]) <= set("-: "):
                continue
            cur.chapters.append(Chapter(cur, cells[0], cells[1], csv(cells[2]), csv(cells[3]), cells[4]))
    return [b for b in books if b.id]


# ───────────────────────── 문서 수집 ─────────────────────────
def has_skill_md(d: Path) -> bool:
    return (d / "SKILL.md").is_file()


def under_skill(root: Path, rel: str) -> bool:
    """rel 의 조상 폴더(자기 폴더 포함) 중 SKILL.md 가 있으면 스킬 내부 자료."""
    parts = Path(rel).parts
    for i in range(1, len(parts)):
        if has_skill_md(root.joinpath(*parts[:i])):
            return True
    return False


def excluded(rel_in_chapter: str, patterns: list[str]) -> bool:
    for p in patterns:
        if fnmatch.fnmatch(rel_in_chapter, p) or rel_in_chapter == p or rel_in_chapter.startswith(p.rstrip("/*") + "/"):
            return True
    return False


def walk_md(root: Path, start: str, skip_dirs: set[str], skip_skill: bool = True) -> list[str]:
    base = root / start
    out: list[str] = []
    if not base.is_dir():
        return out
    for p in sorted(base.rglob("*.md"), key=lambda x: posix(x)):
        rel = posix(p.relative_to(root))
        inner = Path(posix(p.relative_to(base))).parts[:-1]
        if any(d in SKIP_DIRS or d.startswith((".", "_")) for d in inner):
            continue
        if any(posix(Path(start, *inner[: i + 1])) in skip_dirs for i in range(len(inner))):
            continue
        if skip_skill and under_skill(root, rel):
            continue
        out.append(rel)
    return out


def resolve(root: Path, books: list[Book]) -> list[str]:
    """각 장의 docs 를 채우고, 경로 문제를 모아 반환."""
    problems: list[str] = []
    chapter_dirs = {c.dir for b in books for c in b.chapters}
    for b in books:
        for c in b.chapters:
            docs: list[str] = []
            if c.docs_spec:
                for spec in c.docs_spec:
                    if any(ch in spec for ch in "*?["):
                        hits = sorted(posix(p.relative_to(root)) for p in root.glob(spec) if p.is_file() and p.suffix == ".md")
                        hits = [h for h in hits if Path(h).name != "README.md"] if spec.endswith("*.md") else hits
                        if not hits:
                            problems.append(f"장 {c.key}: 글롭 '{spec}' 가 문서를 찾지 못함")
                        docs += hits
                    else:
                        if (root / spec).is_file():
                            docs.append(spec)
                        else:
                            problems.append(f"장 {c.key}: 문서 없음 {spec}")
            else:
                others = {d for d in chapter_dirs if d != c.dir and (d + "/").startswith(c.dir + "/")}
                for rel in walk_md(root, c.dir, others):
                    if rel == c.toc_file:
                        continue
                    if excluded(posix(Path(rel).relative_to(c.dir)), c.exclude):
                        continue
                    docs.append(rel)
            seen = set()
            c.docs = [d for d in docs if d != c.toc_file and not (d in seen or seen.add(d))]
            if not (root / c.toc_file).is_file():
                problems.append(f"장 {c.key}: 목차 파일 없음 {c.toc_file}")
        for d in b.direct:
            if not (root / d).is_file():
                problems.append(f"책 {b.id}: 직속 문서 없음 {d}")
        if b.cover and not (root / b.cover).is_file():
            problems.append(f"책 {b.id}: 표지 없음 {b.cover}")
    return problems


# ───────────────────────── 링크 ─────────────────────────
def link_target(src_rel: str, dst_rel: str) -> str:
    import os

    r = posix(os.path.relpath(dst_rel, posix(Path(src_rel).parent) or "."))
    return r.replace(" ", "%20").replace("(", "%28").replace(")", "%29")


LINK_RE = re.compile(r"(?<!\!)\[[^\]\n]*\]\(\s*(<[^>\n]+>|[^)\s]+)(?:\s+\"[^\"]*\")?\s*\)")


def strip_code(body: str) -> str:
    out, fenced = [], False
    for ln in body.splitlines():
        if ln.lstrip().startswith("```"):
            fenced = not fenced
            continue
        if not fenced:
            out.append(re.sub(r"`[^`\n]*`", "", ln))
    return "\n".join(out)


def broken_links(root: Path, rel: str, text: str | None = None) -> list[str]:
    text = read_text(root / rel) if text is None else text
    _, off = split_fm(text)
    bad = []
    for m in LINK_RE.finditer(strip_code(text[off:])):
        t = m.group(1).strip("<>")
        if re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*:", t) or t.startswith(("#", "//", "{")):
            continue
        path = unquote(t.split("#", 1)[0].split("?", 1)[0])
        if not path:
            continue
        dst = (root / Path(rel).parent / path)
        try:
            ok = dst.resolve().exists()
        except OSError:
            ok = False
        if not ok:
            bad.append(t)
    return bad


# ───────────────────────── 블록 치환 ─────────────────────────
def nl_of(text: str) -> str:
    return "\r\n" if "\r\n" in text else "\n"


def replace_block(text: str, start: str, end: str, lines: list[str], append_head: str = "") -> str:
    nl = nl_of(text)
    block = nl.join([start] + lines + [end])
    pat = re.compile(re.escape(start) + r".*?" + re.escape(end), re.S)
    if pat.search(text):
        return pat.sub(lambda m: block, text, count=1)
    tail = "" if text.endswith(("\n", "\r\n")) or not text else nl
    head = (nl + append_head + nl + nl) if append_head else nl
    return text + tail + head + block + nl


def doc_line(src_rel: str, d: Doc) -> str:
    s = f" — {d.summary}" if d.summary else ""
    return f"- [{d.title}]({link_target(src_rel, d.rel)}){s}"


# ───────────────────────── 스킬 맵 ─────────────────────────
def skill_map(root: Path) -> dict[str, str]:
    out: dict[str, str] = {}
    for base in ("main/skills", "domains"):
        b = root / base
        if not b.is_dir():
            continue
        for p in sorted(b.rglob("SKILL.md"), key=posix):
            rel = posix(p.relative_to(root))
            if "/_vendor/" in rel or "/node_modules/" in rel:
                continue
            if Path(rel).parent.parent.name == "skills" or rel.startswith("main/skills/"):
                out.setdefault(p.parent.name, rel)
    return out


def fm_exempt(rel: str) -> bool:
    return (
        Path(rel).name in FM_EXEMPT_NAMES
        or rel in FM_EXEMPT_PATHS
        or any(x in "/" + rel for x in FM_EXEMPT_PARTS)
        or rel.startswith("main/agents/")
        or re.match(r"^domains/invest/agents/(?!README)", rel) is not None
    )


# ───────────────────────── 빌드 ─────────────────────────
class Shelf:
    def __init__(self, root: Path):
        self.root = root
        self.books = parse_shelf(read_text(root / "SHELF.md"))
        self.problems = resolve(root, self.books)
        self._docs: dict[str, Doc] = {}
        self.skills = skill_map(root)

    def doc(self, rel: str) -> Doc:
        if rel not in self._docs:
            self._docs[rel] = Doc(self.root, rel)
        return self._docs[rel]

    # --- 쓰기
    def build(self) -> list[str]:
        changed: list[str] = []

        def put(rel: str, new: str):
            p = self.root / rel
            if not p.is_file() or read_text(p) != new:
                write_text(p, new)
                changed.append(rel)

        for b in self.books:
            for c in b.chapters:
                tf = self.root / c.toc_file
                if not tf.is_file():
                    continue
                lines = ["<!-- 생성물: scripts/build_shelf_index.py — 이 블록은 직접 고치지 말고 문서의 title/summary 를 고칠 것 -->"]
                lines += [doc_line(c.toc_file, self.doc(d)) for d in c.docs] or ["- (문서 없음)"]
                put(c.toc_file, replace_block(read_text(tf), TOC_START, TOC_END, lines, "## 목차"))
            if b.cover and (self.root / b.cover).is_file():
                lines = ["<!-- 생성물: scripts/build_shelf_index.py -->"]
                for c in b.chapters:
                    d = self.doc(c.toc_file)
                    lines.append(f"- [{c.title}]({link_target(b.cover, c.toc_file)}) — {c.desc} ({len(c.docs)}문서)")
                for rel in b.direct:
                    lines.append(doc_line(b.cover, self.doc(rel)))
                put(b.cover, replace_block(read_text(self.root / b.cover), TOC_START, TOC_END, lines, "## 목차"))
        # 스킬 주석
        for rel in sorted(self.owned()):
            if Path(rel).name in FM_EXEMPT_NAMES:
                continue
            d = Doc(self.root, rel)
            ids = d.fm.get("skills")
            if isinstance(ids, list) and ids:
                links = []
                for sid in ids:
                    if sid in self.skills:
                        links.append(f"[{sid}]({link_target(rel, self.skills[sid])})")
                    else:
                        links.append(sid)
                put(rel, replace_block(d.text, SK_START, SK_END, ["관련 스킬: " + ", ".join(links)]))
        self._docs.clear()
        (self.root / "llms.txt").parent.mkdir(exist_ok=True)
        new = self.llms()
        if not (self.root / "llms.txt").is_file() or read_text(self.root / "llms.txt") != new:
            write_text(self.root / "llms.txt", new)
            changed.append("llms.txt")
        return changed

    def owned(self) -> dict[str, list[str]]:
        own: dict[str, list[str]] = {}
        for b in self.books:
            for c in b.chapters:
                for d in c.docs:
                    own.setdefault(d, []).append(c.key)
            for d in b.direct:
                own.setdefault(d, []).append(f"{b.id}/(직속)")
        return own

    def llms(self) -> str:
        L = [
            "# aibrain database",
            "",
            "> AI 진입 목록(생성물 — scripts/build_shelf_index.py). 읽는 순서: 이 파일 → 책 표지 → 장 README → 문서. 책·장 정의의 정본은 SHELF.md.",
            "> 링크는 database 루트 기준 상대 경로. 괄호 안 KB는 문서 크기(컨텍스트 비용 가늠용).",
        ]
        for b in self.books:
            L += ["", f"## {b.title} ({b.id}, {b.kind})", f"{b.desc}"]
            if b.cover:
                L.append(f"표지: [{b.cover}]({b.cover})")
            for c in b.chapters:
                L += ["", f"### {c.title}", f"{c.desc} — 장 README: [{c.toc_file}]({c.toc_file.replace(' ', '%20')})"]
                if b.id == "agents" and Path(c.path).name not in ("definitions", "team-room"):
                    L.append("- 역할: " + ", ".join(self.doc(d).title.split(" (")[0] for d in c.docs) + " (역할 페이지는 장 README에서 링크)")
                    continue
                for d in c.docs:
                    doc = self.doc(d)
                    kb = max(1, round(doc.size / 1024))
                    s = f" — {clip(doc.summary, 80)}" if doc.summary else ""
                    L.append(f"- [{clip(doc.title, 60)}]({d.replace(' ', '%20')}) ({kb}KB){s}")
            if b.direct:
                L += ["", "### (직속)"]
                for d in b.direct:
                    doc = self.doc(d)
                    s = f" — {doc.summary}" if doc.summary else ""
                    L.append(f"- [{doc.title}]({d}) ({max(1, round(doc.size / 1024))}KB){s}")
        return "\n".join(L) + "\n"

    # --- 점검
    def check(self) -> tuple[list[str], list[str], dict]:
        errors = list(self.problems)
        warns: list[str] = []
        own = self.owned()
        stats: dict = {}
        # 중복 소속
        for d, ks in sorted(own.items()):
            if len(ks) > 1:
                errors.append(f"중복 소속: {d} ← {', '.join(ks)}")
        # 고아
        covers = {c.toc_file for b in self.books for c in b.chapters} | {b.cover for b in self.books if b.cover}
        ex = [e for b in self.books for e in b.exclude]
        orphans: list[str] = []
        seen: set[str] = set()
        for b in self.books:
            for r in b.roots:
                rp = self.root / r
                cands = [r] if (rp.is_file() and r.endswith(".md")) else walk_md(self.root, r, set())
                for rel in cands:
                    if rel in seen:
                        continue
                    seen.add(rel)
                    if rel in own or rel in covers:
                        continue
                    if any(rel == e or rel.startswith(e.rstrip("/") + "/") for e in ex):
                        continue
                    orphans.append(rel)
        stats["orphans"] = len(orphans)
        warns += [f"고아(어느 장에도 없음): {o}" for o in orphans]
        # 링크
        scope = sorted(set(own) | covers | {"SHELF.md"})
        nbroken = 0
        for rel in scope:
            if not (self.root / rel).is_file():
                continue
            for t in broken_links(self.root, rel):
                nbroken += 1
                errors.append(f"깨진 링크: {rel} → {t}")
        stats["broken_links"] = nbroken
        # role-links 참조
        rl = self.root / "main/teams/role-links.v1.json"
        nref = 0
        if rl.is_file():
            data = json.loads(read_text(rl))
            for t in data.get("teams", []):
                for r in t.get("roleSlots", []):
                    for ref in r.get("instructionRefs", []):
                        if not (self.root / ref).exists():
                            nref += 1
                            errors.append(f"role-links 참조 없음: {t['teamId']}/{r['id']} → {ref}")
        stats["role_link_refs_missing"] = nref
        # frontmatter
        miss: dict[str, list[str]] = {}
        badstatus = 0
        for rel in sorted(set(own) | covers):
            if fm_exempt(rel) or not (self.root / rel).is_file():
                continue
            d = self.doc(rel)
            lack = [k for k in REQUIRED_FM if not d.fm.get(k)]
            if lack:
                miss[rel] = lack
            st = str(d.fm.get("status", ""))
            if st and st not in STATUS_OK:
                badstatus += 1
                warns.append(f"status 값 이상: {rel} = {st}")
            for sid in d.fm.get("skills", []) if isinstance(d.fm.get("skills"), list) else []:
                if sid not in self.skills:
                    errors.append(f"알 수 없는 스킬 id: {rel} → {sid}")
        stats["frontmatter_missing_docs"] = len(miss)
        stats["frontmatter_checked_docs"] = sum(1 for r in set(own) | covers if not fm_exempt(r) and (self.root / r).is_file())
        for rel, lack in miss.items():
            warns.append(f"frontmatter 누락: {rel} ({', '.join(lack)})")
        # 중복 후보
        by_title: dict[str, list[str]] = {}
        by_hash: dict[str, list[str]] = {}
        by_sum: dict[str, list[str]] = {}
        for rel in sorted(own):
            if Path(rel).name in FM_EXEMPT_NAMES or not (self.root / rel).is_file():
                continue
            d = self.doc(rel)
            by_title.setdefault(re.sub(r"\s+", " ", d.title.lower()), []).append(rel)
            by_hash.setdefault(hashlib.sha1(re.sub(r"\s+", "", d.body).encode()).hexdigest(), []).append(rel)
            if d.summary:
                by_sum.setdefault(d.summary.lower(), []).append(rel)
        ndup = 0
        for label, m in (("제목 동일", by_title), ("본문 동일", by_hash), ("요약 동일", by_sum)):
            for k, v in sorted(m.items(), key=lambda kv: kv[1]):
                if len(v) > 1:
                    ndup += 1
                    warns.append(f"중복 후보({label}): {' | '.join(v)}")
        stats["duplicate_candidates"] = ndup
        stats["books"] = len(self.books)
        stats["chapters"] = sum(len(b.chapters) for b in self.books)
        stats["owned_docs"] = len(own)
        return errors, warns, stats


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="서가 색인 생성기")
    ap.add_argument("--check", action="store_true", help="쓰기 없이 점검만")
    ap.add_argument("--root", default=str(Path(__file__).resolve().parents[1]), help="database 루트")
    a = ap.parse_args(argv)
    root = Path(a.root)
    if not (root / "SHELF.md").is_file():
        print("SHELF.md 가 없습니다:", root)
        return 2
    sh = Shelf(root)
    if not a.check:
        changed = sh.build()
        print(f"갱신 {len(changed)}개" + ("".join(f"\n  {c}" for c in changed) if changed else ""))
        sh = Shelf(root)
    errors, warns, stats = sh.check()
    print("== check ==")
    for k, v in stats.items():
        print(f"{k}: {v}")
    print(f"errors: {len(errors)}  warnings: {len(warns)}")
    for e in errors:
        print("ERROR", e)
    for w in warns:
        print("WARN ", w)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
