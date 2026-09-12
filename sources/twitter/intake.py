#!/usr/bin/env python3
"""aibrain local-first intake engine.

The Markdown notes are the durable source of truth. SQLite is a rebuildable
local index. X collection defaults to the installed twitter-cli with explicit,
DPAPI-protected cookies; the paid official API is an opt-in backend.
"""

from __future__ import annotations

import argparse
import base64
import ctypes
import getpass
import hashlib
import http.server
import json
import os
import re
import secrets
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
import webbrowser
import zipfile
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable


if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")


SCHEMA = "aibrain-source/v1"
META_PREFIX = "<!-- aibrain-meta:"
META_SUFFIX = " -->"
DEFAULT_REDIRECT_URI = "http://127.0.0.1:8765/callback"
AUTHORIZE_URL = "https://x.com/i/oauth2/authorize"
TOKEN_URL = "https://api.x.com/2/oauth2/token"
API_ROOT = "https://api.x.com/2"
SCOPES = "tweet.read users.read like.read offline.access"
DEFAULT_CLI_MAX_ITEMS = 100
MAX_CLI_ITEMS = 200
DEFAULT_CLI_COOLDOWN_HOURS = 12


def utc_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def normalize_text(value: str) -> str:
    return " ".join((value or "").split())


def safe_slug(value: str, fallback: str = "misc") -> str:
    value = normalize_text(value).lower().replace("_", "-")
    value = re.sub(r"[^a-z0-9가-힣/-]+", "-", value)
    value = re.sub(r"-+", "-", value).strip("-/")
    return value[:80] or fallback


def yaml_quote(value: Any) -> str:
    return json.dumps(str(value), ensure_ascii=False)


