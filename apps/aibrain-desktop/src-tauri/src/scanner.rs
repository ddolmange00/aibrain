use crate::models::{Chunk, DocumentSummary, FolderSummary, InboxItem, ScanIssue};
use anyhow::{anyhow, Context, Result};
use chrono::{DateTime, Local, Utc};
use regex::Regex;
use sha2::{Digest, Sha256};
use std::{
    collections::{BTreeMap, BTreeSet},
    env, fs,
    path::{Path, PathBuf},
    time::SystemTime,
};
use walkdir::{DirEntry, WalkDir};

pub const SCANNER_REVISION: &str = "aibrain-scanner/v3";

#[derive(Debug, Clone)]
pub struct ScanReport {
    pub documents: Vec<DocumentSummary>,
    pub chunks: Vec<Chunk>,
    pub issues: Vec<ScanIssue>,
    pub corpus_fingerprint: String,
}

impl ScanReport {
    pub fn has_blocking_issues(&self) -> bool {
        self.issues
            .iter()
            .any(|issue| matches!(issue.stage.as_str(), "walk" | "read"))
    }
}

pub fn repo_root() -> Result<PathBuf> {
    if let Ok(value) = env::var("AIBRAIN_HOME") {
        let path = PathBuf::from(value);
        if is_root(&path) {
            return path
                .canonicalize()
                .context("AIBRAIN_HOME 경로를 열 수 없습니다");
        }
    }

    let mut starts = Vec::new();
    if let Ok(path) = env::current_dir() {
        starts.push(path);
    }
    if let Ok(path) = env::current_exe() {
        if let Some(parent) = path.parent() {
            starts.push(parent.to_path_buf());
        }
    }
    for start in starts {
        for candidate in start.ancestors() {
            if is_root(candidate) {
                return Ok(candidate.to_path_buf());
            }
        }
    }
    Err(anyhow!(
        "aibrain 루트를 찾지 못했습니다. AIBRAIN_HOME을 설정하십시오."
    ))
}

fn is_root(path: &Path) -> bool {
    path.join("README.md").is_file() && path.join("domains").is_dir() && path.join("main").is_dir()
}

fn include(entry: &DirEntry, root: &Path) -> bool {
    let relative = entry.path().strip_prefix(root).unwrap_or(entry.path());
    let text = relative.to_string_lossy().replace('\\', "/");
    !text.starts_with(".git/")
        && !text
            .split('/')
            .any(|part| part.starts_with('.') && !part.is_empty())
        && !text.starts_with("apps/aibrain-desktop/")
        && !text.starts_with("main/skills/_vendor/")
        && !text.contains("/node_modules/")
        && !text.contains("/__pycache__/")
}

