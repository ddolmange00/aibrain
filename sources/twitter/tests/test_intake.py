import json
import shutil
import subprocess
import tempfile
import unittest
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from unittest.mock import patch

import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from intake import (  # noqa: E402
    BrainStore,
    SecretStore,
    access_token,
    authenticate_x_cli,
    import_research,
    parse_archive,
    parse_twitter_cookies,
    run_twitter_cli,
    sync_selected_backend,
    sync_x,
    sync_x_cli,
    twitter_cli_tweet_to_item,
    x_post_to_item,
)


TAXONOMY = {
    "version": 2,
    "new_category_threshold": 3,
    "ollama_model": "missing",
    "categories": [
        {"key": "ai/coding", "label": "AI 코딩", "target_domain": "domains/ai/coding", "priority": 1, "keywords": ["codex"]},
        {"key": "misc", "label": "기타·미분류", "target_domain": "", "priority": 99, "keywords": []},
    ],
}


class IntakeTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name) / "repo"
        (self.root / "sources" / "twitter").mkdir(parents=True)
        (self.root / "sources" / "twitter" / "taxonomy.json").write_text(json.dumps(TAXONOMY), encoding="utf-8")
        self.store = BrainStore(self.root, Path(self.temp.name) / "state")

    def tearDown(self):
        self.store.close()
        self.temp.cleanup()

    def item(self, source_id="1", text="Codex workflow"):
        return {"source": "x", "source_id": source_id, "source_key": f"x:post:{source_id}", "text": text, "source_url": f"https://x.com/u/status/{source_id}"}

    def test_same_source_id_is_idempotent(self):
        key1, created1 = self.store.upsert(self.item(), enrich=False)
        key2, created2 = self.store.upsert(self.item(), enrich=False)
        self.assertEqual(key1, key2)
        self.assertTrue(created1)
        self.assertFalse(created2)
        self.assertEqual(1, self.store.db.execute("SELECT COUNT(*) FROM items").fetchone()[0])

    def test_resync_keeps_human_status_edited_in_note(self):
        key, _ = self.store.upsert(self.item("1"), enrich=False)
        # 두 번째 재수집이 색인 metadata_json 에 status="inbox" 를 굳힌다(실사고 재현 조건).
        self.store.upsert(self.item("1"), enrich=False)
        note = self.root / self.store.db.execute("SELECT note_path FROM items WHERE source_key=?", (key,)).fetchone()[0]
        text = note.read_text(encoding="utf-8").replace('status: "inbox"', "status: promoted", 1)
        note.write_text(text, encoding="utf-8")
        self.store.upsert(self.item("1"), enrich=False)
        self.assertIn("status: \"promoted\"", note.read_text(encoding="utf-8"))
        meta = json.loads(self.store.db.execute("SELECT metadata_json FROM items WHERE source_key=?", (key,)).fetchone()[0])
        self.assertEqual("promoted", meta["status"])

    def test_exact_content_duplicate_merges_provenance(self):
        key1, _ = self.store.upsert(self.item("1"), enrich=False)
        key2, created = self.store.upsert(self.item("2"), enrich=False)
        self.assertEqual(key1, key2)
        self.assertFalse(created)
        self.assertEqual(2, self.store.db.execute("SELECT COUNT(*) FROM source_refs").fetchone()[0])
        primary = self.store.get(key1)
        self.assertEqual("1", primary["source_id"])

    def test_keyword_classification_and_frontmatter(self):
        key, _ = self.store.upsert(self.item(), enrich=False)
        row = self.store.db.execute("SELECT category,note_path FROM items WHERE source_key=?", (key,)).fetchone()
        self.assertEqual("ai/coding", row["category"])
        note = (self.root / row["note_path"]).read_text(encoding="utf-8")
        self.assertIn('category: "ai/coding"', note)
        self.assertIn('source_id: "1"', note)

    def test_reconcile_rebuilds_index_from_markdown(self):
        self.store.upsert(self.item(), enrich=False)
        self.store.db.execute("DELETE FROM source_refs")
        self.store.db.execute("DELETE FROM items")
        self.store.db.commit()
        self.assertEqual(1, self.store.reconcile())
        self.assertEqual(1, self.store.db.execute("SELECT COUNT(*) FROM items").fetchone()[0])

    def test_reconcile_clears_stale_index_when_items_directory_is_missing(self):
        self.store.upsert(self.item(), enrich=False)
        shutil.rmtree(self.root / "sources" / "inbox" / "items")
        self.assertEqual(0, self.store.reconcile())
        self.assertEqual(0, self.store.db.execute("SELECT COUNT(*) FROM items").fetchone()[0])
        self.assertEqual(0, self.store.db.execute("SELECT COUNT(*) FROM source_refs").fetchone()[0])

    def test_x_archive_import(self):
        archive_path = Path(self.temp.name) / "x.zip"
        payload = 'window.YTD.like.part0 = [{"like":{"tweetId":"99","fullText":"Codex archive","expandedUrl":"https://x.com/u/status/99"}}];'
        with zipfile.ZipFile(archive_path, "w") as archive:
            archive.writestr("data/like.js", payload)
        rows = parse_archive(archive_path)
        self.assertEqual("99", rows[0]["source_id"])
        self.store.upsert(rows[0], enrich=False)
        self.assertTrue(self.store.known("x", "99"))

    def test_research_file_deduplicates_by_hash(self):
        path1 = Path(self.temp.name) / "one.md"
        path2 = Path(self.temp.name) / "two.md"
        path1.write_text("Codex research", encoding="utf-8")
        path2.write_text("Codex research", encoding="utf-8")
        key1, created1 = import_research(self.store, path1, "", False)
        key2, created2 = import_research(self.store, path2, "", False)
        self.assertEqual(key1, key2)
        self.assertTrue(created1)
        self.assertFalse(created2)

    def test_new_category_needs_repeated_high_confidence_evidence(self):
        self.store._ollama_classify = lambda text, cats: ("health", "건강", 0.9, True)
        categories = []
        for number in range(3):
            key, _ = self.store.upsert(self.item(str(number + 10), f"unmatched topic {number}"), enrich=True)
            categories.append(self.store.get(key)["category"])
        self.assertEqual(["misc", "misc", "health"], categories)

    def test_rerun_does_not_promote_category_from_one_item(self):
        self.store._ollama_classify = lambda text, cats: ("health", "건강", 0.9, True)
        item = self.item("42", "unmatched single topic")
        for _ in range(3):
            key, _ = self.store.upsert(item, enrich=True)
        self.assertEqual("misc", self.store.get(key)["category"])
        evidence = self.store.db.execute("SELECT evidence_count FROM categories WHERE category='health'").fetchone()[0]
        self.assertEqual(1, evidence)

    def test_empty_archive_rows_do_not_hash_merge(self):
        key1, created1 = self.store.upsert(self.item("100", ""), enrich=False)
        key2, created2 = self.store.upsert(self.item("101", ""), enrich=False)
        self.assertNotEqual(key1, key2)
        self.assertTrue(created1 and created2)

    def test_research_markdown_keeps_line_breaks(self):
        path = Path(self.temp.name) / "formatted.md"
        path.write_text("# Heading\n\n- one\n- two", encoding="utf-8")
        key, _ = import_research(self.store, path, "", False)
        self.assertIn("# Heading\n\n- one\n- two", self.store.get(key)["text"])

    def test_edited_x_post_uses_first_edit_id_as_stable_identity(self):
        post = {
            "id": "new", "text": "Codex", "author_id": "u1",
            "edit_history_post_ids": ["original", "new"],
        }
        item = x_post_to_item(post, {"u1": {"username": "tester"}})
        self.assertEqual("original", item["source_id"])
        self.assertEqual("new", item["current_source_id"])
        self.assertEqual("x:post:original", item["source_key"])

    def test_secret_store_round_trip(self):
        secrets_path = Path(self.temp.name) / "secret.bin"
        secret_store = SecretStore(secrets_path)
        secret_store.save({"token": "not-logged"})
        self.assertEqual({"token": "not-logged"}, secret_store.load())

    def test_refresh_without_access_token_preserves_existing_secret(self):
        self.store.save_config({"x_client_id": "client"})
        original = {"x": {"access_token": "old", "refresh_token": "keep", "expires_at": 0}, "other": "preserved"}
        self.store.secret_store.save(original)
        with patch("intake.token_request", return_value={"expires_in": 7200}):
            with self.assertRaisesRegex(RuntimeError, "access token"):
                access_token(self.store)
        self.assertEqual(original, self.store.secret_store.load())

    def test_sync_x_follows_pagination_token(self):
        self.store.save_config({"x_user_id": "user", "x_max_pages": 2})
        pages = [
            {"data": [{"id": "1", "text": "first"}], "meta": {"next_token": "next"}},
            {"data": [{"id": "2", "text": "second"}], "meta": {}},
        ]
        requests = []

        def fake_api_request(url, token, params):
            requests.append(dict(params))
            return pages[len(requests) - 1]

        with patch("intake.access_token", return_value="token"), patch("intake.api_request", side_effect=fake_api_request):
            stats = sync_x(self.store, full=False, max_pages=None, enrich=False)

        self.assertEqual({"pages": 2, "fetched": 2, "created": 2, "updated": 0}, stats)
        self.assertNotIn("pagination_token", requests[0])
        self.assertEqual("next", requests[1]["pagination_token"])

    def test_parse_twitter_cookie_editor_export(self):
        raw = json.dumps([
            {"domain": ".x.com", "name": "auth_token", "value": "auth-value"},
            {"domain": ".x.com", "name": "ct0", "value": "csrf-value"},
            {"domain": ".example.com", "name": "auth_token", "value": "wrong-domain"},
        ])
        self.assertEqual(
            {"auth_token": "auth-value", "ct0": "csrf-value"},
            parse_twitter_cookies(raw),
        )

    def test_parse_twitter_cookie_header_requires_both_values(self):
        with self.assertRaisesRegex(ValueError, "auth_token.*ct0"):
            parse_twitter_cookies("auth_token=only-one")

    def test_authenticate_x_cli_preserves_api_secret_and_records_verified_user(self):
        self.store.secret_store.save({"x": {"access_token": "paid-api-token"}, "other": "keep"})
        payload = {"ok": True, "data": {"user": {"id": "u1", "username": "tester"}}}
        with patch("intake.run_twitter_cli", return_value=payload):
            authenticate_x_cli(self.store, "tester", "auth_token=a; ct0=b")

        secret = self.store.secret_store.load()
        self.assertEqual("paid-api-token", secret["x"]["access_token"])
        self.assertEqual({"auth_token": "a", "ct0": "b"}, secret["x_cli"])
        self.assertEqual("keep", secret["other"])
        self.assertEqual("cli", self.store.config()["x_backend"])
        self.assertEqual("tester", self.store.config()["x_cli_screen_name"])

    def test_authenticate_x_cli_rejects_wrong_account_without_saving(self):
        original = {"other": "keep"}
        self.store.secret_store.save(original)
        payload = {"ok": True, "data": {"user": {"id": "u2", "username": "other"}}}
        with patch("intake.run_twitter_cli", return_value=payload):
            with self.assertRaisesRegex(RuntimeError, "계정 불일치"):
                authenticate_x_cli(self.store, "tester", "auth_token=a; ct0=b")
        self.assertEqual(original, self.store.secret_store.load())

    def test_twitter_cli_tweet_mapping(self):
        row = {
            "id": "123",
            "text": "short",
            "articleTitle": "Long post",
            "articleText": "full article",
            "createdAtISO": "2026-08-13T00:00:00Z",
            "author": {"id": "u1", "screenName": "tester"},
            "urls": ["https://example.com/a"],
            "media": [{"type": "photo", "url": "https://img.example/a.jpg"}],
        }
        item = twitter_cli_tweet_to_item(row)
        self.assertEqual("x:post:123", item["source_key"])
        self.assertEqual("https://x.com/tester/status/123", item["source_url"])
        self.assertEqual("full article", item["text"])
        self.assertEqual(["https://img.example/a.jpg"], item["media"])
        self.assertEqual("twitter-cli", item["collector_backend"])

    def test_sync_x_cli_upserts_json_and_records_success_time(self):
        self.store.save_config({"x_backend": "cli", "x_cli_screen_name": "tester", "x_cli_cooldown_hours": 12})
        self.store.secret_store.save({"x_cli": {"auth_token": "a", "ct0": "b"}})
        payload = {"ok": True, "data": [
            {"id": "1", "text": "Codex one", "author": {"id": "u1", "screenName": "tester"}},
            {"id": "2", "text": "Codex two", "author": {"id": "u1", "screenName": "tester"}},
        ]}
        with patch("intake.run_twitter_cli", return_value=payload) as runner:
            stats = sync_x_cli(self.store, max_items=100, enrich=False, force=True)
        self.assertEqual({"backend": "cli", "fetched": 2, "created": 2, "updated": 0, "skipped": 0}, stats)
        runner.assert_called_once_with({"auth_token": "a", "ct0": "b"}, ["likes", "tester", "--json", "-n", "100"])
        self.assertTrue(self.store.config()["x_cli_last_sync_at"])

    def test_sync_x_cli_respects_cooldown_without_running_cli(self):
        self.store.save_config({
            "x_cli_screen_name": "tester",
            "x_cli_last_sync_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
            "x_cli_cooldown_hours": 12,
        })
        self.store.secret_store.save({"x_cli": {"auth_token": "a", "ct0": "b"}})
        with patch("intake.run_twitter_cli") as runner:
            stats = sync_x_cli(self.store, max_items=100, enrich=False, force=False)
        self.assertEqual(1, stats["skipped"])
        runner.assert_not_called()

    def test_cli_failure_never_falls_back_to_paid_api(self):
        with patch("intake.sync_x_cli", side_effect=RuntimeError("cli failed")) as cli_sync, patch("intake.sync_x") as api_sync:
            with self.assertRaisesRegex(RuntimeError, "cli failed"):
                sync_selected_backend(self.store, "cli", False, None, 100, False, True)
        cli_sync.assert_called_once()
        api_sync.assert_not_called()

    def test_default_backend_is_cli_even_when_config_is_empty(self):
        expected = {"backend": "cli", "fetched": 0, "created": 0, "updated": 0, "skipped": 1}
        with patch("intake.sync_x_cli", return_value=expected) as cli_sync, patch("intake.sync_x") as api_sync:
            result = sync_selected_backend(self.store, "", False, None, 100, False, False)
        self.assertEqual(expected, result)
        cli_sync.assert_called_once_with(self.store, 100, False, False)
        api_sync.assert_not_called()

    def test_default_backend_ignores_stale_api_config(self):
        self.store.save_config({"x_backend": "api"})
        expected = {"backend": "cli", "fetched": 0, "created": 0, "updated": 0, "skipped": 1}
        with patch("intake.sync_x_cli", return_value=expected) as cli_sync, patch("intake.sync_x") as api_sync:
            result = sync_selected_backend(self.store, "", False, None, 100, False, False)
        self.assertEqual(expected, result)
        cli_sync.assert_called_once_with(self.store, 100, False, False)
        api_sync.assert_not_called()

    def test_run_twitter_cli_redacts_cookie_values_from_failure(self):
        completed = subprocess.CompletedProcess(["twitter"], 1, stdout="", stderr="auth-secret csrf-secret")
        with patch("intake.shutil.which", return_value="twitter.exe"), patch("intake.subprocess.run", return_value=completed):
            with self.assertRaises(RuntimeError) as raised:
                run_twitter_cli({"auth_token": "auth-secret", "ct0": "csrf-secret"}, ["whoami", "--json"])
        self.assertNotIn("auth-secret", str(raised.exception))
        self.assertNotIn("csrf-secret", str(raised.exception))

    def test_run_twitter_cli_never_passes_cookies_as_arguments(self):
        completed = subprocess.CompletedProcess(
            ["twitter"], 0, stdout=json.dumps({"ok": True, "data": {"user": {"username": "tester"}}}), stderr=""
        )
        with patch("intake.shutil.which", return_value="twitter.exe"), patch("intake.subprocess.run", return_value=completed) as runner:
            run_twitter_cli({"auth_token": "auth-secret", "ct0": "csrf-secret"}, ["whoami", "--json"])
        call = runner.call_args
        self.assertNotIn("auth-secret", call.args[0])
        self.assertNotIn("csrf-secret", call.args[0])
        self.assertEqual("auth-secret", call.kwargs["env"]["TWITTER_AUTH_TOKEN"])
        self.assertEqual("csrf-secret", call.kwargs["env"]["TWITTER_CT0"])

    def test_run_twitter_cli_blocks_browser_cookie_extraction_module(self):
        completed = subprocess.CompletedProcess(
            ["twitter"], 0, stdout=json.dumps({"ok": True, "data": {"user": {"username": "tester"}}}), stderr=""
        )

        def fake_run(*args, **kwargs):
            guard_dir = Path(kwargs["env"]["PYTHONPATH"].split(";")[0])
            guard_module = guard_dir / "browser_cookie3.py"
            self.assertTrue(guard_module.exists())
            self.assertIn("disables browser cookie extraction", guard_module.read_text(encoding="utf-8"))
            return completed

        with patch("intake.shutil.which", return_value="twitter.exe"), patch("intake.subprocess.run", side_effect=fake_run):
            run_twitter_cli({"auth_token": "auth-secret", "ct0": "csrf-secret"}, ["whoami", "--json"])


if __name__ == "__main__":
    unittest.main()
