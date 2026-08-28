use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use std::{
    collections::{HashMap, HashSet},
    fs,
    fs::OpenOptions,
    io::Write,
    path::{Path, PathBuf},
    sync::atomic::{AtomicU64, Ordering},
    thread,
    time::{Duration, SystemTime, UNIX_EPOCH},
};

pub const SCHEMA_VERSION: &str = "aibrain-team-intelligence/v1";
const BASELINE: &str = include_str!("../../contracts/team-intelligence-v1.example.json");
static TEMP_NONCE: AtomicU64 = AtomicU64::new(0);

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BuildProvenance {
    pub app_version: String,
    pub commit: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamIntelligenceSource {
    pub kind: String,
    pub label: String,
    pub snapshot_path: String,
    pub trust_status: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Coverage {
    pub validated: usize,
    pub total: usize,
}

#[derive(Debug, Clone, Serialize)]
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

#[derive(Debug, Clone, Serialize)]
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
#[serde(rename_all = "camelCase")]
pub struct Evidence {
    pub id: String,
    pub knowledge_id: String,
    pub kind: String,
    pub uri: String,
    pub sha256: Option<String>,
    pub captured_at: String,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ReviewQueueItem {
    pub id: String,
    pub knowledge_id: String,
    pub reason: String,
    pub priority: String,
}

#[derive(Debug, Serialize)]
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
#[serde(rename_all = "camelCase")]
struct Snapshot {
    schema_version: String,
    generated_at: String,
    source: SnapshotSource,
    teams: Vec<TeamDefinition>,
    knowledge: Vec<KnowledgeItem>,
    evidence: Vec<Evidence>,
    review_queue: Vec<ReviewQueueItem>,
}

#[derive(Debug, Deserialize)]
struct SnapshotSource {
    kind: String,
    label: String,
}

#[derive(Debug, Deserialize)]
struct TeamDefinition {
    id: String,
    name: String,
    purpose: String,
    capabilities: Vec<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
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

fn load_resilient_at(path: &Path, now: DateTime<Utc>) -> Result<TeamIntelligenceResponse, String> {
    let last_good = path.with_extension("last-good.json");
    if !path.is_file() {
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
    let mut last_error = String::new();
    for delay in [0, 50, 150] {
        if delay > 0 {
            thread::sleep(Duration::from_millis(delay));
        }
        match read_validated_snapshot(path, now) {
            Ok((mut response, body)) => {
                if let Err(error) = write_atomic_replacing(&last_good, &body) {
                    response
                        .warnings
                        .insert(0, format!("마지막 정상본을 갱신하지 못했습니다: {error}"));
                }
                return Ok(response);
            }
            Err(error) => last_error = error,
        }
    }
    if last_good.is_file() {
        let mut response = load_snapshot_from_at(&last_good, now)?;
        response.warnings.insert(
            0,
            format!(
                "최신 원장 {}을 읽지 못해 마지막 정상본을 표시합니다: {last_error}",
                path.to_string_lossy()
            ),
        );
        return Ok(response);
    }
    Err(last_error)
}

fn load_snapshot_from_at(
    path: &Path,
    now: DateTime<Utc>,
) -> Result<TeamIntelligenceResponse, String> {
    read_validated_snapshot(path, now).map(|(response, _)| response)
}

fn read_validated_snapshot(
    path: &Path,
    now: DateTime<Utc>,
) -> Result<(TeamIntelligenceResponse, String), String> {
    let body = fs::read_to_string(path)
        .map_err(|error| format!("Team Intelligence 원장을 읽지 못했습니다: {error}"))?;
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
        },
        teams,
        knowledge,
        evidence: snapshot.evidence,
        review_queue,
        warnings,
    };
    Ok((response, body))
}

fn validate_snapshot_shape(snapshot: &Snapshot) -> Result<(), String> {
    if snapshot.schema_version != SCHEMA_VERSION {
        return Err(format!(
            "지원하지 않는 Team Intelligence 스키마입니다: {}",
            snapshot.schema_version
        ));
    }
    let mut team_ids = HashSet::new();
    for team in &snapshot.teams {
        if team.id.trim().is_empty() || !team_ids.insert(team.id.as_str()) {
            return Err(format!("팀 ID가 비었거나 중복되었습니다: {}", team.id));
        }
        let mut capabilities = HashSet::new();
        if team.capabilities.iter().any(|item| {
            item.trim().is_empty() || item.trim() != item || !capabilities.insert(item.as_str())
        }) {
            return Err(format!(
                "팀 {}의 역량 ID가 비었거나 중복되었습니다",
                team.id
            ));
        }
    }
    let mut knowledge_ids = HashSet::new();
    for item in &snapshot.knowledge {
        if item.id.trim().is_empty() || !knowledge_ids.insert(item.id.as_str()) {
            return Err(format!("지식 ID가 비었거나 중복되었습니다: {}", item.id));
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
            if values.iter().any(|value| {
                value.trim().is_empty() || value.trim() != value || !unique.insert(value.as_str())
            }) {
                return Err(format!(
                    "지식 {}의 {name}가 비었거나 중복되었습니다",
                    item.id
                ));
            }
        }
    }
    let mut evidence_ids = HashSet::new();
    for item in &snapshot.evidence {
        if item.id.trim().is_empty() || !evidence_ids.insert(item.id.as_str()) {
            return Err(format!("근거 ID가 비었거나 중복되었습니다: {}", item.id));
        }
        if !knowledge_ids.contains(item.knowledge_id.as_str()) {
            return Err(format!("근거 {}가 없는 지식을 참조합니다", item.id));
        }
    }
    let mut review_ids = HashSet::new();
    for item in &snapshot.review_queue {
        if item.id.trim().is_empty() || !review_ids.insert(item.id.as_str()) {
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
    use super::{load_resilient_at, load_snapshot_from_at, temporary_path, BASELINE};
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
    fn fresh_profile_initializes_eight_team_baseline() {
        let target = path("fresh");
        let response = load_resilient_at(&target, now()).unwrap();
        assert!(target.is_file());
        assert_eq!(response.source.kind, "manual-baseline");
        assert_eq!(response.source.trust_status, "baseline-only");
        assert_eq!(response.teams.len(), 8);
        let expected_generated_at = now().to_rfc3339();
        assert_eq!(
            response.generated_at.as_deref(),
            Some(expected_generated_at.as_str())
        );
        std::fs::remove_file(&target).unwrap();
        std::fs::remove_file(target.with_extension("last-good.json")).unwrap();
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
    fn partial_write_falls_back_to_last_good_snapshot() {
        let target = write("fallback", BASELINE);
        load_resilient_at(&target, now()).unwrap();
        std::fs::write(&target, "{partial").unwrap();
        let response = load_resilient_at(&target, now()).unwrap();
        assert_eq!(response.teams.len(), 8);
        assert!(response.warnings[0].contains("마지막 정상본"));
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
}