pub fn scan_report(root: &Path) -> Result<ScanReport> {
    let heading_re = Regex::new(r"(?m)^(#{1,6})\s+(.+?)\s*$")?;
    let frontmatter_re = Regex::new(r"(?s)\A---\r?\n(.*?)\r?\n---[ \t]*\r?\n")?;
    let mut docs = Vec::new();
    let mut chunks = Vec::new();
    let mut issues = Vec::new();
    let mut fingerprint_records = Vec::new();

    for entry in WalkDir::new(root)
        .into_iter()
        .filter_entry(|entry| include(entry, root))
    {
        let entry = match entry {
            Ok(value) => value,
            Err(error) => {
                let path = error
                    .path()
                    .and_then(|path| path.strip_prefix(root).ok())
                    .unwrap_or_else(|| error.path().unwrap_or(root))
                    .to_string_lossy()
                    .replace('\\', "/");
                issues.push(ScanIssue {
                    path,
                    stage: "walk".into(),
                    message: error.to_string(),
                });
                continue;
            }
        };
        if !entry.file_type().is_file()
            || entry.path().extension().and_then(|x| x.to_str()) != Some("md")
        {
            continue;
        }
        let relative = entry
            .path()
            .strip_prefix(root)
            .unwrap()
            .to_string_lossy()
            .replace('\\', "/");
        let bytes = match fs::read(entry.path()) {
            Ok(value) => value,
            Err(error) => {
                issues.push(ScanIssue {
                    path: relative.clone(),
                    stage: "read".into(),
                    message: error.to_string(),
                });
                fingerprint_records.push(format!("{relative}\0read-error"));
                continue;
            }
        };
        let source_revision = format!("{:x}", Sha256::digest(&bytes));
        let content = match String::from_utf8(bytes) {
            Ok(value) => value,
            Err(error) => {
                issues.push(ScanIssue {
                    path: relative.clone(),
                    stage: "decode".into(),
                    message: error.to_string(),
                });
                fingerprint_records.push(format!("{relative}\0{source_revision}\0decode-error"));
                continue;
            }
        };
        let parse_content = content.strip_prefix('\u{feff}').unwrap_or(&content);
        let frontmatter_started =
            parse_content.starts_with("---\n") || parse_content.starts_with("---\r\n");
        let captures = frontmatter_re.captures(parse_content);
        let malformed_frontmatter = frontmatter_started && captures.is_none();
        if malformed_frontmatter {
            issues.push(ScanIssue {
                path: relative.clone(),
                stage: "frontmatter".into(),
                message: "frontmatter 시작 표시는 있지만 닫힘 표시는 없습니다".into(),
            });
        }
        let frontmatter = captures
            .as_ref()
            .and_then(|captures| captures.get(1))
            .map(|value| value.as_str())
            .unwrap_or("");
        let clean = frontmatter_re.replace(parse_content, "").to_string();
        let title = heading_re
            .captures(&clean)
            .and_then(|c| c.get(2))
            .map(|m| m.as_str().trim().to_string())
            .unwrap_or_else(|| {
                entry
                    .path()
                    .file_stem()
                    .unwrap_or_default()
                    .to_string_lossy()
                    .to_string()
            });
        let modified = entry
            .metadata()
            .ok()
            .and_then(|m| m.modified().ok())
            .unwrap_or(SystemTime::UNIX_EPOCH);
        let modified_at = DateTime::<Utc>::from(modified)
            .with_timezone(&Local)
            .to_rfc3339();
        let (domain, kind) = classify_path(&relative);
        let (trust_class, lifecycle_status, rag_eligible, trust_issue) =
            classify_trust(&relative, frontmatter, malformed_frontmatter);
        if let Some(message) = trust_issue {
            issues.push(ScanIssue {
                path: relative.clone(),
                stage: "frontmatter".into(),
                message,
            });
        }
        fingerprint_records.push(format!(
            "{relative}\0{source_revision}\0{trust_class}\0{lifecycle_status}\0{rag_eligible}"
        ));
        docs.push(DocumentSummary {
            path: relative.clone(),
            title: title.clone(),
            domain: domain.clone(),
            kind: kind.clone(),
            modified_at: modified_at.clone(),
            trust_class: trust_class.clone(),
            lifecycle_status: lifecycle_status.clone(),
            rag_eligible,
        });

        let headings: Vec<_> = heading_re.find_iter(&clean).collect();
        if headings.is_empty() {
            let base = Chunk {
                path: relative.clone(),
                title: title.clone(),
                heading: title.clone(),
                content: String::new(),
                domain: domain.clone(),
                kind: kind.clone(),
                modified_at: modified_at.clone(),
                trust_class: trust_class.clone(),
                lifecycle_status: lifecycle_status.clone(),
                rag_eligible,
                source_revision: source_revision.clone(),
            };
            add_windows(&mut chunks, &base, &clean);
        } else {
            for (index, heading_match) in headings.iter().enumerate() {
                let start = heading_match.end();
                let end = headings
                    .get(index + 1)
                    .map(|m| m.start())
                    .unwrap_or(clean.len());
                let heading = heading_match.as_str().trim_start_matches('#').trim();
                let base = Chunk {
                    path: relative.clone(),
                    title: title.clone(),
                    heading: heading.to_string(),
                    content: String::new(),
                    domain: domain.clone(),
                    kind: kind.clone(),
                    modified_at: modified_at.clone(),
                    trust_class: trust_class.clone(),
                    lifecycle_status: lifecycle_status.clone(),
                    rag_eligible,
                    source_revision: source_revision.clone(),
                };
                add_windows(&mut chunks, &base, &clean[start..end]);
            }
        }
    }
    docs.sort_by(|a, b| b.modified_at.cmp(&a.modified_at));
    chunks.sort_by(|left, right| {
        left.path
            .cmp(&right.path)
            .then_with(|| left.heading.cmp(&right.heading))
            .then_with(|| left.content.cmp(&right.content))
    });
    issues.sort_by(|left, right| {
        left.path
            .cmp(&right.path)
            .then_with(|| left.stage.cmp(&right.stage))
            .then_with(|| left.message.cmp(&right.message))
    });
    fingerprint_records.sort();
    let corpus_fingerprint = format!(
        "{:x}",
        Sha256::digest(
            format!("{SCANNER_REVISION}\n{}", fingerprint_records.join("\n")).as_bytes()
        )
    );
    Ok(ScanReport {
        documents: docs,
        chunks,
        issues,
        corpus_fingerprint,
    })
}