def content_hash(item: dict[str, Any]) -> str:
    semantic = {
        "author_id": str(item.get("author_id") or ""),
        "text": normalize_text(str(item.get("text") or "")),
        "urls": sorted(set(str(x) for x in item.get("urls") or [] if x)),
        "media": sorted(set(str(x) for x in item.get("media") or [] if x)),
    }
    if not semantic["text"] and not semantic["urls"] and not semantic["media"]:
        # ID-only archive rows are not evidence of identical content.
        semantic["source_identity"] = f"{item.get('source', '')}:{item.get('source_id', '')}"
    raw = json.dumps(semantic, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def b64_json(data: dict[str, Any]) -> str:
    raw = json.dumps(data, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")


def unb64_json(value: str) -> dict[str, Any]:
    value += "=" * (-len(value) % 4)
    return json.loads(base64.urlsafe_b64decode(value).decode("utf-8"))


def first_nonempty(*values: Any) -> str:
    for value in values:
        if value is not None and str(value).strip():
            return str(value).strip()
    return ""


def parse_twitter_cookies(raw: str) -> dict[str, str]:
    """Extract only auth_token and ct0 from Cookie-Editor JSON or a Cookie header."""
    raw = raw.strip()
    values: dict[str, str] = {}
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError:
        parsed = None

    rows: list[Any] = []
    if isinstance(parsed, list):
        rows = parsed
    elif isinstance(parsed, dict) and isinstance(parsed.get("cookies"), list):
        rows = list(parsed["cookies"])
    elif isinstance(parsed, dict):
        for name in ("auth_token", "ct0"):
            if parsed.get(name):
                values[name] = str(parsed[name]).strip()

    for row in rows:
        if not isinstance(row, dict):
            continue
        domain = str(row.get("domain") or "").lower().lstrip(".")
        if domain and domain != "x.com" and not domain.endswith(".x.com") and domain != "twitter.com" and not domain.endswith(".twitter.com"):
            continue
        name = str(row.get("name") or "")
        if name in {"auth_token", "ct0"} and row.get("value"):
            values[name] = str(row["value"]).strip()

    if not rows and parsed is None:
        for part in raw.split(";"):
            name, separator, value = part.strip().partition("=")
            if separator and name in {"auth_token", "ct0"} and value:
                values[name] = value.strip()

    if not values.get("auth_token") or not values.get("ct0"):
        raise ValueError("X 쿠키에는 auth_token과 ct0가 모두 필요합니다")
    return {"auth_token": values["auth_token"], "ct0": values["ct0"]}


def _redact_values(text: str, values: Iterable[str]) -> str:
    for value in values:
        if value:
            text = text.replace(value, "[REDACTED]")
    return text


def run_twitter_cli(credentials: dict[str, str], arguments: list[str]) -> dict[str, Any]:
    executable = shutil.which("twitter")
    if not executable:
        raise RuntimeError("twitter-cli 미설치 — agent-reach 설치 상태를 확인하세요")
    auth_token = str(credentials.get("auth_token") or "")
    ct0 = str(credentials.get("ct0") or "")
    if not auth_token or not ct0:
        raise RuntimeError("twitter-cli 인증 미설정 — aibrain auth-x-cli를 먼저 실행하세요")
    env = os.environ.copy()
    # twitter-cli falls back to browser-cookie3 when explicit env cookies are
    # missing or rejected. aibrain's contract is stricter: only the cookies the
    # user explicitly stored in DPAPI may be used, so shadow browser_cookie3 for
    # this child process and its uv subprocess fallback.
    with tempfile.TemporaryDirectory(prefix="aibrain-twitter-cli-") as guard_dir:
        guard_path = Path(guard_dir)
        (guard_path / "browser_cookie3.py").write_text("raise ImportError('aibrain disables browser cookie extraction')\n", encoding="utf-8")
        env["PYTHONPATH"] = str(guard_path) + (os.pathsep + env["PYTHONPATH"] if env.get("PYTHONPATH") else "")
        return _run_twitter_cli_process(executable, credentials, arguments, env)


def _run_twitter_cli_process(executable: str, credentials: dict[str, str], arguments: list[str], env: dict[str, str]) -> dict[str, Any]:
    auth_token = str(credentials.get("auth_token") or "")
    ct0 = str(credentials.get("ct0") or "")
    env.update({
        "TWITTER_AUTH_TOKEN": auth_token,
        "TWITTER_CT0": ct0,
        "PYTHONUTF8": "1",
        "PYTHONIOENCODING": "utf-8",
        "OUTPUT": "json",
    })
    try:
        completed = subprocess.run(
            [executable, *arguments],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            env=env,
            timeout=180,
            check=False,
        )
    except subprocess.TimeoutExpired as exc:
        raise RuntimeError("twitter-cli가 180초 안에 응답하지 않았습니다") from exc
    if completed.returncode != 0:
        detail = _redact_values(first_nonempty(completed.stderr, completed.stdout), (auth_token, ct0))[:1000]
        raise RuntimeError(f"twitter-cli 실패(exit {completed.returncode}): {detail or '오류 메시지 없음'}")
    try:
        payload = json.loads(completed.stdout)
    except json.JSONDecodeError as exc:
        detail = _redact_values(completed.stdout, (auth_token, ct0))[:500]
        raise RuntimeError(f"twitter-cli JSON 해석 실패: {detail or '빈 출력'}") from exc
    if not isinstance(payload, dict) or payload.get("ok") is not True:
        detail = payload.get("error") if isinstance(payload, dict) else "잘못된 반환 형상"
        detail_text = _redact_values(json.dumps(detail, ensure_ascii=False), (auth_token, ct0))[:1000]
        raise RuntimeError(f"twitter-cli 응답 실패: {detail_text}")
    return payload


def authenticate_x_cli(store: "BrainStore", screen_name: str, raw_cookies: str) -> None:
    expected = screen_name.strip().lstrip("@")
    if not expected:
        raise ValueError("X 사용자명이 필요합니다")
    credentials = parse_twitter_cookies(raw_cookies)
    payload = run_twitter_cli(credentials, ["whoami", "--json"])
    user = ((payload.get("data") or {}).get("user") or {}) if isinstance(payload.get("data"), dict) else {}
    actual = first_nonempty(user.get("username"), user.get("screenName")).lstrip("@")
    if not actual:
        raise RuntimeError("twitter-cli whoami가 사용자명을 반환하지 않았습니다")
    if actual.lower() != expected.lower():
        raise RuntimeError(f"X 계정 불일치 — 요청 @{expected}, 쿠키 계정 @{actual}")

    secrets_data = store.secret_store.load()
    secrets_data["x_cli"] = credentials
    store.secret_store.save(secrets_data)
    config = store.config()
    config.update({
        "x_backend": "cli",
        "x_cli_screen_name": actual,
        "x_cli_user_id": str(user.get("id") or ""),
        "x_cli_max_items": int(config.get("x_cli_max_items") or DEFAULT_CLI_MAX_ITEMS),
        "x_cli_cooldown_hours": float(config.get("x_cli_cooldown_hours") or DEFAULT_CLI_COOLDOWN_HOURS),
    })
    store.save_config(config)
    print(f"twitter-cli 연결 완료: @{actual} (DPAPI 암호화 저장)")


def normalize_url(url: str) -> str:
    """Conservative URL normalization; preserve meaningful query parameters."""
    if not url:
        return ""
    try:
        p = urllib.parse.urlsplit(url.strip())
        if not p.scheme or not p.netloc:
            return url.strip()
        tracking = {"utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "fbclid", "gclid"}
        query = [(k, v) for k, v in urllib.parse.parse_qsl(p.query, keep_blank_values=True) if k.lower() not in tracking]
        path = p.path or "/"
        if path != "/":
            path = path.rstrip("/")
        return urllib.parse.urlunsplit((p.scheme.lower(), p.netloc.lower(), path, urllib.parse.urlencode(sorted(query)), ""))
    except ValueError:
        return url.strip()


class SecretStore:
    """Current-user secret storage. Windows uses DPAPI; other OSes use mode 0600."""

    def __init__(self, path: Path):
        self.path = path

    def load(self) -> dict[str, Any]:
        if not self.path.exists():
            return {}
        raw = self.path.read_bytes()
        if os.name == "nt":
            raw = self._dpapi(raw, decrypt=True)
        return json.loads(raw.decode("utf-8"))

    def save(self, value: dict[str, Any]) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        raw = json.dumps(value, ensure_ascii=False).encode("utf-8")
        if os.name == "nt":
            raw = self._dpapi(raw, decrypt=False)
        atomic_write_bytes(self.path, raw)
        if os.name != "nt":
            os.chmod(self.path, 0o600)

    @staticmethod
    def _dpapi(raw: bytes, decrypt: bool) -> bytes:
        class DATA_BLOB(ctypes.Structure):
            _fields_ = [("cbData", ctypes.c_ulong), ("pbData", ctypes.POINTER(ctypes.c_ubyte))]

        in_buffer = ctypes.create_string_buffer(raw)
        in_blob = DATA_BLOB(len(raw), ctypes.cast(in_buffer, ctypes.POINTER(ctypes.c_ubyte)))
        out_blob = DATA_BLOB()
        crypt32 = ctypes.windll.crypt32
        kernel32 = ctypes.windll.kernel32
        if decrypt:
            ok = crypt32.CryptUnprotectData(ctypes.byref(in_blob), None, None, None, None, 0x1, ctypes.byref(out_blob))
        else:
            ok = crypt32.CryptProtectData(ctypes.byref(in_blob), "aibrain", None, None, None, 0x1, ctypes.byref(out_blob))
        if not ok:
            raise OSError("Windows DPAPI operation failed")
        try:
            return ctypes.string_at(out_blob.pbData, out_blob.cbData)
        finally:
            kernel32.LocalFree(out_blob.pbData)


def atomic_write_bytes(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, temp_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
    try:
        with os.fdopen(fd, "wb") as handle:
            handle.write(data)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(temp_name, path)
    finally:
        if os.path.exists(temp_name):
            os.unlink(temp_name)


def atomic_write_text(path: Path, text: str) -> None:
    atomic_write_bytes(path, text.encode("utf-8"))


@dataclass
class Classification:
    category: str
    label: str
    target_domain: str = ""
    confidence: float = 0.0
    suggested_category: str = ""


class BrainStore:
    def __init__(self, root: Path, state_dir: Path | None = None):
        self.root = root.resolve()
        self.items_dir = self.root / "sources" / "inbox" / "items"
        default_state = Path(os.environ.get("LOCALAPPDATA") or (Path.home() / ".local" / "state")) / "aibrain"
        self.state_dir = Path(state_dir or os.environ.get("AIBRAIN_STATE_DIR") or default_state)
        self.state_dir.mkdir(parents=True, exist_ok=True)
        self.db_path = self.state_dir / "intake.sqlite3"
        self.config_path = self.state_dir / "config.json"
        self.secret_store = SecretStore(self.state_dir / "secrets.bin")
        self.taxonomy_path = self.root / "sources" / "twitter" / "taxonomy.json"
        self.taxonomy = json.loads(self.taxonomy_path.read_text(encoding="utf-8"))
        self.db = sqlite3.connect(self.db_path)
        self.db.row_factory = sqlite3.Row
        self._init_db()
        self.reconcile()

    def close(self) -> None:
        self.db.close()

    def _init_db(self) -> None:
        self.db.executescript(
            """
            PRAGMA journal_mode=WAL;
            CREATE TABLE IF NOT EXISTS items (
              source_key TEXT PRIMARY KEY,
              source TEXT NOT NULL,
              source_id TEXT NOT NULL,
              current_source_id TEXT NOT NULL,
              source_url TEXT,
              author TEXT,
              title TEXT,
              text TEXT,
              content_sha256 TEXT NOT NULL,
              category TEXT NOT NULL,
              target_domain TEXT,
              captured_at TEXT NOT NULL,
              last_seen_at TEXT NOT NULL,
              note_path TEXT NOT NULL UNIQUE,
              metadata_json TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_items_hash ON items(content_sha256);
            CREATE TABLE IF NOT EXISTS source_refs (
              source TEXT NOT NULL,
              source_id TEXT NOT NULL,
              source_key TEXT NOT NULL,
              source_url TEXT,
              PRIMARY KEY(source, source_id)
            );
            CREATE TABLE IF NOT EXISTS categories (
              category TEXT PRIMARY KEY,
              label TEXT NOT NULL,
              target_domain TEXT,
              status TEXT NOT NULL,
              evidence_count INTEGER NOT NULL DEFAULT 0,
              first_seen_at TEXT NOT NULL,
              last_seen_at TEXT NOT NULL
            );
            """
        )
        try:
            self.db.execute("CREATE VIRTUAL TABLE IF NOT EXISTS items_fts USING fts5(source_key UNINDEXED, title, text, category, author)")
            self.fts = True
        except sqlite3.OperationalError:
            self.fts = False
        self.db.commit()

    def config(self) -> dict[str, Any]:
        if not self.config_path.exists():
            return {}
        return json.loads(self.config_path.read_text(encoding="utf-8"))

    def save_config(self, value: dict[str, Any]) -> None:
        atomic_write_text(self.config_path, json.dumps(value, ensure_ascii=False, indent=2) + "\n")

    def reconcile(self) -> int:
        count = 0
        seen: set[str] = set()
        failures: list[str] = []
        for path in self.items_dir.rglob("*.md"):
            try:
                meta = self.read_note_meta(path)
                if meta:
                    self._index(meta, path)
                    seen.add(str(meta["source_key"]))
                    count += 1
            except (OSError, ValueError, KeyError, json.JSONDecodeError) as exc:
                failures.append(f"{path}: {exc}")
        if failures:
            raise RuntimeError("자동 intake Markdown 색인 복구 실패:\n" + "\n".join(failures[:10]))
        stale = [row[0] for row in self.db.execute("SELECT source_key FROM items") if row[0] not in seen]
        for source_key in stale:
            self.db.execute("DELETE FROM source_refs WHERE source_key=?", (source_key,))
            if self.fts:
                self.db.execute("DELETE FROM items_fts WHERE source_key=?", (source_key,))
            self.db.execute("DELETE FROM items WHERE source_key=?", (source_key,))
        self.db.commit()
        return count

    @staticmethod
    def read_note_meta(path: Path) -> dict[str, Any] | None:
        text = path.read_text(encoding="utf-8")
        match = re.search(r"<!-- aibrain-meta:([A-Za-z0-9_-]+) -->", text)
        return unb64_json(match.group(1)) if match else None

    def classify(self, text: str, manual: str = "", enrich: bool = True) -> Classification:
        categories = sorted(self.taxonomy["categories"], key=lambda c: int(c.get("priority", 99)))
        by_key = {c["key"]: c for c in categories}
        if manual:
            key = safe_slug(manual)
            cat = by_key.get(key)
            if cat:
                return Classification(key, cat["label"], cat.get("target_domain", ""), 1.0)
            now = utc_now()
            self.db.execute(
                "INSERT INTO categories(category,label,target_domain,status,evidence_count,first_seen_at,last_seen_at) VALUES(?,?,?,?,?,?,?) "
                "ON CONFLICT(category) DO UPDATE SET status='active', last_seen_at=excluded.last_seen_at",
                (key, manual, "", "active", 1, now, now),
            )
            self.db.commit()
            return Classification(key, manual, "", 1.0)

        low = text.lower()
        scored: list[tuple[int, int, dict[str, Any]]] = []
        for cat in categories:
            score = sum(1 for kw in cat.get("keywords", []) if kw.lower() in low)
            if score:
                scored.append((score, -int(cat.get("priority", 99)), cat))
        if scored:
            score, _, cat = max(scored, key=lambda row: (row[0], row[1]))
            return Classification(cat["key"], cat["label"], cat.get("target_domain", ""), min(0.99, 0.55 + score * 0.1))

        if enrich:
            suggestion = self._ollama_classify(text, categories)
            if suggestion:
                key, label, confidence, is_new = suggestion
                if key in by_key:
                    cat = by_key[key]
                    return Classification(key, cat["label"], cat.get("target_domain", ""), confidence)
                active = self._record_category_candidate(key, label, confidence, is_new)
                if active:
                    return Classification(key, label, "", confidence)
                return Classification("misc", "기타·미분류", "", 0.2, suggested_category=key)

        misc = by_key["misc"]
        return Classification("misc", misc["label"], "", 0.0)

    def _ollama_classify(self, text: str, categories: list[dict[str, Any]]) -> tuple[str, str, float, bool] | None:
        model = str(self.taxonomy.get("ollama_model") or "qwen3.5:9b")
        active = [dict(row) for row in self.db.execute("SELECT category AS key,label FROM categories WHERE status='active'")]
        choices = [{"key": c["key"], "label": c["label"]} for c in categories if c["key"] != "misc"] + active
        prompt = (
            "다음 자료를 지식 카테고리 하나로 분류하세요. 기존 카테고리를 우선 사용하세요. 정말 맞는 기존 분류가 없을 때만 "
            "짧고 재사용 가능한 새 slug를 제안하세요. JSON만 반환: "
            '{"category":"slug","label":"한국어 이름","confidence":0.0,"is_new":false}.\n'
            f"기존 카테고리: {json.dumps(choices, ensure_ascii=False)}\n자료: {text[:5000]}"
        )
        payload = json.dumps({"model": model, "prompt": prompt, "stream": False, "format": "json", "options": {"temperature": 0}}).encode()
        request = urllib.request.Request("http://127.0.0.1:11434/api/generate", data=payload, headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(request, timeout=45) as response:
                outer = json.loads(response.read().decode("utf-8"))
            result = json.loads(outer.get("response") or "{}")
            key = safe_slug(str(result.get("category") or ""))
            label = normalize_text(str(result.get("label") or key))[:80]
            confidence = max(0.0, min(1.0, float(result.get("confidence") or 0.0)))
            return key, label, confidence, bool(result.get("is_new"))
        except (OSError, ValueError, KeyError, json.JSONDecodeError):
            return None

    def _record_category_candidate(self, key: str, label: str, confidence: float, is_new: bool) -> bool:
        if not is_new or confidence < 0.8 or key == "misc":
            return False
        now = utc_now()
        threshold = int(self.taxonomy.get("new_category_threshold") or 3)
        self.db.execute(
            "INSERT INTO categories(category,label,target_domain,status,evidence_count,first_seen_at,last_seen_at) VALUES(?,?,?,?,?,?,?) "
            "ON CONFLICT(category) DO UPDATE SET evidence_count=evidence_count+1,label=excluded.label,last_seen_at=excluded.last_seen_at",
            (key, label, "", "candidate", 1, now, now),
        )
        row = self.db.execute("SELECT evidence_count FROM categories WHERE category=?", (key,)).fetchone()
        active = bool(row and int(row[0]) >= threshold)
        if active:
            self.db.execute("UPDATE categories SET status='active' WHERE category=?", (key,))
        self.db.commit()
        return active

    def known(self, source: str, source_id: str) -> bool:
        return self.db.execute("SELECT 1 FROM source_refs WHERE source=? AND source_id=?", (source, source_id)).fetchone() is not None

    def upsert(self, item: dict[str, Any], manual_category: str = "", enrich: bool = True) -> tuple[str, bool]:
        now = utc_now()
        item = dict(item)
        item["source"] = safe_slug(str(item.get("source") or "research"))
        item["source_id"] = str(item.get("source_id") or "")
        if not item["source_id"]:
            raise ValueError("source_id is required")
        item["current_source_id"] = str(item.get("current_source_id") or item["source_id"])
        item["source_key"] = str(item.get("source_key") or f"{item['source']}:{item['source_id']}")
        raw_text = str(item.get("text") or "").replace("\r\n", "\n").replace("\r", "\n").strip()
        item["text"] = normalize_text(raw_text) if item["source"] == "x" else raw_text
        item["urls"] = [normalize_url(str(x)) for x in item.get("urls") or [] if x]
        item["source_url"] = normalize_url(str(item.get("source_url") or ""))
        item["captured_at"] = str(item.get("captured_at") or now)
        item["last_seen_at"] = now
        item["content_sha256"] = content_hash(item)
        existing = self.db.execute(
            "SELECT i.* FROM source_refs r JOIN items i ON i.source_key=r.source_key WHERE r.source=? AND r.source_id=?",
            (item["source"], item["source_id"]),
        ).fetchone()
        if not existing:
            existing = self.db.execute("SELECT * FROM items WHERE source_key=?", (item["source_key"],)).fetchone()
        if not existing:
            existing = self.db.execute("SELECT * FROM items WHERE content_sha256=? ORDER BY captured_at LIMIT 1", (item["content_sha256"],)).fetchone()

        if existing and not manual_category:
            previous = json.loads(existing["metadata_json"])
            item.update({
                "category": previous.get("category", "misc"),
                "category_label": previous.get("category_label", "기타·미분류"),
                "target_domain": previous.get("target_domain", ""),
                "classification_confidence": previous.get("classification_confidence", 0.0),
                "suggested_category": previous.get("suggested_category", ""),
            })
        else:
            classification = self.classify(item["text"], manual_category, enrich=enrich)
            item.update({
                "category": classification.category,
                "category_label": classification.label,
                "target_domain": classification.target_domain,
                "classification_confidence": round(classification.confidence, 3),
                "suggested_category": classification.suggested_category,
            })

        created = existing is None
        incoming_ref = {"source": item["source"], "source_id": item["source_id"], "source_url": item["source_url"]}
        if existing:
            old = json.loads(existing["metadata_json"])
            hash_merged = old["source_key"] != item["source_key"]
            item["source_key"] = old["source_key"]
            item["captured_at"] = old.get("captured_at") or item["captured_at"]
            # 검수 상태(status)는 사람이 부여한 판정이므로 재수집이 덮어쓰지 않는다.
            # 정본은 Markdown 노트이고 SQLite는 재생성 색인이므로 노트의 status가 우선한다
            # (색인이 낡은 "inbox"를 들고 있어도 노트의 promoted/rejected를 되돌리지 않는다).
            item["status"] = self._existing_note_status(existing) or old.get("status") or "inbox"
            if hash_merged:
                for key in ("source", "source_id", "current_source_id", "source_url", "author_id", "author", "created_at"):
                    item[key] = old.get(key, item.get(key))
            refs = {(r.get("source"), r.get("source_id")): r for r in old.get("source_refs") or []}
        else:
            refs = {}
        refs[(incoming_ref["source"], incoming_ref["source_id"])] = incoming_ref
        item["source_refs"] = sorted(refs.values(), key=lambda row: (row["source"], row["source_id"]))

        note_path = self._note_path(item, existing)
        atomic_write_text(note_path, self.render_note(item))
        self._index(item, note_path)
        self.db.commit()
        return item["source_key"], created

    def _existing_note_status(self, existing: sqlite3.Row) -> str | None:
        try:
            text = (self.root / existing["note_path"]).read_text(encoding="utf-8")
        except OSError:
            return None
        match = re.search(r"^status:\s*\"?([A-Za-z_-]+)\"?\s*$", text, re.MULTILINE)
        return match.group(1) if match else None

    def _note_path(self, item: dict[str, Any], existing: sqlite3.Row | None) -> Path:
        if existing:
            return self.root / existing["note_path"]
        source = safe_slug(item["source"])
        leaf = safe_slug(item["source_id"], hashlib.sha256(item["source_key"].encode()).hexdigest())
        return self.items_dir / source / f"{leaf}.md"

    def _index(self, item: dict[str, Any], note_path: Path) -> None:
        relative = note_path.resolve().relative_to(self.root).as_posix()
        title = first_nonempty(item.get("title"), item.get("text", "")[:90], item["source_key"])
        payload = json.dumps(item, ensure_ascii=False, sort_keys=True)
        self.db.execute(
            "INSERT INTO items(source_key,source,source_id,current_source_id,source_url,author,title,text,content_sha256,category,target_domain,captured_at,last_seen_at,note_path,metadata_json) "
            "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(source_key) DO UPDATE SET current_source_id=excluded.current_source_id,source_url=excluded.source_url,author=excluded.author,title=excluded.title,text=excluded.text,content_sha256=excluded.content_sha256,category=excluded.category,target_domain=excluded.target_domain,last_seen_at=excluded.last_seen_at,note_path=excluded.note_path,metadata_json=excluded.metadata_json",
            (item["source_key"], item["source"], item["source_id"], item.get("current_source_id", ""), item.get("source_url", ""), item.get("author", ""), title, item.get("text", ""), item["content_sha256"], item.get("category", "misc"), item.get("target_domain", ""), item.get("captured_at", utc_now()), item.get("last_seen_at", utc_now()), relative, payload),
        )
        for ref in item.get("source_refs") or [{"source": item["source"], "source_id": item["source_id"], "source_url": item.get("source_url", "")}]:
            self.db.execute(
                "INSERT INTO source_refs(source,source_id,source_key,source_url) VALUES(?,?,?,?) ON CONFLICT(source,source_id) DO UPDATE SET source_key=excluded.source_key,source_url=excluded.source_url",
                (ref["source"], str(ref["source_id"]), item["source_key"], ref.get("source_url", "")),
            )
        if self.fts:
            self.db.execute("DELETE FROM items_fts WHERE source_key=?", (item["source_key"],))
            self.db.execute("INSERT INTO items_fts(source_key,title,text,category,author) VALUES(?,?,?,?,?)", (item["source_key"], title, item.get("text", ""), item.get("category", "misc"), item.get("author", "")))

    def render_note(self, item: dict[str, Any]) -> str:
        title = first_nonempty(item.get("title"), item.get("text", "")[:90], item["source_key"])
        tags = [f"source/{item['source']}", "aibrain/inbox", f"category/{item.get('category', 'misc')}"]
        lines = [
            "---",
            f"schema: {SCHEMA}",
            f"source_key: {yaml_quote(item['source_key'])}",
            f"source: {yaml_quote(item['source'])}",
            f"source_id: {yaml_quote(item['source_id'])}",
            f"current_source_id: {yaml_quote(item.get('current_source_id', item['source_id']))}",
            f"source_url: {yaml_quote(item.get('source_url', ''))}",
            f"author: {yaml_quote(item.get('author', ''))}",
            f"created_at: {yaml_quote(item.get('created_at', ''))}",
            f"captured_at: {yaml_quote(item.get('captured_at', ''))}",
            f"last_seen_at: {yaml_quote(item.get('last_seen_at', ''))}",
            f"content_sha256: {yaml_quote(item['content_sha256'])}",
            f"status: {yaml_quote(item.get('status') or 'inbox')}",
            f"category: {yaml_quote(item.get('category', 'misc'))}",
            f"target_domain: {yaml_quote(item.get('target_domain', ''))}",
            f"classification_confidence: {float(item.get('classification_confidence') or 0):.3f}",
            "tags:",
        ]
        lines.extend(f"  - {yaml_quote(tag)}" for tag in tags)
        if item.get("target_domain"):
            lines.extend(["domains:", f"  - {yaml_quote(item['target_domain'])}"])
        if item.get("suggested_category"):
            lines.append(f"suggested_category: {yaml_quote(item['suggested_category'])}")
        lines.extend(["---", f"{META_PREFIX}{b64_json(item)}{META_SUFFIX}", "", f"# {title}", ""])
        if item.get("source_url"):
            label = f"@{item['author']}" if item.get("author") else item["source"]
            lines.append(f"- 출처: [{label}]({item['source_url']})")
        lines.append(f"- 분류: `{item.get('category', 'misc')}` · 신뢰도 {float(item.get('classification_confidence') or 0):.2f}")
        lines.append(f"- 수집: {item.get('captured_at', '')} · 최근 확인: {item.get('last_seen_at', '')}")
        lines.extend(["", "## 원문", "", item.get("text") or "(본문 없음)", ""])
        extra_urls = [u for u in item.get("urls") or [] if u and u != item.get("source_url")]
        if extra_urls:
            lines.extend(["## 연결", ""] + [f"- {url}" for url in extra_urls] + [""])
        lines.extend(["> 자동 수집 원천입니다. 검증된 지식은 `domains/<주제>/README.md`에 중복 확인 후 승격합니다.", ""])
        return "\n".join(lines)

    def search(self, query: str, limit: int = 20) -> list[dict[str, Any]]:
        if self.fts:
            try:
                rows = self.db.execute(
                    "SELECT i.* FROM items_fts f JOIN items i ON i.source_key=f.source_key WHERE items_fts MATCH ? ORDER BY rank LIMIT ?",
                    (query, limit),
                ).fetchall()
            except sqlite3.OperationalError:
                rows = []
        else:
            rows = []
        if not rows:
            like = f"%{query}%"
            rows = self.db.execute("SELECT * FROM items WHERE title LIKE ? OR text LIKE ? OR category LIKE ? ORDER BY last_seen_at DESC LIMIT ?", (like, like, like, limit)).fetchall()
        return [dict(row) for row in rows]

    def get(self, source_key: str) -> dict[str, Any] | None:
        row = self.db.execute("SELECT metadata_json,note_path FROM items WHERE source_key=?", (source_key,)).fetchone()
        if not row:
            return None
        data = json.loads(row["metadata_json"])
        data["note_path"] = row["note_path"]
        return data


def api_request(url: str, token: str, params: dict[str, Any] | None = None) -> dict[str, Any]:
    if params:
        url += "?" + urllib.parse.urlencode(params)
    request = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}", "User-Agent": "aibrain/1"})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")[:1000]
        raise RuntimeError(f"X API HTTP {exc.code}: {body}") from exc


def token_request(fields: dict[str, str]) -> dict[str, Any]:
    request = urllib.request.Request(TOKEN_URL, data=urllib.parse.urlencode(fields).encode(), headers={"Content-Type": "application/x-www-form-urlencoded"})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")[:1000]
        raise RuntimeError(f"X OAuth HTTP {exc.code}: {body}") from exc


def auth_x(store: BrainStore, client_id: str, redirect_uri: str, no_browser: bool) -> None:
    parsed = urllib.parse.urlsplit(redirect_uri)
    if parsed.scheme != "http" or parsed.hostname not in {"127.0.0.1", "localhost"} or not parsed.port:
        raise ValueError("redirect URI must be a loopback HTTP URL with an explicit port")
    state = secrets.token_urlsafe(32)
    verifier = secrets.token_urlsafe(64)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip("=")
    query = urllib.parse.urlencode({
        "response_type": "code", "client_id": client_id, "redirect_uri": redirect_uri, "scope": SCOPES,
        "state": state, "code_challenge": challenge, "code_challenge_method": "S256",
    })
    authorize = f"{AUTHORIZE_URL}?{query}"
    result: dict[str, str] = {}

    class Handler(http.server.BaseHTTPRequestHandler):
        def do_GET(self) -> None:  # noqa: N802
            values = urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query)
            result["state"] = first_nonempty(*(values.get("state") or []))
            result["code"] = first_nonempty(*(values.get("code") or []))
            result["error"] = first_nonempty(*(values.get("error_description") or values.get("error") or []))
            body = "aibrain X 인증을 받았습니다. 이 창을 닫아도 됩니다." if result["code"] else f"인증 실패: {result['error']}"
            encoded = body.encode("utf-8")
            self.send_response(200 if result["code"] else 400)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(encoded)))
            self.end_headers()
            self.wfile.write(encoded)

        def log_message(self, *_: Any) -> None:
            return

    server = http.server.HTTPServer((parsed.hostname, parsed.port), Handler)
    server.timeout = 180
    print("X Developer Console callback URL에 다음 주소가 정확히 등록돼 있어야 합니다:")
    print(redirect_uri)
    print("인증 URL:", authorize)
    if not no_browser:
        webbrowser.open(authorize)
    server.handle_request()
    server.server_close()
    if result.get("error"):
        raise RuntimeError(result["error"])
    if not result.get("code") or result.get("state") != state:
        raise RuntimeError("OAuth callback timed out or state validation failed")
    token = token_request({
        "code": result["code"], "grant_type": "authorization_code", "client_id": client_id,
        "redirect_uri": redirect_uri, "code_verifier": verifier,
    })
    if not token.get("access_token"):
        raise RuntimeError("X OAuth token response did not include an access token")
    expires = int(time.time()) + int(token.get("expires_in") or 7200)
    token["expires_at"] = expires
    me = api_request(f"{API_ROOT}/users/me", token["access_token"], {"user.fields": "username,name"}).get("data") or {}
    if not me.get("id"):
        raise RuntimeError("X OAuth succeeded but /2/users/me returned no user ID")
    secrets_data = store.secret_store.load()
    secrets_data["x"] = token
    store.secret_store.save(secrets_data)
    config = store.config()
    config.update({"x_client_id": client_id, "x_redirect_uri": redirect_uri, "x_user_id": str(me.get("id") or ""), "x_username": str(me.get("username") or ""), "x_max_pages": 2})
    store.save_config(config)
    print(f"X OAuth 연결 완료: @{config['x_username']} ({config['x_user_id']})")


