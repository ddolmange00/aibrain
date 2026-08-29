use anyhow::{bail, Context, Result};
use serde::{Deserialize, Serialize};
use std::{
    collections::HashSet,
    fs::{self, File},
    io::{BufRead, BufReader, Read},
    path::{Component, Path, PathBuf},
};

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
    pub evidence_tier: Option<String>,
    pub claim_strength: Option<String>,
    pub screen_type: Option<String>,
    pub product: Option<String>,
}

#[derive(Debug, Deserialize)]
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
    archived: bool,
}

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
    safe_existing_path(root, &root.join(relative))
        .with_context(|| format!("참조 파일이 없습니다: {reference}"))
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
    for (index, line) in BufReader::new(file).split(b'\n').enumerate() {
        if index >= MAX_RESOURCE_LINES {
            bail!("팀 자료 연결 항목 수 제한을 초과했습니다");
        }
        let line = line?;
        if line.len() > MAX_RESOURCE_LINE_BYTES {
            bail!("팀 자료 연결 한 줄 크기 제한을 초과했습니다: {}", index + 1);
        }
        let text = std::str::from_utf8(&line)?.trim();
        if text.is_empty() {
            continue;
        }
        let resource: TeamResourceLink = serde_json::from_str(text)
            .with_context(|| format!("resource-links.v1.jsonl:{} 형식 오류", index + 1))?;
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
    match url.host_str().unwrap_or_default() {
        "video.gumlet.io" | "video.twimg.com" => "video",
        "framerusercontent.com"
        | "cdn.designspells.com"
        | "catalogue.projectsbyif.com"
        | "cdn.sanity.io"
        | "pbs.twimg.com" => "image",
        _ => "none",
    }
}

fn item_matches(item: &CatalogItem, query_terms: &[String]) -> bool {
    if query_terms.is_empty() {
        return true;
    }
    let haystack = format!(
        "{} {} {} {} {} {} {}",
        item.id,
        item.source,
        item.title,
        item.categories.join(" "),
        item.tags.join(" "),
        item.description.as_deref().unwrap_or_default(),
        item.summary.as_deref().unwrap_or_default(),
    )
    .to_lowercase();
    query_terms.iter().all(|term| haystack.contains(term))
}

pub fn search_team_visuals_at(
    root: &Path,
    team_id: &str,
    query: &str,
    limit: usize,
) -> Result<Vec<TeamVisualReference>> {
    validate_team_id(team_id)?;
    if query.len() > 128 || !(1..=30).contains(&limit) {
        bail!("디자인 검색 범위를 벗어났습니다");
    }
    let catalogs: Vec<PathBuf> = read_resources(root)?
        .into_iter()
        .filter(|resource| {
            resource.kind == "design-catalog" && resource.team_ids.iter().any(|id| id == team_id)
        })
        .map(|resource| safe_existing_ref(root, &resource.canonical_ref))
        .collect::<Result<_>>()?;
    let query_terms: Vec<String> = query.split_whitespace().map(str::to_lowercase).collect();
    let mut results = Vec::new();
    let mut seen = HashSet::new();
    for manifest in catalogs {
        let items_dir = manifest
            .parent()
            .context("디자인 카탈로그 경로가 잘못되었습니다")?
            .join("items");
        let items_dir = safe_existing_path(root, &items_dir)?;
        let mut files: Vec<PathBuf> = fs::read_dir(items_dir)?
            .filter_map(|entry| entry.ok().map(|entry| entry.path()))
            .filter(|path| {
                path.extension()
                    .is_some_and(|extension| extension.eq_ignore_ascii_case("jsonl"))
            })
            .collect();
        files.sort();
        if files.len() > MAX_CATALOG_FILES {
            bail!("디자인 카탈로그 파일 수 제한을 초과했습니다");
        }
        for path in files {
            for (index, line) in BufReader::new(File::open(&path)?).split(b'\n').enumerate() {
                let line = line?;
                if line.len() > MAX_CATALOG_LINE_BYTES {
                    bail!(
                        "디자인 카탈로그 한 줄 크기 제한을 초과했습니다: {}:{}",
                        path.display(),
                        index + 1
                    );
                }
                let text = std::str::from_utf8(&line)?.trim();
                if text.is_empty() {
                    continue;
                }
                let item: CatalogItem = serde_json::from_str(text).with_context(|| {
                    format!(
                        "디자인 카탈로그 형식 오류: {}:{}",
                        path.display(),
                        index + 1
                    )
                })?;
                if item.archived
                    || !item_matches(&item, &query_terms)
                    || !seen.insert(item.id.clone())
                {
                    continue;
                }
                let source_url = allowed_https(item.url);
                let media_url = allowed_https(item.media_url);
                let kind = media_kind(media_url.as_deref()).to_owned();
                results.push(TeamVisualReference {
                    id: item.id,
                    source: item.source,
                    title: item.title,
                    source_url,
                    media_url,
                    media_kind: kind,
                    categories: item.categories,
                    tags: item.tags,
                    evidence_tier: item.evidence_tier,
                    claim_strength: item.claim_strength,
                    screen_type: item.screen_type,
                    product: item.product,
                });
                if results.len() >= limit {
                    return Ok(results);
                }
            }
        }
    }
    Ok(results)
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
) -> Result<Vec<TeamVisualReference>, String> {
    let root = crate::scanner::repo_root().map_err(|error| error.to_string())?;
    search_team_visuals_at(&root, &team_id, &query, limit).map_err(|error| error.to_string())
}

#[cfg(test)]
mod tests {
    use super::{load_team_room_at, search_team_visuals_at, TEAM_IDS};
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
        fs::write(root.join("domains/design/catalog/manifest.json"), "{}").unwrap();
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
        let results = search_team_visuals_at(&root, "uiux-production", "calendar", 12).unwrap();
        assert_eq!(results.len(), 1);
        assert_eq!(results[0].id, "mock:calendar");
        assert_eq!(results[0].media_kind, "image");
        fs::remove_dir_all(root).unwrap();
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
            search_team_visuals_at(&root, "uiux-production", "calendar widget", 8).unwrap();
        assert!(!results.is_empty());
    }
}