pub fn scan(root: &Path) -> Result<(Vec<DocumentSummary>, Vec<Chunk>)> {
    let report = scan_report(root)?;
    Ok((report.documents, report.chunks))
}

pub fn folder_map(documents: &[DocumentSummary]) -> Vec<FolderSummary> {
    let mut direct: BTreeMap<String, Vec<DocumentSummary>> = BTreeMap::new();
    let mut folders = BTreeSet::from([String::new()]);

    for document in documents {
        let folder = document
            .path
            .rsplit_once('/')
            .map(|(value, _)| value)
            .unwrap_or("");
        direct
            .entry(folder.to_string())
            .or_default()
            .push(document.clone());
        let mut current = String::new();
        for part in folder.split('/').filter(|part| !part.is_empty()) {
            current = if current.is_empty() {
                part.to_string()
            } else {
                format!("{current}/{part}")
            };
            folders.insert(current.clone());
        }
    }

    folders
        .iter()
        .map(|path| {
            let prefix = if path.is_empty() {
                String::new()
            } else {
                format!("{path}/")
            };
            let total_document_count = documents
                .iter()
                .filter(|document| path.is_empty() || document.path.starts_with(&prefix))
                .count();
            let parent_path = if path.is_empty() {
                None
            } else {
                Some(
                    path.rsplit_once('/')
                        .map(|(parent, _)| parent)
                        .unwrap_or("")
                        .to_string(),
                )
            };
            let child_folder_count = folders
                .iter()
                .filter(|candidate| {
                    if *candidate == path {
                        return false;
                    }
                    let candidate_parent = candidate
                        .rsplit_once('/')
                        .map(|(parent, _)| parent)
                        .unwrap_or("");
                    candidate_parent == path
                })
                .count();
            FolderSummary {
                path: path.clone(),
                name: if path.is_empty() {
                    "aibrain".to_string()
                } else {
                    path.rsplit('/').next().unwrap_or(path).to_string()
                },
                parent_path,
                direct_documents: direct.get(path).cloned().unwrap_or_default(),
                total_document_count,
                child_folder_count,
            }
        })
        .collect()
}

fn add_windows(chunks: &mut Vec<Chunk>, base: &Chunk, text: &str) {
    let normalized = text.split_whitespace().collect::<Vec<_>>().join(" ");
    if normalized.len() < 24 {
        return;
    }
    let chars: Vec<char> = normalized.chars().collect();
    const WINDOW: usize = 1400;
    const OVERLAP: usize = 160;
    let mut start = 0usize;
    let mut index = 0usize;
    while start < chars.len() {
        let end = (start + WINDOW).min(chars.len());
        let part = &chars[start..end];
        chunks.push(Chunk {
            path: base.path.clone(),
            title: base.title.clone(),
            heading: if index == 0 {
                base.heading.clone()
            } else {
                format!("{} ({})", base.heading, index + 1)
            },
            content: part.iter().collect(),
            domain: base.domain.clone(),
            kind: base.kind.clone(),
            modified_at: base.modified_at.clone(),
            trust_class: base.trust_class.clone(),
            lifecycle_status: base.lifecycle_status.clone(),
            rag_eligible: base.rag_eligible,
            source_revision: base.source_revision.clone(),
        });
        if end == chars.len() {
            break;
        }
        start = end.saturating_sub(OVERLAP);
        index += 1;
    }
}