def access_token(store: BrainStore) -> str:
    config = store.config()
    secrets_data = store.secret_store.load()
    token = dict(secrets_data.get("x") or {})
    if not token.get("access_token"):
        raise RuntimeError("X OAuth 미설정 — aibrain auth-x --client-id <CLIENT_ID>를 먼저 실행하세요")
    if int(token.get("expires_at") or 0) > int(time.time()) + 120:
        return str(token["access_token"])
    if not token.get("refresh_token"):
        raise RuntimeError("X refresh token 없음 — offline.access scope로 다시 인증하세요")
    fresh = token_request({"refresh_token": str(token["refresh_token"]), "grant_type": "refresh_token", "client_id": str(config.get("x_client_id") or "")})
    if not fresh.get("access_token"):
        raise RuntimeError("X OAuth refresh response did not include an access token")
    if not fresh.get("refresh_token"):
        fresh["refresh_token"] = token["refresh_token"]
    fresh["expires_at"] = int(time.time()) + int(fresh.get("expires_in") or 7200)
    secrets_data["x"] = fresh
    store.secret_store.save(secrets_data)
    return str(fresh["access_token"])


def x_post_to_item(post: dict[str, Any], users: dict[str, dict[str, Any]]) -> dict[str, Any]:
    author = users.get(str(post.get("author_id") or ""), {})
    edit_ids = post.get("edit_history_post_ids") or post.get("edit_history_tweet_ids") or []
    stable_id = str(edit_ids[0] if edit_ids else post.get("id") or "")
    current_id = str(post.get("id") or stable_id)
    entities = post.get("entities") or {}
    urls = [first_nonempty(row.get("unwound_url"), row.get("expanded_url"), row.get("url")) for row in entities.get("urls") or []]
    username = str(author.get("username") or post.get("username") or "")
    source_url = f"https://x.com/{username or 'i/web'}/status/{current_id}" if current_id else ""
    return {
        "source": "x", "source_id": stable_id, "current_source_id": current_id,
        "source_key": f"x:post:{stable_id}", "source_url": source_url,
        "author_id": str(post.get("author_id") or ""), "author": username,
        "title": str(post.get("article_title") or ""), "text": str(post.get("text") or ""),
        "created_at": str(post.get("created_at") or ""), "urls": [u for u in urls if u],
        "media": list((post.get("attachments") or {}).get("media_keys") or []),
    }


