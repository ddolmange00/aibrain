use crate::team_intelligence_signature::{
    accept_verified_receipt_at, load_latest_cached_receipt_at, read_bounded_utf8,
    reject_duplicate_json_keys, reject_json_string_limits,
    verify_envelope_with_pin_allow_expired_at, VerificationFailure,
};
use crate::team_rooms::TEAM_IDS;
use chrono::{DateTime, Utc};
use serde::{
    de::{Error as DeError, IgnoredAny, MapAccess, Visitor},
    Deserialize, Serialize,
};
use std::{
    collections::{HashMap, HashSet},
    fs,
    fs::OpenOptions,
    io::Write,
    path::{Path, PathBuf},
    sync::atomic::{AtomicU64, Ordering},
    time::{SystemTime, UNIX_EPOCH},
};

pub const SCHEMA_VERSION: &str = "aibrain-team-intelligence/v1";
const BASELINE: &str = include_str!("../../contracts/team-intelligence-v1.example.json");
const MAX_INPUT_BYTES: usize = 4 * 1024 * 1024;
const MAX_TEAMS: usize = 64;
const MAX_KNOWLEDGE: usize = 5_000;
const MAX_EVIDENCE: usize = 10_000;
const MAX_REVIEW_QUEUE: usize = 5_000;
const MAX_ID_BYTES: usize = 256;
const MAX_URI_BYTES: usize = 4_096;
static TEMP_NONCE: AtomicU64 = AtomicU64::new(0);

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BuildProvenance {
    pub app_version: String,
    pub commit: String,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamIntelligenceSource {
    pub kind: String,
    pub label: String,
    pub snapshot_path: String,
    pub trust_status: String,
    pub export_id: Option<String>,
    pub export_sequence: Option<u64>,
    pub key_id: Option<String>,
    pub instance_id: Option<String>,
    pub epoch: Option<u64>,
    pub included_through_event_sequence: Option<u64>,
    pub policy_version: Option<String>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Coverage {
    pub validated: usize,
    pub total: usize,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamSummary {
    pub id: String,
    pub name: String,
    pub purpose: String,
    pub capabilities: Vec<String>,
    pub knowledge_count: usize,
    pub candidate_count: usize,
    pub verified_count: usize,
    pub applied_count: usize,
    pub revalidation_due_count: usize,
    pub rejected_count: usize,
    pub cross_project_adoption_count: usize,
    pub recurrence_prevented_count: usize,
    pub last_verified_at: Option<String>,
    pub latest_learning: Option<KnowledgeView>,
    pub coverage: Coverage,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct KnowledgeView {
    pub id: String,
    pub team_id: String,
    pub title: String,
    pub summary: String,
    pub status: String,
    pub capability_ids: Vec<String>,
    pub project_ids: Vec<String>,
    pub evidence_ids: Vec<String>,
    pub producer_actor: String,
    pub reviewer_actor: Option<String>,
    pub reviewer_independent: bool,
    pub verified_at: Option<String>,
    pub revalidate_after: Option<String>,
    pub observed_outcome: Option<String>,
    pub recurrence_prevented: bool,
    pub evidence_validated: bool,
    pub revalidation_due: bool,
    pub validation_issues: Vec<String>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Evidence {
    pub id: String,
    pub knowledge_id: String,
    pub kind: String,
    pub uri: String,
    pub sha256: Option<String>,
    pub captured_at: String,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ReviewQueueItem {
    pub id: String,
    pub knowledge_id: String,
    pub reason: String,
    pub priority: String,
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamIntelligenceResponse {
    pub schema_version: String,
    pub generated_at: Option<String>,
    pub build: BuildProvenance,
    pub source: TeamIntelligenceSource,
    pub teams: Vec<TeamSummary>,
    pub knowledge: Vec<KnowledgeView>,
    pub evidence: Vec<Evidence>,
    pub review_queue: Vec<ReviewQueueItem>,
    pub warnings: Vec<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct Snapshot {
    schema_version: String,
    generated_at: String,
    source: SnapshotSource,
    teams: Vec<TeamDefinition>,
    knowledge: Vec<KnowledgeItem>,
    evidence: Vec<Evidence>,
    review_queue: Vec<ReviewQueueItem>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum IngressKind {
    Signed,
    LegacyUnsigned,
}

struct IngressVisitor;

impl<'de> Visitor<'de> for IngressVisitor {
    type Value = IngressKind;

    fn expecting(&self, formatter: &mut std::fmt::Formatter) -> std::fmt::Result {
        formatter.write_str("Agent OS signed envelope 또는 Team Intelligence v1 snapshot object")
    }

    fn visit_map<A>(self, mut map: A) -> Result<Self::Value, A::Error>
    where
        A: MapAccess<'de>,
    {
        let mut signed_marker = false;
        let mut schema_version = None;
        while let Some(key) = map.next_key::<String>()? {
            match key.as_str() {
                "schemaVersion" => schema_version = Some(map.next_value::<String>()?),
                "envelopeVersion"
                | "signatureBase64"
                | "payloadBase64"
                | "payloadSha256"
                | "previousExportDigest"
                | "exportId"
                | "sequence"
                | "instanceId"
                | "epoch"
                | "keyId"
                | "algorithm"
                | "audience"
                | "nonce" => {
                    signed_marker = true;
                    map.next_value::<IgnoredAny>()?;
                }
                _ => {
                    map.next_value::<IgnoredAny>()?;
                }
            }
        }
        if signed_marker {
            Ok(IngressKind::Signed)
        } else if schema_version.as_deref() == Some(SCHEMA_VERSION) {
            Ok(IngressKind::LegacyUnsigned)
        } else {
            Err(A::Error::custom(
                "signed marker도 Team Intelligence v1 schemaVersion도 없습니다",
            ))
        }
    }
}

fn ingress_kind(body: &str) -> Result<IngressKind, String> {
    reject_duplicate_json_keys(body, "Team Intelligence 원장")?;
    let mut deserializer = serde_json::Deserializer::from_str(body);
    let kind = serde::Deserializer::deserialize_map(&mut deserializer, IngressVisitor)
        .map_err(|error| format!("Team Intelligence ingress 형식이 잘못되었습니다: {error}"))?;
    deserializer.end().map_err(|error| {
        format!("Team Intelligence ingress 뒤에 허용되지 않은 데이터가 있습니다: {error}")
    })?;
    Ok(kind)
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct SnapshotSource {
    kind: String,
    label: String,
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct TeamDefinition {
    id: String,
    name: String,
    purpose: String,
    capabilities: Vec<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct KnowledgeItem {
    id: String,
    team_id: String,
    title: String,
    summary: String,
    status: String,
    capability_ids: Vec<String>,
    project_ids: Vec<String>,
    evidence_ids: Vec<String>,
    producer_actor: String,
    reviewer_actor: Option<String>,
    #[serde(default)]
    reviewer_independent: bool,
    verified_at: Option<String>,
    revalidate_after: Option<String>,
    observed_outcome: Option<String>,
    #[serde(default)]
    recurrence_prevented: bool,
}

fn build_provenance() -> BuildProvenance {
    BuildProvenance {
        app_version: env!("CARGO_PKG_VERSION").to_string(),
        commit: option_env!("AIBRAIN_BUILD_COMMIT")
            .unwrap_or("unrecorded")
            .to_string(),
    }
}

pub fn snapshot_path() -> Result<PathBuf, String> {
    dirs::data_local_dir()
        .map(|directory| directory.join("aibrain").join("team-intelligence-v1.json"))
        .ok_or_else(|| "Windows LocalAppData 경로를 찾지 못했습니다".to_string())
}

#[tauri::command]
pub fn team_intelligence() -> Result<TeamIntelligenceResponse, String> {
    load_resilient_at(&snapshot_path()?, Utc::now())
}

fn trust_paths(snapshot: &Path) -> Result<(PathBuf, PathBuf, PathBuf), String> {
    #[cfg(test)]
    {
        return Ok((
            snapshot.with_extension("trusted-keys.json"),
            snapshot.with_extension("receipts.sqlite3"),
            snapshot.with_extension("legacy-replay.json"),
        ));
    }
    #[cfg(not(test))]
    let parent = snapshot
        .parent()
        .ok_or_else(|| "Team Intelligence 신뢰 상태 상위 경로가 없습니다".to_string())?;
    #[cfg(not(test))]
    Ok((
        parent.join("trusted-agent-os-keys-v1.json"),
        parent.join("agent-os-receipts-v1.sqlite3"),
        parent.join("agent-os-replay-state-v1.json"),
    ))
}

fn ensure_parent(path: &Path) -> Result<&Path, String> {
    let parent = path
        .parent()
        .ok_or_else(|| "Team Intelligence 원장 상위 경로가 없습니다".to_string())?;
    fs::create_dir_all(parent)
        .map_err(|error| format!("Team Intelligence 원장 폴더를 만들지 못했습니다: {error}"))?;
    Ok(parent)
}

fn temporary_path(path: &Path, purpose: &str) -> PathBuf {
    let timestamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_nanos();
    let nonce = TEMP_NONCE.fetch_add(1, Ordering::Relaxed);
    path.with_extension(format!(
        "{purpose}-{}-{timestamp}-{nonce}.tmp",
        std::process::id()
    ))
}

#[cfg(windows)]
fn replace_file_atomically(source: &Path, destination: &Path) -> std::io::Result<()> {
    use std::{iter, os::windows::ffi::OsStrExt};

    #[link(name = "Kernel32")]
    unsafe extern "system" {
        fn MoveFileExW(
            existing_file_name: *const u16,
            new_file_name: *const u16,
            flags: u32,
        ) -> i32;
    }

    const MOVEFILE_REPLACE_EXISTING: u32 = 0x0000_0001;
    const MOVEFILE_WRITE_THROUGH: u32 = 0x0000_0008;
    let source_wide: Vec<u16> = source
        .as_os_str()
        .encode_wide()
        .chain(iter::once(0))
        .collect();
    let destination_wide: Vec<u16> = destination
        .as_os_str()
        .encode_wide()
        .chain(iter::once(0))
        .collect();
    let result = unsafe {
        MoveFileExW(
            source_wide.as_ptr(),
            destination_wide.as_ptr(),
            MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH,
        )
    };
    if result == 0 {
        Err(std::io::Error::last_os_error())
    } else {
        Ok(())
    }
}

#[cfg(not(windows))]
fn replace_file_atomically(source: &Path, destination: &Path) -> std::io::Result<()> {
    fs::rename(source, destination)
}

fn write_atomic_replacing(path: &Path, body: &str) -> Result<(), String> {
    ensure_parent(path)?;
    let temporary = temporary_path(path, "replace");
    let mut file = OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(&temporary)
        .map_err(|error| format!("Team Intelligence 임시 원장을 쓰지 못했습니다: {error}"))?;
    file.write_all(body.as_bytes())
        .and_then(|_| file.sync_all())
        .map_err(|error| format!("Team Intelligence 임시 원장을 확정하지 못했습니다: {error}"))?;
    drop(file);
    replace_file_atomically(&temporary, path).map_err(|error| {
        let _ = fs::remove_file(&temporary);
        format!("Team Intelligence 정상본을 원자적으로 교체하지 못했습니다: {error}")
    })
}

fn write_create_new_atomic(path: &Path, body: &str) -> Result<bool, String> {
    ensure_parent(path)?;
    let temporary = temporary_path(path, "create");
    let mut file = OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(&temporary)
        .map_err(|error| {
            format!("Team Intelligence 초기 임시 원장을 만들지 못했습니다: {error}")
        })?;
    let write_result = file
        .write_all(body.as_bytes())
        .and_then(|_| file.sync_all());
    drop(file);
    if let Err(error) = write_result {
        let _ = fs::remove_file(&temporary);
        return Err(format!(
            "Team Intelligence 초기 원장을 확정하지 못했습니다: {error}"
        ));
    }
    let created = match fs::hard_link(&temporary, path) {
        Ok(()) => true,
        Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => false,
        Err(error) => {
            let _ = fs::remove_file(&temporary);
            return Err(format!(
                "Team Intelligence 초기 원장을 게시하지 못했습니다: {error}"
            ));
        }
    };
    fs::remove_file(&temporary).map_err(|error| {
        format!("Team Intelligence 초기 임시 원장을 정리하지 못했습니다: {error}")
    })?;
    Ok(created)
}

fn baseline_body(now: DateTime<Utc>) -> Result<String, String> {
    let mut baseline: serde_json::Value = serde_json::from_str(BASELINE)
        .map_err(|error| format!("내장 Team Intelligence 기준선이 잘못되었습니다: {error}"))?;
    baseline["generatedAt"] = serde_json::Value::String(now.to_rfc3339());
    serde_json::to_string_pretty(&baseline)
        .map_err(|error| format!("Team Intelligence 기준선을 생성하지 못했습니다: {error}"))
}

/// 이미 설치된 `manual-baseline` 원장이 등록 팀 명부보다 적은 팀만 담고 있을 때에만
/// 내장 기준선의 빠진 팀 정의를 덧붙인다. 신뢰 경로는 건드리지 않는다:
/// 서명 원장(`agent-os-export`)이거나 지식·근거·검토 항목이 하나라도 있으면 `None`을 돌려준다.
fn merged_manual_baseline_body(body: &str) -> Result<Option<String>, String> {
    let Ok(mut current) = serde_json::from_str::<serde_json::Value>(body) else {
        return Ok(None);
    };
    if current
        .get("source")
        .and_then(|source| source.get("kind"))
        .and_then(|kind| kind.as_str())
        != Some("manual-baseline")
    {
        return Ok(None);
    }
    for key in ["knowledge", "evidence", "reviewQueue"] {
        match current.get(key).and_then(|value| value.as_array()) {
            Some(items) if items.is_empty() => {}
            _ => return Ok(None),
        }
    }
    let Some(current_teams) = current
        .get("teams")
        .and_then(|value| value.as_array())
        .cloned()
    else {
        return Ok(None);
    };
    let baseline: serde_json::Value = serde_json::from_str(BASELINE)
        .map_err(|error| format!("내장 Team Intelligence 기준선이 잘못되었습니다: {error}"))?;
    let baseline_teams = baseline
        .get("teams")
        .and_then(|value| value.as_array())
        .ok_or_else(|| "내장 Team Intelligence 기준선에 팀 명부가 없습니다".to_string())?;
    if current_teams.len() >= baseline_teams.len() {
        return Ok(None);
    }
    let present: HashSet<&str> = current_teams
        .iter()
        .filter_map(|team| team.get("id").and_then(|id| id.as_str()))
        .collect();
    let missing: Vec<serde_json::Value> = baseline_teams
        .iter()
        .filter(|team| {
            team.get("id")
                .and_then(|id| id.as_str())
                .is_some_and(|id| !present.contains(id))
        })
        .cloned()
        .collect();
    if missing.is_empty() {
        return Ok(None);
    }
    let mut teams = current_teams;
    teams.extend(missing);
    current["teams"] = serde_json::Value::Array(teams);
    serde_json::to_string_pretty(&current)
        .map(Some)
        .map_err(|error| format!("Team Intelligence 팀 명부를 병합하지 못했습니다: {error}"))
}

fn load_resilient_at(path: &Path, now: DateTime<Utc>) -> Result<TeamIntelligenceResponse, String> {
    let (registry, receipt_db, legacy_replay) = trust_paths(path)?;
    load_resilient_with_trust_at(
        path,
        &registry,
        &receipt_db,
        &legacy_replay,
        now,
        option_env!("AIBRAIN_AGENT_OS_SERVICE_KEY_SHA256"),
    )
}

fn stale_cached_response(
    receipt_db: &Path,
    reason: &str,
) -> Result<Option<TeamIntelligenceResponse>, String> {
    let Some(cached) = load_latest_cached_receipt_at(receipt_db)? else {
        return Ok(None);
    };
    let mut response: TeamIntelligenceResponse = serde_json::from_str(&cached.projection_json)
        .map_err(|error| format!("Agent OS cached projection이 손상되었습니다: {error}"))?;
    if response.schema_version != SCHEMA_VERSION
        || response.source.trust_status != "trusted-baseline"
    {
        return Err(
            "Agent OS cached projection의 schema 또는 원래 trust 상태가 유효하지 않습니다".into(),
        );
    }
    response.source.trust_status = "stale-receipt".into();
    response.source.label = format!("{} (만료된 receipt)", response.source.label);
    response.source.snapshot_path = receipt_db.to_string_lossy().to_string();
    for item in &mut response.knowledge {
        item.evidence_validated = false;
        item.revalidation_due = false;
        item.validation_issues
            .push("cached receipt는 stale 표시 전용이며 성장 지표에 포함되지 않습니다".into());
    }
    for team in &mut response.teams {
        team.knowledge_count = 0;
        team.candidate_count = 0;
        team.verified_count = 0;
        team.applied_count = 0;
        team.revalidation_due_count = 0;
        team.rejected_count = 0;
        team.cross_project_adoption_count = 0;
        team.recurrence_prevented_count = 0;
        team.last_verified_at = None;
        team.latest_learning = None;
        team.coverage.validated = 0;
    }
    response.evidence.clear();
    response.review_queue.clear();
    response.warnings.insert(
        0,
        format!(
            "{reason}; cached receipt는 stale·metrics 0으로만 표시합니다 (receipt expiresAt={})",
            cached.expires_at
        ),
    );
    Ok(Some(response))
}

fn load_resilient_with_trust_at(
    path: &Path,
    registry: &Path,
    receipt_db: &Path,
    legacy_replay: &Path,
    now: DateTime<Utc>,
    out_of_band_service_fingerprint: Option<&str>,
) -> Result<TeamIntelligenceResponse, String> {
    let last_good = path.with_extension("last-good.json");
    if legacy_replay.is_file() && !receipt_db.exists() {
        return Err(format!(
            "legacy replay JSON은 자동 마이그레이션하지 않습니다: {}. installer가 retired 보관 처리한 뒤 새 epoch sequence 1로 시작해야 합니다",
            legacy_replay.to_string_lossy()
        ));
    }
    if !path.is_file() {
        if let Some(response) = stale_cached_response(
            receipt_db,
            &format!("최신 Agent OS 원장이 없습니다: {}", path.to_string_lossy()),
        )? {
            return Ok(response);
        }
        if receipt_db.exists() {
            return Err(
                "Agent OS receipt DB가 존재하지만 표시 가능한 trusted cached receipt가 없습니다"
                    .into(),
            );
        }
        if last_good.is_file() {
            let mut response = load_snapshot_from_at(&last_good, now)?;
            response.warnings.insert(
                0,
                format!(
                    "최신 원장이 없습니다. 마지막 정상본을 표시합니다: {}",
                    path.to_string_lossy()
                ),
            );
            return Ok(response);
        }
        let body = baseline_body(now)?;
        let _ = write_create_new_atomic(path, &body)?;
    }
    let body = read_bounded_utf8(path, MAX_INPUT_BYTES, "Team Intelligence 원장")?;
    let kind = ingress_kind(&body)?;
    if kind == IngressKind::LegacyUnsigned && receipt_db.exists() {
        return Err(
            "Agent OS receipt DB가 존재해 unsigned snapshot downgrade를 거부했습니다".into(),
        );
    }
    let mut merge_warning = None;
    let body = match merged_manual_baseline_body(&body)? {
        Some(merged) => {
            merge_warning = Some(match write_atomic_replacing(path, &merged) {
                Ok(()) => "등록된 baseline 팀 명부를 기존 manual-baseline 원장에 병합했습니다".to_string(),
                Err(error) => format!(
                    "baseline 팀 명부를 병합했지만 원장 파일을 갱신하지 못했습니다: {error}"
                ),
            });
            merged
        }
        None => body,
    };
    match read_validated_body_with_pin_typed(
        &body,
        path,
        registry,
        receipt_db,
        now,
        out_of_band_service_fingerprint,
    ) {
        Ok((mut response, accepted_body)) => {
            if kind == IngressKind::LegacyUnsigned {
                if let Err(error) = write_atomic_replacing(&last_good, &accepted_body) {
                    response
                        .warnings
                        .insert(0, format!("마지막 정상본을 갱신하지 못했습니다: {error}"));
                }
            }
            if let Some(warning) = merge_warning {
                response.warnings.insert(0, warning);
            }
            Ok(response)
        }
        Err(failure) if kind == IngressKind::Signed && failure.is_expired() => {
            if let Some(response) = stale_cached_response(
                receipt_db,
                &format!("최신 Agent OS 원장이 만료되었습니다: {failure}"),
            )? {
                Ok(response)
            } else {
                Err(failure.to_string())
            }
        }
        Err(failure) => Err(failure.to_string()),
    }
}

fn load_snapshot_from_at(
    path: &Path,
    now: DateTime<Utc>,
) -> Result<TeamIntelligenceResponse, String> {
    let (registry, receipt_db, _) = trust_paths(path)?;
    read_validated_source(path, &registry, &receipt_db, now).map(|(response, _)| response)
}

fn read_validated_source(
    path: &Path,
    registry_path: &Path,
    receipt_db_path: &Path,
    now: DateTime<Utc>,
) -> Result<(TeamIntelligenceResponse, String), String> {
    read_validated_source_with_pin(
        path,
        registry_path,
        receipt_db_path,
        now,
        option_env!("AIBRAIN_AGENT_OS_SERVICE_KEY_SHA256"),
    )
}

fn read_validated_source_with_pin(
    path: &Path,
    registry_path: &Path,
    receipt_db_path: &Path,
    now: DateTime<Utc>,
    out_of_band_service_fingerprint: Option<&str>,
) -> Result<(TeamIntelligenceResponse, String), String> {
    let body = read_bounded_utf8(path, MAX_INPUT_BYTES, "Team Intelligence 원장")?;
    read_validated_body_with_pin_typed(
        &body,
        path,
        registry_path,
        receipt_db_path,
        now,
        out_of_band_service_fingerprint,
    )
    .map_err(|failure| failure.to_string())
}

fn read_validated_body_with_pin_typed(
    body: &str,
    path: &Path,
    registry_path: &Path,
    receipt_db_path: &Path,
    now: DateTime<Utc>,
    out_of_band_service_fingerprint: Option<&str>,
) -> Result<(TeamIntelligenceResponse, String), VerificationFailure> {
    let kind = ingress_kind(body).map_err(VerificationFailure::integrity)?;
    if kind == IngressKind::LegacyUnsigned {
        return response_from_snapshot_body(&body, path, now)
            .map(|response| (response, body.to_owned()))
            .map_err(VerificationFailure::integrity);
    }
    let (receipt, expired) = verify_envelope_with_pin_allow_expired_at(
        &body,
        registry_path,
        receipt_db_path,
        now,
        out_of_band_service_fingerprint,
    )
    .map_err(|failure| {
        VerificationFailure::integrity(format!("Agent OS 서명 체인 오류: {failure}"))
    })?;
    let payload = std::str::from_utf8(&receipt.payload).map_err(|error| {
        VerificationFailure::integrity(format!("Agent OS payload가 UTF-8이 아닙니다: {error}"))
    })?;
    reject_duplicate_json_keys(payload, "Agent OS Team Intelligence payload")
        .map_err(VerificationFailure::integrity)?;
    reject_json_string_limits(payload, "Agent OS Team Intelligence payload")
        .map_err(VerificationFailure::integrity)?;
    let signed_snapshot: Snapshot = serde_json::from_str(payload).map_err(|error| {
        VerificationFailure::integrity(format!(
            "Agent OS payload 원장 형식이 잘못되었습니다: {error}"
        ))
    })?;
    validate_snapshot_shape(&signed_snapshot).map_err(VerificationFailure::integrity)?;
    if receipt.trust_status == "trusted-baseline"
        && (!signed_snapshot.knowledge.is_empty()
            || !signed_snapshot.evidence.is_empty()
            || !signed_snapshot.review_queue.is_empty())
    {
        return Err(VerificationFailure::integrity(
            "proof chain unsupported: v0는 zero-knowledge 서명 기준선만 승인합니다",
        ));
    }
    let signed_team_ids: HashSet<&str> = signed_snapshot
        .teams
        .iter()
        .map(|team| team.id.as_str())
        .collect();
    if signed_team_ids.len() != TEAM_IDS.len()
        || TEAM_IDS
            .iter()
            .any(|team_id| !signed_team_ids.contains(team_id))
    {
        return Err(VerificationFailure::integrity(
            "Agent OS full export에는 등록된 팀 명부가 정확히 포함되어야 합니다",
        ));
    }
    if expired {
        return Err(VerificationFailure::expired(
            "Agent OS export가 만료되었습니다",
        ));
    }
    let mut response =
        response_from_snapshot_body(payload, path, now).map_err(VerificationFailure::integrity)?;
    if response.source.kind != "agent-os-export" {
        return Err(VerificationFailure::integrity(
            "Agent OS 서명 payload source.kind가 agent-os-export가 아닙니다",
        ));
    }
    response.source.trust_status = receipt.trust_status.clone();
    response.source.export_id = Some(receipt.export_id.clone());
    response.source.export_sequence = Some(receipt.sequence);
    response.source.key_id = Some(receipt.key_id.clone());
    response.source.instance_id = Some(receipt.instance_id.clone());
    response.source.epoch = Some(receipt.epoch);
    response.source.included_through_event_sequence = Some(receipt.included_through_event_sequence);
    response.source.policy_version = Some(receipt.policy_version.clone());
    let projection = serde_json::to_string(&response).map_err(|error| {
        VerificationFailure::integrity(format!("Agent OS projection 직렬화 오류: {error}"))
    })?;
    accept_verified_receipt_at(&receipt, receipt_db_path, &projection, now).map_err(|error| {
        VerificationFailure::integrity(format!("Agent OS receipt·cursor 원자 승격 오류: {error}"))
    })?;
    Ok((response, body.to_owned()))
}

#[cfg(test)]
fn load_snapshot_with_trust_and_pin_at(
    path: &Path,
    registry_path: &Path,
    receipt_db_path: &Path,
    now: DateTime<Utc>,
    out_of_band_service_fingerprint: Option<&str>,
) -> Result<TeamIntelligenceResponse, String> {
    read_validated_source_with_pin(
        path,
        registry_path,
        receipt_db_path,
        now,
        out_of_band_service_fingerprint,
    )
    .map(|(response, _)| response)
}

fn response_from_snapshot_body(
    body: &str,
    path: &Path,
    now: DateTime<Utc>,
) -> Result<TeamIntelligenceResponse, String> {
    reject_duplicate_json_keys(body, "Team Intelligence 원장")?;
    reject_json_string_limits(body, "Team Intelligence 원장")?;
    let snapshot: Snapshot = serde_json::from_str(&body)
        .map_err(|error| format!("Team Intelligence 원장 형식이 잘못되었습니다: {error}"))?;
    validate_snapshot_shape(&snapshot)?;

    DateTime::parse_from_rfc3339(&snapshot.generated_at)
        .map_err(|error| format!("generatedAt이 RFC3339 형식이 아닙니다: {error}"))?;
    let trust_status = match snapshot.source.kind.as_str() {
        "manual-baseline" => {
            if !snapshot.knowledge.is_empty()
                || !snapshot.evidence.is_empty()
                || !snapshot.review_queue.is_empty()
            {
                return Err("manual-baseline에는 지식·근거·검토 항목을 넣을 수 없습니다".into());
            }
            "baseline-only"
        }
        "agent-os-export" => "untrusted-export",
        kind => {
            return Err(format!(
                "지원하지 않는 Team Intelligence source.kind입니다: {kind}"
            ))
        }
    };

    let evidence_by_id: HashMap<&str, &Evidence> = snapshot
        .evidence
        .iter()
        .map(|item| (item.id.as_str(), item))
        .collect();
    let teams_by_id: HashMap<&str, &TeamDefinition> = snapshot
        .teams
        .iter()
        .map(|team| (team.id.as_str(), team))
        .collect();
    let mut warnings = Vec::new();
    let mut knowledge = Vec::with_capacity(snapshot.knowledge.len());

    for item in &snapshot.knowledge {
        let mut issues = Vec::new();
        if let Some(team) = teams_by_id.get(item.team_id.as_str()) {
            for capability in &item.capability_ids {
                if !team.capabilities.contains(capability) {
                    issues.push(format!("팀에 없는 역량을 참조합니다: {capability}"));
                }
            }
        } else {
            issues.push("등록되지 않은 팀을 참조합니다".to_string());
        }

        let verified_like = matches!(item.status.as_str(), "verified" | "applied");
        let mut claimed_revalidation_due = false;
        if verified_like {
            issues.push("서명된 Agent OS 검증 체인이 없어 성장 지표에 승격할 수 없습니다".into());
            if item.evidence_ids.is_empty() {
                issues.push("검증 근거가 없습니다".to_string());
            }
            for evidence_id in &item.evidence_ids {
                match evidence_by_id.get(evidence_id.as_str()) {
                    Some(evidence) if evidence.knowledge_id == item.id => {
                        if evidence.uri.trim().is_empty() {
                            issues.push(format!("근거 {evidence_id}의 URI가 비었습니다"));
                        }
                        if DateTime::parse_from_rfc3339(&evidence.captured_at).is_err() {
                            issues.push(format!(
                                "근거 {evidence_id}의 capturedAt이 RFC3339 형식이 아닙니다"
                            ));
                        }
                        match evidence.sha256.as_deref() {
                            Some(hash)
                                if hash.len() == 64
                                    && hash.chars().all(|character| {
                                        character.is_ascii_digit()
                                            || ('a'..='f').contains(&character)
                                    }) => {}
                            _ => issues
                                .push(format!("근거 {evidence_id}의 소문자 SHA-256이 필요합니다")),
                        }
                    }
                    Some(_) => issues.push(format!("근거 {evidence_id}가 다른 지식을 가리킵니다")),
                    None => issues.push(format!("근거 {evidence_id}를 찾을 수 없습니다")),
                }
            }
            if !item.reviewer_independent {
                issues.push("독립 검수가 아닙니다".to_string());
            }
            match item.reviewer_actor.as_deref() {
                Some(reviewer) if reviewer != item.producer_actor => {}
                Some(_) => issues.push("생산자와 검수자가 같습니다".to_string()),
                None => issues.push("검수자가 없습니다".to_string()),
            }
            match item.verified_at.as_deref() {
                Some(value) if DateTime::parse_from_rfc3339(value).is_ok() => {}
                Some(_) => issues.push("verifiedAt이 RFC3339 형식이 아닙니다".into()),
                None => issues.push("검증 시각이 없습니다".into()),
            }
            claimed_revalidation_due = match item.revalidate_after.as_deref() {
                Some(value) => match DateTime::parse_from_rfc3339(value) {
                    Ok(deadline) => deadline.with_timezone(&Utc) <= now,
                    Err(_) => {
                        issues.push("revalidateAfter가 RFC3339 형식이 아닙니다".into());
                        true
                    }
                },
                None => {
                    issues.push("재검증 기한이 없습니다".into());
                    true
                }
            };
        }

        let evidence_validated = false;
        if claimed_revalidation_due {
            issues.push("미신뢰 입력의 재검증 기한은 운영 액션으로 집계하지 않습니다".into());
        }
        if verified_like {
            warnings.push(format!(
                "{}는 성장 지표에서 제외했습니다: {}",
                item.id,
                issues.join(", ")
            ));
        }
        knowledge.push(KnowledgeView {
            id: item.id.clone(),
            team_id: item.team_id.clone(),
            title: item.title.clone(),
            summary: item.summary.clone(),
            status: item.status.clone(),
            capability_ids: item.capability_ids.clone(),
            project_ids: item.project_ids.clone(),
            evidence_ids: item.evidence_ids.clone(),
            producer_actor: item.producer_actor.clone(),
            reviewer_actor: item.reviewer_actor.clone(),
            reviewer_independent: item.reviewer_independent,
            verified_at: item.verified_at.clone(),
            revalidate_after: item.revalidate_after.clone(),
            observed_outcome: item.observed_outcome.clone(),
            recurrence_prevented: item.recurrence_prevented,
            evidence_validated,
            revalidation_due: evidence_validated && claimed_revalidation_due,
            validation_issues: issues,
        });
    }

    let teams = snapshot
        .teams
        .into_iter()
        .map(|team| summarize_team(team, &knowledge))
        .collect();
    let review_queue = if trust_status == "untrusted-export" {
        if !snapshot.review_queue.is_empty() {
            warnings.push(format!(
                "미신뢰 Agent OS 검토 항목 {}건을 운영 대기열에서 제외했습니다",
                snapshot.review_queue.len()
            ));
        }
        Vec::new()
    } else {
        snapshot.review_queue
    };
    let response = TeamIntelligenceResponse {
        schema_version: snapshot.schema_version,
        generated_at: Some(snapshot.generated_at),
        build: build_provenance(),
        source: TeamIntelligenceSource {
            kind: snapshot.source.kind,
            label: snapshot.source.label,
            snapshot_path: path.to_string_lossy().to_string(),
            trust_status: trust_status.into(),
            export_id: None,
            export_sequence: None,
            key_id: None,
            instance_id: None,
            epoch: None,
            included_through_event_sequence: None,
            policy_version: None,
        },
        teams,
        knowledge,
        evidence: snapshot.evidence,
        review_queue,
        warnings,
    };
    Ok(response)
}

fn validate_snapshot_shape(snapshot: &Snapshot) -> Result<(), String> {
    if snapshot.schema_version != SCHEMA_VERSION {
        return Err(format!(
            "지원하지 않는 Team Intelligence 스키마입니다: {}",
            snapshot.schema_version
        ));
    }
    if snapshot.teams.len() > MAX_TEAMS
        || snapshot.knowledge.len() > MAX_KNOWLEDGE
        || snapshot.evidence.len() > MAX_EVIDENCE
        || snapshot.review_queue.len() > MAX_REVIEW_QUEUE
    {
        return Err(format!(
            "Team Intelligence 항목 상한을 초과했습니다 (teams {MAX_TEAMS}, knowledge {MAX_KNOWLEDGE}, evidence {MAX_EVIDENCE}, reviewQueue {MAX_REVIEW_QUEUE})"
        ));
    }
    let valid_id = |value: &str| {
        !value.trim().is_empty() && value.trim() == value && value.len() <= MAX_ID_BYTES
    };
    let mut team_ids = HashSet::new();
    for team in &snapshot.teams {
        if !valid_id(&team.id) || !team_ids.insert(team.id.as_str()) {
            return Err(format!("팀 ID가 비었거나 중복되었습니다: {}", team.id));
        }
        if team.name.is_empty() || team.purpose.is_empty() || team.capabilities.len() > 256 {
            return Err(format!(
                "팀 {}의 이름·목적·역량 수가 유효하지 않습니다",
                team.id
            ));
        }
        let mut capabilities = HashSet::new();
        if team
            .capabilities
            .iter()
            .any(|item| !valid_id(item) || !capabilities.insert(item.as_str()))
        {
            return Err(format!(
                "팀 {}의 역량 ID가 비었거나 중복되었습니다",
                team.id
            ));
        }
    }
    let mut knowledge_ids = HashSet::new();
    for item in &snapshot.knowledge {
        if !valid_id(&item.id)
            || !valid_id(&item.team_id)
            || !knowledge_ids.insert(item.id.as_str())
        {
            return Err(format!("지식 ID가 비었거나 중복되었습니다: {}", item.id));
        }
        if item.title.is_empty()
            || item.summary.is_empty()
            || item.capability_ids.len() > 256
            || item.project_ids.len() > 256
            || item.evidence_ids.len() > 256
        {
            return Err(format!(
                "지식 {}의 필드 또는 참조 수가 유효하지 않습니다",
                item.id
            ));
        }
        if !matches!(
            item.status.as_str(),
            "candidate" | "verified" | "applied" | "rejected" | "superseded"
        ) {
            return Err(format!("지원하지 않는 지식 상태입니다: {}", item.status));
        }
        for (name, values) in [
            ("capabilityIds", &item.capability_ids),
            ("projectIds", &item.project_ids),
            ("evidenceIds", &item.evidence_ids),
        ] {
            let mut unique = HashSet::new();
            if values
                .iter()
                .any(|value| !valid_id(value) || !unique.insert(value.as_str()))
            {
                return Err(format!(
                    "지식 {}의 {name}가 비었거나 중복되었습니다",
                    item.id
                ));
            }
        }
    }
    let mut evidence_ids = HashSet::new();
    for item in &snapshot.evidence {
        if !valid_id(&item.id)
            || !valid_id(&item.knowledge_id)
            || item.kind.is_empty()
            || item.uri.is_empty()
            || item.uri.len() > MAX_URI_BYTES
            || !evidence_ids.insert(item.id.as_str())
        {
            return Err(format!("근거 ID가 비었거나 중복되었습니다: {}", item.id));
        }
        if !knowledge_ids.contains(item.knowledge_id.as_str()) {
            return Err(format!("근거 {}가 없는 지식을 참조합니다", item.id));
        }
    }
    let mut review_ids = HashSet::new();
    for item in &snapshot.review_queue {
        if !valid_id(&item.id)
            || !valid_id(&item.knowledge_id)
            || item.reason.is_empty()
            || !valid_id(&item.priority)
            || !review_ids.insert(item.id.as_str())
        {
            return Err(format!("검토 ID가 비었거나 중복되었습니다: {}", item.id));
        }
        if !knowledge_ids.contains(item.knowledge_id.as_str()) {
            return Err(format!("검토 {}가 없는 지식을 참조합니다", item.id));
        }
    }
    Ok(())
}

fn summarize_team(team: TeamDefinition, knowledge: &[KnowledgeView]) -> TeamSummary {
    let items: Vec<&KnowledgeView> = knowledge
        .iter()
        .filter(|item| item.team_id == team.id)
        .collect();
    let fresh = |item: &&KnowledgeView| item.evidence_validated && !item.revalidation_due;
    let validated_capabilities: HashSet<&str> = items
        .iter()
        .filter(|item| fresh(item))
        .flat_map(|item| item.capability_ids.iter().map(String::as_str))
        .collect();
    let mut latest: Vec<&KnowledgeView> = items
        .iter()
        .copied()
        .filter(|item| fresh(&item) && item.verified_at.is_some())
        .collect();
    latest.sort_by_key(|item| {
        std::cmp::Reverse(
            item.verified_at
                .as_deref()
                .and_then(|value| DateTime::parse_from_rfc3339(value).ok()),
        )
    });
    TeamSummary {
        id: team.id,
        name: team.name,
        purpose: team.purpose,
        capabilities: team.capabilities.clone(),
        knowledge_count: items.len(),
        candidate_count: items
            .iter()
            .filter(|item| item.status == "candidate")
            .count(),
        verified_count: items
            .iter()
            .filter(|item| item.status == "verified" && fresh(item))
            .count(),
        applied_count: items
            .iter()
            .filter(|item| item.status == "applied" && fresh(item))
            .count(),
        revalidation_due_count: items
            .iter()
            .filter(|item| item.evidence_validated && item.revalidation_due)
            .count(),
        rejected_count: items
            .iter()
            .filter(|item| item.status == "rejected")
            .count(),
        cross_project_adoption_count: items
            .iter()
            .filter(|item| {
                item.status == "applied"
                    && fresh(item)
                    && item.project_ids.iter().collect::<HashSet<_>>().len() >= 2
            })
            .count(),
        recurrence_prevented_count: items
            .iter()
            .filter(|item| {
                item.status == "applied"
                    && fresh(item)
                    && item.recurrence_prevented
                    && item
                        .observed_outcome
                        .as_deref()
                        .is_some_and(|value| !value.trim().is_empty())
            })
            .count(),
        last_verified_at: latest.first().and_then(|item| item.verified_at.clone()),
        latest_learning: latest.first().map(|item| (*item).clone()),
        coverage: Coverage {
            validated: team
                .capabilities
                .iter()
                .filter(|capability| validated_capabilities.contains(capability.as_str()))
                .count(),
            total: team.capabilities.len(),
        },
    }
}

#[cfg(test)]
mod tests {
    use super::{
        load_resilient_at, load_resilient_with_trust_at, load_snapshot_from_at,
        load_snapshot_with_trust_and_pin_at, temporary_path, BASELINE,
    };
    use crate::team_rooms::TEAM_IDS;
    use chrono::{TimeZone, Utc};
    use std::{
        path::PathBuf,
        time::{SystemTime, UNIX_EPOCH},
    };

    fn path(label: &str) -> PathBuf {
        let nonce = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        std::env::temp_dir().join(format!(
            "aibrain-team-{label}-{}-{nonce}.json",
            std::process::id()
        ))
    }
    fn write(label: &str, body: &str) -> PathBuf {
        let target = path(label);
        std::fs::write(&target, body).unwrap();
        target
    }
    fn now() -> chrono::DateTime<Utc> {
        Utc.with_ymd_and_hms(2026, 8, 28, 14, 0, 0).unwrap()
    }

    #[test]
    fn fresh_profile_initializes_registered_team_baseline() {
        let target = path("fresh");
        let response = load_resilient_at(&target, now()).unwrap();
        assert!(target.is_file());
        assert_eq!(response.source.kind, "manual-baseline");
        assert_eq!(response.source.trust_status, "baseline-only");
        assert_eq!(
            response
                .teams
                .iter()
                .map(|team| team.id.as_str())
                .collect::<Vec<_>>(),
            TEAM_IDS,
            "기준선 계약은 등록된 팀 명부와 정확히 같아야 합니다"
        );
        let expected_generated_at = now().to_rfc3339();
        assert_eq!(
            response.generated_at.as_deref(),
            Some(expected_generated_at.as_str())
        );
        std::fs::remove_file(&target).unwrap();
        std::fs::remove_file(target.with_extension("last-good.json")).unwrap();
    }

    #[test]
    fn stale_manual_baseline_absorbs_missing_registered_teams() {
        let mut trimmed: serde_json::Value = serde_json::from_str(BASELINE).unwrap();
        let kept = trimmed["teams"].as_array().unwrap()[..8].to_vec();
        trimmed["teams"] = serde_json::Value::Array(kept);
        let target = write(
            "stale-baseline",
            &serde_json::to_string_pretty(&trimmed).unwrap(),
        );

        let response = load_resilient_at(&target, now()).unwrap();

        assert_eq!(
            response
                .teams
                .iter()
                .map(|team| team.id.as_str())
                .collect::<Vec<_>>(),
            TEAM_IDS,
            "설치된 manual-baseline 원장은 등록 팀 명부 전체를 담아야 합니다"
        );
        assert!(response
            .warnings
            .iter()
            .any(|warning| warning.contains("baseline 팀 명부")));
        let persisted: serde_json::Value =
            serde_json::from_str(&std::fs::read_to_string(&target).unwrap()).unwrap();
        assert_eq!(
            persisted["teams"].as_array().unwrap().len(),
            TEAM_IDS.len(),
            "병합 결과가 원장 파일에도 남아야 합니다"
        );

        let mut export = trimmed.clone();
        export["source"]["kind"] = serde_json::Value::String("agent-os-export".into());
        let export_target = write(
            "stale-export",
            &serde_json::to_string_pretty(&export).unwrap(),
        );
        let export_response = load_resilient_at(&export_target, now()).unwrap();
        assert_eq!(
            export_response.teams.len(),
            8,
            "manual-baseline이 아닌 원장은 병합 대상이 아닙니다"
        );

        std::fs::remove_file(&target).unwrap();
        std::fs::remove_file(target.with_extension("last-good.json")).unwrap();
        std::fs::remove_file(&export_target).unwrap();
        std::fs::remove_file(export_target.with_extension("last-good.json")).unwrap();
    }

    #[test]
    fn manual_baseline_rejects_growth_records() {
        let body = BASELINE.replace(
            "\"knowledge\": []",
            "\"knowledge\": [{\"id\":\"K-1\",\"teamId\":\"coding\",\"title\":\"x\",\"summary\":\"x\",\"status\":\"candidate\",\"capabilityIds\":[],\"projectIds\":[],\"evidenceIds\":[],\"producerActor\":\"x\",\"reviewerActor\":null,\"reviewerIndependent\":false,\"verifiedAt\":null,\"revalidateAfter\":null,\"observedOutcome\":null,\"recurrencePrevented\":false}]",
        );
        let target = write("manual-growth", &body);
        let error = load_snapshot_from_at(&target, now()).unwrap_err();
        assert!(error.contains("manual-baseline"));
        std::fs::remove_file(target).unwrap();
    }

    #[test]
    fn duplicate_team_ids_are_rejected() {
        let body = BASELINE.replace("\"teams\": [", "\"teams\": [{\"id\":\"pm-strategy\",\"name\":\"duplicate\",\"purpose\":\"x\",\"capabilities\":[]},");
        let target = write("duplicate-team", &body);
        let error = load_snapshot_from_at(&target, now()).unwrap_err();
        assert!(error.contains("중복"));
        std::fs::remove_file(target).unwrap();
    }

    #[test]
    fn unsigned_agent_os_export_never_counts_as_growth() {
        let target = write(
            "unsigned",
            r#"{"schemaVersion":"aibrain-team-intelligence/v1","generatedAt":"2025-01-01T00:00:00Z","source":{"kind":"agent-os-export","label":"Agent OS"},"teams":[{"id":"coding","name":"Coding","purpose":"Build","capabilities":["implementation"]}],"knowledge":[{"id":"K-1","teamId":"coding","title":"Claim","summary":"Untrusted","status":"applied","capabilityIds":["implementation"],"projectIds":["crypto","stock"],"evidenceIds":["E-1"],"producerActor":"coder","reviewerActor":"reviewer","reviewerIndependent":true,"verifiedAt":"bad","revalidateAfter":"bad","observedOutcome":"claimed","recurrencePrevented":true}],"evidence":[{"id":"E-1","knowledgeId":"K-1","kind":"test","uri":"artifact://missing","sha256":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","capturedAt":"2026-08-28T12:00:00Z"}],"reviewQueue":[{"id":"R-1","knowledgeId":"K-1","reason":"self reported","priority":"high"}]}"#,
        );
        let response = load_snapshot_from_at(&target, now()).unwrap();
        let team = &response.teams[0];
        assert_eq!(team.applied_count, 0);
        assert_eq!(team.cross_project_adoption_count, 0);
        assert_eq!(team.recurrence_prevented_count, 0);
        assert_eq!(team.coverage.validated, 0);
        assert!(!response.knowledge[0].revalidation_due);
        assert_eq!(team.revalidation_due_count, 0);
        assert!(response.review_queue.is_empty());
        assert!(response.knowledge[0]
            .validation_issues
            .iter()
            .any(|issue| issue.contains("verifiedAt")));
        assert!(response.knowledge[0]
            .validation_issues
            .iter()
            .any(|issue| issue.contains("서명")));
        std::fs::remove_file(target).unwrap();
    }

    #[test]
    fn malformed_present_primary_fails_closed_instead_of_hiding_behind_last_good() {
        let target = write("fallback", BASELINE);
        load_resilient_at(&target, now()).unwrap();
        std::fs::write(&target, "{partial").unwrap();
        let error = load_resilient_at(&target, now()).unwrap_err();
        assert!(error.contains("ingress") || error.contains("JSON"));
        std::fs::remove_file(&target).unwrap();
        std::fs::remove_file(target.with_extension("last-good.json")).unwrap();
    }

    #[test]
    fn missing_primary_prefers_last_good_without_creating_baseline() {
        let target = path("missing-primary");
        let last_good = target.with_extension("last-good.json");
        std::fs::write(&last_good, BASELINE.replace("수동 기준선", "보존된 정상본")).unwrap();

        let response = load_resilient_at(&target, now()).unwrap();

        assert!(!target.exists());
        assert!(response.source.label.starts_with("보존된 정상본"));
        assert_eq!(response.source.snapshot_path, last_good.to_string_lossy());
        assert!(response.warnings[0].contains("최신 원장이 없습니다"));
        std::fs::remove_file(last_good).unwrap();
    }

    #[test]
    fn caches_the_exact_validated_primary_bytes() {
        let target = write("exact-cache", BASELINE);
        load_resilient_at(&target, now()).unwrap();
        let cached = std::fs::read_to_string(target.with_extension("last-good.json")).unwrap();
        assert_eq!(cached, BASELINE);
        std::fs::remove_file(&target).unwrap();
        std::fs::remove_file(target.with_extension("last-good.json")).unwrap();
    }

    #[test]
    fn duplicate_knowledge_arrays_are_rejected() {
        let body = BASELINE
            .replace("\"source\": {\n    \"kind\": \"manual-baseline\"", "\"source\": {\n    \"kind\": \"agent-os-export\"")
            .replace(
                "\"knowledge\": []",
                "\"knowledge\": [{\"id\":\"K-1\",\"teamId\":\"coding\",\"title\":\"x\",\"summary\":\"x\",\"status\":\"candidate\",\"capabilityIds\":[\"implementation\",\"implementation\"],\"projectIds\":[\"crypto\",\"crypto\"],\"evidenceIds\":[],\"producerActor\":\"x\",\"reviewerActor\":null,\"reviewerIndependent\":false,\"verifiedAt\":null,\"revalidateAfter\":null,\"observedOutcome\":null,\"recurrencePrevented\":false}]",
            );
        let target = write("duplicate-arrays", &body);
        let error = load_snapshot_from_at(&target, now()).unwrap_err();
        assert!(error.contains("중복"));
        std::fs::remove_file(target).unwrap();
    }

    #[test]
    fn whitespace_variant_array_ids_are_rejected() {
        let body = BASELINE
            .replace(
                "\"source\": {\n    \"kind\": \"manual-baseline\"",
                "\"source\": {\n    \"kind\": \"agent-os-export\"",
            )
            .replace(
                "\"knowledge\": []",
                "\"knowledge\": [{\"id\":\"K-1\",\"teamId\":\"coding\",\"title\":\"x\",\"summary\":\"x\",\"status\":\"candidate\",\"capabilityIds\":[\"implementation\",\" implementation\"],\"projectIds\":[],\"evidenceIds\":[],\"producerActor\":\"x\",\"reviewerActor\":null,\"reviewerIndependent\":false,\"verifiedAt\":null,\"revalidateAfter\":null,\"observedOutcome\":null,\"recurrencePrevented\":false}]",
            );
        let target = write("whitespace-arrays", &body);
        let error = load_snapshot_from_at(&target, now()).unwrap_err();
        assert!(error.contains("비었거나 중복"));
        std::fs::remove_file(target).unwrap();
    }

    #[test]
    fn temporary_paths_are_unique_within_one_process() {
        let target = path("temp-unique");
        assert_ne!(
            temporary_path(&target, "replace"),
            temporary_path(&target, "replace")
        );
    }

    #[test]
    fn last_good_cache_failure_is_visible() {
        let target = write("cache-warning", BASELINE);
        let last_good = target.with_extension("last-good.json");
        std::fs::create_dir(&last_good).unwrap();

        let response = load_resilient_at(&target, now()).unwrap();

        assert!(response
            .warnings
            .iter()
            .any(|warning| warning.contains("정상본을 갱신하지 못했습니다")));
        std::fs::remove_file(target).unwrap();
        std::fs::remove_dir(last_good).unwrap();
    }
    fn signed_now() -> chrono::DateTime<Utc> {
        Utc.with_ymd_and_hms(2026, 8, 29, 0, 1, 0).unwrap()
    }

    #[test]
    fn signed_zero_growth_export_is_a_trusted_baseline_with_chain_provenance() {
        let payload: serde_json::Value = serde_json::from_str(BASELINE).unwrap();
        let mut payload = payload;
        payload["source"]["kind"] = serde_json::json!("agent-os-export");
        payload["source"]["label"] = serde_json::json!("Agent OS");
        let (body, registry, replay) =
            crate::team_intelligence_signature::tests::fixture_with_payload(
                "service-isolated",
                payload,
            );
        let target = write("signed-zero", &body);

        let pin = crate::team_intelligence_signature::tests::registry_fingerprint(&registry);
        let response = load_snapshot_with_trust_and_pin_at(
            &target,
            &registry,
            &replay,
            signed_now(),
            Some(&pin),
        )
        .unwrap();

        assert_eq!(response.source.trust_status, "trusted-baseline");
        assert_eq!(response.source.export_sequence, Some(1));
        assert_eq!(response.source.key_id.as_deref(), Some("key-a"));
        assert_eq!(
            response
                .teams
                .iter()
                .map(|team| team.verified_count)
                .sum::<usize>(),
            0
        );
        assert!(replay.is_file());
        std::fs::remove_file(target).unwrap();
        std::fs::remove_file(registry).unwrap();
        std::fs::remove_file(replay).unwrap();
    }

    #[test]
    fn signed_growth_is_rejected_before_replay_state_advances() {
        let payload = serde_json::json!({
            "schemaVersion":"aibrain-team-intelligence/v1","generatedAt":"2026-08-29T00:00:00Z",
            "source":{"kind":"agent-os-export","label":"Agent OS"},
            "teams":[{"id":"coding","name":"Coding","purpose":"Build","capabilities":["implementation"]}],
            "knowledge":[{"id":"K-1","teamId":"coding","title":"claim","summary":"unsupported","status":"verified","capabilityIds":["implementation"],"projectIds":[],"evidenceIds":[],"producerActor":"producer","reviewerActor":"reviewer","reviewerIndependent":true,"verifiedAt":"2026-08-29T00:00:00Z","revalidateAfter":"2026-09-29T00:00:00Z","observedOutcome":null,"recurrencePrevented":false}],
            "evidence":[],"reviewQueue":[]
        });
        let (body, registry, replay) =
            crate::team_intelligence_signature::tests::fixture_with_payload(
                "service-isolated",
                payload,
            );
        let target = write("signed-growth", &body);

        let pin = crate::team_intelligence_signature::tests::registry_fingerprint(&registry);
        let error = load_snapshot_with_trust_and_pin_at(
            &target,
            &registry,
            &replay,
            signed_now(),
            Some(&pin),
        )
        .unwrap_err();

        assert!(error.contains("proof chain unsupported"));
        assert!(!replay.exists());
        std::fs::remove_file(target).unwrap();
        std::fs::remove_file(registry).unwrap();
    }

    #[test]
    fn self_asserted_service_class_without_out_of_band_pin_cannot_raise_metrics() {
        let mut payload: serde_json::Value = serde_json::from_str(BASELINE).unwrap();
        payload["source"]["kind"] = serde_json::json!("agent-os-export");
        payload["source"]["label"] = serde_json::json!("Agent OS self-asserted");
        payload["knowledge"] = serde_json::json!([{
            "id":"K-1","teamId":"coding","title":"claim","summary":"same-user claim",
            "status":"verified","capabilityIds":["implementation"],"projectIds":["crypto"],
            "evidenceIds":["E-1"],"producerActor":"producer","reviewerActor":"reviewer",
            "reviewerIndependent":true,"verifiedAt":"2026-08-29T00:00:00Z",
            "revalidateAfter":"2026-09-29T00:00:00Z","observedOutcome":null,
            "recurrencePrevented":false
        }]);
        payload["evidence"] = serde_json::json!([{
            "id":"E-1","knowledgeId":"K-1","kind":"test","uri":"artifact://claim",
            "sha256":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
            "capturedAt":"2026-08-29T00:00:00Z"
        }]);
        let (body, registry, replay) =
            crate::team_intelligence_signature::tests::fixture_with_payload(
                "service-isolated",
                payload,
            );
        let target = write("self-asserted-service", &body);

        let response =
            load_snapshot_with_trust_and_pin_at(&target, &registry, &replay, signed_now(), None)
                .unwrap();

        assert_eq!(response.source.trust_status, "signed-untrusted");
        assert!(!response.knowledge[0].evidence_validated);
        assert_eq!(
            response
                .teams
                .iter()
                .map(|team| team.verified_count)
                .sum::<usize>(),
            0
        );
        assert_eq!(
            response
                .teams
                .iter()
                .map(|team| team.applied_count)
                .sum::<usize>(),
            0
        );
        assert!(
            replay.exists(),
            "미신뢰 관측 stream도 독립 replay namespace를 유지해야 합니다"
        );
        std::fs::remove_file(target).unwrap();
        std::fs::remove_file(registry).unwrap();
        std::fs::remove_file(replay).unwrap();
    }

    #[test]
    fn trusted_full_baseline_requires_every_registered_team() {
        let payload = serde_json::json!({
            "schemaVersion":"aibrain-team-intelligence/v1","generatedAt":"2026-08-29T00:00:00Z",
            "source":{"kind":"agent-os-export","label":"Agent OS"},
            "teams":[],"knowledge":[],"evidence":[],"reviewQueue":[]
        });
        let (body, registry, replay) =
            crate::team_intelligence_signature::tests::fixture_with_payload(
                "service-isolated",
                payload,
            );
        let target = write("signed-empty-teams", &body);

        let pin = crate::team_intelligence_signature::tests::registry_fingerprint(&registry);
        let error = load_snapshot_with_trust_and_pin_at(
            &target,
            &registry,
            &replay,
            signed_now(),
            Some(&pin),
        )
        .unwrap_err();

        assert!(error.contains("등록된 팀 명부"));
        assert!(!replay.exists());
        std::fs::remove_file(target).unwrap();
        std::fs::remove_file(registry).unwrap();
    }

    #[test]
    fn signed_payload_unknown_fields_are_rejected_before_replay_state_advances() {
        let mut payload: serde_json::Value = serde_json::from_str(BASELINE).unwrap();
        payload["source"]["kind"] = serde_json::json!("agent-os-export");
        payload["ambiguousAuthorization"] = serde_json::json!(true);
        let (body, registry, replay) =
            crate::team_intelligence_signature::tests::fixture_with_payload(
                "service-isolated",
                payload,
            );
        let target = write("signed-unknown-payload", &body);

        let pin = crate::team_intelligence_signature::tests::registry_fingerprint(&registry);
        let error = load_snapshot_with_trust_and_pin_at(
            &target,
            &registry,
            &replay,
            signed_now(),
            Some(&pin),
        )
        .unwrap_err();

        assert!(error.contains("unknown") || error.contains("알 수 없는"));
        assert!(!replay.exists());
        std::fs::remove_file(target).unwrap();
        std::fs::remove_file(registry).unwrap();
    }

    #[test]
    fn missing_and_expired_signed_primary_use_receipt_only_as_stale_metrics_zero() {
        let mut payload: serde_json::Value = serde_json::from_str(BASELINE).unwrap();
        payload["source"]["kind"] = serde_json::json!("agent-os-export");
        payload["source"]["label"] = serde_json::json!("Agent OS");
        let (body, registry, receipt_db) =
            crate::team_intelligence_signature::tests::fixture_with_payload(
                "service-isolated",
                payload,
            );
        let target = write("stale-receipt", &body);
        let legacy = path("legacy-unused");
        let pin = crate::team_intelligence_signature::tests::registry_fingerprint(&registry);
        let accepted = load_resilient_with_trust_at(
            &target,
            &registry,
            &receipt_db,
            &legacy,
            signed_now(),
            Some(&pin),
        )
        .unwrap();
        assert_eq!(accepted.source.trust_status, "trusted-baseline");

        let connection = rusqlite::Connection::open(&receipt_db).unwrap();
        let before: (i64, i64, i64) = (
            connection
                .query_row("SELECT COUNT(*) FROM accepted_receipts", [], |row| {
                    row.get(0)
                })
                .unwrap(),
            connection
                .query_row("SELECT COUNT(*) FROM replay_nonces", [], |row| row.get(0))
                .unwrap(),
            connection
                .query_row("SELECT last_sequence FROM replay_streams", [], |row| {
                    row.get(0)
                })
                .unwrap(),
        );
        drop(connection);

        std::fs::remove_file(&target).unwrap();
        let missing = load_resilient_with_trust_at(
            &target,
            &registry,
            &receipt_db,
            &legacy,
            signed_now(),
            Some(&pin),
        )
        .unwrap();
        assert_eq!(missing.source.trust_status, "stale-receipt");
        assert_eq!(missing.teams[0].knowledge_count, 0);
        assert_eq!(missing.teams[0].verified_count, 0);
        assert_eq!(missing.teams[0].applied_count, 0);
        assert_eq!(missing.teams[0].coverage.validated, 0);
        assert!(missing.review_queue.is_empty());

        std::fs::write(&target, &body).unwrap();
        let expired_now = Utc.with_ymd_and_hms(2026, 8, 29, 0, 11, 0).unwrap();
        let expired = load_resilient_with_trust_at(
            &target,
            &registry,
            &receipt_db,
            &legacy,
            expired_now,
            Some(&pin),
        )
        .unwrap();
        assert_eq!(expired.source.trust_status, "stale-receipt");
        let connection = rusqlite::Connection::open(&receipt_db).unwrap();
        let after: (i64, i64, i64) = (
            connection
                .query_row("SELECT COUNT(*) FROM accepted_receipts", [], |row| {
                    row.get(0)
                })
                .unwrap(),
            connection
                .query_row("SELECT COUNT(*) FROM replay_nonces", [], |row| row.get(0))
                .unwrap(),
            connection
                .query_row("SELECT last_sequence FROM replay_streams", [], |row| {
                    row.get(0)
                })
                .unwrap(),
        );
        assert_eq!(
            before, after,
            "stale reads must not mutate receipt or cursor state"
        );
        drop(connection);
        std::fs::remove_file(target).unwrap();
        std::fs::remove_file(registry).unwrap();
        std::fs::remove_file(receipt_db).unwrap();
    }

    #[test]
    fn signed_integrity_failure_never_hides_behind_cached_receipt() {
        let mut payload: serde_json::Value = serde_json::from_str(BASELINE).unwrap();
        payload["source"]["kind"] = serde_json::json!("agent-os-export");
        let (body, registry, receipt_db) =
            crate::team_intelligence_signature::tests::fixture_with_payload(
                "service-isolated",
                payload,
            );
        let target = write("integrity-fail", &body);
        let legacy = path("legacy-unused-integrity");
        let pin = crate::team_intelligence_signature::tests::registry_fingerprint(&registry);
        load_resilient_with_trust_at(
            &target,
            &registry,
            &receipt_db,
            &legacy,
            signed_now(),
            Some(&pin),
        )
        .unwrap();

        let mut tampered: serde_json::Value = serde_json::from_str(&body).unwrap();
        let signature = tampered["signatureBase64"].as_str().unwrap();
        tampered["signatureBase64"] = serde_json::json!(format!("A{}", &signature[1..]));
        tampered["expiresAt"] = serde_json::json!("2026-08-29T00:00:30Z");
        std::fs::write(&target, serde_json::to_vec(&tampered).unwrap()).unwrap();
        let expired_now = Utc.with_ymd_and_hms(2026, 8, 29, 0, 11, 0).unwrap();
        let error = load_resilient_with_trust_at(
            &target,
            &registry,
            &receipt_db,
            &legacy,
            expired_now,
            Some(&pin),
        )
        .unwrap_err();
        assert!(error.contains("서명"));
        assert!(!error.contains("stale·metrics 0"));

        std::fs::write(&target, &body).unwrap();
        let registry_original = std::fs::read(&registry).unwrap();
        let mut broken_registry: serde_json::Value =
            serde_json::from_slice(&registry_original).unwrap();
        broken_registry["keys"][0]["fingerprintSha256"] =
            serde_json::json!("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");
        std::fs::write(&registry, serde_json::to_vec(&broken_registry).unwrap()).unwrap();
        let error = load_resilient_with_trust_at(
            &target,
            &registry,
            &receipt_db,
            &legacy,
            expired_now,
            Some(&pin),
        )
        .unwrap_err();
        assert!(error.contains("fingerprint"));

        std::fs::write(&registry, registry_original).unwrap();
        let mut broken_chain: serde_json::Value = serde_json::from_str(&body).unwrap();
        broken_chain["sequence"] = serde_json::json!(2);
        broken_chain["previousExportDigest"] =
            serde_json::json!("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");
        broken_chain["nonce"] = serde_json::json!("MDAwMDAwMDAwMDAwMDAwMA");
        std::fs::write(
            &target,
            crate::team_intelligence_signature::tests::resign(broken_chain),
        )
        .unwrap();
        let error = load_resilient_with_trust_at(
            &target,
            &registry,
            &receipt_db,
            &legacy,
            expired_now,
            Some(&pin),
        )
        .unwrap_err();
        assert!(error.contains("previousExportDigest"));

        let mut missing_version: serde_json::Value = serde_json::from_str(&body).unwrap();
        missing_version
            .as_object_mut()
            .unwrap()
            .remove("envelopeVersion");
        std::fs::write(&target, serde_json::to_vec(&missing_version).unwrap()).unwrap();
        let last_good = target.with_extension("last-good.json");
        std::fs::write(&last_good, BASELINE).unwrap();
        let error = load_resilient_with_trust_at(
            &target,
            &registry,
            &receipt_db,
            &legacy,
            expired_now,
            Some(&pin),
        )
        .unwrap_err();
        assert!(error.contains("envelopeVersion") || error.contains("서명 봉투"));
        assert!(!error.contains("마지막 정상본"));
        std::fs::remove_file(target).unwrap();
        std::fs::remove_file(last_good).unwrap();
        std::fs::remove_file(registry).unwrap();
        std::fs::remove_file(receipt_db).unwrap();
    }

    #[test]
    fn legacy_json_replay_is_never_auto_migrated_or_overwritten() {
        let mut payload: serde_json::Value = serde_json::from_str(BASELINE).unwrap();
        payload["source"]["kind"] = serde_json::json!("agent-os-export");
        let (body, registry, receipt_db) =
            crate::team_intelligence_signature::tests::fixture_with_payload(
                "service-isolated",
                payload,
            );
        let target = write("legacy-boundary", &body);
        let legacy = write(
            "legacy-replay",
            r#"{"schemaVersion":"aibrain-agent-os-replay-state/v1","streams":[{"lastSequence":42}]}"#,
        );
        let legacy_before = std::fs::read(&legacy).unwrap();
        let pin = crate::team_intelligence_signature::tests::registry_fingerprint(&registry);
        let error = load_resilient_with_trust_at(
            &target,
            &registry,
            &receipt_db,
            &legacy,
            signed_now(),
            Some(&pin),
        )
        .unwrap_err();
        assert!(error.contains("자동 마이그레이션하지 않습니다"));
        assert!(!receipt_db.exists());
        assert_eq!(std::fs::read(&legacy).unwrap(), legacy_before);
        std::fs::remove_file(target).unwrap();
        std::fs::remove_file(registry).unwrap();
        std::fs::remove_file(legacy).unwrap();
    }

    #[test]
    fn production_ingress_rejects_depth_and_node_floods_before_routing() {
        for (label, body) in [
            (
                "depth-flood",
                format!("{}0{}", "[".repeat(33), "]".repeat(33)),
            ),
            (
                "node-flood",
                format!(
                    "[{}]",
                    (0..100_001).map(|_| "0").collect::<Vec<_>>().join(",")
                ),
            ),
        ] {
            let target = write(label, &body);
            let registry = path(&format!("{label}-registry"));
            let receipt_db = path(&format!("{label}-receipts"));
            let legacy = path(&format!("{label}-legacy"));
            let error = load_resilient_with_trust_at(
                &target,
                &registry,
                &receipt_db,
                &legacy,
                signed_now(),
                None,
            )
            .unwrap_err();
            assert!(
                error.contains("깊이") || error.contains("노드"),
                "{label}: {error}"
            );
            std::fs::remove_file(target).unwrap();
        }
    }
}