fn frontmatter_value(frontmatter: &str, key: &str) -> Option<String> {
    frontmatter.lines().find_map(|line| {
        let (candidate, rest) = line.split_once(':')?;
        if !candidate.trim().eq_ignore_ascii_case(key) {
            return None;
        }
        let raw = rest.trim();
        let value = if raw.len() >= 2
            && ((raw.starts_with('"') && raw.ends_with('"'))
                || (raw.starts_with('\'') && raw.ends_with('\'')))
        {
            raw[1..raw.len() - 1].trim()
        } else {
            raw
        };
        if value.is_empty() {
            None
        } else {
            Some(value.to_string())
        }
    })
}

fn lifecycle_token(value: &str) -> String {
    value
        .trim()
        .split(|character: char| character.is_whitespace() || character == '(')
        .next()
        .unwrap_or("")
        .to_ascii_lowercase()
}

#[derive(Default)]
struct TrustFrontmatter {
    status: Option<String>,
    trust: Option<String>,
}

fn sensitive_frontmatter_key(raw: &str) -> Result<Option<&'static str>, String> {
    let trimmed = raw.trim();
    let normalized = if trimmed.len() >= 2
        && ((trimmed.starts_with('"') && trimmed.ends_with('"'))
            || (trimmed.starts_with('\'') && trimmed.ends_with('\'')))
    {
        &trimmed[1..trimmed.len() - 1]
    } else {
        trimmed
    };
    let key = normalized.trim().to_ascii_lowercase();
    match key.as_str() {
        "status" | "lifecycle_status" => Ok(Some("status")),
        "trust" | "trust_class" => Ok(Some("trust")),
        _ => {
            let dequoted = trimmed
                .trim_start_matches(|character: char| {
                    character == '-' || character == '"' || character == '\''
                })
                .trim()
                .trim_end_matches(['"', '\''])
                .trim()
                .to_ascii_lowercase();
            if matches!(
                dequoted.as_str(),
                "status" | "lifecycle_status" | "trust" | "trust_class"
            ) {
                Err(format!("모호한 신뢰 메타데이터 키: {trimmed}"))
            } else {
                Ok(None)
            }
        }
    }
}

fn strict_frontmatter_scalar(raw: &str) -> Result<String, String> {
    let mut quote = None;
    let mut escaped = false;
    let mut comment_at = None;
    let mut previous = None;

    for (index, character) in raw.char_indices() {
        match quote {
            Some('"') => {
                if escaped {
                    escaped = false;
                } else if character == '\\' {
                    escaped = true;
                } else if character == '"' {
                    quote = None;
                }
            }
            Some('\'') => {
                if character == '\'' {
                    quote = None;
                }
            }
            _ => {
                if character == '"' || character == '\'' {
                    quote = Some(character);
                } else if character == '#'
                    && previous.is_none_or(|value: char| value.is_whitespace())
                {
                    comment_at = Some(index);
                    break;
                }
            }
        }
        previous = Some(character);
    }
    if quote.is_some() || escaped {
        return Err("닫히지 않은 따옴표가 있는 신뢰 메타데이터".into());
    }

    let scalar = raw[..comment_at.unwrap_or(raw.len())].trim();
    if scalar.is_empty() {
        return Err("빈 신뢰 메타데이터 값".into());
    }
    if scalar.starts_with(['|', '>', '[', '{', '&', '*', '!', '?']) {
        return Err(format!("단일 스칼라가 아닌 신뢰 메타데이터 값: {scalar}"));
    }
    let value = if scalar.len() >= 2
        && ((scalar.starts_with('"') && scalar.ends_with('"'))
            || (scalar.starts_with('\'') && scalar.ends_with('\'')))
    {
        scalar[1..scalar.len() - 1].trim()
    } else {
        scalar
    };
    if value.is_empty() {
        Err("빈 신뢰 메타데이터 값".into())
    } else {
        Ok(value.to_string())
    }
}