def twitter_cli_tweet_to_item(tweet: dict[str, Any]) -> dict[str, Any]:
    post_id = str(tweet.get("id") or "")
    if not post_id:
        raise ValueError("twitter-cli tweet id is required")
    author = tweet.get("author") if isinstance(tweet.get("author"), dict) else {}
    username = first_nonempty(author.get("screenName"), author.get("username")).lstrip("@")
    media = [
        str(row.get("url"))
        for row in (tweet.get("media") or [])
        if isinstance(row, dict) and row.get("url")
    ]
    return {
        "source": "x",
        "source_id": post_id,
        "current_source_id": post_id,
        "source_key": f"x:post:{post_id}",
        "source_url": f"https://x.com/{username or 'i/web'}/status/{post_id}",
        "author_id": str(author.get("id") or ""),
        "author": username,
        "title": str(tweet.get("articleTitle") or ""),
        "text": first_nonempty(tweet.get("articleText"), tweet.get("text")),
        "created_at": first_nonempty(tweet.get("createdAtISO"), tweet.get("createdAt")),
        "urls": [str(url) for url in (tweet.get("urls") or []) if url],
        "media": media,
        "collector_backend": "twitter-cli",
    }


def _within_cli_cooldown(config: dict[str, Any]) -> bool:
    last_sync = str(config.get("x_cli_last_sync_at") or "")
    if not last_sync:
        return False
    try:
        last = datetime.fromisoformat(last_sync.replace("Z", "+00:00"))
    except ValueError as exc:
        raise RuntimeError("x_cli_last_sync_at 설정값이 올바른 ISO 시각이 아닙니다") from exc
    if last.tzinfo is None:
        last = last.replace(tzinfo=timezone.utc)
    cooldown_seconds = float(config.get("x_cli_cooldown_hours") or DEFAULT_CLI_COOLDOWN_HOURS) * 3600
    return (datetime.now(timezone.utc) - last.astimezone(timezone.utc)).total_seconds() < cooldown_seconds


