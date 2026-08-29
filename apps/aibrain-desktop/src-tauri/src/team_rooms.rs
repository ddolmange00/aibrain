use anyhow::{bail, Context, Result};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    collections::{HashMap, HashSet},
    fs::{self, File},
    io::{BufRead, BufReader, Read},
    path::{Component, Path, PathBuf},
    sync::{Arc, Mutex, OnceLock},
};
use unicode_normalization::UnicodeNormalization;

const TEAM_IDS: [&str; 8] = [
    "pm-strategy",
    "research",
    "coding",
    "independent-review",
    "market-data-validation",
    "uiux-production",
    "visual-validation",
    "operations-knowledge",
];
const MAX_ROLE_LINKS_BYTES: u64 = 256 * 1024;
const MAX_RESOURCE_LINE_BYTES: usize = 64 * 1024;
const MAX_RESOURCE_LINES: usize = 2_000;
const MAX_CATALOG_LINE_BYTES: usize = 1024 * 1024;
const MAX_CATALOG_FILES: usize = 32;
const MAX_CATALOG_MANIFEST_BYTES: u64 = 512 * 1024;
const MAX_CATALOG_FILE_BYTES: u64 = 32 * 1024 * 1024;
const MAX_CATALOG_TOTAL_BYTES: u64 = 128 * 1024 * 1024;
const MAX_CATALOG_ITEMS: usize = 20_000;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct RoleLinksFile {
    schema_version: String,
    teams: Vec<TeamRoleLinks>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct TeamRoleLinks {
    team_id: String,
    principles: Vec<String>,
    role_slots: Vec<TeamRoleSlot>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TeamRoleSlot {
    pub id: String,
    pub title: String,
    pub responsibility: String,
    pub assignment_status: String,
    pub provider_policy: String,
    pub instructions: Vec<String>,
    pub instruction_refs: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TeamResourceLink {
    pub id: String,
    pub team_ids: Vec<String>,
    pub kind: String,
    pub title: String,
    pub summary: String,
    pub status: String,
    pub canonical_ref: String,
    pub tags: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamRoomResponse {
    pub schema_version: String,
    pub team_id: String,
    pub source_path: String,
    pub principles: Vec<String>,
    pub role_slots: Vec<TeamRoleSlot>,
    pub resources: Vec<TeamResourceLink>,
    pub validation_issues: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamVisualReference {
    pub id: String,
    pub source: String,
    pub title: String,
    pub source_url: Option<String>,
    pub media_url: Option<String>,
    pub media_kind: String,
    pub categories: Vec<String>,
    pub tags: Vec<String>,
    pub contract_refs: Vec<String>,
    pub evidence_tier: Option<String>,
    pub claim_strength: Option<String>,
    pub screen_type: Option<String>,
    pub product: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamVisualSearchResponse {
    pub items: Vec<TeamVisualReference>,
    pub next_cursor: Option<String>,
    pub catalog_revision: String,
}

#[derive(Debug, Deserialize)]
struct CatalogManifest {
    schema: String,
    generation: CatalogGeneration,
    source_count: usize,
    item_count: usize,
    sources: Vec<CatalogSource>,
}

#[derive(Debug, Deserialize)]
struct CatalogGeneration {
    item_files: Vec<String>,
}

#[derive(Debug, Deserialize)]
struct CatalogSource {
    id: String,
}

#[derive(Debug, Clone, Deserialize)]
struct CatalogItem {
    id: String,
    #[serde(default)]
    source: String,
    #[serde(default)]
    title: String,
    #[serde(default)]
    url: Option<String>,
    #[serde(default)]
    media_url: Option<String>,
    #[serde(default)]
    categories: Vec<String>,
    #[serde(default)]
    tags: Vec<String>,
    #[serde(default)]
    description: Option<String>,
    #[serde(default)]
    summary: Option<String>,
    #[serde(default)]
    evidence_tier: Option<String>,
    #[serde(default)]
    claim_strength: Option<String>,
    #[serde(default)]
    screen_type: Option<String>,
    #[serde(default)]
    product: Option<String>,
    #[serde(default)]
    anatomy: Option<String>,
    #[serde(default)]
    pattern: Option<String>,
    #[serde(default)]
    rule: Option<String>,
    #[serde(default)]
    source_id: Option<String>,
    #[serde(default)]
    contract_refs: Vec<String>,
    #[serde(default)]
    position: Option<i64>,
    #[serde(default)]
    archived: bool,
}

#[derive(Clone)]
struct CatalogCache {
    root: PathBuf,
    revision: String,
    signature: String,
    items: Arc<Vec<CatalogItem>>,
}

static CATALOG_CACHE: OnceLock<Mutex<Option<CatalogCache>>> = OnceLock::new();

fn validate_team_id(team_id: &str) -> Result<()> {
    if !TEAM_IDS.contains(&team_id) {
        bail!("알 수 없는 팀 ID입니다: {team_id}");
    }
    Ok(())
}

fn read_bounded(path: &Path, max_bytes: u64) -> Result<String> {
    let metadata = fs::metadata(path)
        .with_context(|| format!("파일을 읽을 수 없습니다: {}", path.display()))?;
    if metadata.len() > max_bytes {
        bail!("파일 크기 제한을 초과했습니다: {}", path.display());
    }
    let mut text = String::new();
    File::open(path)?
        .take(max_bytes + 1)
        .read_to_string(&mut text)?;
    if text.len() as u64 > max_bytes {
        bail!("파일 크기 제한을 초과했습니다: {}", path.display());
    }
    Ok(text.strip_prefix('\u{feff}').unwrap_or(&text).to_owned())
}

fn safe_existing_ref(root: &Path, reference: &str) -> Result<PathBuf> {
    let relative = Path::new(reference);
    if reference.is_empty()
        || relative.is_absolute()
        || relative.components().any(|part| {
            matches!(
                part,
                Component::ParentDir | Component::RootDir | Component::Prefix(_)
            )
        })
    {
        bail!("AIbrain 루트 밖 참조는 허용되지 않습니다: {reference}");
    }
    let target = safe_existing_path(root, &root.join(relative))
        .with_context(|| format!("참조 파일이 없습니다: {reference}"))?;
    if !target.is_file() {
        bail!("참조는 일반 파일이어야 합니다: {reference}");
    }
    Ok(target)
}

fn safe_existing_path(root: &Path, target: &Path) -> Result<PathBuf> {
    let root = root
        .canonicalize()
        .context("AIbrain 루트를 열 수 없습니다")?;
    let target = target
        .canonicalize()
        .with_context(|| format!("참조 경로가 없습니다: {}", target.display()))?;
    if !target.starts_with(&root) {
        bail!(
            "AIbrain 루트 밖 참조는 허용되지 않습니다: {}",
            target.display()
        );
    }
    Ok(target)
}

fn validate_text(value: &str, field: &str) -> Result<()> {
    if value.trim().is_empty() || value.len() > 16 * 1024 {
        bail!("{field} 값이 비어 있거나 너무 깁니다");
    }
    Ok(())
}

fn read_role_links(root: &Path) -> Result<RoleLinksFile> {
    let path = root.join("main/teams/role-links.v1.json");
    let parsed: RoleLinksFile = serde_json::from_str(&read_bounded(&path, MAX_ROLE_LINKS_BYTES)?)
        .context("팀 역할 연결 파일 형식이 잘못되었습니다")?;
    if parsed.schema_version != "aibrain-team-role-links/v1" {
        bail!("지원하지 않는 팀 역할 schemaVersion입니다");
    }
    let mut team_ids = HashSet::new();
    for team in &parsed.teams {
        validate_team_id(&team.team_id)?;
        if !team_ids.insert(team.team_id.as_str()) {
            bail!("중복 팀 ID입니다: {}", team.team_id);
        }
        let mut role_ids = HashSet::new();
        for role in &team.role_slots {
            validate_text(&role.id, "role id")?;
            validate_text(&role.title, "role title")?;
            validate_text(&role.responsibility, "role responsibility")?;
            if !role_ids.insert(role.id.as_str()) {
                bail!("중복 역할 ID입니다: {}", role.id);
            }
            if !["unassigned", "assigned"].contains(&role.assignment_status.as_str()) {
                bail!(
                    "지원하지 않는 assignmentStatus입니다: {}",
                    role.assignment_status
                );
            }
            for reference in &role.instruction_refs {
                safe_existing_ref(root, reference)?;
            }
        }
    }
    Ok(parsed)
}

fn read_resources(root: &Path) -> Result<Vec<TeamResourceLink>> {
    let path = root.join("main/teams/resource-links.v1.jsonl");
    let file = File::open(&path)
        .with_context(|| format!("팀 자료 연결 파일을 읽을 수 없습니다: {}", path.display()))?;
    let mut resources = Vec::new();
    let mut ids = HashSet::new();
    let mut reader = BufReader::new(file);
    let mut index = 0usize;
    while let Some(line) = read_limited_line(&mut reader, MAX_RESOURCE_LINE_BYTES)? {
        if index >= MAX_RESOURCE_LINES {
            bail!("팀 자료 연결 항목 수 제한을 초과했습니다");
        }
        index += 1;
        let text = std::str::from_utf8(&line)?.trim();
        if text.is_empty() {
            continue;
        }
        let resource: TeamResourceLink = serde_json::from_str(text)
            .with_context(|| format!("resource-links.v1.jsonl:{index} 형식 오류"))?;
        validate_text(&resource.id, "resource id")?;
        validate_text(&resource.title, "resource title")?;
        if !ids.insert(resource.id.clone()) {
            bail!("중복 자료 ID입니다: {}", resource.id);
        }
        if resource.team_ids.is_empty() {
            bail!("자료에는 teamIds가 하나 이상 필요합니다: {}", resource.id);
        }
        for team_id in &resource.team_ids {
            validate_team_id(team_id)?;
        }
        if ![
            "guide",
            "method",
            "tool",
            "source",
            "playbook",
            "dataset",
            "design-catalog",
            "reference",
        ]
        .contains(&resource.kind.as_str())
        {
            bail!("지원하지 않는 자료 kind입니다: {}", resource.kind);
        }
        if ![
            "baseline",
            "candidate",
            "validated",
            "superseded",
            "retired",
        ]
        .contains(&resource.status.as_str())
        {
            bail!("지원하지 않는 자료 status입니다: {}", resource.status);
        }
        safe_existing_ref(root, &resource.canonical_ref)?;
        resources.push(resource);
    }
    Ok(resources)
}

fn read_limited_line<R: BufRead>(reader: &mut R, max_bytes: usize) -> Result<Option<Vec<u8>>> {
    let mut line = Vec::with_capacity(max_bytes.min(8 * 1024));
    loop {
        let available = reader.fill_buf()?;
        if available.is_empty() {
            return Ok((!line.is_empty()).then_some(line));
        }
        let newline = available.iter().position(|byte| *byte == b'\n');
        let content_len = newline.unwrap_or(available.len());
        if line.len().saturating_add(content_len) > max_bytes {
            bail!("한 줄 크기 제한을 초과했습니다");
        }
        line.extend_from_slice(&available[..content_len]);
        let consumed = content_len + usize::from(newline.is_some());
        reader.consume(consumed);
        if newline.is_some() {
            if line.last() == Some(&b'\r') {
                line.pop();
            }
            return Ok(Some(line));
        }
    }
}

pub fn load_team_room_at(root: &Path, team_id: &str) -> Result<TeamRoomResponse> {
    validate_team_id(team_id)?;
    let roles = read_role_links(root)?;
    let team = roles
        .teams
        .into_iter()
        .find(|team| team.team_id == team_id)
        .with_context(|| format!("팀 역할 연결이 없습니다: {team_id}"))?;
    let resources = read_resources(root)?
        .into_iter()
        .filter(|resource| resource.team_ids.iter().any(|id| id == team_id))
        .collect();
    Ok(TeamRoomResponse {
        schema_version: "aibrain-team-room/v1".into(),
        team_id: team_id.into(),
        source_path: "main/teams".into(),
        principles: team.principles,
        role_slots: team.role_slots,
        resources,
        validation_issues: Vec::new(),
    })
}

fn allowed_https(value: Option<String>) -> Option<String> {
    let value = value?;
    let url = reqwest::Url::parse(&value).ok()?;
    (url.scheme() == "https").then_some(value)
}

fn media_kind(media_url: Option<&str>) -> &'static str {
    let Some(value) = media_url else {
        return "none";
    };
    let Ok(url) = reqwest::Url::parse(value) else {
        return "none";
    };
    let host = url.host_str().unwrap_or_default();
    let path = url.path().to_ascii_lowercase();
    let video_host = matches!(
        host,
        "video.gumlet.io" | "video.twimg.com" | "cdn.designspells.com"
    );
    if video_host {
        return "video";
    }
    let image_host = matches!(
        host,
        "framerusercontent.com"
            | "catalogue.projectsbyif.com"
            | "cdn.sanity.io"
            | "pbs.twimg.com"
            | "media.inspora.design"
    );
    if image_host {
        let video_extension = [".mp4", ".webm", ".mov"]
            .iter()
            .any(|ext| path.ends_with(ext));
        return if video_extension { "none" } else { "image" };
    }
    "none"
}

fn terms(value: &str) -> Vec<String> {
    let normalized: String = value.nfkd().flat_map(char::to_lowercase).collect();
    normalized
        .split(|character: char| !character.is_alphanumeric())
        .filter(|term| term.chars().count() > 1)
        .map(str::to_owned)
        .collect()
}

fn contract_aliases(contract: &str) -> &'static [&'static str] {
    match contract {
        "CT-TOOL-WORKSPACE" => &[
            "creative",
            "canvas",
            "editor",
            "workspace",
            "builder",
            "design",
        ],
        "CT-DATA-DASHBOARD" => &[
            "dashboard",
            "admin",
            "monitor",
            "operations",
            "kpi",
            "analytics",
        ],
        "CT-DATA-EXPLORER" => &["chart", "graph", "map", "data", "explorer", "timeline"],
        "CT-INPUT-PICKER-RANGE" => &["booking", "date", "range", "calendar", "time", "slider"],
        "CT-AI-WORK-STATUS" => &[
            "ai",
            "agent",
            "loading",
            "progress",
            "thinking",
            "generating",
        ],
        "CT-AI-TRUST-CONTROL" => &[
            "ai",
            "agent",
            "permission",
            "trust",
            "confidence",
            "provenance",
        ],
        "CT-COMMERCE-TRIAL-PAYWALL" => &[
            "checkout",
            "trial",
            "paywall",
            "pricing",
            "billing",
            "subscription",
        ],
        "CT-TRUST-CONSENT-PERMISSION" => &[
            "consent",
            "permission",
            "privacy",
            "trust",
            "scope",
            "revoke",
        ],
        "CT-VISUAL-BRAND-NARRATIVE" => &[
            "editorial",
            "landing",
            "brand",
            "travel",
            "marketing",
            "hero",
        ],
        "CT-RESPONSIVE-COMPOSITION" => &[
            "responsive",
            "mobile",
            "tablet",
            "desktop",
            "adaptive",
            "zoom",
        ],
        "CT-STATUS-EMPTY-ERROR" => &[
            "empty",
            "error",
            "offline",
            "failed",
            "failure",
            "recovery",
            "no-results",
        ],
        "CT-INPUT-FIELD-FORM" => &["input", "field", "form", "validation", "signup", "search"],
        "CT-NAV-SELECTION" => &["selection", "selected", "tabs", "switcher", "navigation"],
        _ => &[],
    }
}

#[derive(Clone)]
struct ScoredItem {
    item: CatalogItem,
    score: i64,
    matched_terms: HashSet<String>,
}

fn field_score(field_terms: &[String], query: &str, weight: i64) -> i64 {
    if field_terms.iter().any(|candidate| candidate == query) {
        weight
    } else if field_terms
        .iter()
        .any(|candidate| candidate.starts_with(query))
    {
        (weight - 2).max(1)
    } else {
        0
    }
}

fn score_item(item: &CatalogItem, query_terms: &[String]) -> ScoredItem {
    let fields = [
        (terms(&item.id), 7),
        (terms(&item.title), 7),
        (
            terms(&format!(
                "{} {}",
                item.tags.join(" "),
                item.categories.join(" ")
            )),
            5,
        ),
        (
            terms(&format!(
                "{} {} {} {} {}",
                item.description.as_deref().unwrap_or_default(),
                item.anatomy.as_deref().unwrap_or_default(),
                item.summary.as_deref().unwrap_or_default(),
                item.pattern.as_deref().unwrap_or_default(),
                item.rule.as_deref().unwrap_or_default()
            )),
            2,
        ),
        (terms(&item.source), 1),
    ];
    let mut score = 0i64;
    let mut direct = HashSet::new();
    for query in query_terms {
        let mut matched = false;
        for (field, weight) in &fields {
            let value = field_score(field, query, *weight);
            score += value;
            matched |= value > 0;
        }
        if matched {
            direct.insert(query.clone());
        }
    }
    let mut matched_terms = direct.clone();
    for contract in &item.contract_refs {
        let aliases = contract_aliases(contract);
        let contract_matches: Vec<_> = query_terms
            .iter()
            .filter(|query| {
                aliases
                    .iter()
                    .any(|alias| alias.starts_with(query.as_str()) || query.starts_with(alias))
            })
            .cloned()
            .collect();
        if !contract_matches.is_empty() {
            score += 6 + ((contract_matches.len().saturating_sub(1) * 6).min(12)) as i64;
            matched_terms.extend(contract_matches);
        }
    }
    score += (direct.len() * 5) as i64;
    if direct.len() > 1 {
        score += ((direct.len() - 1) * 6) as i64;
    }
    if direct.len() == query_terms.len() && query_terms.len() > 1 {
        score += 8;
    }
    const MODIFIERS: &[&str] = &[
        "mobile",
        "responsive",
        "desktop",
        "tablet",
        "date",
        "range",
        "loading",
        "error",
        "selection",
        "state",
        "animation",
        "motion",
        "interface",
    ];
    let anchors: Vec<_> = query_terms
        .iter()
        .filter(|term| !MODIFIERS.contains(&term.as_str()))
        .collect();
    if !anchors.is_empty() {
        let direct_anchors = anchors
            .iter()
            .filter(|term| direct.contains(term.as_str()))
            .count();
        score += (direct_anchors * 10) as i64;
        if direct_anchors == 0 {
            score -= if direct.is_empty() { 32 } else { 20 };
        }
    }
    let icon_item = format!(
        "{} {}",
        item.source_id.as_deref().unwrap_or_default(),
        item.title
    )
    .to_ascii_lowercase();
    if (icon_item.contains("icon-")
        || icon_item.contains("icons")
        || icon_item.contains("phosphor-icon"))
        && !query_terms
            .iter()
            .any(|term| matches!(term.as_str(), "icon" | "icons" | "glyph" | "symbol"))
    {
        score -= 12;
    }
    if item.source == "ui-ux-pro-max"
        && !query_terms.iter().any(|term| {
            matches!(
                term.as_str(),
                "style"
                    | "font"
                    | "typography"
                    | "color"
                    | "palette"
                    | "motion"
                    | "stack"
                    | "framework"
                    | "chart"
                    | "icon"
                    | "landing"
                    | "product"
            )
        })
    {
        score -= 8;
    }
    score += match item.evidence_tier.as_deref() {
        Some("visual-reviewed") => 12,
        Some("source-code") => 3,
        Some("primary-page+media-linked") => 4,
        _ => 0,
    };
    ScoredItem {
        item: item.clone(),
        score,
        matched_terms,
    }
}

fn diversify(mut scored: Vec<ScoredItem>, limit: usize) -> Vec<ScoredItem> {
    scored.sort_by(|left, right| {
        right.score.cmp(&left.score).then_with(|| {
            left.item
                .position
                .unwrap_or(i64::MAX)
                .cmp(&right.item.position.unwrap_or(i64::MAX))
        })
    });
    let target_sources = scored
        .iter()
        .map(|entry| entry.item.source.as_str())
        .collect::<HashSet<_>>()
        .len()
        .min(3)
        .min(limit);
    let mut selected = Vec::new();
    let mut selected_ids = HashSet::new();
    let mut source_counts: HashMap<String, usize> = HashMap::new();
    let mut covered = HashSet::new();
    while selected.len() < limit && selected_ids.len() < scored.len() {
        let require_new_source = source_counts.len() < target_sources;
        let mut candidates: Vec<_> = scored
            .iter()
            .filter(|entry| {
                let used = *source_counts.get(&entry.item.source).unwrap_or(&0);
                !selected_ids.contains(&entry.item.id)
                    && used < 2
                    && (!require_new_source || used == 0)
            })
            .collect();
        if candidates.is_empty() {
            candidates = scored
                .iter()
                .filter(|entry| !selected_ids.contains(&entry.item.id))
                .collect();
        }
        let Some(candidate) = candidates.into_iter().max_by_key(|entry| {
            let new_terms = entry
                .matched_terms
                .iter()
                .filter(|term| !covered.contains(*term))
                .count() as i64;
            let used = *source_counts.get(&entry.item.source).unwrap_or(&0) as i64;
            entry.score + new_terms * 30 + if used == 0 { 8 } else { 0 } - used * 10
        }) else {
            break;
        };
        selected_ids.insert(candidate.item.id.clone());
        *source_counts
            .entry(candidate.item.source.clone())
            .or_default() += 1;
        covered.extend(candidate.matched_terms.iter().cloned());
        selected.push(candidate.clone());
    }
    selected.sort_by(|left, right| {
        right.score.cmp(&left.score).then_with(|| {
            left.item
                .position
                .unwrap_or(i64::MAX)
                .cmp(&right.item.position.unwrap_or(i64::MAX))
        })
    });
    selected
}

fn diversified_order(mut scored: Vec<ScoredItem>, needed: usize) -> Vec<ScoredItem> {
    let mut ordered = Vec::with_capacity(needed.min(scored.len()));
    while !scored.is_empty() && ordered.len() < needed {
        let window = (needed - ordered.len()).min(5);
        let selected = diversify(scored.clone(), window);
        if selected.is_empty() {
            break;
        }
        let selected_ids: HashSet<_> = selected.iter().map(|entry| entry.item.id.clone()).collect();
        scored.retain(|entry| !selected_ids.contains(&entry.item.id));
        ordered.extend(selected);
    }
    ordered
}

fn catalog_file(root: &Path, manifest_dir: &Path, reference: &str) -> Result<PathBuf> {
    let relative = Path::new(reference);
    if reference.is_empty()
        || relative.is_absolute()
        || relative.components().any(|part| {
            matches!(
                part,
                Component::ParentDir | Component::RootDir | Component::Prefix(_)
            )
        })
    {
        bail!("카탈로그 item_files 참조가 잘못되었습니다: {reference}");
    }
    let unresolved = manifest_dir.join(relative);
    let link_meta = fs::symlink_metadata(&unresolved)
        .with_context(|| format!("카탈로그 파일이 없습니다: {reference}"))?;
    if link_meta.file_type().is_symlink() {
        bail!("카탈로그 symlink는 허용되지 않습니다: {reference}");
    }
    let path = safe_existing_path(root, &unresolved)?;
    let canonical_manifest_dir = manifest_dir.canonicalize()?;
    if !path.starts_with(canonical_manifest_dir) || !path.is_file() {
        bail!("카탈로그 파일은 manifest 폴더 내부 일반 파일이어야 합니다: {reference}");
    }
    Ok(path)
}

fn load_catalog(root: &Path, manifest_path: &Path) -> Result<CatalogCache> {
    let manifest_text = read_bounded(manifest_path, MAX_CATALOG_MANIFEST_BYTES)?;
    let manifest: CatalogManifest =
        serde_json::from_str(&manifest_text).context("디자인 카탈로그 manifest 형식 오류")?;
    if manifest.schema != "impeccable-design-catalog/v1" {
        bail!("지원하지 않는 디자인 카탈로그 schema입니다");
    }
    if manifest.generation.item_files.is_empty()
        || manifest.generation.item_files.len() > MAX_CATALOG_FILES
        || manifest.item_count > MAX_CATALOG_ITEMS
    {
        bail!("디자인 카탈로그 manifest 범위를 벗어났습니다");
    }
    if manifest.sources.len() != manifest.source_count {
        bail!("디자인 카탈로그 source_count가 실제 sources와 다릅니다");
    }
    let allowed_sources: HashSet<_> = manifest
        .sources
        .iter()
        .map(|source| source.id.as_str())
        .collect();
    if allowed_sources.len() != manifest.sources.len() {
        bail!("디자인 카탈로그 source ID가 중복되었습니다");
    }
    let manifest_dir = manifest_path
        .parent()
        .context("디자인 카탈로그 경로 오류")?;
    let mut paths = Vec::new();
    let mut declared = HashSet::new();
    let mut total_bytes = 0u64;
    let mut signature_hasher = Sha256::new();
    signature_hasher.update(manifest_text.as_bytes());
    for reference in &manifest.generation.item_files {
        if !declared.insert(reference.as_str()) {
            bail!("디자인 카탈로그 item_files가 중복되었습니다: {reference}");
        }
        let path = catalog_file(root, manifest_dir, reference)?;
        let metadata = fs::metadata(&path)?;
        if metadata.len() > MAX_CATALOG_FILE_BYTES {
            bail!("디자인 카탈로그 파일 크기 제한을 초과했습니다: {reference}");
        }
        total_bytes = total_bytes.saturating_add(metadata.len());
        if total_bytes > MAX_CATALOG_TOTAL_BYTES {
            bail!("디자인 카탈로그 전체 크기 제한을 초과했습니다");
        }
        signature_hasher.update(reference.as_bytes());
        signature_hasher.update(metadata.len().to_le_bytes());
        if let Ok(modified) = metadata.modified().and_then(|value| {
            value
                .duration_since(std::time::UNIX_EPOCH)
                .map_err(std::io::Error::other)
        }) {
            signature_hasher.update(modified.as_nanos().to_le_bytes());
        }
        paths.push(path);
    }
    let signature = format!("{:x}", signature_hasher.finalize());
    let cache = CATALOG_CACHE.get_or_init(|| Mutex::new(None));
    if let Some(existing) = cache
        .lock()
        .map_err(|_| anyhow::anyhow!("카탈로그 cache lock 오류"))?
        .as_ref()
    {
        if existing.root == root && existing.signature == signature {
            return Ok(existing.clone());
        }
    }
    let mut revision_hasher = Sha256::new();
    revision_hasher.update(manifest_text.as_bytes());
    let mut items = Vec::with_capacity(manifest.item_count);
    let mut ids = HashSet::new();
    for path in paths {
        let mut reader = BufReader::new(File::open(&path)?);
        let mut line_number = 0usize;
        while let Some(line) = read_limited_line(&mut reader, MAX_CATALOG_LINE_BYTES)? {
            line_number += 1;
            let text = std::str::from_utf8(&line)?.trim();
            if text.is_empty() {
                continue;
            }
            revision_hasher.update(text.as_bytes());
            let item: CatalogItem = serde_json::from_str(text).with_context(|| {
                format!(
                    "디자인 카탈로그 형식 오류: {}:{line_number}",
                    path.display()
                )
            })?;
            validate_text(&item.id, "catalog item id")?;
            validate_text(&item.source, "catalog item source")?;
            if !allowed_sources.contains(item.source.as_str()) {
                bail!("manifest에 없는 디자인 source입니다: {}", item.source);
            }
            if let Some(tier) = item.evidence_tier.as_deref() {
                if ![
                    "local-capture",
                    "primary-page",
                    "primary-page+media-linked",
                    "repository-metadata",
                    "source-code",
                    "visual-reviewed",
                ]
                .contains(&tier)
                {
                    bail!("지원하지 않는 evidence_tier입니다: {tier}");
                }
            }
            if !ids.insert(item.id.clone()) {
                bail!("중복 디자인 항목 ID입니다: {}", item.id);
            }
            items.push(item);
            if items.len() > MAX_CATALOG_ITEMS {
                bail!("디자인 카탈로그 항목 수 제한을 초과했습니다");
            }
        }
    }
    if items.len() != manifest.item_count {
        bail!(
            "디자인 카탈로그 item_count 불일치: manifest={}, actual={}",
            manifest.item_count,
            items.len()
        );
    }
    let loaded = CatalogCache {
        root: root.to_path_buf(),
        revision: format!("{:x}", revision_hasher.finalize()),
        signature,
        items: Arc::new(items),
    };
    *cache
        .lock()
        .map_err(|_| anyhow::anyhow!("카탈로그 cache lock 오류"))? = Some(loaded.clone());
    Ok(loaded)
}

fn parse_cursor(cursor: Option<&str>, revision: &str) -> Result<usize> {
    let Some(cursor) = cursor else { return Ok(0) };
    let (cursor_revision, offset) = cursor
        .split_once(':')
        .context("디자인 검색 cursor 형식 오류")?;
    if cursor_revision != revision {
        bail!("디자인 카탈로그가 변경되어 cursor가 만료되었습니다");
    }
    let offset: usize = offset.parse().context("디자인 검색 cursor offset 오류")?;
    if offset > MAX_CATALOG_ITEMS {
        bail!("디자인 검색 cursor 범위를 벗어났습니다");
    }
    Ok(offset)
}

pub fn search_team_visuals_at(
    root: &Path,
    team_id: &str,
    query: &str,
    limit: usize,
    cursor: Option<&str>,
) -> Result<TeamVisualSearchResponse> {
    validate_team_id(team_id)?;
    let query = query.trim();
    if query.is_empty() || query.len() > 128 || !(1..=30).contains(&limit) {
        bail!("디자인 검색어 또는 범위를 확인해 주세요");
    }
    let catalogs: Vec<PathBuf> = read_resources(root)?
        .into_iter()
        .filter(|resource| {
            resource.kind == "design-catalog" && resource.team_ids.iter().any(|id| id == team_id)
        })
        .map(|resource| safe_existing_ref(root, &resource.canonical_ref))
        .collect::<Result<_>>()?;
    if catalogs.len() != 1 {
        bail!("팀에는 정확히 하나의 디자인 카탈로그가 연결되어야 합니다");
    }
    let catalog = load_catalog(root, &catalogs[0])?;
    let query_terms = terms(query);
    if query_terms.is_empty() {
        bail!("검색 가능한 두 글자 이상의 검색어가 필요합니다");
    }
    let scored: Vec<_> = catalog
        .items
        .iter()
        .filter(|item| !item.archived)
        .map(|item| score_item(item, &query_terms))
        .filter(|entry| entry.score > 0)
        .collect();
    let offset = parse_cursor(cursor, &catalog.revision)?;
    let total_matches = scored.len();
    let ranked = diversified_order(scored, offset.saturating_add(limit));
    let page = ranked.iter().skip(offset).take(limit);
    let items = page
        .map(|entry| {
            let item = &entry.item;
            let source_url = allowed_https(item.url.clone());
            let media_url = allowed_https(item.media_url.clone());
            TeamVisualReference {
                id: item.id.clone(),
                source: item.source.clone(),
                title: item.title.clone(),
                source_url,
                media_kind: media_kind(media_url.as_deref()).to_owned(),
                media_url,
                categories: item.categories.clone(),
                tags: item.tags.clone(),
                contract_refs: item.contract_refs.clone(),
                evidence_tier: item.evidence_tier.clone(),
                claim_strength: item.claim_strength.clone(),
                screen_type: item.screen_type.clone(),
                product: item.product.clone(),
            }
        })
        .collect::<Vec<_>>();
    let next_offset = offset.saturating_add(items.len());
    let next_cursor =
        (next_offset < total_matches).then(|| format!("{}:{next_offset}", catalog.revision));
    Ok(TeamVisualSearchResponse {
        items,
        next_cursor,
        catalog_revision: catalog.revision,
    })
}

#[tauri::command]
pub fn team_room(team_id: String) -> Result<TeamRoomResponse, String> {
    let root = crate::scanner::repo_root().map_err(|error| error.to_string())?;
    load_team_room_at(&root, &team_id).map_err(|error| error.to_string())
}

#[tauri::command]
pub fn search_team_visuals(
    team_id: String,
    query: String,
    limit: usize,
    cursor: Option<String>,
) -> Result<TeamVisualSearchResponse, String> {
    let root = crate::scanner::repo_root().map_err(|error| error.to_string())?;
    search_team_visuals_at(&root, &team_id, &query, limit, cursor.as_deref())
        .map_err(|error| error.to_string())
}

#[cfg(test)]
mod tests {
    use super::{load_team_room_at, media_kind, search_team_visuals_at, TEAM_IDS};
    use std::{
        fs,
        path::PathBuf,
        time::{SystemTime, UNIX_EPOCH},
    };

    fn fixture_root() -> PathBuf {
        let nonce = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        let root = std::env::temp_dir().join(format!("aibrain-team-room-{nonce}"));
        fs::create_dir_all(root.join("main/teams")).unwrap();
        fs::create_dir_all(root.join("main/agents")).unwrap();
        fs::create_dir_all(root.join("domains/design/catalog/items")).unwrap();
        fs::write(root.join("main/agents/coder.md"), "# Coder").unwrap();
        fs::write(root.join("main/teams/role-links.v1.json"), r#"{"schemaVersion":"aibrain-team-role-links/v1","teams":[{"teamId":"coding","principles":["근거를 남긴다"],"roleSlots":[{"id":"coder","title":"코더","responsibility":"구현","assignmentStatus":"unassigned","providerPolicy":"dynamic","instructions":["테스트를 먼저 작성한다"],"instructionRefs":["main/agents/coder.md"]}]}]}"#).unwrap();
        fs::write(root.join("main/teams/resource-links.v1.jsonl"), concat!("{\"id\":\"coding-guide\",\"teamIds\":[\"coding\"],\"kind\":\"guide\",\"title\":\"코딩 지침\",\"summary\":\"구현 지침\",\"status\":\"baseline\",\"canonicalRef\":\"main/agents/coder.md\",\"tags\":[\"code\"]}\n", "{\"id\":\"design-catalog\",\"teamIds\":[\"uiux-production\"],\"kind\":\"design-catalog\",\"title\":\"디자인 카탈로그\",\"summary\":\"검증 예시\",\"status\":\"validated\",\"canonicalRef\":\"domains/design/catalog/manifest.json\",\"tags\":[\"ui\"]}\n")).unwrap();
        fs::write(root.join("domains/design/catalog/manifest.json"), r#"{"schema":"impeccable-design-catalog/v1","generation":{"item_files":["items/mock.jsonl"]},"source_count":1,"item_count":1,"sources":[{"id":"mock"}]}"#).unwrap();
        fs::write(root.join("domains/design/catalog/items/mock.jsonl"), "{\"id\":\"mock:calendar\",\"source\":\"mock\",\"title\":\"Calendar widget\",\"url\":\"https://example.com/calendar\",\"media_url\":\"https://cdn.sanity.io/calendar.png\",\"categories\":[\"Widget\"],\"tags\":[\"Calendar\"],\"evidence_tier\":\"primary-page\",\"claim_strength\":\"reference only\",\"screen_type\":\"desktop\",\"product\":\"Example\"}\n").unwrap();
        root
    }

    #[test]
    fn loads_only_the_requested_team_links() {
        let root = fixture_root();
        let room = load_team_room_at(&root, "coding").unwrap();
        assert_eq!(room.team_id, "coding");
        assert_eq!(room.role_slots.len(), 1);
        assert_eq!(room.resources.len(), 1);
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn rejects_unknown_team_and_root_escape() {
        let root = fixture_root();
        assert!(load_team_room_at(&root, "../coding").is_err());
        fs::write(root.join("main/teams/resource-links.v1.jsonl"), "{\"id\":\"escape\",\"teamIds\":[\"coding\"],\"kind\":\"guide\",\"title\":\"탈출\",\"summary\":\"탈출\",\"status\":\"baseline\",\"canonicalRef\":\"../outside.md\",\"tags\":[]}").unwrap();
        assert!(load_team_room_at(&root, "coding").is_err());
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn searches_the_existing_visual_catalog_without_copying_items() {
        let root = fixture_root();
        let results =
            search_team_visuals_at(&root, "uiux-production", "calendar", 12, None).unwrap();
        assert_eq!(results.items.len(), 1);
        assert_eq!(results.items[0].id, "mock:calendar");
        assert_eq!(results.items[0].media_kind, "image");
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn ignores_unlisted_catalog_files_and_rejects_manifest_count_drift() {
        let root = fixture_root();
        fs::write(
            root.join("domains/design/catalog/items/000-injected.jsonl"),
            "{\"id\":\"injected\",\"source\":\"mock\",\"title\":\"Calendar injected\"}\n",
        )
        .unwrap();
        let results =
            search_team_visuals_at(&root, "uiux-production", "calendar", 12, None).unwrap();
        assert_eq!(results.items.len(), 1);
        assert_eq!(results.items[0].id, "mock:calendar");
        fs::write(root.join("domains/design/catalog/manifest.json"), r#"{"schema":"impeccable-design-catalog/v1","generation":{"item_files":["items/mock.jsonl"]},"source_count":1,"item_count":2,"sources":[{"id":"mock"}]}"#).unwrap();
        assert!(search_team_visuals_at(&root, "uiux-production", "calendar", 12, None).is_err());
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn rejects_blank_search_and_stale_pagination_cursor() {
        let root = fixture_root();
        assert!(search_team_visuals_at(&root, "uiux-production", "  ", 12, None).is_err());
        assert!(
            search_team_visuals_at(&root, "uiux-production", "calendar", 12, Some("old:0"))
                .is_err()
        );
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn paginates_a_stable_catalog_revision_without_repeating_items() {
        let root = fixture_root();
        fs::write(root.join("domains/design/catalog/items/mock.jsonl"), concat!(
            "{\"id\":\"mock:calendar-a\",\"source\":\"mock\",\"title\":\"Calendar A\",\"contract_refs\":[\"CT-INPUT-PICKER-RANGE\"]}\n",
            "{\"id\":\"mock:calendar-b\",\"source\":\"mock\",\"title\":\"Calendar B\",\"contract_refs\":[\"CT-INPUT-PICKER-RANGE\"]}\n"
        )).unwrap();
        fs::write(root.join("domains/design/catalog/manifest.json"), r#"{"schema":"impeccable-design-catalog/v1","generation":{"item_files":["items/mock.jsonl"]},"source_count":1,"item_count":2,"sources":[{"id":"mock"}]}"#).unwrap();
        let first = search_team_visuals_at(&root, "uiux-production", "calendar", 1, None).unwrap();
        let second = search_team_visuals_at(
            &root,
            "uiux-production",
            "calendar",
            1,
            first.next_cursor.as_deref(),
        )
        .unwrap();
        assert_eq!(first.catalog_revision, second.catalog_revision);
        assert_ne!(first.items[0].id, second.items[0].id);
        assert!(second.next_cursor.is_none());
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn classifies_actual_video_and_image_hosts_by_media_contract() {
        assert_eq!(
            media_kind(Some("https://cdn.designspells.com/videos/example.mp4")),
            "video"
        );
        assert_eq!(
            media_kind(Some("https://media.inspora.design/example.webp")),
            "image"
        );
        assert_eq!(
            media_kind(Some("https://untrusted.example/example.png")),
            "none"
        );
    }

    #[test]
    fn checked_in_links_load_for_all_eight_teams_and_real_catalog_searches() {
        let root = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join("../../..")
            .canonicalize()
            .unwrap();
        for team_id in TEAM_IDS {
            let room = load_team_room_at(&root, team_id).unwrap();
            assert_eq!(room.team_id, team_id);
            assert!(!room.role_slots.is_empty());
            assert!(room
                .resources
                .iter()
                .all(|resource| resource.team_ids.iter().any(|id| id == team_id)));
        }
        let results =
            search_team_visuals_at(&root, "uiux-production", "calendar widget", 8, None).unwrap();
        assert!(!results.items.is_empty());
        let cases = [
            (
                "editorial travel landing responsive",
                &["CT-VISUAL-BRAND-NARRATIVE", "CT-RESPONSIVE-COMPOSITION"][..],
            ),
            ("booking date range mobile", &["CT-INPUT-PICKER-RANGE"][..]),
            (
                "AI agent dashboard permission loading",
                &[
                    "CT-AI-WORK-STATUS",
                    "CT-AI-TRUST-CONTROL",
                    "CT-DATA-DASHBOARD",
                ][..],
            ),
            (
                "creative canvas editor selection",
                &["CT-TOOL-WORKSPACE"][..],
            ),
            (
                "checkout trial consent error",
                &[
                    "CT-COMMERCE-TRIAL-PAYWALL",
                    "CT-TRUST-CONSENT-PERMISSION",
                    "CT-STATUS-EMPTY-ERROR",
                ][..],
            ),
        ];
        for (query, expected_contracts) in cases {
            let page = search_team_visuals_at(&root, "uiux-production", query, 5, None).unwrap();
            assert_eq!(page.items.len(), 5, "{query}");
            assert!(
                page.items
                    .iter()
                    .map(|item| item.source.as_str())
                    .collect::<std::collections::HashSet<_>>()
                    .len()
                    >= 3,
                "{query}"
            );
            assert!(
                expected_contracts.iter().all(|contract| page
                    .items
                    .iter()
                    .any(|item| item.contract_refs.iter().any(|value| value == contract))),
                "{query}: {:?}",
                page.items
                    .iter()
                    .map(|item| (&item.id, &item.contract_refs))
                    .collect::<Vec<_>>()
            );
        }
    }
}