fn parse_trust_frontmatter(frontmatter: &str) -> Result<TrustFrontmatter, String> {
    let mut parsed = TrustFrontmatter::default();
    for (line_index, line) in frontmatter.lines().enumerate() {
        let trimmed = line.trim();
        if trimmed.is_empty() || trimmed.starts_with('#') {
            continue;
        }
        if trimmed.starts_with("<<:") {
            return Err(format!(
                "YAML 병합 키는 신뢰 메타데이터에서 허용되지 않습니다 ({}행)",
                line_index + 1
            ));
        }
        let Some((raw_key, raw_value)) = line.split_once(':') else {
            continue;
        };
        let Some(key) = sensitive_frontmatter_key(raw_key)? else {
            continue;
        };
        let value = strict_frontmatter_scalar(raw_value)
            .map_err(|message| format!("{message} ({}행)", line_index + 1))?;
        let target = if key == "status" {
            &mut parsed.status
        } else {
            &mut parsed.trust
        };
        if target.is_some() {
            return Err(format!(
                "중복되거나 충돌하는 {key} 메타데이터 ({}행)",
                line_index + 1
            ));
        }
        *target = Some(value);
    }
    Ok(parsed)
}

fn classify_trust(
    path: &str,
    frontmatter: &str,
    malformed_frontmatter: bool,
) -> (String, String, bool, Option<String>) {
    if malformed_frontmatter {
        return (
            "quarantined".into(),
            "malformed-frontmatter".into(),
            false,
            None,
        );
    }
    if path.starts_with("sources/inbox/") {
        return ("untrusted".into(), "inbox".into(), false, None);
    }
    let metadata = match parse_trust_frontmatter(frontmatter) {
        Ok(value) => value,
        Err(message) => {
            return (
                "quarantined".into(),
                "ambiguous-frontmatter".into(),
                false,
                Some(message),
            )
        }
    };
    let explicit_status = metadata.status.map(|value| lifecycle_token(&value));
    let explicit_trust = metadata.trust.map(|value| lifecycle_token(&value));
    let denied_statuses = [
        "draft",
        "inbox",
        "pending",
        "hold",
        "quarantine",
        "quarantined",
        "rejected",
        "stale",
        "archived",
        "graduated",
        "superseded",
        "retired",
        "unreviewed",
    ];
    let accepted_statuses = ["active", "verified", "approved", "reference", "promoted"];
    if explicit_status.as_deref().is_some_and(|value| {
        !accepted_statuses.contains(&value) && !denied_statuses.contains(&value)
    }) {
        return (
            "quarantined".into(),
            "unknown-status".into(),
            false,
            Some("알 수 없는 lifecycle status를 격리했습니다".into()),
        );
    }
    let known_trusts = [
        "draft",
        "internal",
        "untrusted",
        "quarantined",
        "rejected",
        "stale",
        "verified",
        "approved",
        "reference",
        "promoted",
        "signed-promoted",
    ];
    if explicit_trust
        .as_deref()
        .is_some_and(|value| !known_trusts.contains(&value))
    {
        return (
            "quarantined".into(),
            "unknown-trust".into(),
            false,
            Some("알 수 없는 trust class를 격리했습니다".into()),
        );
    }
    let trusted_main_path = path.starts_with("main/instructions/")
        || path.starts_with("main/agents/")
        || path.starts_with("main/skills/")
        || path.starts_with("main/teams/")
        || path == "main/README.md";
    let trusted_path = path.starts_with("domains/")
        || trusted_main_path
        || path.starts_with("guide/")
        || [
            "README.md",
            "AGENTS.md",
            "CLAUDE.md",
            "CODEX.md",
            "GEMINI.md",
        ]
        .contains(&path);
    let template_path = path
        .split('/')
        .any(|part| part.eq_ignore_ascii_case("_template") || part.starts_with("_TEMPLATE."));
    let default_trust = if template_path || path.starts_with("flow/") {
        "draft"
    } else if trusted_path {
        "verified"
    } else {
        "untrusted"
    };
    let explicit_downgrade = explicit_trust.as_deref().filter(|value| {
        [
            "draft",
            "internal",
            "untrusted",
            "quarantined",
            "rejected",
            "stale",
        ]
        .contains(value)
    });
    let mut trust = explicit_downgrade.unwrap_or(default_trust).to_string();
    let status = explicit_status.unwrap_or_else(|| match trust.as_str() {
        "approved" => "approved".into(),
        "signed-promoted" | "promoted" => "promoted".into(),
        "draft" => "draft".into(),
        "untrusted" => "unreviewed".into(),
        other => other.to_string(),
    });
    if trusted_path && !template_path && trust == "verified" && status == "reference" {
        trust = "reference".into();
    } else if trusted_path && !template_path && trust == "verified" && status == "approved" {
        trust = "approved".into();
    }
    let denied_status = denied_statuses.contains(&status.as_str());
    let denied_trust = [
        "draft",
        "internal",
        "untrusted",
        "quarantined",
        "rejected",
        "stale",
    ]
    .contains(&trust.as_str());
    let accepted_trust = ["verified", "approved", "reference"].contains(&trust.as_str());
    (
        trust,
        status,
        accepted_trust && !denied_status && !denied_trust,
        None,
    )
}