def sync_x_cli(store: BrainStore, max_items: int | None, enrich: bool, force: bool) -> dict[str, Any]:
    config = store.config()
    credentials = dict((store.secret_store.load().get("x_cli") or {}))
    if not credentials.get("auth_token") or not credentials.get("ct0"):
        raise RuntimeError("twitter-cli 인증 미설정 — aibrain auth-x-cli를 먼저 실행하세요")
    screen_name = str(config.get("x_cli_screen_name") or "").strip().lstrip("@")
    if not screen_name:
        raise RuntimeError("twitter-cli 사용자명 없음 — aibrain auth-x-cli를 다시 실행하세요")
    if not force and _within_cli_cooldown(config):
        return {"backend": "cli", "fetched": 0, "created": 0, "updated": 0, "skipped": 1}

    count = int(max_items or config.get("x_cli_max_items") or DEFAULT_CLI_MAX_ITEMS)
    count = max(1, min(count, MAX_CLI_ITEMS))
    payload = run_twitter_cli(credentials, ["likes", screen_name, "--json", "-n", str(count)])
    rows = payload.get("data")
    if not isinstance(rows, list):
        raise RuntimeError("twitter-cli likes 응답의 data가 목록이 아닙니다")

    stats: dict[str, Any] = {"backend": "cli", "fetched": len(rows), "created": 0, "updated": 0, "skipped": 0}
    for row in rows:
        if not isinstance(row, dict):
            continue
        _, created = store.upsert(twitter_cli_tweet_to_item(row), enrich=enrich)
        stats["created" if created else "updated"] += 1
    config["x_backend"] = "cli"
    config["x_cli_last_sync_at"] = utc_now()
    store.save_config(config)
    return stats


