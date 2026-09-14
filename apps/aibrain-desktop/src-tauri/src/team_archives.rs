use anyhow::{bail, Context, Result};
use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine};
use chrono::{DateTime, NaiveDate, Utc};
use regex::Regex;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    collections::{HashMap, HashSet},
    fs,
    io::{BufRead, BufReader},
    path::{Component, Path, PathBuf},
};

use crate::team_rooms::{
    catalog_archive_records_at, load_team_room_at, CatalogArchiveRecord, TeamResourceLink, TEAM_IDS,
};

const PROFILE_REF: &str = "main/teams/archives/profiles.v1.json";
const MEMBERSHIP_REF: &str = "main/teams/archives/uiux-membership.v1.jsonl";
const ARCHIVE_LINKS_REF: &str = "main/teams/archives/archive-links.v1.jsonl";
const MEDIA_POLICY_REF: &str = "main/teams/archives/media-policy.v1.json";
const MAX_PROFILE_BYTES: u64 = 512 * 1024;
const MAX_MEMBERSHIP_BYTES: u64 = 8 * 1024 * 1024;
const MAX_LINE_BYTES: usize = 32 * 1024;
const MAX_CURSOR_BYTES: usize = 8 * 1024;
const UIUX_SORT_CONTRACT: &str = "local-ready-desc-reviewed-desc-id-v1";
const ASSET_POINTER_BYTES: u64 = 64 * 1024;
const ASSET_MANIFEST_BYTES: u64 = 2 * 1024 * 1024;
const RIGHTS_EVIDENCE_BYTES: usize = 1024 * 1024;
const MAX_ARCHIVE_ASSET_BYTES: usize = 4 * 1024 * 1024;

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct ArchiveProfilesFile {
    schema_version: String,
    teams: Vec<TeamArchiveProfile>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TeamArchiveProfile {
    pub team_id: String,
    pub title: String,
    pub description: String,
    pub default_node: String,
    pub nodes: Vec<TeamArchiveNode>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TeamArchiveNode {
    pub id: String,
    pub parent_id: Option<String>,
    pub label: String,
    pub description: String,
    #[serde(default)]
    pub item_count: usize,
    #[serde(default)]
    pub local_ready_count: usize,
    #[serde(default)]
    pub metadata_only_count: usize,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamArchiveResponse {
    pub schema_version: String,
    pub source_path: String,
    pub revision: String,
    pub profile: TeamArchiveProfile,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamArchiveItem {
    pub id: String,
    pub title: String,
    pub summary: String,
    pub item_kind: String,
    pub source: String,
    pub status: String,
    pub canonical_ref: Option<String>,
    pub local_media_url: Option<String>,
    pub media_kind: String,
    pub rights_status: String,
    pub download_status: String,
    pub classification: String,
    pub review_status: String,
    pub tags: Vec<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamArchivePage {
    pub team_id: String,
    pub node_id: String,
    pub revision: String,
    pub items: Vec<TeamArchiveItem>,
    pub next_cursor: Option<String>,
    pub local_asset_count: usize,
    pub total_count: usize,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct UiuxMembership {
    item_id: String,
    node_ids: Vec<String>,
    classification: String,
    review_status: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct ArchiveLink {
    team_id: String,
    resource_id: String,
    node_ids: Vec<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct MediaPolicyFile {
    schema_version: String,
    default_action: String,
    sources: Vec<MediaPolicy>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct MediaPolicy {
    source_id: String,
    action: String,
    #[serde(default)]
    hosts: Vec<String>,
    #[serde(default)]
    path_prefixes: Vec<String>,
    #[serde(default)]
    media_kinds: Vec<String>,
    license: Option<String>,
    license_url: Option<String>,
    rights_evidence_url: Option<String>,
    attribution: Option<String>,
    verified_at: Option<String>,
    revalidate_after: Option<String>,
    reason: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct AssetPointer {
    schema_version: String,
    generation_id: String,
    manifest_path: String,
    manifest_sha256: String,
    published_at: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct AssetLicense {
    spdx: String,
    url: String,
    attribution: String,
    verified_at: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct RightsEvidence {
    url: String,
    final_url: String,
    fetched_at: String,
    sha256: String,
    relative_path: String,
    bytes: usize,
    mime: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct AssetManifest {
    schema_version: String,
    source_id: String,
    source_snapshot: String,
    generated_at: String,
    policy_digest_algorithm: String,
    policy_digest: String,
    license: AssetLicense,
    rights_evidence: RightsEvidence,
    records: Vec<AssetRecord>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct AssetRecord {
    item_id: String,
    status: String,
    source_sha256: String,
    sha256: String,
    relative_path: String,
    bytes: usize,
    mime: String,
    source_path: String,
    source_url: String,
    final_url: String,
    attribution: String,
    sanitizer_version: String,
}

#[derive(Debug, Clone)]
struct StoredAsset {
    absolute_path: String,
    mime: String,
}

#[derive(Debug, Default)]
struct StoredAssets {
    records: HashMap<String, StoredAsset>,
    revision: String,
}

#[derive(Debug)]
struct RightsData {
    revision: String,
    sources: HashMap<String, MediaPolicy>,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct ArchiveCursor {
    revision: String,
    team_id: String,
    node_id: String,
    offset: usize,
}

fn read_bounded(root: &Path, reference: &str, limit: u64) -> Result<String> {
    let path = root.join(reference);
    let meta = fs::metadata(&path)
        .with_context(|| format!("아카이브 파일을 읽을 수 없습니다: {}", path.display()))?;
    if !meta.is_file() || meta.len() > limit {
        bail!("아카이브 파일 제한 위반: {reference}")
    }
    fs::read_to_string(path).with_context(|| format!("아카이브 UTF-8 읽기 실패: {reference}"))
}

fn read_jsonl<T: for<'de> Deserialize<'de>>(
    root: &Path,
    reference: &str,
    limit: u64,
) -> Result<Vec<T>> {
    let path = root.join(reference);
    let meta = fs::metadata(&path)?;
    if !meta.is_file() || meta.len() > limit {
        bail!("아카이브 JSONL 제한 위반: {reference}")
    }
    let mut out = Vec::new();
    for (index, line) in BufReader::new(fs::File::open(path)?).lines().enumerate() {
        let line = line?;
        if line.len() > MAX_LINE_BYTES {
            bail!("아카이브 JSONL line 제한 위반: {reference}:{}", index + 1)
        }
        if line.trim().is_empty() {
            continue;
        }
        out.push(
            serde_json::from_str(&line)
                .with_context(|| format!("아카이브 JSONL 형식 오류: {reference}:{}", index + 1))?,
        );
    }
    Ok(out)
}

fn validate_profile(profile: &TeamArchiveProfile) -> Result<()> {
    if profile.title.trim().is_empty() || profile.description.trim().is_empty() {
        bail!("팀 아카이브 제목/설명이 비었습니다: {}", profile.team_id)
    }
    let mut ids = HashSet::new();
    for node in &profile.nodes {
        if node.id.trim().is_empty()
            || node.label.trim().is_empty()
            || !ids.insert(node.id.as_str())
        {
            bail!("node ID/label 오류: {}", profile.team_id)
        }
    }
    if !ids.contains(profile.default_node.as_str()) {
        bail!("기본 node가 없습니다: {}", profile.team_id)
    }
    for node in &profile.nodes {
        if let Some(parent) = node.parent_id.as_deref() {
            if parent == node.id || !ids.contains(parent) {
                bail!("부모 node 오류: {}/{}", profile.team_id, node.id)
            }
            let mut current = Some(parent);
            let mut seen = HashSet::new();
            while let Some(id) = current {
                if !seen.insert(id) || id == node.id {
                    bail!("taxonomy 순환: {}", profile.team_id)
                }
                current = profile
                    .nodes
                    .iter()
                    .find(|item| item.id == id)
                    .and_then(|item| item.parent_id.as_deref())
            }
        }
    }
    Ok(())
}

fn load_profiles(root: &Path) -> Result<(Vec<TeamArchiveProfile>, String)> {
    let text = read_bounded(root, PROFILE_REF, MAX_PROFILE_BYTES)?;
    let parsed: ArchiveProfilesFile = serde_json::from_str(&text)?;
    if parsed.schema_version != "aibrain-team-archive-profiles/v1"
        || parsed.teams.len() != TEAM_IDS.len()
    {
        bail!("팀 아카이브 profile schema/team 수 오류")
    }
    let mut ids = HashSet::new();
    for profile in &parsed.teams {
        if !TEAM_IDS.contains(&profile.team_id.as_str()) || !ids.insert(profile.team_id.as_str()) {
            bail!("알 수 없거나 중복된 팀: {}", profile.team_id)
        }
        validate_profile(profile)?
    }
    Ok((
        parsed.teams,
        format!("{:x}", Sha256::digest(text.as_bytes())),
    ))
}

fn load_memberships(root: &Path, valid_nodes: &HashSet<&str>) -> Result<Vec<UiuxMembership>> {
    let rows: Vec<UiuxMembership> = read_jsonl(root, MEMBERSHIP_REF, MAX_MEMBERSHIP_BYTES)?;
    if rows.is_empty() {
        bail!("UIUX membership이 비어 있습니다")
    }
    let mut ids = HashSet::new();
    for row in &rows {
        if row.item_id.trim().is_empty()
            || !ids.insert(row.item_id.as_str())
            || row.node_ids.is_empty()
            || row
                .node_ids
                .iter()
                .any(|id| !valid_nodes.contains(id.as_str()))
        {
            bail!("UIUX membership ID/node 오류")
        };
        if row.classification != "heuristic-v1"
            || !["candidate", "catalog-reviewed"].contains(&row.review_status.as_str())
        {
            bail!("UIUX membership provenance 오류")
        }
    }
    Ok(rows)
}

fn digest_ref(root: &Path, reference: &str, limit: u64) -> Result<String> {
    Ok(format!(
        "{:x}",
        Sha256::digest(read_bounded(root, reference, limit)?.as_bytes())
    ))
}

fn assert_membership_catalog_identity(
    memberships: &[UiuxMembership],
    records: &[CatalogArchiveRecord],
) -> Result<()> {
    let membership_ids: HashSet<_> = memberships.iter().map(|row| row.item_id.as_str()).collect();
    let catalog_ids: HashSet<_> = records.iter().map(|row| row.id.as_str()).collect();
    if membership_ids != catalog_ids {
        bail!("UIUX membership와 catalog ID 집합이 다릅니다")
    }
    Ok(())
}

fn load_archive_links(root: &Path, profiles: &[TeamArchiveProfile]) -> Result<Vec<ArchiveLink>> {
    let rows: Vec<ArchiveLink> = read_jsonl(root, ARCHIVE_LINKS_REF, 512 * 1024)?;
    let mut pairs = HashSet::new();
    for row in &rows {
        let profile = profiles
            .iter()
            .find(|p| p.team_id == row.team_id)
            .context("archive link team 오류")?;
        let valid: HashSet<_> = profile.nodes.iter().map(|n| n.id.as_str()).collect();
        if row.resource_id.trim().is_empty()
            || row.node_ids.is_empty()
            || row.node_ids.iter().any(|id| !valid.contains(id.as_str()))
            || !pairs.insert((row.team_id.as_str(), row.resource_id.as_str()))
        {
            bail!("archive link membership 오류")
        }
    }
    Ok(rows)
}

fn canonical_policy_json(value: &serde_json::Value, output: &mut Vec<u8>) -> Result<()> {
    match value {
        serde_json::Value::Null => output.extend_from_slice(b"null"),
        serde_json::Value::Bool(value) => {
            output.extend_from_slice(if *value { b"true" } else { b"false" })
        }
        serde_json::Value::String(value) => {
            output.extend_from_slice(serde_json::to_string(value)?.as_bytes())
        }
        serde_json::Value::Number(_) => {
            bail!("canonical-policy-json-v1은 숫자를 허용하지 않습니다")
        }
        serde_json::Value::Array(values) => {
            output.push(b'[');
            for (index, value) in values.iter().enumerate() {
                if index > 0 {
                    output.push(b',');
                }
                canonical_policy_json(value, output)?;
            }
            output.push(b']');
        }
        serde_json::Value::Object(values) => {
            output.push(b'{');
            let mut entries: Vec<_> = values.iter().collect();
            entries.sort_by(|(left, _), (right, _)| left.as_bytes().cmp(right.as_bytes()));
            for (index, (key, value)) in entries.into_iter().enumerate() {
                if index > 0 {
                    output.push(b',');
                }
                output.extend_from_slice(serde_json::to_string(key)?.as_bytes());
                output.push(b':');
                canonical_policy_json(value, output)?;
            }
            output.push(b'}');
        }
    }
    Ok(())
}

fn canonical_policy_digest(text: &str) -> Result<String> {
    let text = text.strip_prefix('\u{feff}').unwrap_or(text);
    let value: serde_json::Value = serde_json::from_str(text)?;
    let mut canonical = Vec::new();
    canonical_policy_json(&value, &mut canonical)?;
    Ok(format!("{:x}", Sha256::digest(canonical)))
}

fn load_rights(root: &Path) -> Result<RightsData> {
    let text = read_bounded(root, MEDIA_POLICY_REF, 256 * 1024)?;
    let text = text.strip_prefix('\u{feff}').unwrap_or(&text);
    let file: MediaPolicyFile = serde_json::from_str(text)?;
    if file.schema_version != "aibrain-team-archive-media-policy/v1"
        || file.default_action != "rights-pending"
    {
        bail!("media policy schema/default 오류")
    }
    let mut map = HashMap::new();
    for source in file.sources {
        if source.source_id.trim().is_empty()
            || ![
                "download-allowed",
                "restricted",
                "rights-pending",
                "metadata-only",
            ]
            .contains(&source.action.as_str())
        {
            bail!("media policy source/action 오류")
        }
        if source.action == "download-allowed"
            && (source.hosts.is_empty()
                || source.path_prefixes.is_empty()
                || source.media_kinds.is_empty()
                || source.license.as_deref() != Some("CC-BY-4.0")
                || source.license_url.as_deref()
                    != Some("https://creativecommons.org/licenses/by/4.0/")
                || source.rights_evidence_url.as_deref()
                    != Some("https://catalogue.projectsbyif.com/")
                || source.attribution.as_deref().unwrap_or_default().is_empty()
                || source.verified_at.as_deref().unwrap_or_default().is_empty()
                || source
                    .revalidate_after
                    .as_deref()
                    .unwrap_or_default()
                    .is_empty())
        {
            bail!("download-allowed media policy provenance 오류")
        }
        if source.action == "download-allowed" {
            let verified = NaiveDate::parse_from_str(
                source.verified_at.as_deref().unwrap_or_default(),
                "%Y-%m-%d",
            )
            .context("media policy verifiedAt 날짜 오류")?;
            let revalidate = NaiveDate::parse_from_str(
                source.revalidate_after.as_deref().unwrap_or_default(),
                "%Y-%m-%d",
            )
            .context("media policy revalidateAfter 날짜 오류")?;
            let today = Utc::now().date_naive();
            if verified > today || revalidate < today || revalidate <= verified {
                bail!("download-allowed media policy 검증 기한 오류")
            }
        }
        if source.action != "download-allowed"
            && source.reason.as_deref().unwrap_or_default().is_empty()
        {
            bail!("제한 media policy reason 누락")
        }
        if map.insert(source.source_id.clone(), source).is_some() {
            bail!("media policy source 중복")
        }
    }
    Ok(RightsData {
        revision: canonical_policy_digest(text)?,
        sources: map,
    })
}

fn is_lower_hex(value: &str) -> bool {
    value.len() == 64
        && value
            .bytes()
            .all(|byte| byte.is_ascii_digit() || (b'a'..=b'f').contains(&byte))
}

fn parse_rfc3339(value: &str, label: &str) -> Result<()> {
    DateTime::parse_from_rfc3339(value).with_context(|| format!("{label} RFC3339 오류"))?;
    Ok(())
}

fn checked_relative(root: &Path, relative: &str) -> Result<PathBuf> {
    let relative = Path::new(relative);
    if relative.is_absolute()
        || relative
            .components()
            .any(|part| !matches!(part, Component::Normal(_)))
    {
        bail!("asset path 탈출")
    }
    let joined = root.join(relative);
    let metadata = fs::symlink_metadata(&joined)?;
    if !metadata.is_file() || metadata.file_type().is_symlink() {
        bail!("asset는 regular file이어야 합니다")
    }
    let canonical_root = fs::canonicalize(root)?;
    let canonical = fs::canonicalize(joined)?;
    if !canonical.starts_with(canonical_root) {
        bail!("asset root 탈출")
    }
    Ok(canonical)
}

fn decode_xml_entities(input: &str) -> Result<String> {
    let mut decoded = String::with_capacity(input.len());
    let mut remaining = input;
    while let Some(start) = remaining.find('&') {
        decoded.push_str(&remaining[..start]);
        let entity_tail = &remaining[start + 1..];
        let end = entity_tail
            .find(';')
            .filter(|end| *end <= 16)
            .context("sanitized SVG entity 종료 오류")?;
        let entity = &entity_tail[..end];
        let value = match entity {
            "amp" => '&',
            "lt" => '<',
            "gt" => '>',
            "apos" => '\'',
            "quot" => '"',
            _ if entity.starts_with("#x") || entity.starts_with("#X") => {
                let code = u32::from_str_radix(&entity[2..], 16)
                    .context("sanitized SVG hex entity 오류")?;
                char::from_u32(code).context("sanitized SVG entity scalar 오류")?
            }
            _ if entity.starts_with('#') => {
                let code = entity[1..]
                    .parse::<u32>()
                    .context("sanitized SVG decimal entity 오류")?;
                char::from_u32(code).context("sanitized SVG entity scalar 오류")?
            }
            _ => bail!("sanitized SVG unknown entity 오류"),
        };
        if value.is_control() && !matches!(value, '\t' | '\n' | '\r') {
            bail!("sanitized SVG control entity 오류")
        }
        decoded.push(value);
        remaining = &entity_tail[end + 1..];
    }
    decoded.push_str(remaining);
    Ok(decoded)
}

fn assert_sanitized_svg(bytes: &[u8]) -> Result<()> {
    if bytes.is_empty() || bytes.len() > 1024 * 1024 {
        bail!("sanitized SVG 크기 제한 위반")
    }
    let text = std::str::from_utf8(bytes).context("sanitized SVG UTF-8 오류")?;
    let decoded = decode_xml_entities(text)?;
    let lower = decoded.to_ascii_lowercase();
    let external_scan = lower.replace("http://www.w3.org/2000/svg", "");
    if !lower.contains("<svg")
        || [
            "\0",
            "<!doctype",
            "<!entity",
            "<script",
            "<style",
            "<foreignobject",
            "<iframe",
            "<object",
            "<embed",
            "<audio",
            "<video",
            "<animate",
            "<set",
            "xml:base",
            "javascript:",
            "vbscript:",
            "http://",
            "https://",
        ]
        .iter()
        .any(|needle| external_scan.contains(needle))
        || Regex::new(r"(?i)\son[a-z0-9_-]+\s*=")?.is_match(&decoded)
        || Regex::new(r#"(?i)(?:href|src)\s*=\s*["']\s*//"#)?.is_match(&decoded)
    {
        bail!("sanitized SVG active/external content 오류")
    }
    for fragment in lower.match_indices("url(") {
        let tail = &lower[fragment.0 + 4..];
        let end = tail.find(')').context("sanitized SVG url() 종료 누락")?;
        let value = tail[..end].trim().trim_matches(['\'', '"']);
        if !value.starts_with('#')
            || !value[1..]
                .bytes()
                .all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_'))
        {
            bail!("sanitized SVG 외부 url() 오류")
        }
    }
    Ok(())
}

fn load_stored_assets(
    catalog: &[CatalogArchiveRecord],
    rights: &RightsData,
) -> Result<StoredAssets> {
    let Some(local) = dirs::data_local_dir() else {
        return Ok(StoredAssets::default());
    };
    let root = local.join("aibrain/team-archives");
    let pointer_path = root.join("current.v1.json");
    if !pointer_path.exists() {
        return Ok(StoredAssets::default());
    }
    let pointer_meta = fs::symlink_metadata(&pointer_path)?;
    if !pointer_meta.is_file()
        || pointer_meta.file_type().is_symlink()
        || pointer_meta.len() > ASSET_POINTER_BYTES
    {
        bail!("asset pointer 제한 위반")
    }
    let pointer_text = fs::read_to_string(&pointer_path)?;
    let pointer: AssetPointer = serde_json::from_str(&pointer_text)?;
    if pointer.schema_version != "aibrain-team-archive-pointer/v1"
        || !is_lower_hex(&pointer.generation_id)
        || pointer.manifest_sha256 != pointer.generation_id
    {
        bail!("asset pointer 계약 오류")
    }
    parse_rfc3339(&pointer.published_at, "asset publishedAt")?;
    let expected_manifest_path = format!("generations/{}/assets.v2.json", pointer.generation_id);
    if pointer.manifest_path != expected_manifest_path {
        bail!("asset pointer manifest path 오류")
    }
    let manifest_path = checked_relative(&root, &pointer.manifest_path)?;
    let manifest_meta = fs::metadata(&manifest_path)?;
    if manifest_meta.len() > ASSET_MANIFEST_BYTES {
        bail!("asset manifest 제한 위반")
    }
    let manifest_bytes = fs::read(&manifest_path)?;
    let manifest_digest = format!("{:x}", Sha256::digest(&manifest_bytes));
    if manifest_digest != pointer.manifest_sha256 {
        bail!("asset pointer/manifest hash 불일치")
    }
    let file: AssetManifest = serde_json::from_slice(&manifest_bytes)?;
    if file.schema_version != "aibrain-team-archive-assets/v2" {
        bail!("asset manifest schema 오류")
    }
    parse_rfc3339(&file.generated_at, "asset generatedAt")?;
    let policy = rights
        .sources
        .get("projects-by-if")
        .context("projects-by-if rights policy 누락")?;
    if policy.action != "download-allowed"
        || file.policy_digest_algorithm != "canonical-policy-json-v1"
        || file.policy_digest != rights.revision
        || file.source_id != "projects-by-if"
        || file.source_snapshot != "2026-08-25"
        || file.license.spdx != policy.license.as_deref().unwrap_or_default()
        || file.license.url != policy.license_url.as_deref().unwrap_or_default()
        || file.license.attribution != policy.attribution.as_deref().unwrap_or_default()
        || file.license.verified_at != policy.verified_at.as_deref().unwrap_or_default()
        || file.rights_evidence.url != policy.rights_evidence_url.as_deref().unwrap_or_default()
        || file.rights_evidence.final_url != file.rights_evidence.url
        || file.rights_evidence.mime != "text/html"
        || !is_lower_hex(&file.rights_evidence.sha256)
        || file.rights_evidence.bytes > RIGHTS_EVIDENCE_BYTES
    {
        bail!("asset manifest provenance 오류")
    }
    parse_rfc3339(&file.rights_evidence.fetched_at, "rights fetchedAt")?;
    let expected_evidence_path = format!(
        "evidence/sha256/{}/{}.html",
        &file.rights_evidence.sha256[..2],
        file.rights_evidence.sha256
    );
    if file.rights_evidence.relative_path != expected_evidence_path {
        bail!("rights evidence CAS path 오류")
    }
    let evidence_path = checked_relative(&root, &file.rights_evidence.relative_path)?;
    let evidence_bytes = fs::read(evidence_path)?;
    if evidence_bytes.len() != file.rights_evidence.bytes
        || format!("{:x}", Sha256::digest(&evidence_bytes)) != file.rights_evidence.sha256
    {
        bail!("rights evidence bytes/hash 불일치")
    }
    let expected: HashMap<_, _> = catalog
        .iter()
        .filter(|record| record.source == "projects-by-if")
        .filter_map(|record| {
            record
                .media_url
                .as_ref()
                .map(|url| (record.id.as_str(), url.as_str()))
        })
        .collect();
    if expected.len() != 67 || file.records.len() != expected.len() {
        bail!("asset manifest/catalog record 수 불일치")
    }
    let mut stored = HashMap::new();
    let mut total_bytes = 0usize;
    for record in file.records {
        let expected_url = expected
            .get(record.item_id.as_str())
            .context("asset item ID가 catalog에 없습니다")?;
        let parsed_url = reqwest::Url::parse(expected_url)?;
        if record.status != "stored"
            || !is_lower_hex(&record.source_sha256)
            || !is_lower_hex(&record.sha256)
            || record.bytes > 1024 * 1024
            || record.mime != "image/svg+xml"
            || record.source_url != *expected_url
            || record.final_url != record.source_url
            || record.source_path != parsed_url.path()
            || record.attribution != file.license.attribution
            || record.sanitizer_version != "static-svg-v2"
        {
            bail!("asset record 계약 오류")
        }
        let expected_path = format!("media/sha256/{}/{}.svg", &record.sha256[..2], record.sha256);
        if record.relative_path != expected_path {
            bail!("asset CAS path 오류")
        }
        let path = checked_relative(&root, &record.relative_path)?;
        let bytes = fs::read(&path)?;
        if bytes.len() != record.bytes || format!("{:x}", Sha256::digest(&bytes)) != record.sha256 {
            bail!("asset bytes/hash 불일치")
        };
        assert_sanitized_svg(&bytes)?;
        total_bytes = total_bytes
            .checked_add(bytes.len())
            .context("asset 총 크기 overflow")?;
        if total_bytes > MAX_ARCHIVE_ASSET_BYTES {
            bail!("asset 총 크기 제한 위반")
        }
        if stored
            .insert(
                record.item_id,
                StoredAsset {
                    absolute_path: path.to_string_lossy().into_owned(),
                    mime: record.mime,
                },
            )
            .is_some()
        {
            bail!("asset item ID 중복")
        }
    }
    if stored.len() != expected.len() {
        bail!("asset manifest/catalog ID 집합 불일치")
    }
    Ok(StoredAssets {
        records: stored,
        revision: pointer.generation_id,
    })
}

fn resources_by_id(root: &Path, team_id: &str) -> Result<HashMap<String, TeamResourceLink>> {
    Ok(load_team_room_at(root, team_id)?
        .resources
        .into_iter()
        .map(|r| (r.id.clone(), r))
        .collect())
}

fn explicit_items(
    root: &Path,
    team_id: &str,
    node_id: &str,
    links: &[ArchiveLink],
) -> Result<Vec<TeamArchiveItem>> {
    let resources = resources_by_id(root, team_id)?;
    links
        .iter()
        .filter(|link| link.team_id == team_id && link.node_ids.iter().any(|id| id == node_id))
        .map(|link| {
            let r = resources.get(&link.resource_id).with_context(|| {
                format!(
                    "archive link resource가 팀에 없습니다: {team_id}/{}",
                    link.resource_id
                )
            })?;
            Ok(TeamArchiveItem {
                id: r.id.clone(),
                title: r.title.clone(),
                summary: r.summary.clone(),
                item_kind: r.kind.clone(),
                source: "aibrain".into(),
                status: r.status.clone(),
                canonical_ref: Some(r.canonical_ref.clone()),
                local_media_url: None,
                media_kind: "document".into(),
                rights_status: "owned-or-linked".into(),
                download_status: "local-document".into(),
                classification: "explicit-membership".into(),
                review_status: "reviewed".into(),
                tags: r.tags.clone(),
            })
        })
        .collect()
}

fn encode_cursor(cursor: &ArchiveCursor) -> Result<String> {
    Ok(URL_SAFE_NO_PAD.encode(serde_json::to_vec(cursor)?))
}
fn parse_cursor(
    value: Option<&str>,
    revision: &str,
    team_id: &str,
    node_id: &str,
) -> Result<usize> {
    let Some(value) = value else { return Ok(0) };
    if value.len() > MAX_CURSOR_BYTES {
        bail!("archive cursor 제한 위반")
    };
    let cursor: ArchiveCursor = serde_json::from_slice(&URL_SAFE_NO_PAD.decode(value)?)?;
    if cursor.revision != revision || cursor.team_id != team_id || cursor.node_id != node_id {
        bail!("archive cursor scope/revision 불일치")
    }
    Ok(cursor.offset)
}

pub fn load_archive_profiles_at(root: &Path) -> Result<Vec<TeamArchiveProfile>> {
    load_profiles(root).map(|x| x.0)
}

pub fn team_archive_at(root: &Path, team_id: &str) -> Result<TeamArchiveResponse> {
    let (mut profiles, profile_revision) = load_profiles(root)?;
    let links = load_archive_links(root, &profiles)?;
    let mut stored = StoredAssets::default();
    let index = profiles
        .iter()
        .position(|p| p.team_id == team_id)
        .with_context(|| format!("알 수 없는 팀 아카이브: {team_id}"))?;
    if team_id == "uiux-production" {
        let valid: HashSet<_> = profiles[index]
            .nodes
            .iter()
            .map(|n| n.id.as_str())
            .collect();
        let memberships = load_memberships(root, &valid)?;
        let (_, catalog) = catalog_archive_records_at(root)?;
        assert_membership_catalog_identity(&memberships, &catalog)?;
        let rights = load_rights(root)?;
        stored = load_stored_assets(&catalog, &rights)?;
        for node in &mut profiles[index].nodes {
            node.item_count = if node.id == "offline-ready" {
                memberships
                    .iter()
                    .filter(|m| stored.records.contains_key(&m.item_id))
                    .count()
            } else {
                memberships
                    .iter()
                    .filter(|m| m.node_ids.contains(&node.id))
                    .count()
            };
            node.local_ready_count = if node.id == "offline-ready" {
                node.item_count
            } else {
                memberships
                    .iter()
                    .filter(|m| {
                        m.node_ids.contains(&node.id) && stored.records.contains_key(&m.item_id)
                    })
                    .count()
            };
            node.metadata_only_count = node.item_count.saturating_sub(node.local_ready_count)
        }
    } else {
        for node in &mut profiles[index].nodes {
            node.item_count = links
                .iter()
                .filter(|l| l.team_id == team_id && l.node_ids.contains(&node.id))
                .count();
            node.metadata_only_count = node.item_count
        }
    }
    let membership_revision = digest_ref(root, MEMBERSHIP_REF, MAX_MEMBERSHIP_BYTES)?;
    let links_revision = digest_ref(root, ARCHIVE_LINKS_REF, 512 * 1024)?;
    let revision = format!(
        "{:x}",
        Sha256::digest(
            format!(
                "{profile_revision}:{membership_revision}:{links_revision}:{}",
                stored.revision
            )
            .as_bytes()
        )
    );
    Ok(TeamArchiveResponse {
        schema_version: "aibrain-team-archive/v1".into(),
        source_path: format!("{PROFILE_REF} + {MEMBERSHIP_REF} + {ARCHIVE_LINKS_REF}"),
        revision,
        profile: profiles.remove(index),
    })
}

fn catalog_item(
    record: &CatalogArchiveRecord,
    membership: &UiuxMembership,
    rights: &RightsData,
    stored: &StoredAssets,
) -> TeamArchiveItem {
    let local = stored.records.get(&record.id);
    let is_stored = local.is_some();
    let action = rights
        .sources
        .get(&record.source)
        .map(|policy| policy.action.as_str())
        .unwrap_or("rights-pending");
    TeamArchiveItem {
        id: record.id.clone(),
        title: record.title.clone(),
        summary: record
            .product
            .clone()
            .or(record.screen_type.clone())
            .unwrap_or_else(|| record.summary.clone()),
        item_kind: "design-reference".into(),
        source: record.source.clone(),
        status: if record.archived {
            "archived".into()
        } else {
            record
                .evidence_tier
                .clone()
                .unwrap_or_else(|| "reference".into())
        },
        canonical_ref: None,
        local_media_url: local.map(|asset| asset.absolute_path.clone()),
        media_kind: local
            .map(|asset| {
                if asset.mime == "image/svg+xml" {
                    "image"
                } else {
                    "none"
                }
            })
            .unwrap_or("none")
            .into(),
        rights_status: action.into(),
        download_status: if is_stored {
            "local-asset-stored".into()
        } else {
            "metadata-only".into()
        },
        classification: membership.classification.clone(),
        review_status: membership.review_status.clone(),
        tags: record
            .categories
            .iter()
            .chain(record.tags.iter())
            .take(8)
            .cloned()
            .collect(),
    }
}

fn uiux_priority(is_local: bool, is_reviewed: bool) -> (u8, u8) {
    (u8::from(!is_local), u8::from(!is_reviewed))
}

pub fn browse_team_archive_at(
    root: &Path,
    team_id: &str,
    node_id: &str,
    limit: usize,
    cursor: Option<&str>,
) -> Result<TeamArchivePage> {
    if !(1..=30).contains(&limit) {
        bail!("archive page size는 1~30입니다")
    };
    let archive = team_archive_at(root, team_id)?;
    if !archive.profile.nodes.iter().any(|n| n.id == node_id) {
        bail!("알 수 없는 archive node: {team_id}/{node_id}")
    };
    let profiles = load_profiles(root)?.0;
    let links = load_archive_links(root, &profiles)?;
    if team_id != "uiux-production" {
        if cursor.is_some() {
            bail!("문서형 archive cursor는 지원하지 않습니다")
        };
        let items = explicit_items(root, team_id, node_id, &links)?;
        return Ok(TeamArchivePage {
            team_id: team_id.into(),
            node_id: node_id.into(),
            revision: archive.revision,
            local_asset_count: 0,
            total_count: items.len(),
            items,
            next_cursor: None,
        });
    }
    let valid: HashSet<_> = archive
        .profile
        .nodes
        .iter()
        .map(|n| n.id.as_str())
        .collect();
    let memberships = load_memberships(root, &valid)?;
    let (catalog_revision, records) = catalog_archive_records_at(root)?;
    assert_membership_catalog_identity(&memberships, &records)?;
    let rights = load_rights(root)?;
    let stored = load_stored_assets(&records, &rights)?;
    let revision = format!(
        "{:x}",
        Sha256::digest(
            format!(
                "{}:{}:{}:{}",
                archive.revision, catalog_revision, rights.revision, UIUX_SORT_CONTRACT
            )
            .as_bytes()
        )
    );
    let offset = parse_cursor(cursor, &revision, team_id, node_id)?;
    let member_ids: HashSet<_> = if node_id == "offline-ready" {
        memberships
            .iter()
            .filter(|m| stored.records.contains_key(&m.item_id))
            .map(|m| m.item_id.as_str())
            .collect()
    } else {
        memberships
            .iter()
            .filter(|m| m.node_ids.contains(&node_id.to_owned()))
            .map(|m| m.item_id.as_str())
            .collect()
    };
    let membership_by_id: HashMap<_, _> = memberships
        .iter()
        .filter(|membership| member_ids.contains(membership.item_id.as_str()))
        .map(|membership| (membership.item_id.as_str(), membership))
        .collect();
    let mut selected: Vec<_> = records
        .iter()
        .filter(|r| member_ids.contains(r.id.as_str()))
        .collect();
    selected.sort_by(|a, b| {
        let a_membership = membership_by_id
            .get(a.id.as_str())
            .expect("membership identity was validated");
        let b_membership = membership_by_id
            .get(b.id.as_str())
            .expect("membership identity was validated");
        uiux_priority(
            stored.records.contains_key(&a.id),
            a_membership.review_status == "catalog-reviewed",
        )
        .cmp(&uiux_priority(
            stored.records.contains_key(&b.id),
            b_membership.review_status == "catalog-reviewed",
        ))
        .then_with(|| a.id.cmp(&b.id))
    });
    let total = selected.len();
    if offset > total {
        bail!("archive cursor offset 범위 오류")
    };
    let items = selected
        .iter()
        .skip(offset)
        .take(limit)
        .map(|r| {
            catalog_item(
                r,
                membership_by_id
                    .get(r.id.as_str())
                    .expect("membership identity was validated"),
                &rights,
                &stored,
            )
        })
        .collect::<Vec<_>>();
    let next_offset = offset + items.len();
    let next_cursor = (next_offset < total)
        .then(|| {
            encode_cursor(&ArchiveCursor {
                revision: revision.clone(),
                team_id: team_id.into(),
                node_id: node_id.into(),
                offset: next_offset,
            })
        })
        .transpose()?;
    let local_asset_count = selected
        .iter()
        .filter(|record| stored.records.contains_key(&record.id))
        .count();
    Ok(TeamArchivePage {
        team_id: team_id.into(),
        node_id: node_id.into(),
        revision,
        items,
        next_cursor,
        local_asset_count,
        total_count: total,
    })
}

pub fn team_archive_item_at(
    root: &Path,
    team_id: &str,
    node_id: &str,
    item_id: &str,
) -> Result<TeamArchiveItem> {
    if item_id.trim().is_empty() || item_id.len() > 512 {
        bail!("archive item ID 제한 위반")
    }
    let archive = team_archive_at(root, team_id)?;
    if !archive.profile.nodes.iter().any(|node| node.id == node_id) {
        bail!("알 수 없는 archive node: {team_id}/{node_id}")
    }
    let profiles = load_profiles(root)?.0;
    let links = load_archive_links(root, &profiles)?;
    if team_id != "uiux-production" {
        return explicit_items(root, team_id, node_id, &links)?
            .into_iter()
            .find(|item| item.id == item_id)
            .context("archive item이 이 팀/node에 없습니다");
    }
    let valid: HashSet<_> = archive
        .profile
        .nodes
        .iter()
        .map(|node| node.id.as_str())
        .collect();
    let memberships = load_memberships(root, &valid)?;
    let (_, records) = catalog_archive_records_at(root)?;
    assert_membership_catalog_identity(&memberships, &records)?;
    let rights = load_rights(root)?;
    let stored = load_stored_assets(&records, &rights)?;
    let is_member = memberships.iter().any(|membership| {
        membership.item_id == item_id
            && if node_id == "offline-ready" {
                stored.records.contains_key(item_id)
            } else {
                membership.node_ids.iter().any(|id| id == node_id)
            }
    });
    if !is_member {
        bail!("archive item이 이 UIUX node에 없습니다")
    }
    let record = records
        .iter()
        .find(|record| record.id == item_id)
        .context("catalog item이 없습니다")?;
    let membership = memberships
        .iter()
        .find(|membership| membership.item_id == item_id)
        .context("UIUX membership이 없습니다")?;
    Ok(catalog_item(record, membership, &rights, &stored))
}

#[tauri::command]
pub fn team_archive(team_id: String) -> Result<TeamArchiveResponse, String> {
    let root = crate::scanner::repo_root().map_err(|e| e.to_string())?;
    team_archive_at(&root, &team_id).map_err(|e| e.to_string())
}
#[tauri::command]
pub fn browse_team_archive(
    team_id: String,
    node_id: String,
    limit: usize,
    cursor: Option<String>,
) -> Result<TeamArchivePage, String> {
    let root = crate::scanner::repo_root().map_err(|e| e.to_string())?;
    browse_team_archive_at(&root, &team_id, &node_id, limit, cursor.as_deref())
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn team_archive_item(
    team_id: String,
    node_id: String,
    item_id: String,
) -> Result<TeamArchiveItem, String> {
    let root = crate::scanner::repo_root().map_err(|e| e.to_string())?;
    team_archive_item_at(&root, &team_id, &node_id, &item_id).map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::{
        assert_sanitized_svg, browse_team_archive_at, canonical_policy_digest,
        load_archive_profiles_at, team_archive_at, team_archive_item_at, uiux_priority,
        MEDIA_POLICY_REF,
    };
    use crate::team_rooms::TEAM_IDS;
    use std::path::Path;
    fn root() -> std::path::PathBuf {
        Path::new(env!("CARGO_MANIFEST_DIR")).join("../../..")
    }
    #[test]
    fn policy_digest_ignores_formatting_and_object_key_order() {
        let compact = r#"{"schemaVersion":"v1","defaultAction":"hold","sources":[{"sourceId":"a","action":"restricted","reason":"이유"}]}"#;
        let reformatted = "\r\n{\r\n  \"sources\": [{\"reason\": \"이유\", \"action\": \"restricted\", \"sourceId\": \"a\"}],\r\n  \"defaultAction\": \"hold\",\r\n  \"schemaVersion\": \"v1\"\r\n}\r\n";
        assert_eq!(
            canonical_policy_digest(compact).unwrap(),
            canonical_policy_digest(reformatted).unwrap()
        );
        assert_ne!(
            canonical_policy_digest(r#"{"sources":[{"sourceId":"a"},{"sourceId":"b"}]}"#).unwrap(),
            canonical_policy_digest(r#"{"sources":[{"sourceId":"b"},{"sourceId":"a"}]}"#).unwrap()
        );
        assert_ne!(
            canonical_policy_digest(r#"{"action":"hold"}"#).unwrap(),
            canonical_policy_digest(r#"{"action":"allow"}"#).unwrap()
        );
        assert!(canonical_policy_digest(r#"{"ttl":1}"#).is_err());
    }
    #[test]
    fn current_policy_matches_cross_runtime_golden() {
        let text = std::fs::read_to_string(root().join(MEDIA_POLICY_REF)).unwrap();
        assert_eq!(
            canonical_policy_digest(&text).unwrap(),
            "d7a65413851c829b9172678098c7b5545276fd589dc2ff008a2d993b82951177"
        );
    }
    #[test]
    fn profiles_define_one_archive_per_registered_team() {
        let p = load_archive_profiles_at(&root()).unwrap();
        assert_eq!(p.len(), TEAM_IDS.len());
        for team_id in TEAM_IDS {
            let archive = team_archive_at(&root(), team_id)
                .unwrap_or_else(|e| panic!("{team_id} 아카이브를 열 수 없습니다: {e}"));
            assert_eq!(archive.profile.team_id, team_id);
            assert!(archive
                .profile
                .nodes
                .iter()
                .any(|n| n.id == archive.profile.default_node));
            browse_team_archive_at(&root(), team_id, &archive.profile.default_node, 5, None)
                .unwrap_or_else(|e| panic!("{team_id} 기본 노드를 열 수 없습니다: {e}"));
        }
        let ui = p.iter().find(|x| x.team_id == "uiux-production").unwrap();
        for id in [
            "dashboard",
            "homepage",
            "motion",
            "calendar",
            "chart",
            "clock",
            "button",
        ] {
            assert!(ui.nodes.iter().any(|n| n.id == id))
        }
        assert_eq!(ui.default_node, "offline-ready");
        let local =
            browse_team_archive_at(&root(), "uiux-production", "offline-ready", 30, None).unwrap();
        assert_eq!(local.local_asset_count, local.total_count);
        assert!(local
            .items
            .iter()
            .all(|item| item.local_media_url.is_some()));
        let visual = p.iter().find(|x| x.team_id == "visual-validation").unwrap();
        assert!(visual.nodes.iter().any(|n| n.id == "project-evidence"));
        assert!(!visual.nodes.iter().any(|n| n.id == "dashboard"))
    }
    #[test]
    fn uiux_browse_uses_precomputed_membership() {
        let page =
            browse_team_archive_at(&root(), "uiux-production", "dashboard", 5, None).unwrap();
        assert!(!page.items.is_empty());
        assert!(page.items.iter().all(|i| {
            i.canonical_ref.is_none()
                && i.classification == "heuristic-v1"
                && ["candidate", "catalog-reviewed"].contains(&i.review_status.as_str())
        }));
        assert!(page.total_count >= page.items.len())
    }

    #[test]
    fn uiux_sort_contract_prefers_local_then_catalog_reviewed() {
        assert!(uiux_priority(true, false) < uiux_priority(false, true));
        assert!(uiux_priority(false, true) < uiux_priority(false, false));
    }

    #[test]
    fn runtime_svg_gate_rejects_entity_encoded_external_iri() {
        let payload = br#"<svg xmlns="http://www.w3.org/2000/svg"><rect fill="u&#x72;l(&#x68;ttps://attacker.invalid/p.svg)"/></svg>"#;
        assert!(assert_sanitized_svg(payload).is_err())
    }

    #[test]
    fn runtime_svg_gate_accepts_safe_predefined_entities() {
        let payload = br#"<svg xmlns="http://www.w3.org/2000/svg"><title>A &amp; B</title></svg>"#;
        assert!(assert_sanitized_svg(payload).is_ok())
    }
    #[test]
    fn visual_validation_default_has_no_design_specimens() {
        let archive = team_archive_at(&root(), "visual-validation").unwrap();
        let page = browse_team_archive_at(
            &root(),
            "visual-validation",
            &archive.profile.default_node,
            30,
            None,
        )
        .unwrap();
        assert!(page.items.iter().all(|i| i.id != "visual-specimens"));
        assert_eq!(page.total_count, 0)
    }
    #[test]
    fn explicit_links_prevent_broad_kind_leakage() {
        let rust = browse_team_archive_at(&root(), "coding", "rust-tauri", 30, None).unwrap();
        assert!(rust.items.iter().all(|i| i.id != "coding-contract"));
        let prd = browse_team_archive_at(&root(), "pm-strategy", "prd-mvp", 30, None).unwrap();
        assert!(prd
            .items
            .iter()
            .all(|i| i.id != "pm-goal-lock" && i.id != "pm-writing-plans"))
    }

    #[test]
    fn item_detail_is_bound_to_its_team_and_node() {
        let page =
            browse_team_archive_at(&root(), "uiux-production", "dashboard", 1, None).unwrap();
        let item = &page.items[0];
        assert_eq!(
            team_archive_item_at(&root(), "uiux-production", "dashboard", &item.id)
                .unwrap()
                .id,
            item.id
        );
        assert!(
            team_archive_item_at(&root(), "visual-validation", "review-queue", &item.id).is_err()
        )
    }
}