pub fn inbox_items(root: &Path) -> Result<Vec<InboxItem>> {
    let items_root = root.join("sources").join("inbox").join("items");
    if !items_root.is_dir() {
        return Ok(Vec::new());
    }
    let frontmatter_re = Regex::new(r"(?s)\A---\s*\n(.*?)\n---\s*\n")?;
    let heading_re = Regex::new(r"(?m)^#\s+(.+?)\s*$")?;
    let mut items = Vec::new();
    for entry in WalkDir::new(&items_root) {
        let entry = match entry {
            Ok(value) => value,
            Err(_) => continue,
        };
        if !entry.file_type().is_file()
            || entry.path().extension().and_then(|x| x.to_str()) != Some("md")
        {
            continue;
        }
        let content = match fs::read_to_string(entry.path()) {
            Ok(value) => value,
            Err(_) => continue,
        };
        let frontmatter = match frontmatter_re.captures(&content) {
            Some(captures) => captures.get(1).map(|m| m.as_str().to_string()),
            None => None,
        }
        .unwrap_or_default();
        let body = frontmatter_re.replace(&content, "").to_string();
        let title = heading_re
            .captures(&body)
            .and_then(|c| c.get(1))
            .map(|m| m.as_str().trim().to_string())
            .unwrap_or_else(|| {
                entry
                    .path()
                    .file_stem()
                    .unwrap_or_default()
                    .to_string_lossy()
                    .to_string()
            });
        let relative = entry
            .path()
            .strip_prefix(root)
            .unwrap_or(entry.path())
            .to_string_lossy()
            .replace('\\', "/");
        items.push(InboxItem {
            path: relative,
            title,
            source: frontmatter_value(&frontmatter, "source").unwrap_or_else(|| "unknown".into()),
            author: frontmatter_value(&frontmatter, "author").unwrap_or_default(),
            source_url: frontmatter_value(&frontmatter, "source_url").unwrap_or_default(),
            category: frontmatter_value(&frontmatter, "category")
                .unwrap_or_else(|| "미분류".into()),
            confidence: frontmatter_value(&frontmatter, "classification_confidence")
                .and_then(|value| value.parse::<f64>().ok()),
            captured_at: frontmatter_value(&frontmatter, "captured_at").unwrap_or_default(),
            status: frontmatter_value(&frontmatter, "status").unwrap_or_else(|| "inbox".into()),
        });
    }
    items.sort_by(|a, b| b.captured_at.cmp(&a.captured_at));
    Ok(items)
}

fn classify_path(path: &str) -> (String, String) {
    let parts: Vec<&str> = path.split('/').collect();
    match parts.first().copied().unwrap_or("") {
        "domains" => (
            parts.get(1).copied().unwrap_or("domains").to_string(),
            "지식".to_string(),
        ),
        "main" => (
            "system".to_string(),
            if path.contains("/skills/") {
                "스킬"
            } else {
                "시스템"
            }
            .to_string(),
        ),
        "sources" => (
            "sources".to_string(),
            if path.contains("/inbox/") {
                "수집함"
            } else {
                "자료"
            }
            .to_string(),
        ),
        "guide" => ("guide".to_string(), "가이드".to_string()),
        _ => ("root".to_string(), "문서".to_string()),
    }
}