def sync_x(store: BrainStore, full: bool, max_pages: int | None, enrich: bool) -> dict[str, int]:
    config = store.config()
    user_id = str(config.get("x_user_id") or "")
    if not user_id:
        raise RuntimeError("X 사용자 ID 없음 — aibrain auth-x를 먼저 실행하세요")
    token = access_token(store)
    page_limit = max_pages or int(config.get("x_max_pages") or 2)
    if full:
        page_limit = 10000
    pagination = ""
    stats = {"pages": 0, "fetched": 0, "created": 0, "updated": 0}
    for _ in range(page_limit):
        params: dict[str, Any] = {
            "max_results": 100,
            "post.fields": "created_at,entities,lang,public_metrics,edit_history_post_ids,attachments,author_id,article_title",
            "expansions": "author_id",
            "user.fields": "username,name,verified",
        }
        if pagination:
            params["pagination_token"] = pagination
        payload = api_request(f"{API_ROOT}/users/{user_id}/liked_tweets", token, params)
        posts = payload.get("data") or []
        users = {str(row.get("id")): row for row in (payload.get("includes") or {}).get("users") or []}
        if not posts:
            break
        known_before = 0
        for post in posts:
            item = x_post_to_item(post, users)
            known_before += int(store.known("x", item["source_id"]))
            _, created = store.upsert(item, enrich=enrich)
            stats["created" if created else "updated"] += 1
        stats["pages"] += 1
        stats["fetched"] += len(posts)
        pagination = str((payload.get("meta") or {}).get("next_token") or "")
        if not pagination or (not full and known_before == len(posts)):
            break
    return stats


def sync_selected_backend(
    store: BrainStore,
    backend: str,
    full: bool,
    max_pages: int | None,
    max_items: int | None,
    enrich: bool,
    force: bool,
) -> dict[str, Any]:
    selected = backend or "cli"
    if selected == "cli":
        return sync_x_cli(store, MAX_CLI_ITEMS if full else max_items, enrich, force)
    if selected == "api":
        print("주의: 공식 X API backend는 사용량 과금될 수 있습니다.", file=sys.stderr)
        stats: dict[str, Any] = dict(sync_x(store, full, max_pages, enrich))
        stats["backend"] = "api"
        stats["skipped"] = 0
        return stats
    raise ValueError(f"지원하지 않는 X backend: {selected}")


def parse_archive(path: Path) -> list[dict[str, Any]]:
    if path.is_dir():
        candidates = list(path.rglob("like.js"))
        if not candidates:
            raise FileNotFoundError("X archive data/like.js not found")
        raw = candidates[0].read_text(encoding="utf-8-sig")
    elif zipfile.is_zipfile(path):
        with zipfile.ZipFile(path) as archive:
            names = [name for name in archive.namelist() if name.lower().endswith("/like.js") or name.lower() == "like.js"]
            if not names:
                raise FileNotFoundError("X archive data/like.js not found")
            raw = archive.read(names[0]).decode("utf-8-sig")
    else:
        raw = path.read_text(encoding="utf-8-sig")
    start = raw.find("[")
    if start < 0:
        raise ValueError("like.js array not found")
    payload = raw[start:].strip()
    if payload.endswith(";"):
        payload = payload[:-1].rstrip()
    rows = json.loads(payload)
    result = []
    for row in rows:
        like = row.get("like") if isinstance(row, dict) else None
        if not isinstance(like, dict):
            continue
        post_id = str(like.get("tweetId") or like.get("postId") or "")
        if not post_id:
            continue
        url = first_nonempty(like.get("expandedUrl"), f"https://x.com/i/web/status/{post_id}")
        result.append({
            "source": "x", "source_id": post_id, "current_source_id": post_id,
            "source_key": f"x:post:{post_id}", "source_url": url,
            "text": first_nonempty(like.get("fullText"), like.get("text")), "urls": [url],
            "captured_at": utc_now(), "archive_import": True,
        })
    return result


def import_research(store: BrainStore, path: Path, category: str, enrich: bool) -> tuple[str, bool]:
    raw = path.read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    text = raw.decode("utf-8-sig", errors="replace")
    item = {
        "source": "research", "source_id": digest, "source_key": f"research:sha256:{digest}",
        "source_url": path.resolve().as_uri(), "title": path.stem, "text": text,
        "urls": [], "captured_at": utc_now(), "original_path": str(path.resolve()),
    }
    return store.upsert(item, manual_category=category, enrich=enrich)


def render_results(rows: Iterable[dict[str, Any]], fmt: str) -> None:
    rows = list(rows)
    if fmt == "json":
        print(json.dumps(rows, ensure_ascii=False, indent=2))
        return
    for row in rows:
        print(f"- `{row.get('source_key')}` [{row.get('title') or row.get('text', '')[:80]}]({row.get('source_url') or row.get('note_path', '')}) · {row.get('category', 'misc')}")


def read_twitter_cookie_input(cookie_file: Path | None) -> str:
    if cookie_file:
        return cookie_file.read_text(encoding="utf-8-sig")
    auth_token = getpass.getpass("x.com auth_token (입력 숨김): ").strip()
    ct0 = getpass.getpass("x.com ct0 (입력 숨김): ").strip()
    return json.dumps({"auth_token": auth_token, "ct0": ct0})


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="aibrain", description="aibrain local knowledge intake")
    parser.add_argument("--root", type=Path, default=None, help=argparse.SUPPRESS)
    sub = parser.add_subparsers(dest="command")
    sync = sub.add_parser("sync", help="X 좋아요 동기화 (기본: twitter-cli, 공식 API는 명시 선택)")
    sync.add_argument("--backend", choices=["cli", "api"], default=None)
    sync.add_argument("--full", action="store_true", help="CLI는 200건, API는 전체 pagination")
    sync.add_argument("--force", action="store_true", help="CLI 12시간 쿨다운 무시")
    sync.add_argument("--max-items", type=int, help="CLI 수집 건수(최대 200)")
    sync.add_argument("--max-pages", type=int, help="공식 API 전용 페이지 제한")
    sync.add_argument("--no-enrich", action="store_true")
    cli_auth = sub.add_parser("auth-x-cli", help="twitter-cli 쿠키 연결(DPAPI 암호화)")
    cli_auth.add_argument("--screen-name", required=True, help="좋아요를 수집할 본인 X 사용자명")
    cli_auth.add_argument("--cookie-file", type=Path, help="Cookie-Editor JSON 또는 Cookie header 파일")
    auth = sub.add_parser("auth-x", help="공식 유료 X API OAuth 2.0 PKCE 연결")
    auth.add_argument("--client-id", required=True)
    auth.add_argument("--redirect-uri", default=DEFAULT_REDIRECT_URI)
    auth.add_argument("--no-browser", action="store_true")
    archive = sub.add_parser("import-x-archive", help="X archive ZIP/like.js 가져오기")
    archive.add_argument("path", type=Path)
    archive.add_argument("--category", default="")
    archive.add_argument("--no-enrich", action="store_true")
    ingest = sub.add_parser("ingest", help="조사 Markdown/텍스트 파일 가져오기")
    ingest.add_argument("path", type=Path)
    ingest.add_argument("--category", default="")
    ingest.add_argument("--no-enrich", action="store_true")
    search = sub.add_parser("search", help="로컬 지식 검색")
    search.add_argument("query")
    search.add_argument("--limit", type=int, default=20)
    search.add_argument("--format", choices=["md", "json"], default="md")
    get = sub.add_parser("get", help="source_key로 항목 읽기")
    get.add_argument("source_key")
    get.add_argument("--format", choices=["md", "json"], default="md")
    sub.add_parser("rebuild", help="Markdown에서 로컬 색인 재생성")
    sub.add_parser("doctor", help="수집기 상태 진단")
    sub.add_parser("path", help="aibrain 경로 출력")
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    root = (args.root or Path(os.environ.get("AIBRAIN_HOME") or Path(__file__).resolve().parents[2])).resolve()
    if args.command == "path":
        print(root)
        return 0
    store = BrainStore(root)
    try:
        command = args.command or "sync"
        if command == "auth-x-cli":
            authenticate_x_cli(store, args.screen_name, read_twitter_cookie_input(args.cookie_file))
        elif command == "auth-x":
            auth_x(store, args.client_id, args.redirect_uri, args.no_browser)
        elif command == "sync":
            try:
                stats = sync_selected_backend(
                    store,
                    args.backend or "",
                    args.full,
                    args.max_pages,
                    args.max_items,
                    not args.no_enrich,
                    args.force,
                )
                print("X 좋아요 동기화:", json.dumps(stats, ensure_ascii=False))
            except RuntimeError as exc:
                if "미설정" in str(exc) or "사용자 ID 없음" in str(exc) or "사용자명 없음" in str(exc):
                    print(f"SKIP: {exc}")
                    return 0
                raise
        elif command == "import-x-archive":
            created = updated = 0
            for item in parse_archive(args.path):
                _, is_created = store.upsert(item, manual_category=args.category, enrich=not args.no_enrich)
                created += int(is_created)
                updated += int(not is_created)
            print(f"X archive 가져오기: 신규 {created}, 갱신 {updated}")
        elif command == "ingest":
            key, created = import_research(store, args.path, args.category, not args.no_enrich)
            print(f"{'신규' if created else '갱신'}: {key}")
        elif command == "search":
            render_results(store.search(args.query, args.limit), args.format)
        elif command == "get":
            item = store.get(args.source_key)
            if not item:
                print("항목 없음", file=sys.stderr)
                return 1
            if args.format == "json":
                print(json.dumps(item, ensure_ascii=False, indent=2))
            else:
                print((root / item["note_path"]).read_text(encoding="utf-8"))
        elif command == "rebuild":
            with store.db:
                store.db.execute("DELETE FROM source_refs")
                store.db.execute("DELETE FROM items")
                if store.fts:
                    store.db.execute("DELETE FROM items_fts")
            print(f"색인 재구축: {store.reconcile()}개")
        elif command == "doctor":
            config = store.config()
            secret = store.secret_store.load()
            cli_secret = secret.get("x_cli") or {}
            report = {
                "root": str(root), "vault": (root / ".obsidian").exists(), "items": store.db.execute("SELECT COUNT(*) FROM items").fetchone()[0],
                # The default execution path is intentionally fixed to CLI.
                # Keep the stored value visible only as migration diagnostics so
                # a stale pre-CLI config cannot imply that paid API is active.
                "x_backend": "cli",
                "x_configured_backend": config.get("x_backend") or "",
                "x_cli_installed": bool(shutil.which("twitter")),
                "x_cli_auth": bool(cli_secret.get("auth_token") and cli_secret.get("ct0")),
                "x_cli_user": config.get("x_cli_screen_name") or "",
                "x_cli_last_sync_at": config.get("x_cli_last_sync_at") or "",
                "x_oauth": bool((secret.get("x") or {}).get("access_token")),
                "x_user": config.get("x_username") or "",
                "x_api_user": config.get("x_username") or "",
                "ollama": bool(shutil.which("ollama")), "database": str(store.db_path),
            }
            print(json.dumps(report, ensure_ascii=False, indent=2))
        else:
            parser.error(f"unknown command: {command}")
        return 0
    finally:
        store.close()


if __name__ == "__main__":
    raise SystemExit(main())
